import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { absoluteUrl } from '@/lib/seo';
import { blogPath, getPosts } from '@/lib/posts';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  return [
    { url: absoluteUrl('/'), changeFrequency: 'monthly', priority: 1 },
    { url: absoluteUrl('/stack/'), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl('/tools/'), changeFrequency: 'monthly', priority: 0.8 },
    ...site.tools.items.map((item) => ({
      url: absoluteUrl(`/tools/${item.slug}/`),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    // The blog index is listed once it has a published post.
    ...(posts.length ? [{ url: absoluteUrl(blogPath()), changeFrequency: 'weekly' as const, priority: 0.8 }] : []),
    ...posts.map((post) => ({
      url: absoluteUrl(blogPath(post.slug)),
      lastModified: post.updated ?? post.date,
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
  ];
}
