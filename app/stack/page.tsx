import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite } from '@/content/getSite';
import { site as content } from '@/content/site';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { Footer } from '@/components/Footer/Footer';
import styles from './stack.module.scss';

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
  return (
    <>
      <PageHeader site={site} label={stack.backLabel} />
      <main id="main" className={styles.main}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>{stack.eyebrow}</p>
          <h1 className={styles.title}>{stack.title}</h1>
          <p className={styles.intro}>{stack.intro}</p>
          <p className={styles.updated}>{stack.updated}</p>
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
        </div>
        <p className={styles.back}>
          <Link href="/">{stack.backLabel}</Link>
        </p>
      </main>
      <Footer site={site} />
    </>
  );
}
