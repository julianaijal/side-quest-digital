import { site } from '@/content/site';

export type CountryRequests = { code: string; requests: number };

export type CloudflareStats = {
  requests: number;
  countries: string[];
  // Requests per country, most requests first.
  byCountry: CountryRequests[];
  since: string;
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

// The plan decides how far back daily data reaches. Start at SINCE, or at
// the oldest day the plan still allows when SINCE lies further back.
async function fetchStart(token: string, zoneTag: string): Promise<string | null> {
  type Settings = {
    viewer?: {
      zones?: Array<{
        settings?: {
          httpRequests1dGroups?: { enabled: boolean; notOlderThan: number; maxDuration: number };
        };
      }>;
    };
  };
  const data = await graphql<Settings>(
    token,
    `query settings($zoneTag: String!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          settings { httpRequests1dGroups { enabled notOlderThan maxDuration } }
        }
      }
    }`,
    { zoneTag },
  );
  if (!data) return null;
  const limits = data.viewer?.zones?.[0]?.settings?.httpRequests1dGroups;
  if (!limits?.enabled) return warn('settings', 'daily HTTP data is not available for this zone');
  const DAY = 86_400;
  const reach = Math.min(limits.notOlderThan, limits.maxDuration) - DAY;
  const oldest = new Date(Date.now() - reach * 1000).toISOString().slice(0, 10);
  return oldest > SINCE ? oldest : SINCE;
}

async function fetchTraffic(
  token: string,
  zoneTag: string,
  since: string,
): Promise<{ requests: number; countries: string[]; byCountry: CountryRequests[] } | null> {
  type Traffic = {
    viewer?: {
      zones?: Array<{
        httpRequests1dGroups?: Array<{
          sum: {
            requests: number;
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
            sum { requests countryMap { clientCountryName requests } }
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
  const perCountry = new Map<string, number>();
  for (const day of days) {
    requests += day.sum.requests;
    for (const { clientCountryName: code, requests: count } of day.sum.countryMap) {
      if (code && code.length === 2 && code !== 'XX') {
        perCountry.set(code, (perCountry.get(code) ?? 0) + count);
      }
    }
  }
  const byCountry = Array.from(perCountry, ([code, count]) => ({ code, requests: count })).sort(
    (a, b) => b.requests - a.requests || a.code.localeCompare(b.code),
  );
  return { requests, countries: Array.from(perCountry.keys()).sort(), byCountry };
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
    const since = await fetchStart(token, zoneId);
    if (!since) return null;
    const traffic = await fetchTraffic(token, zoneId, since);
    if (!traffic) return null;
    return { ...traffic, since };
  } catch (error) {
    return warn('request', error instanceof Error ? error.message : String(error));
  }
}

export function flagFor(code: string): string {
  if (code.length !== 2) return '';
  const OFFSET = 127397;
  return String.fromCodePoint(
    code.toUpperCase().charCodeAt(0) + OFFSET,
    code.toUpperCase().charCodeAt(1) + OFFSET,
  );
}
