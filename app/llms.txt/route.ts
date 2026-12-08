import { site } from '@/content/site';
import { absoluteUrl, isPlaceholder, obfuscatedEmail } from '@/lib/seo';
import { blogPath, getPosts } from '@/lib/posts';

export const dynamic = 'force-static';

function blogLines(): string[] {
  const posts = getPosts();
  if (posts.length === 0) return [];
  return [
    `## ${site.llms.blogTitle}`,
    '',
    ...posts.map((post) => `- [${post.title}](${absoluteUrl(blogPath(post.slug))}): ${post.description}`),
    '',
  ];
}

// Plain text summary for AI assistants and crawlers (llmstxt.org).
// Built from the same content file as the page, so the two never drift.
export function GET() {
  const { llms } = site;
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.meta.description}`,
    '',
    llms.intro,
    '',
    `## ${llms.servicesTitle}`,
    '',
    ...site.services.items.map((service) => `- ${service.title}: ${service.text}`),
    '',
    `## ${llms.toolsTitle}`,
    '',
    ...site.tools.items.map((tool) => `- [${tool.title}](${absoluteUrl(`/tools/${tool.slug}/`)}): ${tool.description}`),
    '',
    ...blogLines(),
    `## ${llms.aiSearchTitle}`,
    '',
    `- MCP server: https://53f46811-756d-464c-a904-402310246256.search.ai.cloudflare.com/mcp`,
    `- Search API: https://53f46811-756d-464c-a904-402310246256.search.ai.cloudflare.com/search`,
    '',
    `## ${llms.contactTitle}`,
    '',
    `- [${llms.websiteLabel}](${absoluteUrl('/')})`,
    `- ${llms.mailLabel}: ${obfuscatedEmail()}`,
    ...(isPlaceholder(site.linkedin) ? [] : [`- [${llms.linkedinLabel}](${site.linkedin})`]),
    `- ${llms.locationLabel}: ${site.city}, ${site.country}`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
