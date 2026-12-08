import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { site } from '@/content/site';
import { absoluteUrl } from '@/lib/seo';
import { blogPath, getPost, getPosts, type Post } from '@/lib/posts';
import { formatDate } from '@/lib/blog-dates';
import { JsonLd } from '@/components/JsonLd';
import styles from './page.module.scss';

type Props = { params: Promise<{ slug: string }> };

// Only the posts in content/blog exist; any other slug is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

async function loadPost(params: Props['params']): Promise<Post> {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return post;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost(params);
  const title = `${post.title} · ${site.name}`;
  return {
    title,
    description: post.description,
    alternates: { canonical: blogPath(post.slug) },
    openGraph: {
      type: 'article',
      title,
      description: post.description,
      url: blogPath(post.slug),
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: [site.person],
    },
  };
}

function jsonLd(post: Post) {
  const home = absoluteUrl('/');
  const url = absoluteUrl(blogPath(post.slug));
  const { event } = post;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: 'en',
    image: absoluteUrl(`${blogPath(post.slug)}/opengraph-image`),
    author: { '@type': 'Person', '@id': `${home}#julian`, name: site.person, url: home },
    publisher: { '@id': `${home}#business` },
    isPartOf: { '@type': 'Blog', url: absoluteUrl(blogPath()) },
    about: event && {
      '@type': 'Event',
      name: event.name,
      url: event.url,
      startDate: event.date,
      location: event.location && { '@type': 'Place', name: event.location },
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = await loadPost(params);
  const { blog } = site;
  const { event } = post;
  return (
    <article>
      <header className={styles.header}>
        <h1 className={styles.title}>{post.title}</h1>
        <p className={styles.meta}>
          {blog.publishedLabel} <time dateTime={post.date}>{formatDate(post.date)}</time>
          {post.updated && (
            <>
              {' · '}
              {blog.updatedLabel} <time dateTime={post.updated}>{formatDate(post.updated)}</time>
            </>
          )}
        </p>
        {event && (
          <p className={styles.meta}>
            {blog.eventLabel} {event.url ? <a href={event.url}>{event.name}</a> : event.name}
            {event.location && `, ${event.location}`}
          </p>
        )}
      </header>
      <div className={styles.prose} dangerouslySetInnerHTML={{ __html: post.html }} />
      <p className={styles.back}>
        <Link href={blogPath()}>{blog.allPostsLabel}</Link>
      </p>
      <JsonLd data={jsonLd(post)} />
    </article>
  );
}
