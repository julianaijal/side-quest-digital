import { site } from '@/content/site';

export type CloudflareStats = {
  requests: number;
  countries: string[];
  since: string;
};

// The site went live in November 2026. Stats cover from this date forward.
const SINCE = '2026-11-01';

const API = 'https://api.cloudflare.com/client/v4';

async function fetchZoneId(token: string, host: string): Promise<string | null> {
  const res = await fetch(`${API}/zones?name=${encodeURIComponent(host)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { result?: Array<{ id: string }> };
  return json.result?.[0]?.id ?? null;
}

async function fetchTraffic(
  token: string,
  zoneTag: string,
  since: string,
): Promise<{ requests: number; countries: string[] } | null> {
  const query = `
    query stats($zoneTag: String!, $since: Time!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          httpRequestsAdaptiveGroups(
            limit: 10000
            filter: { datetime_geq: $since }
          ) {
            dimensions { clientCountryName }
            sum { requests }
          }
        }
      }
    }
  `;
  const res = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables: { zoneTag, since: `${since}T00:00:00Z` },
    }),
  });
  if (!res.ok) return null;
  type QueryResult = {
    data?: {
      viewer?: {
        zones?: Array<{
          httpRequestsAdaptiveGroups?: Array<{
            dimensions: { clientCountryName: string };
            sum: { requests: number };
          }>;
        }>;
      };
    };
  };
  const json = (await res.json()) as QueryResult;
  const groups = json.data?.viewer?.zones?.[0]?.httpRequestsAdaptiveGroups;
  if (!groups) return null;
  let requests = 0;
  const countries = new Set<string>();
  for (const g of groups) {
    requests += g.sum.requests;
    const code = g.dimensions.clientCountryName;
    if (code && code.length === 2 && code !== 'XX') countries.add(code);
  }
  return { requests, countries: Array.from(countries).sort() };
}

// Discover the zone id from the site's hostname, then query the
// Cloudflare GraphQL Analytics API. Uses a dedicated analytics token,
// kept separate from the broader deploy token. Returns null when the
// token is missing or any step fails, so the page falls back to a note.
export async function getCloudflareStats(): Promise<CloudflareStats | null> {
  const token = process.env.CLOUDFLARE_ANALYTICS_TOKEN;
  if (!token) return null;
  try {
    const zoneId = await fetchZoneId(token, site.domain);
    if (!zoneId) return null;
    const traffic = await fetchTraffic(token, zoneId, SINCE);
    if (!traffic) return null;
    return { ...traffic, since: SINCE };
  } catch {
    return null;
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
