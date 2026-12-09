import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/content/site';
import { absoluteUrl } from '@/lib/seo';
import { blogPath, getPosts } from '@/lib/posts';
import { formatDate } from '@/lib/blog-dates';
import { JsonLd } from '@/components/JsonLd';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: site.blog.meta.title,
  description: site.blog.meta.description,
  alternates: {
    canonical: blogPath(),
    types: { 'application/rss+xml': [{ url: '/blog/feed.xml', title: site.blog.feedTitle }] },
  },
  // openGraph and twitter replace the layout's objects instead of merging
  // with them, so the shared fields are repeated here.
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: site.name,
    title: site.blog.meta.title,
    description: site.blog.meta.description,
    url: blogPath(),
  },
  twitter: {
    card: 'summary_large_image',
    title: site.blog.meta.title,
    description: site.blog.meta.description,
  },
};

export default function Blog() {
  const { blog } = site;
  const posts = getPosts();
  return (
    <>
      <h1 className={styles.title}>{blog.title}</h1>
      <p className={styles.intro}>{blog.intro}</p>
      {posts.length === 0 ? (
        <p className={styles.empty}>{blog.empty}</p>
      ) : (
        <ol className={styles.list}>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={blogPath(post.slug)} className={styles.card}>
                <time dateTime={post.date} className={styles.date}>
                  {formatDate(post.date)}
                </time>
                <h2 className={styles.cardTitle}>{post.title}</h2>
                <p className={styles.cardText}>{post.description}</p>
              </Link>
            </li>
          ))}
        </ol>
      )}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          '@id': `${absoluteUrl(blogPath())}#blog`,
          name: blog.title,
          description: blog.meta.description,
          url: absoluteUrl(blogPath()),
          inLanguage: 'en',
          publisher: { '@id': `${absoluteUrl('/')}#business` },
          blogPost: posts.map((post) => ({
            '@type': 'BlogPosting',
            headline: post.title,
            url: absoluteUrl(blogPath(post.slug)),
            datePublished: post.date,
          })),
        }}
      />
    </>
  );
}
