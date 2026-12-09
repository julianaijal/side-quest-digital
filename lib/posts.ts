// Blog posts are Markdown files in content/blog/<slug>.md with a small
// frontmatter block. They are read and rendered at build time only: every
// blog route is prerendered, so nothing here runs on Workers at runtime.
//
// This is the one place that knows where posts come from, like getSite()
// for the page copy. A headless CMS can replace the source later without
// touching the pages.
//
// Only Node built-ins, marked and yaml are imported, so the copy rules test
// can load this file directly with `node --test`.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Marked, type Tokens } from 'marked';
import { parse as parseYaml } from 'yaml';

export type PostEvent = {
  name: string;
  url?: string;
  /** ISO date, YYYY-MM-DD. */
  date?: string;
  location?: string;
};

export type PostImage = {
  /** Path under public/, such as /blog/slug/photo.jpg. */
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
};

export type Post = {
  slug: string;
  title: string;
  description: string;
  /** Publication date, YYYY-MM-DD. */
  date: string;
  /** Date of the last real change, YYYY-MM-DD. */
  updated?: string;
  /** Drafts show up in `next dev` only, never in a production build. */
  draft: boolean;
  /** The event a post reports on, if any. */
  event?: PostEvent;
  /** The Markdown body, without frontmatter. */
  markdown: string;
  /** The body rendered to HTML. */
  html: string;
  /** The images in the body, in reading order. The first is the lead image. */
  images: PostImage[];
  /** Words of running text, for structured data. */
  wordCount: number;
};

export const postsDir = join(process.cwd(), 'content/blog');

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const fields = new Set([
  'title',
  'description',
  'date',
  'updated',
  'draft',
  'eventName',
  'eventUrl',
  'eventDate',
  'eventLocation',
]);

const publicDir = join(process.cwd(), 'public');

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Pixel size of a JPEG or PNG, read from its header, so images reserve their space. */
export function imageSize(file: string): { width: number; height: number } {
  const data = readFileSync(file);
  if (data.readUInt32BE(0) === 0x89504e47) {
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  }
  if (data[0] === 0xff && data[1] === 0xd8) {
    let offset = 2;
    while (offset < data.length) {
      const marker = data[offset + 1];
      const length = data.readUInt16BE(offset + 2);
      // Start of frame markers carry the size; C4, C8 and CC are not frames.
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: data.readUInt16BE(offset + 7), height: data.readUInt16BE(offset + 5) };
      }
      offset += 2 + length;
    }
  }
  throw new Error(`${file}: not a JPEG or PNG with a readable size`);
}

// Images become a figure with fixed dimensions, lazy loading after the lead
// image and the Markdown title as caption: ![alt text](/blog/slug/photo.jpg "Caption").
// They must stand on their own line and live in public/, because the content
// security policy only allows images from this origin.
// Collects the images of the post being rendered; reset for every post.
let rendered: PostImage[] = [];

const marked = new Marked({
  gfm: true,
  renderer: {
    paragraph(token: Tokens.Paragraph) {
      const images = token.tokens.filter((child) => child.type === 'image');
      if (images.length === 0) return false;
      if (token.tokens.length > 1) throw new Error(`image inside text: ${token.raw}; put it on its own line`);
      return this.parser.parseInline(token.tokens);
    },
    image({ href, title, text }: Tokens.Image) {
      if (!href.startsWith('/')) throw new Error(`image ${href}: serve it from public/, not another origin`);
      if (!text) throw new Error(`image ${href}: needs alt text`);
      const file = join(publicDir, href);
      if (!existsSync(file)) throw new Error(`image ${href}: public${href} does not exist`);
      const { width, height } = imageSize(file);
      // The lead image can be the largest element in the first screen, so it
      // loads right away; the images further down wait until they are near.
      const loading = rendered.length === 0 ? 'eager' : 'lazy';
      rendered.push({ src: href, alt: text, caption: title || undefined, width, height });
      const caption = title ? `<figcaption>${escapeHtml(title)}</figcaption>` : '';
      return `<figure><img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" width="${width}" height="${height}" loading="${loading}" decoding="async">${caption}</figure>\n`;
    },
  },
});

/**
 * Parses the YAML frontmatter between the opening and closing `---`, as
 * written by hand or by Pages CMS (quoted or folded strings, booleans).
 * Values are flattened to trimmed strings; an empty value counts as unset.
 * YAML 1.2 keeps unquoted dates as strings, so 2026-12-08 stays as written.
 */
function parseFrontmatter(file: string, source: string) {
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`${file}: starts without a --- frontmatter block`);
  let parsed: unknown;
  try {
    parsed = parseYaml(match[1]) ?? {};
  } catch (error) {
    throw new Error(`${file}: cannot read frontmatter: ${(error as Error).message}`);
  }
  if (typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(`${file}: frontmatter must be key: value pairs`);
  const data: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (!fields.has(key)) throw new Error(`${file}: unknown frontmatter field "${key}"`);
    if (value === null || value === undefined) continue;
    if (typeof value !== 'string' && typeof value !== 'boolean') {
      throw new Error(`${file}: "${key}" must be text`);
    }
    const text = String(value).trim();
    if (text) data[key] = text;
  }
  return { data, markdown: match[2].trim() };
}

export function parsePost(file: string, source: string): Post {
  const slug = file.replace(/\.md$/, '');
  if (!slugPattern.test(slug)) throw new Error(`${file}: file name must be lower case words joined by -`);

  const { data, markdown } = parseFrontmatter(file, source);
  for (const key of ['title', 'description', 'date']) {
    if (!data[key]) throw new Error(`${file}: frontmatter needs "${key}"`);
  }
  for (const key of ['date', 'updated', 'eventDate']) {
    if (data[key] && !datePattern.test(data[key])) throw new Error(`${file}: "${key}" must be YYYY-MM-DD`);
  }
  if (data.eventUrl && !/^https:\/\//.test(data.eventUrl)) throw new Error(`${file}: "eventUrl" must be https`);
  if (/^# /m.test(markdown.replace(/```[\s\S]*?```/g, ''))) {
    throw new Error(`${file}: the title is the only h1; start body headings at ##`);
  }

  return {
    slug,
    title: data.title,
    description: data.description,
    date: data.date,
    updated: data.updated || undefined,
    draft: data.draft === 'true',
    event: data.eventName
      ? {
          name: data.eventName,
          url: data.eventUrl || undefined,
          date: data.eventDate || undefined,
          location: data.eventLocation || undefined,
        }
      : undefined,
    markdown,
    ...render(markdown),
  };
}

function render(markdown: string) {
  rendered = [];
  const html = marked.parse(markdown, { async: false });
  return { html, images: rendered, wordCount: countWords(markdown) };
}

/** Counts words of prose: image lines, link targets and Markdown marks are left out. */
function countWords(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\]\([^)]*\)/g, ' ')
    .replace(/[#*_>`[\]-]/g, ' ');
  return text.split(/\s+/).filter(Boolean).length;
}

let cache: Post[] | undefined;

/** Every post including drafts, newest first. For tests and checks. */
export function getAllPosts(): Post[] {
  cache ??= (existsSync(postsDir) ? readdirSync(postsDir) : [])
    .filter((file) => file.endsWith('.md'))
    .map((file) => parsePost(file, readFileSync(join(postsDir, file), 'utf8')))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  return cache;
}

/** The posts this build publishes, newest first. */
export function getPosts(): Post[] {
  const showDrafts = process.env.NODE_ENV !== 'production';
  return getAllPosts().filter((post) => showDrafts || !post.draft);
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((post) => post.slug === slug);
}

/** URL path of a post or, without a slug, of the blog. */
export function blogPath(slug?: string): string {
  return slug ? `/blog/${slug}` : '/blog';
}
