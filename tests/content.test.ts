import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../content/site.ts';
import { getAllPosts } from '../lib/posts.ts';

// Literal code samples that are shown as code, not as copy.
const codePaths = new Set(['snippets.robots', 'snippets.component']);
// Keys that hold identifiers, not visible copy.
const idKeys = new Set(['id', 'slug', 'snippet', 'domain', 'emailUser', 'emailDomain', 'personalSite', 'workflow', 'jobs', 'header']);
// Compound words that require a hyphen and have no single word form.
const allowedHyphenated = new Set(['in-house']);

function collectStrings(value: unknown, path: string, out: Array<[string, string]>): void {
  if (codePaths.has(path) || idKeys.has(path.split('.').pop() ?? '')) return;
  if (typeof value === 'string') {
    out.push([path, value]);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, path, out));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      collectStrings(child, path ? `${path}.${key}` : key, out);
    }
  }
}

/**
 * The prose of a Markdown post, line by line, without what is not copy:
 * code, link targets, URLs and the list and rule markers.
 */
function proseLines(markdown: string): string[] {
  return markdown
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/<[^>]+>/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .split('\n')
    .map((line) => line.replace(/^\s*(?:[-*+]|\d+\.)\s+/, '').trim())
    .filter((line) => line && !/^[-*_]{3,}$/.test(line));
}

const strings: Array<[string, string]> = [];
collectStrings(site, '', strings);
for (const post of getAllPosts()) {
  const path = `content/blog/${post.slug}.md`;
  strings.push([`${path} title`, post.title], [`${path} description`, post.description]);
  if (post.event) strings.push([`${path} eventName`, post.event.name]);
  if (post.event?.location) strings.push([`${path} eventLocation`, post.event.location]);
  for (const line of proseLines(post.markdown)) strings.push([path, line]);
}

test('copy contains no en or em dashes', () => {
  for (const [path, text] of strings) {
    assert.doesNotMatch(text, /[–—]/, `${path}: "${text}"`);
  }
});

test('copy contains no hyphenated words', () => {
  for (const [path, text] of strings) {
    if (/^https?:\/\//.test(text)) continue;
    let check = text;
    for (const word of allowedHyphenated) check = check.replaceAll(word, word.replace('-', ''));
    assert.doesNotMatch(check, /\p{L}-\p{L}/u, `${path}: "${text}"`);
  }
});

test('copy contains no spaced hyphen used as a dash', () => {
  for (const [path, text] of strings) {
    assert.doesNotMatch(text, /\s-\s/, `${path}: "${text}"`);
  }
});

test('published posts have no [bracketed] placeholders left', () => {
  for (const post of getAllPosts().filter((p) => !p.draft)) {
    const text = [post.title, post.description, post.event?.location ?? '', post.markdown].join('\n');
    // A Markdown link is [text](url); anything else in brackets is a placeholder.
    assert.doesNotMatch(text, /\[[^\]]*\](?!\()/, `content/blog/${post.slug}.md`);
  }
});

test('published post descriptions fit a search snippet', () => {
  for (const post of getAllPosts().filter((p) => !p.draft)) {
    assert.ok(post.description.length <= 160, `content/blog/${post.slug}.md: ${post.description.length} characters`);
  }
});
