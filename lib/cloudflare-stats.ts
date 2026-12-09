import { site } from '@/content/site';

export type CountryRequests = { code: string; requests: number };

export type CloudflareStats = {
  requests: number;
  // HTML responses only, so images, scripts and styles do not count.
  pageViews: number;
  // Requests per country, most requests first.
  byCountry: CountryRequests[];
  since: string;
  // Requests from bots Cloudflare has verified, per day and group, oldest
  // day first. Empty when that query fails.
  crawlerDaily: CrawlerDay[];
  // The same requests per Cloudflare category over the whole window, most
  // requests first.
  crawlerCategories: CrawlerCategory[];
};

// The site went live in November 2026. Stats cover from this date forward,
// as far as the plan's data retention allows.
const SINCE = '2026-11-01';

const API = 'https://api.cloudflare.com/client/v4';

type GraphQLResult<T> = { data?: T; errors?: Array<{ message: string }> };

// Logs why the stats are missing, so the build log shows the reason
// while the page quietly falls back to its note.
function warn(step: string, detail: string): null {
  console.warn(`[cloudflare-stats] ${step}: ${detail}`);
  return null;
}

async function graphql<T>(token: string, query: string, variables: object): Promise<T | null> {
  const res = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) return warn('graphql', `HTTP ${res.status}`);
  const json = (await res.json()) as GraphQLResult<T>;
  if (json.errors?.length) return warn('graphql', json.errors.map((e) => e.message).join('; '));
  return json.data ?? warn('graphql', 'empty response');
}

async function fetchZoneId(token: string, host: string): Promise<string | null> {
  const res = await fetch(`${API}/zones?name=${encodeURIComponent(host)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = (await res.json()) as {
    result?: Array<{ id: string }>;
    errors?: Array<{ code: number; message: string }>;
  };
  if (!res.ok) {
    const reason = json.errors?.map((e) => `${e.code} ${e.message}`).join('; ');
    return warn('zone lookup', `HTTP ${res.status}${reason ? ` (${reason})` : ''}`);
  }
  return json.result?.[0]?.id ?? warn('zone lookup', `no zone found for ${host}`);
}

type Limits = { enabled: boolean; notOlderThan: number; maxDuration: number };

type Windows = { since: string; crawlerSince: string | null; crawlerDays: number };

const DAY = 86_400;

// The plan decides how far back each dataset reaches. Daily data starts at
// SINCE, or at the oldest day the plan still allows when SINCE lies further
// back. Crawler data covers as many whole days as the plan allows.
async function fetchWindows(token: string, zoneTag: string): Promise<Windows | null> {
  type Settings = {
    viewer?: {
      zones?: Array<{
        settings?: { httpRequests1dGroups?: Limits; httpRequestsAdaptiveGroups?: Limits };
      }>;
    };
  };
  const data = await graphql<Settings>(
    token,
    `query settings($zoneTag: String!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          settings {
            httpRequests1dGroups { enabled notOlderThan maxDuration }
            httpRequestsAdaptiveGroups { enabled notOlderThan maxDuration }
          }
        }
      }
    }`,
    { zoneTag },
  );
  if (!data) return null;
  const settings = data.viewer?.zones?.[0]?.settings;
  const daily = settings?.httpRequests1dGroups;
  if (!daily?.enabled) return warn('settings', 'daily HTTP data is not available for this zone');
  const reach = Math.min(daily.notOlderThan, daily.maxDuration) - DAY;
  const oldest = new Date(Date.now() - reach * 1000).toISOString().slice(0, 10);
  const adaptive = settings?.httpRequestsAdaptiveGroups;
  const crawlerDays = adaptive?.enabled
    ? Math.floor(Math.min(adaptive.notOlderThan, adaptive.maxDuration) / DAY) - 1
    : 0;
  const crawlerSince =
    crawlerDays > 0 ? new Date(Date.now() - crawlerDays * DAY * 1000).toISOString() : null;
  return { since: oldest > SINCE ? oldest : SINCE, crawlerSince, crawlerDays };
}

export type CrawlerGroup = 'ai' | 'search' | 'other';

export type CrawlerDay = { date: string } & Record<CrawlerGroup, number>;

export type CrawlerCategory = { category: string; group: CrawlerGroup; requests: number };

// Cloudflare's verified bot categories, folded into three groups for the
// trend chart. Anything not named here counts as other.
const crawlerGroups: Record<string, CrawlerGroup> = {
  'AI Search': 'ai',
  'AI Crawler': 'ai',
  'AI Assistant': 'ai',
  'Search Engine Crawler': 'search',
};

// Cloudflare verifies known bots and sorts them into categories such as
// Search Engine Crawler or AI Crawler. Requests without a category are
// people and unverified bots, so they are left out. Returns the requests
// per day per group, with days without requests filled in as zero, and the
// totals per category.
async function fetchCrawlers(
  token: string,
  zoneTag: string,
  since: string,
): Promise<{ daily: CrawlerDay[]; categories: CrawlerCategory[] } | null> {
  type Crawlers = {
    viewer?: {
      zones?: Array<{
        httpRequestsAdaptiveGroups?: Array<{
          count: number;
          dimensions: { date: string; verifiedBotCategory: string };
        }>;
      }>;
    };
  };
  const data = await graphql<Crawlers>(
    token,
    `query crawlers($zoneTag: String!, $since: Time!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          httpRequestsAdaptiveGroups(
            limit: 5000
            filter: { datetime_geq: $since, verifiedBotCategory_neq: "" }
            orderBy: [date_ASC]
          ) {
            count
            dimensions { date verifiedBotCategory }
          }
        }
      }
    }`,
    { zoneTag, since },
  );
  if (!data) return null;
  const groups = data.viewer?.zones?.[0]?.httpRequestsAdaptiveGroups;
  if (!groups) return warn('crawlers', 'no crawler data returned');

  const days = new Map<string, CrawlerDay>();
  const totals = new Map<string, number>();
  const first = since.slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  for (let day = new Date(`${first}T00:00:00Z`); ; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10);
    if (date > today) break;
    days.set(date, { date, ai: 0, search: 0, other: 0 });
  }
  for (const { count, dimensions } of groups) {
    const { date, verifiedBotCategory: category } = dimensions;
    if (!category) continue;
    totals.set(category, (totals.get(category) ?? 0) + count);
    const day = days.get(date);
    if (day) day[crawlerGroups[category] ?? 'other'] += count;
  }
  const categories = Array.from(totals, ([category, requests]) => ({
    category,
    group: crawlerGroups[category] ?? 'other',
    requests,
  })).sort((a, b) => b.requests - a.requests || a.category.localeCompare(b.category));
  return { daily: Array.from(days.values()), categories };
}

async function fetchTraffic(
  token: string,
  zoneTag: string,
  since: string,
): Promise<{ requests: number; pageViews: number; byCountry: CountryRequests[] } | null> {
  type Traffic = {
    viewer?: {
      zones?: Array<{
        httpRequests1dGroups?: Array<{
          sum: {
            requests: number;
            pageViews: number;
            countryMap: Array<{ clientCountryName: string; requests: number }>;
          };
        }>;
      }>;
    };
  };
  const data = await graphql<Traffic>(
    token,
    `query stats($zoneTag: String!, $since: Date!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          httpRequests1dGroups(limit: 1000, filter: { date_geq: $since }) {
            sum { requests pageViews countryMap { clientCountryName requests } }
          }
        }
      }
    }`,
    { zoneTag, since },
  );
  if (!data) return null;
  const days = data.viewer?.zones?.[0]?.httpRequests1dGroups;
  if (!days) return warn('traffic', 'no daily data returned');
  let requests = 0;
  let pageViews = 0;
  const perCountry = new Map<string, number>();
  for (const day of days) {
    requests += day.sum.requests;
    pageViews += day.sum.pageViews;
    for (const { clientCountryName: code, requests: count } of day.sum.countryMap) {
      if (code && code.length === 2 && code !== 'XX') {
        perCountry.set(code, (perCountry.get(code) ?? 0) + count);
      }
    }
  }
  const byCountry = Array.from(perCountry, ([code, count]) => ({ code, requests: count })).sort(
    (a, b) => b.requests - a.requests || a.code.localeCompare(b.code),
  );
  return { requests, pageViews, byCountry };
}

// Discover the zone id from the site's hostname, then query the
// Cloudflare GraphQL Analytics API. Uses a dedicated analytics token,
// kept separate from the broader deploy token. Returns null when the
// token is missing or any step fails, so the page falls back to a note.
export async function getCloudflareStats(): Promise<CloudflareStats | null> {
  // A pasted secret can carry a trailing newline, which Cloudflare rejects.
  const token = process.env.CLOUDFLARE_ANALYTICS_TOKEN?.trim();
  if (!token) return null;
  try {
    const zoneId = await fetchZoneId(token, site.domain);
    if (!zoneId) return null;
    const windows = await fetchWindows(token, zoneId);
    if (!windows) return null;
    const { since, crawlerSince } = windows;
    const [traffic, crawlers] = await Promise.all([
      fetchTraffic(token, zoneId, since),
      crawlerSince ? fetchCrawlers(token, zoneId, crawlerSince) : null,
    ]);
    if (!traffic) return null;
    return {
      ...traffic,
      since,
      crawlerDaily: crawlers?.daily ?? [],
      crawlerCategories: crawlers?.categories ?? [],
    };
  } catch (error) {
    return warn('request', error instanceof Error ? error.message : String(error));
  }
}
