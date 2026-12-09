import type { CrawlerCategory, CrawlerDay, CrawlerGroup } from '@/lib/cloudflare-stats';
import styles from './CrawlerTrend.module.scss';

type Copy = {
  trendLabel: string;
  trendNote: string;
  trendGroups: Record<CrawlerGroup, string>;
  trendTotalLabel: string;
  trendTableLabel: string;
  trendDateLabel: string;
  categoryTableLabel: string;
  categoryLabel: string;
  categoryGroupLabel: string;
  categoryRequestsLabel: string;
};

const groups: CrawlerGroup[] = ['ai', 'search', 'other'];
const numberFormat = new Intl.NumberFormat('en-US');
const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const day = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));

// Small multiples of verified crawler requests per day: one column chart per
// group on one shared scale, so the groups compare at a glance. Plain HTML and
// CSS, with a native title tooltip on each bar, a table of the same numbers and
// a table of the Cloudflare categories behind the groups.
export function CrawlerTrend({
  days,
  categories,
  copy,
}: {
  days: CrawlerDay[];
  categories: CrawlerCategory[];
  copy: Copy;
}) {
  if (days.length < 2) return null;
  const max = Math.max(1, ...days.flatMap((d) => groups.map((g) => d[g])));
  const first = days[0].date;
  const last = days[days.length - 1].date;
  return (
    <figure className={styles.trend}>
      <figcaption>
        <h3 className={styles.label}>{copy.trendLabel}</h3>
        <p className={styles.note}>{copy.trendNote}</p>
      </figcaption>
      <div className={styles.multiples}>
        {groups.map((group) => {
          const total = days.reduce((sum, d) => sum + d[group], 0);
          return (
            <div key={group}>
              <p className={styles.name}>{copy.trendGroups[group]}</p>
              <p className={styles.total}>
                {numberFormat.format(total)} {copy.trendTotalLabel.replace('{days}', String(days.length))}
              </p>
              <p className={styles.scale} aria-hidden="true">
                {numberFormat.format(max)}
              </p>
              <div className={styles.plot} aria-hidden="true">
                {days.map((d) => (
                  <span
                    key={d.date}
                    className={styles.bar}
                    style={{ height: `${(d[group] / max) * 100}%` }}
                    title={`${day(d.date)}: ${numberFormat.format(d[group])}`}
                  />
                ))}
              </div>
              <p className={styles.axis} aria-hidden="true">
                <span>{day(first)}</span>
                <span>{day(last)}</span>
              </p>
            </div>
          );
        })}
      </div>
      <details className={styles.numbers}>
        <summary>{copy.trendTableLabel}</summary>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{copy.trendDateLabel}</th>
              {groups.map((group) => (
                <th key={group} scope="col">
                  {copy.trendGroups[group]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <th scope="row">{day(d.date)}</th>
                {groups.map((group) => (
                  <td key={group}>{numberFormat.format(d[group])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      {categories.length > 0 && (
        <details className={styles.numbers}>
          <summary>{copy.categoryTableLabel}</summary>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{copy.categoryLabel}</th>
                <th scope="col">{copy.categoryGroupLabel}</th>
                <th scope="col">{copy.categoryRequestsLabel.replace('{days}', String(days.length))}</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.category}>
                  <th scope="row">{c.category}</th>
                  <td>{copy.trendGroups[c.group]}</td>
                  <td>{numberFormat.format(c.requests)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </figure>
  );
}
