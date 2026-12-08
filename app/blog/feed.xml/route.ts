import { site } from '@/content/site';
import { absoluteUrl } from '@/lib/seo';
import { blogPath, getPosts } from '@/lib/posts';

export const dynamic = 'force-static';

function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function rfc822(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toUTCString();
}

// RSS 2.0 feed of the published posts, linked from the blog page.
export function GET() {
  const posts = getPosts();
  const items = posts.map((post) => {
    const url = absoluteUrl(blogPath(post.slug));
    return [
      '    <item>',
      `      <title>${escape(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${rfc822(post.date)}</pubDate>`,
      `      <description>${escape(post.description)}</description>`,
      '    </item>',
    ].join('\n');
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escape(site.blog.feedTitle)}</title>`,
    `    <link>${absoluteUrl(blogPath())}</link>`,
    `    <description>${escape(site.blog.meta.description)}</description>`,
    '    <language>en</language>',
    `    <atom:link href="${absoluteUrl('/blog/feed.xml')}" rel="self" type="application/rss+xml"/>`,
    ...(posts[0] ? [`    <lastBuildDate>${rfc822(posts[0].updated ?? posts[0].date)}</lastBuildDate>`] : []),
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
