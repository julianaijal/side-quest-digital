# Side Quest Digital

One page website for Side Quest Digital, the freelance consultancy of Julian Aijal (Amsterdam). Next.js (App Router), TypeScript, SASS modules, hosted on Cloudflare Workers via the OpenNext adapter (`@opennextjs/cloudflare`). Domains are registered at TransIP.

## Commands

- `npm run dev`: local dev server
- `npm run lint`: ESLint
- `npm run typecheck`: TypeScript without emit
- `npm test`: content checks (copy rules) and git workflow checks
- `npm run check:site -- <url> [--live]`: checks a running site (local build or live) for document basics, headings, skip link, headers, 404, robots, sitemap, manifest and security.txt
- `npm run check:lighthouse -- <url>`: runs Lighthouse (mobile) three times against a running site, takes the median run and fails below 90 for performance or below 100 for accessibility, best practices and SEO
- `npm run build`: production build
- `npm run preview`: build for Cloudflare and run it locally in the Workers runtime
- `npm run deploy`: build for Cloudflare, deploy the Worker (needs `wrangler login`), then ping IndexNow with the sitemap URLs (`npm run indexnow`; key in `lib/indexnow.ts`, file in `public/`)

## Project rules

- All visible copy is English (American spelling). Page copy lives in `content/site.ts`; blog posts are Markdown files in `content/blog/`, written in Pages CMS (see Blog).
- Never mention client names or show client logos.
- No dashes or em dashes in visible copy, and avoid hyphenated words ("mail", not "e-mail").
- No invented stats, scores or testimonials. Unknown facts stay as `[bracketed]` placeholders until Julian fills them in. Search for `[` to find them.
- Dark theme only ("Night Reef" palette): sea green neutrals, mint as brand colour, sand only for actions and the quest marker. Keep text at 7:1 or more against its background; never lower contrast with opacity.
- Server components by default. Only `MobileMenu`, `CopyButton`, `EmailLink`, `LocalTime` and `CookieConsent` are client components.
- Motion is CSS only, wrapped in `prefers-reduced-motion: no-preference`. No UI or animation libraries.
- Analytics: Google Analytics 4 through Google Tag Manager (`lib/analytics.ts`), production builds only. Consent Mode v2 starts as "denied"; cookies are set only after the visitor clicks "Allow" in the cookie bar (`CookieConsent`). Key actions are tracked with a `data-track` attribute (`copy_email`, `email_click`, `cta_click`, `linkedin_click`) plus `data-track-location`; a click listener in the inline script pushes them to the dataLayer. The cookie bar pushes `consent_update` with `consent_choice` (`granted` or `denied`). Mention any new tracked action in the privacy statement. No other tracking.
- The base URL comes from `siteUrl()` in `lib/seo.ts`: `site.domain` once filled in, otherwise `NEXT_PUBLIC_SITE_URL`.
- OG images are generated per route by `opengraph-image.tsx` files using `next/og` with Inter fonts from `assets/fonts/`. They are prerendered at build time, so font reads happen during the build, not on Workers at runtime. The shared generator lives in `lib/og.tsx`. `app/apple-icon.png` is still a static file.
- Design tokens come from `styles/_tokens.scss` (`@use '@/styles/tokens' as *;`).
- The `/stack` page (copy in `site.stack`, rendered by `app/stack/page.tsx`) is the public colophon that explains how the site is built. Whenever a change here affects what it describes (framework or hosting, content and SEO flow, performance gates, accessibility rules, privacy and analytics, automation, or the curated package list) update the matching section in `site.stack` in the same change. The "Last updated" date is the date of the commit being built and updates itself, and so do package versions (read from `package.json`) and all numbers. Tests in `tests/stack.test.ts` fail when the automation list misses a workflow job (each item names its `workflow` file and `jobs`), when a listed package is not in `package.json`, when a listed structured data type is not in the source, or when a listed security header is not sent by `lib/security-headers`.
- **Browser Support:** Baseline Widely available features need no fallback. Newly available features are allowed as progressive enhancement: the page must still work and read well without them. Never add a polyfill package or other external dependency for them.

## Blog

Posts live at `/blog/<slug>` and are Markdown files in `content/blog/<slug>.md`, rendered at build time by `lib/posts.ts` with `marked`. Pages, feed and sitemap read them through `getPosts()` only, so the source can later move to a CMS.

- The file name is the slug: lower case words joined by hyphens.
- Frontmatter is YAML with flat `key: value` pairs: `title`, `description` (at most 160 characters) and `date` (`YYYY-MM-DD`) are required; `updated`, `draft: true` and, for event reports, `eventName`, `eventUrl` (https), `eventDate` and `eventLocation` are optional. Unknown keys fail the build.
- No `# ` heading in the body: the page renders the title as the h1. Start sections at `##`.
- Images go in `public/blog/<slug>/` (the CSP only allows images from the site itself), resized to about 1600 px wide and stripped of metadata. Put each on its own line as `![Alt text](/blog/<slug>/photo.jpg "Caption")`; it becomes a figure with the caption, and width and height are read from the file. Alt text is required; an image inside a sentence fails the build.
- Drafts show in `npm run dev` and are left out of production builds.
- Posts and their photos are written in [Pages CMS](https://pagescms.org), configured in `.pages.yml` (keep its fields in step with `lib/posts.ts`). Each save is a commit on `main`, so CI checks it before the deploy runs; a post that breaks a rule fails the build and stays offline. Do not add or edit post content in commits by hand.
- The copy rules apply to posts too, and a published post may not contain `[placeholders]`.
- Each post gets its own OG image, an entry in `/blog/feed.xml`, the sitemap and `llms.txt`, and `BlogPosting` JSON-LD (with an `Event` when the event fields are set).

## Agent skills

- Modern Web Guidance (`.agents/skills/modern-web-guidance`, symlinked into `.claude/skills`) holds web platform best practices. Use it for HTML, CSS and client side JS work; the project rules above win when they conflict.
- Update it with `npx modern-web-guidance@latest update` and commit the changed files together with `skills-lock.json`.
- It sends anonymous usage data to Google; set `DISABLE_TELEMETRY=1` in your shell to opt out.

## Automation

- `.github/workflows/ci.yml`: on every pull request, every push to `main` and every morning at 05:00 UTC, runs lint, typecheck, tests, the build, and `check:site` against the build. Then it runs Lighthouse against the build (`scripts/check-lighthouse.ts`) and keeps the HTML report as a workflow artifact. The median run is also kept as `lighthouse.summary.json`; the deploy job downloads it and builds with it, so the Measured section of `/stack` shows the numbers of the live build. The morning run deploys too, without the IndexNow ping, so the numbers never lag more than a day. The deploy also sets `SITE_DEPLOY_SHA` for the deploy line, and `CRUX_API_KEY` (a Google API key for the Chrome UX Report API) for the field data. On pull requests it also checks every commit message, the branch name and the description (`scripts/git-workflow.ts`).
- `.github/workflows/site-watch.yml`: every Monday, checks the live site (`--live`) and fetches changes in the external website specification from the MCP endpoint in the repository variable `SPEC_MCP_URL`. Failures and changes open GitHub issues (labels `site-check` and `spec-change`). Do not name the specification in commits or code.
- `.github/workflows/uptime.yml`: every 15 minutes, checks that the homepage returns 200; opens an issue (label `uptime`) when it is down twice in a row and closes it once the site is back.
- When a rule changes, update `scripts/check-site.ts` with it, so CI keeps enforcing it.

## Git Workflow

- Always make small, focused commits: one logical change per commit.
- Do not batch unrelated changes into a single commit.
- All commits in English (American spelling, matching the code).
- Every commit leaves the project in a working state: lint, typecheck and tests pass.

### Commit messages

A plain subject line in the imperative, like the Git project itself: "Add IndexNow ping after each deploy". CI checks every commit in a pull request, the branch name and the pull request description (`scripts/git-workflow.ts`):

- No type prefix such as `feat:`, `fix:` or `ci:`.
- Start with a capital, no full stop at the end.
- Subject and every body line at most 100 characters; wrap the body. A blank line between subject and body.
- No trailers or footers: a commit ends with its body, and a pull request description ends with what a reviewer needs.
- Merge, revert, fixup and squash commits that git writes itself are skipped.

### Pull requests

- A pull request is appropriate when a reviewer would get value from seeing the change in isolation, or when CI needs to gate it. Trivial one-line hygiene changes (gitignore, typo, dotfile tweak) can go straight to `main`.
- Pull request descriptions cover the change and what a reviewer needs, nothing else.

### Branch names

A short description in lower case kebab case, for example `indexnow-ping` or `design-polish`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
