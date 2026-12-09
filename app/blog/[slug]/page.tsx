import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { site } from '@/content/site';
import { absoluteUrl, isPlaceholder } from '@/lib/seo';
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
    // openGraph and twitter replace the layout's objects instead of merging
    // with them, so the shared fields are repeated here.
    openGraph: {
      type: 'article',
      locale: 'en_US',
      siteName: site.name,
      title,
      description: post.description,
      url: blogPath(post.slug),
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: [site.person],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: post.description,
    },
  };
}

// One linked graph, like the homepage: the page, the post, its lead image and
// a breadcrumb. Author and publisher repeat the homepage ids and carry enough
// detail to stand on their own, because Google reads each page separately.
function jsonLd(post: Post) {
  const home = absoluteUrl('/');
  const url = absoluteUrl(blogPath(post.slug));
  const blogUrl = absoluteUrl(blogPath());
  const pageId = `${url}#webpage`;
  const { event } = post;
  const card = {
    '@type': 'ImageObject',
    url: absoluteUrl(`${blogPath(post.slug)}/opengraph-image`),
    width: 1200,
    height: 630,
  };
  const lead = post.images[0] && {
    '@type': 'ImageObject',
    '@id': `${url}#primaryimage`,
    url: absoluteUrl(post.images[0].src),
    contentUrl: absoluteUrl(post.images[0].src),
    width: post.images[0].width,
    height: post.images[0].height,
    caption: post.images[0].caption ?? post.images[0].alt,
    representativeOfPage: true,
  };
  const linkedin = isPlaceholder(site.linkedin) ? [] : [site.linkedin];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': pageId,
        url,
        name: post.title,
        description: post.description,
        isPartOf: { '@id': `${home}#website` },
        primaryImageOfPage: lead && { '@id': lead['@id'] },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: 'en',
      },
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        url,
        mainEntityOfPage: { '@id': pageId },
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: 'en',
        image: lead ? [{ '@id': lead['@id'] }, card] : [card],
        author: {
          '@type': 'Person',
          '@id': `${home}#julian`,
          name: site.person,
          url: home,
          jobTitle: site.jobTitle,
          sameAs: [...linkedin, site.personalSite, ...site.profiles],
        },
        publisher: {
          '@type': ['Organization', 'ProfessionalService'],
          '@id': `${home}#business`,
          name: site.name,
          url: home,
          logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
        },
        isPartOf: { '@type': 'Blog', '@id': `${blogUrl}#blog`, name: site.blog.title, url: blogUrl },
        wordCount: post.wordCount,
        isAccessibleForFree: true,
        about: event && {
          '@type': 'Event',
          name: event.name,
          url: event.url,
          startDate: event.date,
          location: event.location && { '@type': 'Place', name: event.location },
        },
      },
      ...(lead ? [lead] : []),
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: site.name, item: home },
          { '@type': 'ListItem', position: 2, name: site.blog.title, item: blogUrl },
          { '@type': 'ListItem', position: 3, name: post.title },
        ],
      },
    ],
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
          {blog.bylineLabel}{' '}
          <Link href="/#about" rel="author">
            {site.person}
          </Link>
          {' · '}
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
