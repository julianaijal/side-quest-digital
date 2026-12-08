# Roadmap

## v1: one page site (live on https://side-quest-digital.com)

### Next up

**Julian (accounts, DNS and content)**
- [ ] `side-quest-digital.online`: registry `serverHold`, resolve with TransIP (likely an unverified registrant email), then add to Cloudflare and redirect
- [ ] Photo of Julian plus alt text. The photo block is hidden until `about.photo` in `content/site.ts` is set
- [ ] Gmail "Send mail as" for the domain address, so replies come from the business address
- [ ] Google account on the domain address, for client Google Docs
- [ ] GitHub: "Keep my email addresses private" and a `noreply` commit email
- [ ] Connect the website specification MCP as a claude.ai custom connector (Settings, Connectors), so every Claude session can look up the rules. The URL is the repository variable `SPEC_MCP_URL`
- [ ] Optional: ask GitHub Support to purge cached commits from before the email scrub (PR #1)

**Code**
- [ ] First blog post (Google Benelux Publisher Day 2026) and a Blog link in the main menu
- [ ] Before a photo goes in: add the Cloudflare Images binding for `next/image`, or serve a pre optimized image

**Verify on the live domain** (from a network without Zscaler)
- [ ] Core Web Vitals from real users once there is traffic

### Done

- [x] Blog at `/blog`: Markdown posts rendered at build time, with RSS feed, OG images, sitemap, `llms.txt` and `BlogPosting` JSON-LD
- [x] Lighthouse mobile on the live domain: 100 for performance, accessibility, best practices and SEO (median of 3 runs, LCP 1.1 s, TBT 70 ms)
- [x] Rich Results Test: Local business and Organization valid; only the optional `priceRange` and `telephone` missing
- [x] 301 from `.nl` and `.tech` (apex and `www`, HTTP and HTTPS) to `https://side-quest-digital.com` in one hop, keeping path and query (a redirect rule for all requests in each zone). Their A and AAAA records point at `192.0.2.1` and `100::` (proxied), with a null MX
- [x] DNSSEC on `.com`, `.nl` and `.tech` (DS records at TransIP, validated by 1.1.1.1 and 8.8.8.8)
- [x] Minimum TLS 1.2; `.nl` and `.tech` send no mail: SPF `-all`, DMARC `p=reject`; DMARC reports for `.com` through Cloudflare DMARC Management (policy stays `p=none` until Gmail "Send mail as" is set up)
- [x] Search Console domain property verified by DNS, sitemap submitted, homepage indexing requested (the last crawl still saw the TransIP parking page with `noindex` and its favicon)
- [x] Key actions tracked (`copy_email`, `cta_click`, `linkedin_click` with `cta_location`) through GTM to GA4; GA4 enhanced measurement trimmed to page loads, scrolls and outbound clicks; data retention 2 months; custom dimension CTA location
- [x] `copy_email` and `linkedin_click` marked as key events in GA4; `cta_click` stays a plain event
- [x] Cookie bar choice tracked as `consent_update` with `consent_choice`
- [x] Data Studio dashboard "Side Quest Digital analytics" on the GA4 property, with a Leads page
- [x] 301 from `www.side-quest-digital.com` (HTTP and HTTPS) to the apex in one hop, keeping path and query (Cloudflare redirect rule on `http.host`), and Always Use HTTPS on
- [x] Lighthouse on every CI build (`check:lighthouse`): performance at least 90, the other categories 100
- [x] PR #1 and #2 merged into `main`
- [x] Commit message and branch name checks on every pull request (`scripts/git-workflow.ts`)
- [x] CI: lint, typecheck, tests, build and `check:site` on every pull request; weekly live site check and specification watch that open issues
- [x] Security, cache and discovery headers; skip link; styled 404; web app manifest with maskable icon; `security.txt`; Global Privacy Control
- [x] Homepage in the Night Reef design: hero with side path, five services, about, contact, footer (desktop, 390 and 320 checked)
- [x] English copy, real details (in SEO since 2011, LinkedIn, KVK), email shown as `julian [@] side-quest-digital.com` and scrubbed from git history
- [x] SEO basics: metadata, JSON-LD, sitemap, robots, `llms.txt`, OG image, favicon
- [x] OpenNext and Wrangler config with `preview` and `deploy` scripts. Behind Zscaler, set `NODE_EXTRA_CA_CERTS` to the Zscaler root CA first.
- [x] Nameservers of `.com`, `.nl` and `.tech` at TransIP point to Cloudflare
- [x] `side-quest-digital.com` live as custom domain of the Worker, `workers.dev` disabled
- [x] Email Routing: the domain address forwards to Gmail (MX, SPF and DKIM verified)
- [x] CSS inlined, all motion behind `prefers-reduced-motion`, visible focus ring on every link and button

### Website specification checks

Checklist from the website specification the site follows (see `SPEC_MCP_URL` in `AGENTS.md`). Only the items that apply to a static one page site without accounts, forms or feeds. Some may already be covered; tick them off after verifying on the deployed site.

**Foundations**
- [x] Doctype, `lang="en"`, UTF-8 charset, viewport that allows zooming, one `<title>`
- [x] Meta description and canonical URL
- [x] Favicons: SVG, `/favicon.ico`, `apple-touch-icon`
- [x] Maskable icon (with the web app manifest)
- [x] `theme-color` and `color-scheme` meta (dark only)
- [x] Open Graph: `og:title`, `og:description`, `og:image`, `og:url`, `og:type`
- [x] Popover API for the mobile menu

**SEO**
- [x] `robots.txt` and XML sitemap
- [x] Explicit meta robots policy
- [x] Primary content and metadata server rendered
- [x] Real 404 status for unknown URLs (no soft 404)
- [x] Custom styled 404 page
- [x] Heading hierarchy without skipped levels
- [x] JSON-LD (`Organization`, `Person`)
- [x] Redirects: www and non www to one host with a permanent redirect, no chains

**Accessibility**
- [x] Contrast (all text 7:1 or more, nav links no longer use opacity) and visible focus
- [x] Skip link as first focusable element
- [x] Focus not hidden behind the sticky nav (`scroll-padding-top` on the root)
- [x] Forced colors mode: buttons, cards and panels keep an edge (`forced-colors-edge` mixin)
- [x] Touch targets at least 44px
- [x] Reduced motion respected (all motion behind `prefers-reduced-motion`)
- [x] Status messages announced (copy button uses `aria-live`)
- [x] No empty links or buttons, descriptive link text, landmarks

**Security headers** (in `next.config.ts` `headers()`, or Cloudflare rules)
- [x] HTTPS only with HSTS (`max-age`, `includeSubDomains`, no preload)
- [x] Content Security Policy, including `frame-ancestors`
- [x] `X-Content-Type-Options: nosniff`
- [x] `Referrer-Policy: strict-origin-when-cross-origin`
- [x] `Permissions-Policy`
- [x] COOP `same-origin` (CORP and COEP left out: they would block Google Analytics)
- [x] `/.well-known/security.txt`
- [x] DNS CAA records for the domain (Cloudflare adds its own CAs)

**Agent readiness**
- [x] `/llms.txt`
- [x] Markdown version of the page at `/index.md`, linked from the homepage `Link` header, and at `/` for requests with `Accept: text/markdown`
- [x] `robots.txt` rules for named AI crawlers, with Content Signals (`search=yes, ai-input=yes, ai-train=no`)
- [x] HTTP `Link` headers for discovery (sitemap, llms.txt)

**Agent readiness (pending standards)**
- [ ] `/.well-known/mcp.json`: served using the SEP-2127 draft format. No ratified standard yet (SEP-2127, IETF draft-serra-mcp-discovery-uri, and community specs all differ on path and schema). Check https://spec.modelcontextprotocol.io and the MCP GitHub repo for a finalized spec, then update the route and format
- [ ] Cloudflare AI Search billing starts November 1, 2026. Free tier: 1,000 semantic queries and 1,000 full-text queries per month. Set a spending notification in the Cloudflare dashboard before that date

**Performance**
- [ ] Core Web Vitals within the good thresholds
- [ ] Images in AVIF or WebP with explicit dimensions, no lazy loading on the LCP element
- [x] Cache headers: immutable for hashed assets, revalidate for HTML
- [x] Brotli compression, HTTP/2 and HTTP/3 (verified)
- [x] Fonts as WOFF2, subset, `font-display: swap` (via `next/font`)
- [x] Page eligible for the back/forward cache (checked on a local production build; verify on the live domain once GTM loads there)
- [x] `scrollbar-gutter: stable`; no `100vh` in use, the menu panel uses `dvh`

**Privacy and resilience**
- [x] Short privacy statement at `/privacy`, linked from the footer
- [x] Page content and navigation work without JavaScript (menu is a popover)
- [x] Web app manifest
- [x] External uptime monitoring (`.github/workflows/uptime.yml`, every 15 minutes, issue with label `uptime`)
- [x] Domain reachable over IPv6 (AAAA record)

### Open placeholders (in `content/site.ts`)

- [ ] Photo of Julian plus alt text (`about.photo` and `about.photoAlt`; the block shows once `photo` is set)
- [ ] Optional footer line with the measured page weight, once measured

## v2: headless CMS

Goal: Julian edits copy without touching code. The site stays static and fast.

- [x] Choose a headless CMS: Pages CMS (free, Git based, `.pages.yml`). Blog posts and photos are edited there and saved as commits, so the build, tests and static output stay as they are.
- [ ] Model the content after `content/site.ts`. Its shape is the contract: one singleton document for the page, with lists for services, steps and facts.
- [ ] Swap the source behind `getSite()` in `content/getSite.ts`. Components only receive data as props, so they stay unchanged.
- [ ] Keep `content/site.ts` as typed fallback and fixture for tests.
- [ ] Revalidate on publish (on demand revalidation through the OpenNext cache on Cloudflare) instead of fetching on every request.
- [ ] Run the copy rules test (`tests/content.test.ts`) against CMS content in CI, or validate on save in the CMS.
- [ ] Draft preview for unpublished changes.
- [ ] Page copy in Pages CMS: move the data in `content/site.ts` to a YAML or JSON file that `getSite()` reads, and add it to `.pages.yml` as a single file.

## Later ideas

From the Night Reef design, left out of the first version on purpose:

- [ ] Availability badge with a start month ("Room for a new project from [month]") instead of the eyebrow
- [ ] Facts row under the hero (years in SEO, migrations, frontend background)
- [ ] Work section with anonymised cases (situation, approach, result), once there are real projects
- [ ] Day rate in the about facts

- [ ] Bring back the Process section (`components/Steps`, copy in `site.steps`) once there is a real way of working to show

- [ ] Employer and project logos in the about section. Pros: instant recognition (DPG Media, TNW, TEDxAmsterdam), stronger E-E-A-T, common on freelancer sites. Cons: DPG Media is a current employer (not "previously at"), logo use needs their OK, logos on a dark theme need monochrome treatment, and the line between employer logos and client logos blurs if SQD grows. Decision: text mentions are live now; revisit logos once the photo is in and the about section layout is final
- [ ] Subpages (for example case descriptions without client names, or articles), with View Transitions between pages
- [ ] Cookieless analytics, if wanted
- [ ] Cloudflare Zaraz instead of Google Tag Manager, for a Lighthouse performance score of 100. GTM (about 180 KB, one long task) is the only thing between the site and 100: without it the page scores 100 even at 10x CPU slowdown. Rebuild the GTM container in Zaraz and pass the cookie bar choice to Zaraz consent. Then raise the performance minimum in `scripts/check-lighthouse.ts` to 100
- [ ] Dutch version
- [ ] Remove GEO if it stays a hype topic (layout for three cards: analytics full width)
