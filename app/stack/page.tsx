import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite } from '@/content/getSite';
import { site as content } from '@/content/site';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { Footer } from '@/components/Footer/Footer';
import { getCloudflareStats } from '@/lib/cloudflare-stats';
import {
  getCarbonGrams,
  getDeployInfo,
  getLastCommitDate,
  getLighthouseSummary,
  getRecentCommits,
} from '@/lib/build-info';
import { getCruxResult } from '@/lib/crux';
import { securityHeaders } from '@/lib/security-headers';
import { ButtonLink } from '@/components/Button/ButtonLink';
import { CrawlerTrend } from '@/components/CrawlerTrend/CrawlerTrend';
import packageJson from '../../package.json';
import styles from './stack.module.scss';

const numberFormat = new Intl.NumberFormat('en-US');
const sinceFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const countryNames = new Intl.DisplayNames('en-US', { type: 'region' });
const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const milliseconds = (ms: number) => `${numberFormat.format(Math.round(ms))} ms`;
const kilobytes = (bytes: number) => `${numberFormat.format(Math.round(bytes / 1024))} kB`;
const grams = (g: number) => `${g.toFixed(2)} g`;

// The busiest countries get a row each; the rest share one row.
const TOP_COUNTRIES = 5;

const versions: Record<string, string> = {
  ...packageJson.dependencies,
  ...packageJson.devDependencies,
};

function versionOf(name: string): string {
  return (versions[name] ?? '').replace(/^[\^~]/, '');
}

export const metadata: Metadata = {
  title: content.stack.metaTitle,
  description: content.stack.metaDescription,
  alternates: { canonical: '/stack' },
  openGraph: {
    title: content.stack.metaTitle,
    description: content.stack.metaDescription,
    url: '/stack',
  },
};

export default async function Stack() {
  const site = await getSite();
  const { stack } = site;
  const [stats, crux] = await Promise.all([getCloudflareStats(), getCruxResult()]);
  const lighthouse = getLighthouseSummary();
  const deploy = getDeployInfo();
  const lastCommit = getLastCommitDate();
  const recentCommits = getRecentCommits(10);
  const { measured, structuredData, cta } = stack;
  return (
    <>
      <PageHeader site={site} label={stack.backLabel} />
      <main id="main" className={styles.main}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>{stack.eyebrow}</p>
          <h1 className={styles.title}>{stack.title}</h1>
          <p className={styles.intro}>{stack.intro}</p>
          <p className={styles.updated}>
            {stack.built}
            {lastCommit && ` · ${stack.updatedLabel} ${dayFormat.format(new Date(lastCommit))}`}
          </p>
          {deploy && (
            <p className={styles.deployed}>
              {stack.deployedLabel} {dayFormat.format(new Date(deploy.date))} {stack.commitLabel}{' '}
              <code>{deploy.sha.slice(0, 7)}</code>
            </p>
          )}
        </header>
        <div className={styles.sections}>
          {stack.sections.map((section) => (
            <section key={section.title} className={styles.section}>
              <h2 className={styles.heading}>{section.title}</h2>
              <div className={styles.body}>
                {section.paragraphs.map((text) => (
                  <p key={text} className={styles.text}>
                    {text}
                  </p>
                ))}
              </div>
            </section>
          ))}
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.security.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.security.intro}</p>
              <dl className={styles.packages}>
                {stack.security.items.map((item) => {
                  const actual = securityHeaders.find((h) => h.key === item.header);
                  return (
                    <div key={item.header} className={styles.package}>
                      <dt className={styles.packageName}>
                        <code className={styles.packageCode}>{item.header}</code>
                      </dt>
                      <dd className={styles.packageWhat}>
                        {item.what}
                        {actual && (
                          <code className={styles.securityValue}>{actual.value}</code>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <p className={styles.text}>
                {stack.security.observatoryLabel}:{' '}
                <strong>{stack.security.observatoryGrade}</strong>.{' '}
                <a href={stack.security.observatoryUrl}>{stack.security.observatoryLink}</a>.
              </p>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{measured.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{measured.intro}</p>
              <div className={styles.breakdown}>
                <h3 className={styles.statLabel}>{measured.lighthouseLabel}</h3>
                {lighthouse ? (
                  <>
                    <p className={styles.breakdownNote}>
                      {measured.lighthouseNote.replace('{date}', dayFormat.format(new Date(lighthouse.date)))}
                    </p>
                    <dl className={`${styles.stats} ${styles.scores}`}>
                      {(Object.keys(measured.scoreLabels) as Array<keyof typeof measured.scoreLabels>).map(
                        (key) => (
                          <div key={key} className={styles.statBlock}>
                            <dt className={styles.statLabel}>{measured.scoreLabels[key]}</dt>
                            <dd className={styles.statValue}>{lighthouse.scores[key]}</dd>
                          </div>
                        ),
                      )}
                    </dl>
                    <dl className={styles.breakdownList}>
                      {[
                        [measured.labLabels.lcp, seconds(lighthouse.lcpMs)],
                        [measured.labLabels.tbt, milliseconds(lighthouse.tbtMs)],
                        [measured.labLabels.cls, String(lighthouse.cls)],
                        [
                          measured.weightLabel,
                          measured.weightNote
                            .replace('{size}', kilobytes(lighthouse.totalBytes))
                            .replace('{requests}', String(lighthouse.requests)),
                        ],
                        [measured.carbonLabel, grams(getCarbonGrams(lighthouse.totalBytes))],
                      ].map(([label, value]) => (
                        <div key={label} className={styles.breakdownRow}>
                          <dt>{label}</dt>
                          <dd className={styles.breakdownCount}>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className={styles.breakdownNote}>{measured.carbonNote}</p>
                  </>
                ) : (
                  <p className={styles.pending}>{measured.lighthousePending}</p>
                )}
              </div>
              {crux && (
                <div className={styles.breakdown}>
                  <h3 className={styles.statLabel}>{measured.fieldLabel}</h3>
                  {crux.status === 'ok' ? (
                    <>
                      <p className={styles.breakdownNote}>
                        {measured.fieldNote.replace('{date}', dayFormat.format(new Date(crux.until)))}
                      </p>
                      <dl className={styles.breakdownList}>
                        {(
                          [
                            [measured.fieldLabels.lcp, seconds(crux.lcpMs.p75), crux.lcpMs.rating],
                            [measured.fieldLabels.inp, milliseconds(crux.inpMs.p75), crux.inpMs.rating],
                            [measured.fieldLabels.cls, crux.cls.p75.toFixed(2), crux.cls.rating],
                          ] as const
                        ).map(([label, value, rating]) => (
                          <div key={label} className={styles.breakdownRow}>
                            <dt>{label}</dt>
                            <dd className={styles.breakdownValue}>
                              <span className={styles.rating}>{rating}</span>
                              <span className={styles.breakdownCount}>{value}</span>
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </>
                  ) : (
                    <p className={styles.pending}>{measured.fieldInsufficient}</p>
                  )}
                </div>
              )}
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{structuredData.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{structuredData.intro}</p>
              <dl className={styles.packages}>
                {structuredData.items.map((item) => (
                  <div key={item.where} className={styles.package}>
                    <dt className={styles.packageName}>{item.where}</dt>
                    <dd>
                      <ul className={styles.types}>
                        {item.types.map((type) => (
                          <li key={type}>
                            <code className={styles.packageCode}>{type}</code>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={styles.text}>
                <a href={structuredData.testUrl}>{structuredData.testLabel}</a>
              </p>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.stats.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.stats.intro}</p>
              {stats ? (
                <>
                  <dl className={styles.stats}>
                    <div className={styles.statBlock}>
                      <dt className={styles.statLabel}>{stack.stats.pageViewsLabel}</dt>
                      <dd className={styles.statValue}>{numberFormat.format(stats.pageViews)}</dd>
                    </div>
                    <div className={styles.statBlock}>
                      <dt className={styles.statLabel}>{stack.stats.requestsLabel}</dt>
                      <dd className={styles.statValue}>{numberFormat.format(stats.requests)}</dd>
                    </div>
                    <div className={styles.statBlock}>
                      <dt className={styles.statLabel}>{stack.stats.countriesLabel}</dt>
                      <dd className={styles.statValue}>{stats.byCountry.length}</dd>
                    </div>
                  </dl>
                  <p className={styles.sinceMeta}>
                    {stack.stats.sinceLabel} {sinceFormat.format(new Date(stats.since))}
                  </p>
                  {stats.crawlerDaily.length > 1 && (
                    <div className={styles.breakdown}>
                      <CrawlerTrend
                        days={stats.crawlerDaily}
                        categories={stats.crawlerCategories}
                        copy={stack.stats}
                      />
                    </div>
                  )}
                  {stats.byCountry.length > 0 && (
                    <div className={styles.breakdown}>
                      <h3 className={styles.statLabel}>{stack.stats.countryListLabel}</h3>
                      <ol className={styles.breakdownList}>
                        {stats.byCountry.slice(0, TOP_COUNTRIES).map(({ code, requests }) => (
                          <li key={code} className={styles.breakdownRow}>
                            <span>{countryNames.of(code) ?? code}</span>
                            <span className={styles.breakdownCount}>
                              {numberFormat.format(requests)}
                            </span>
                          </li>
                        ))}
                        {stats.byCountry.length > TOP_COUNTRIES && (
                          <li className={styles.breakdownRow}>
                            <span>
                              {stack.stats.otherCountriesLabel} (
                              {stats.byCountry.length - TOP_COUNTRIES})
                            </span>
                            <span className={styles.breakdownCount}>
                              {numberFormat.format(
                                stats.byCountry
                                  .slice(TOP_COUNTRIES)
                                  .reduce((sum, { requests }) => sum + requests, 0),
                              )}
                            </span>
                          </li>
                        )}
                      </ol>
                    </div>
                  )}
                </>
              ) : (
                <p className={styles.pending}>{stack.stats.pendingNote}</p>
              )}
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.automations.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.automations.intro}</p>
              <dl className={styles.packages}>
                {stack.automations.items.map((item) => (
                  <div key={item.name} className={styles.package}>
                    <dt className={styles.packageName}>
                      <span className={styles.packageCode}>{item.name}</span>
                      <span className={styles.packageVersion}>{item.when}</span>
                    </dt>
                    <dd className={styles.packageWhat}>{item.what}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.changelog.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.changelog.intro}</p>
              {recentCommits.length > 0 ? (
                <ol className={styles.changelog}>
                  {recentCommits.map((commit) => (
                    <li key={commit.sha} className={styles.changelogItem}>
                      <span className={styles.changelogSubject}>{commit.subject}</span>
                      <span className={styles.changelogMeta}>
                        <span>{dayFormat.format(new Date(commit.date))}</span>
                        <span className={styles.changelogSha}>
                          <a href={`${stack.changelog.commitUrlPrefix}${commit.sha}`}>
                            {commit.sha.slice(0, 7)}
                          </a>
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className={styles.pending}>{stack.changelog.emptyNote}</p>
              )}
              <p className={styles.text}>
                <a href={stack.changelog.moreUrl}>{stack.changelog.moreLabel}</a>
              </p>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.packages.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.packages.intro}</p>
              <dl className={styles.packages}>
                {stack.packages.items.map((item) => (
                  <div key={item.pkg} className={styles.package}>
                    <dt className={styles.packageName}>
                      <code className={styles.packageCode}>{item.pkg}</code>
                      <span className={styles.packageVersion}>{versionOf(item.pkg)}</span>
                    </dt>
                    <dd className={styles.packageWhat}>{item.what}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.palette.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.palette.intro}</p>
              <ul className={styles.palette}>
                {stack.palette.items.map((item) => (
                  <li key={item.name} className={styles.swatch}>
                    <div
                      className={styles.swatchColor}
                      style={{ backgroundColor: item.hex }}
                      aria-hidden="true"
                    />
                    <div className={styles.swatchMeta}>
                      <span className={styles.swatchName} lang="nl">{item.name}</span>
                      <span className={styles.swatchHex}>{item.hex}</span>
                    </div>
                    <p className={styles.swatchWhat}>{item.what}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.credits.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.credits.intro}</p>
              <dl className={styles.packages}>
                {stack.credits.items.map((item) => (
                  <div key={item.name} className={styles.package}>
                    <dt className={styles.packageName}>
                      <span className={styles.packageCode}>{item.name}</span>
                    </dt>
                    <dd className={styles.packageWhat}>{item.what}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.heading}>{stack.principles.title}</h2>
            <div className={styles.body}>
              <p className={styles.text}>{stack.principles.intro}</p>
              <ul className={styles.principles}>
                {stack.principles.items.map((item) => (
                  <li key={item} className={styles.principle}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
        <section className={styles.cta} aria-labelledby="stack-cta-title">
          <h2 id="stack-cta-title" className={styles.ctaTitle}>
            {cta.title}
          </h2>
          <p className={styles.ctaText}>{cta.text}</p>
          <ButtonLink href={cta.href} track="cta_click" trackLocation="stack">
            {cta.label}
          </ButtonLink>
        </section>
        <p className={styles.back}>
          <Link href="/">{stack.backLabel}</Link>
        </p>
      </main>
      <Footer site={site} />
    </>
  );
}
