import { siteUrl } from '@/lib/seo';

export type CruxMetric = { p75: number; rating: 'good' | 'needs improvement' | 'poor' };

export type CruxResult =
  | {
      status: 'ok';
      lcpMs: CruxMetric;
      inpMs: CruxMetric;
      cls: CruxMetric;
      // Last day of the 28 day collection period, as YYYY-MM-DD.
      until: string;
    }
  | { status: 'insufficient' };

const API = 'https://chromeuxreport.googleapis.com/v1/records:queryRecord';

// Google's thresholds for a good and a poor 75th percentile.
const thresholds = {
  lcpMs: [2500, 4000],
  inpMs: [200, 500],
  cls: [0.1, 0.25],
} as const;

function rate(value: number, [good, poor]: readonly [number, number]): CruxMetric['rating'] {
  if (value <= good) return 'good';
  if (value <= poor) return 'needs improvement';
  return 'poor';
}

function warn(detail: string): null {
  console.warn(`[crux] ${detail}`);
  return null;
}

// Field data from the Chrome UX Report: real Chrome users over the last 28
// days, all devices. Google only publishes an origin once it has enough
// traffic, so a 404 means "not enough data yet", not an error. Returns null
// without an API key or when the request fails.
export async function getCruxResult(): Promise<CruxResult | null> {
  const key = process.env.CRUX_API_KEY?.trim();
  if (!key) return null;
  try {
    const res = await fetch(`${API}?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        origin: siteUrl(),
        metrics: ['largest_contentful_paint', 'interaction_to_next_paint', 'cumulative_layout_shift'],
      }),
    });
    if (res.status === 404) return { status: 'insufficient' };
    if (!res.ok) return warn(`HTTP ${res.status}`);
    type CruxResponse = {
      record?: {
        metrics?: Partial<
          Record<
            'largest_contentful_paint' | 'interaction_to_next_paint' | 'cumulative_layout_shift',
            { percentiles?: { p75?: number | string } }
          >
        >;
        collectionPeriod?: { lastDate?: { year: number; month: number; day: number } };
      };
    };
    const json = (await res.json()) as CruxResponse;
    const metrics = json.record?.metrics;
    const p75 = (name: keyof NonNullable<typeof metrics>) => Number(metrics?.[name]?.percentiles?.p75);
    const lcp = p75('largest_contentful_paint');
    const inp = p75('interaction_to_next_paint');
    const cls = p75('cumulative_layout_shift');
    if (![lcp, inp, cls].every(Number.isFinite)) return { status: 'insufficient' };
    const last = json.record?.collectionPeriod?.lastDate;
    const until = last
      ? `${last.year}-${String(last.month).padStart(2, '0')}-${String(last.day).padStart(2, '0')}`
      : new Date().toISOString().slice(0, 10);
    return {
      status: 'ok',
      lcpMs: { p75: lcp, rating: rate(lcp, thresholds.lcpMs) },
      inpMs: { p75: inp, rating: rate(inp, thresholds.inpMs) },
      cls: { p75: cls, rating: rate(cls, thresholds.cls) },
      until,
    };
  } catch (error) {
    return warn(error instanceof Error ? error.message : String(error));
  }
}
