import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { getAllPosts, imageSize, parsePost } from '../lib/posts.ts';

// lib/posts.ts throws on a malformed post; loading them all is the main check.
const posts = getAllPosts();

test('every post loads with a title, description and date', () => {
  for (const post of posts) {
    assert.ok(post.title && post.description && post.date, post.slug);
    assert.ok(post.html.length > 0, `${post.slug}: empty body`);
  }
});

test('post dates are real calendar dates', () => {
  for (const post of posts) {
    for (const date of [post.date, post.updated, post.event?.date].filter(Boolean) as string[]) {
      assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date, `${post.slug}: ${date}`);
    }
  }
});

test('updated is not before date', () => {
  for (const post of posts) {
    if (post.updated) assert.ok(post.updated >= post.date, post.slug);
  }
});

test('slugs are unique', () => {
  const slugs = posts.map((post) => post.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test('image sizes are read from PNG and JPEG headers', () => {
  assert.deepEqual(imageSize(join(process.cwd(), 'public/icon-192.png')), { width: 192, height: 192 });
});

test('frontmatter as Pages CMS writes it is read', () => {
  const source = [
    '---',
    "title: 'A title: with a colon'",
    'description: >-',
    '  A long description that the YAML writer',
    '  folded over two lines.',
    "date: '2026-12-08'",
    "updated: ''",
    'draft: true',
    'eventName: Some event',
    '---',
    'Body text.',
  ].join('\n');
  const post = parsePost('cms-post.md', source);
  assert.equal(post.title, 'A title: with a colon');
  assert.equal(post.description, 'A long description that the YAML writer folded over two lines.');
  assert.equal(post.date, '2026-12-08');
  assert.equal(post.updated, undefined);
  assert.equal(post.draft, true);
  assert.equal(post.event?.name, 'Some event');
});

test('frontmatter keeps rejecting unknown fields and bad dates', () => {
  assert.throws(() => parsePost('p.md', '---\ntitle: T\ndescription: D\ndate: 2026-12-08\ncover: x\n---\nBody'), /unknown/);
  assert.throws(() => parsePost('p.md', '---\ntitle: T\ndescription: D\ndate: 8 December\n---\nBody'), /YYYY-MM-DD/);
});

test('images and word count are collected for structured data', () => {
  const source = [
    '---',
    'title: T',
    'description: D',
    'date: 2026-12-08',
    '---',
    'Three short words.',
    '',
    '![The app icon](/icon-192.png "A caption")',
    '',
    'See [the docs](https://example.com/docs) now.',
  ].join('\n');
  const post = parsePost('images.md', source);
  assert.deepEqual(post.images, [{ src: '/icon-192.png', alt: 'The app icon', caption: 'A caption', width: 192, height: 192 }]);
  assert.equal(post.wordCount, 7);
  assert.deepEqual(parsePost('none.md', '---\ntitle: T\ndescription: D\ndate: 2026-12-08\n---\nNo images.').images, []);
});
