// All site copy lives here. Values in [brackets] are placeholders that Julian
// fills in later. Search the project for "[" to find them.

export const site = {
  name: 'Side Quest Digital',
  person: 'Julian Aijal',
  givenName: 'Julian',
  familyName: 'Aijal',
  jobTitle: 'Senior SEO specialist',
  domain: 'side-quest-digital.com',
  // The address is stored in two parts and shown as "julian [@] domain", so the
  // full address never appears in the HTML for bots to harvest. The copy button
  // joins the parts on click.
  emailUser: 'julian',
  emailDomain: 'side-quest-digital.com',
  linkedin: 'https://www.linkedin.com/in/jaijal',
  // Julian's personal site, linked from the Person in the JSON-LD.
  personalSite: 'https://julianaijal.com/',
  kvk: '42206724',
  foundingDate: '2026',
  city: 'Amsterdam',
  // Google Knowledge Graph entity id for Amsterdam, so the Person's
  // homeLocation resolves to the same entity search engines already know.
  cityKg: 'https://g.co/kgs/mJw8Moy',
  country: 'Netherlands',

  // Other places Julian is listed as the same person. Mirrored from
  // julianaijal.com so the Person node on both sites points at the same
  // sameAs set, which strengthens entity disambiguation. The Google
  // Knowledge Graph entity id is the strongest single signal.
  profiles: [
    'https://g.co/kgs/GRJheuw',
    'https://github.com/julianaijal',
    'https://thenextweb.com/author/julianaijal',
    'https://www.crunchbase.com/person/julian-aijal',
    'https://www.credential.net/profile/julianaijal489646/wallet',
    'https://lumar.io/blog/author/julian-aijal/',
  ],

  // Employer, former employers and volunteer roles, used in the Person
  // JSON-LD to strengthen entity signals. Wikidata links let search engines
  // match the organisations to their knowledge graph entries.
  employer: {
    name: 'DPG Media',
    url: 'https://www.dpgmediagroup.com/',
    wikidata: 'https://www.wikidata.org/wiki/Q63020424',
  },
  formerEmployers: [
    {
      name: 'The Next Web',
      url: 'https://thenextweb.com/',
      wikidata: 'https://www.wikidata.org/wiki/Q2913725',
    },
  ],
  volunteer: {
    name: 'TEDxAmsterdam',
    url: 'https://www.tedxamsterdam.nl/',
    wikidata: 'https://www.wikidata.org/wiki/Q2047885',
    role: 'Website Developer',
  },

  // Topics Julian knows about beyond the services Side Quest Digital
  // sells. Added to the Person node's knowsAbout so the person is tied to
  // the broader skill set, not only the business's offerings. All
  // Wikidata-linked so entities match across the graph.
  personSkills: [
    { name: 'Frontend web development', wikidata: 'https://www.wikidata.org/wiki/Q4130556' },
    { name: 'Digital marketing', wikidata: 'https://www.wikidata.org/wiki/Q1323528' },
    { name: 'Computer programming', wikidata: 'https://www.wikidata.org/wiki/Q80006' },
    { name: 'Core Web Vitals', wikidata: 'https://www.wikidata.org/wiki/Q104618838' },
  ],

  meta: {
    title: 'Side Quest Digital · SEO by Julian Aijal in Amsterdam',
    description:
      'Freelance SEO and web development for agencies and online stores. Get found in Google and AI search, with clear priorities and no noise.',
  },

  nav: [
    { label: 'Services', href: '#services' },
    { label: 'About', href: '#about' },
    { label: 'Tools', href: '/tools/' },
  ],
  navCta: { label: 'Contact', href: '#contact' },
  navLabel: 'Main menu',
  menuOpenLabel: 'Open menu',
  menuCloseLabel: 'Close menu',
  homeLabel: 'Side Quest Digital, back to top',
  skipLabel: 'Skip to content',

  hero: {
    eyebrow: 'Freelance SEO and web development · Amsterdam',
    eyebrowMobile: 'Freelance SEO · Amsterdam',
    title: 'Get found, without the noise.',
    lead: 'I build fast sites that get found. With clear priorities and an eye for what your own team can take on.',
    primaryCta: 'Get in touch',
    secondaryCta: 'View services',
  },

  services: {
    title: 'Five things, done well.',
    items: [
      {
        id: 'technical-seo',
        title: 'Technical SEO',
        text: 'Site audits, crawling and indexing, log file analysis and migrations. I find out what holds search engines back and write a plan your team can carry out.',
        wide: true,
        snippet: 'robots',
      },
      {
        id: 'webdev',
        title: 'Web development',
        text: 'Frontend development, from new builds to step by step improvements. Fast, accessible components and design systems that your team can keep building on.',
        wide: false,
        snippet: 'component',
      },
      {
        id: 'geo',
        title: 'GEO and AI visibility',
        text: 'How does your brand show up in AI search engines and assistants? I map where you are mentioned and what you can do about it.',
        wide: false,
        snippet: 'ai-answer',
      },
      {
        id: 'analytics',
        title: 'Analytics and tracking',
        text: 'A measurement plan, a clean implementation and dashboards you actually use. Where I can, I automate the recurring work.',
        wide: true,
        snippet: 'dashboard',
      },
      {
        id: 'performance',
        title: 'Performance',
        text: 'Faster pages for visitors and search engines. I measure Core Web Vitals with real user data, find what slows your site down and fix it with your developers.',
        wide: true,
        // Spans the full last row so five cards fill the bento without a gap.
        full: true,
        snippet: 'web-vitals',
      },
    ],
  },

  snippets: {
    robotsLabel: 'Example of a robots.txt file',
    robotsFile: 'robots.txt',
    robotsStatus: '200 OK',
    // Literal file contents: "User-agent" is robots.txt syntax, not copy.
    robots: [
      'User-agent: *',
      'Disallow: /search?',
      'Disallow: /*?sort=',
      '',
      'Sitemap: https://[yoursite].com/sitemap.xml',
    ],
    aiLabel: 'Example of an AI answer that cites a source',
    aiQuestion: 'Where can I buy a good [product] online?',
    aiAnswerBefore: 'A frequently mentioned option is ',
    aiAnswerBrand: '[your brand]',
    aiAnswerAfter: ', with a wide range and …',
    aiSource: 'Source: [yoursite].com',
    vitalsLabel: 'Thresholds for a good Core Web Vitals score',
    vitalsCaption: 'Core Web Vitals · threshold for good',
    vitals: [
      { metric: 'LCP', threshold: '≤ 2.5 s' },
      { metric: 'INP', threshold: '≤ 200 ms' },
      { metric: 'CLS', threshold: '≤ 0.1' },
    ],
    componentLabel: 'Example of an accessible component in code',
    componentFile: 'ServiceCard.tsx',
    componentLang: 'TSX',
    // Literal code: attribute names like "aria-labelledby" are syntax, not copy.
    component: [
      '<article aria-labelledby={id}>',
      '  <h3 id={id}>{title}</h3>',
      '  <p>{text}</p>',
      '</article>',
    ],
    dashboardAriaLabel: 'Illustration of a dashboard',
    dashboardLabel: 'Dashboard · example',
    dashboardLabelMobile: 'Example',
    dashboardLegend: ['Organic', 'Conversions'],
  },

  // Not shown for now (see ROADMAP.md). Kept so the Steps section can return.
  steps: {
    eyebrow: 'Process',
    title: 'From first question to live and measured.',
    items: [
      { title: 'Get acquainted', text: 'A short call about your site, your goals and what has been done so far.' },
      { title: 'Research', text: 'I dig into the data: crawls, log files, analytics and the code itself.' },
      { title: 'Prioritize', text: 'You get a clear overview of what delivers the most, in order.' },
      { title: 'Deliver', text: 'I build along or guide your team until it is live and measured.' },
    ],
  },

  about: {
    title: 'Hi, I’m Julian Aijal.',
    paragraphs: [
      'I’ve been in SEO since 2011, from agencies to eight years at The Next Web, where I grew into frontend development. Currently in-house at DPG Media. That’s why I’m most at home where SEO and code meet.',
      'Through Side Quest Digital I take on a limited number of projects, so each one gets proper time and attention.',
    ],
    facts: [
      { label: 'Based in', value: 'Amsterdam', mobile: true },
      { label: 'In SEO since', value: '2011', mobile: true },
      { label: 'Works in', value: 'English and Dutch', mobile: false },
      { label: 'Built', value: ['thenextweb.com', 'TNW Conference', 'tq.co', 'tedxamsterdam.nl'], mobile: true },
    ],
    // The photo block only shows once this is set, e.g. '/julian.jpg' (in public/).
    photo: null as string | null,
    photoAlt: '[Photo of Julian Aijal]',
  },

  contact: {
    title: 'A question or a project?',
    text: 'Send me an email with a few lines about your site and your question.',
    copyLabel: 'Copy address',
    copiedLabel: 'Copied',
    timePrefix: 'It’s',
    timeSuffix: 'in Amsterdam.',
    linkedinLabel: 'Or find me on LinkedIn',
  },

  footer: {
    kvkLabel: 'KVK',
  },

  notFound: {
    metaTitle: 'Page not found · Side Quest Digital',
    title: 'This page does not exist.',
    text: 'The link may be old, or the address has a typo. Everything I offer is on the homepage.',
    homeLabel: 'Go to the homepage',
  },

  privacy: {
    linkLabel: 'Privacy',
    metaTitle: 'Privacy · Side Quest Digital',
    metaDescription:
      'How Side Quest Digital handles visitor data: Google Analytics only with your consent, and email used only to reply.',
    backLabel: 'Back to the homepage',
    title: 'Privacy',
    updated: 'Last updated November 2026',
    sections: [
      {
        title: 'Who is responsible',
        paragraphs: [
          'This site belongs to Side Quest Digital, the freelance practice of Julian Aijal in Amsterdam (KVK 42206724). For questions about your data, use the email address under Contact on the homepage.',
        ],
      },
      {
        title: 'Analytics',
        paragraphs: [
          'I use Google Analytics, loaded through Google Tag Manager, to see how people find and use this site. It only sets cookies after you click Allow in the cookie bar.',
          'Without your consent, Google receives a basic signal without cookies, so visits can still be counted in total.',
          'With your consent, Google Analytics stores a random visitor ID in a cookie (_ga) for up to two years. It collects the pages you view, how you arrived, which contact and call to action buttons you click, your choice in the cookie bar, your device type and an approximate location. Google does not store your IP address. Data is kept for two months.',
          'Google processes this data on my behalf under its data processing terms. Sharing data with Google for its own purposes is turned off.',
        ],
      },
      {
        title: 'Hosting',
        paragraphs: [
          'The site runs on Cloudflare, which processes technical data such as IP addresses to deliver the site and protect it against abuse.',
        ],
      },
      {
        title: 'Email',
        paragraphs: [
          'If you send me an email, I use your address and message only to reply and to follow up on your question. Mail is forwarded by Cloudflare and stored in Gmail. I do not add you to a mailing list.',
        ],
      },
      {
        title: 'Your choices and rights',
        paragraphs: [
          'You can change your choice at any time with Cookie settings at the bottom of every page. Choosing Decline removes the analytics cookies. If your browser sends a Global Privacy Control signal, analytics stays off and the cookie bar does not appear.',
          'You have the right to access, correct or delete your data. Send me an email and I will take care of it. You can also file a complaint with the Dutch Data Protection Authority (Autoriteit Persoonsgegevens).',
        ],
      },
    ],
  },

  cookies: {
    label: 'Cookie choice',
    text: 'I use Google Analytics to see how people find this site. It only sets cookies if you allow it.',
    acceptLabel: 'Allow',
    declineLabel: 'Decline',
    settingsLabel: 'Cookie settings',
  },

  stack: {
    linkLabel: 'Stack',
    metaTitle: 'Stack · Side Quest Digital',
    metaDescription:
      'How this site is built: Next.js on Cloudflare, no tracking without consent, and a Lighthouse score that CI enforces on every change.',
    backLabel: 'Back to the homepage',
    eyebrow: 'Colophon',
    title: 'The stack behind this site',
    intro:
      'A one page site is the smallest thing I can ship. It is also the easiest place to show how I work. Here is what it runs on, and why.',
    built: 'Built 2026',
    updatedLabel: 'Last updated',
    deployedLabel: 'Deployed',
    commitLabel: 'from commit',
    sections: [
      {
        title: 'Framework and hosting',
        paragraphs: [
          'The site is a Next.js app with the App Router, deployed to Cloudflare Workers through the OpenNext adapter. Pages are prerendered at build time, so the first request from anywhere in the world is served from the edge in milliseconds.',
          'The domain is registered at TransIP. Email runs through Cloudflare Email Routing and lands in Gmail.',
        ],
      },
      {
        title: 'Content and SEO',
        paragraphs: [
          'Page copy lives in one TypeScript file. Blog posts are Markdown files I write in Pages CMS, which commits each one to the repository, so there is no database behind the site. Pages are server components by default, so the HTML a crawler sees is the HTML a visitor sees.',
          'The sitemap, robots.txt, canonical links, OpenGraph images and structured data are generated from the same source at build time. After each deploy, the sitemap URLs are sent to IndexNow so Bing and Yandex pick up changes within minutes.',
        ],
      },
      {
        title: 'Performance',
        paragraphs: [
          'No UI library, no animation library, no icon package. Styles are SASS modules with a shared design token file, so every size, color and radius comes from one place. Motion is CSS only and runs only when a visitor has not asked for reduced motion in their system settings.',
          'CI runs Lighthouse against a real build on every pull request and fails below 90 for performance or below 100 for accessibility, best practices and SEO. The page you are reading now passes those gates.',
        ],
      },
      {
        title: 'Accessibility',
        paragraphs: [
          'Text meets WCAG AAA contrast (7:1 or more) against its background. There is a skip link, visible focus rings, one h1 per page and no color used as the only signal. Buttons and links have a minimum tap target of 44 by 44 pixels.',
        ],
      },
      {
        title: 'Privacy and analytics',
        paragraphs: [
          'Google Analytics loads through Google Tag Manager, but Consent Mode v2 starts denied. Cookies are only set after you click Allow in the cookie bar, and your choice is stored on your device. If your browser sends a Global Privacy Control signal, analytics stays off and the cookie bar does not appear.',
          'The email address on this site is split into two halves in the HTML and only joined on click, so bots cannot scrape it from the source.',
        ],
      },
    ],
    automations: {
      title: 'Automation',
      intro:
        'Routines that keep the site honest. Each one is a workflow in .github/workflows that opens an issue when something needs attention.',
      items: [
        {
          name: 'CI',
          workflow: 'ci.yml',
          jobs: ['check'],
          when: 'On every pull request, every push to main and every morning',
          what: 'Lint, typecheck, tests, build and site checks against the production output. Lighthouse runs three times; the median must clear 90 for performance and 100 for accessibility, best practices and SEO.',
        },
        {
          name: 'Deploy',
          workflow: 'ci.yml',
          jobs: ['deploy'],
          when: 'On every push to main and every morning',
          what: 'Builds through the OpenNext adapter with the Lighthouse numbers of the check job, ships the Worker to Cloudflare. After a push it also pings IndexNow with the sitemap URLs; the morning rebuild only refreshes the numbers.',
        },
        {
          name: 'Pages CMS',
          when: 'On each blog post save',
          what: 'Writes a commit on main from the CMS in the browser. CI gates the deploy, so a post that breaks a rule stays offline.',
        },
        {
          name: 'Uptime',
          workflow: 'uptime.yml',
          jobs: ['check'],
          when: 'Every 15 minutes',
          what: 'Pings the homepage and opens an issue when it is down twice in a row. Closes the issue with a comment once the site is back.',
        },
        {
          name: 'Site watch',
          workflow: 'site-watch.yml',
          jobs: ['live-site', 'spec-changes'],
          when: 'Every Monday',
          what: 'Runs the site check against the live site and tracks changes in the external website specification. Failures and spec changes open issues.',
        },
        {
          name: 'Crawler updates',
          workflow: 'site-watch.yml',
          jobs: ['crawler-updates'],
          when: 'Every Monday',
          what: 'Diffs the upstream AI crawler list against the one bundled in the AI crawler policy tool and opens an issue when it changed.',
        },
      ],
    },
    security: {
      title: 'Security headers',
      intro:
        'The headers the site sends on every response. The strongest proof is the configuration itself, so these are the real values that ship. The list stays in step with the ones in next.config through a shared module.',
      items: [
        {
          header: 'Strict-Transport-Security',
          what: 'Forces HTTPS for one year across every subdomain.',
        },
        {
          header: 'Content-Security-Policy',
          what: 'Locks every resource to this origin. Google Tag Manager is the only allowed exception.',
        },
        {
          header: 'X-Content-Type-Options',
          what: 'Stops a browser from reinterpreting a file as a different type than the server said.',
        },
        {
          header: 'X-Frame-Options',
          what: 'The site cannot be embedded in a frame anywhere.',
        },
        {
          header: 'Referrer-Policy',
          what: 'Full referrer for links within the site, only the origin when a link leaves.',
        },
        {
          header: 'Permissions-Policy',
          what: 'Camera, microphone, geolocation, payment, USB and browsing topics are all off.',
        },
        {
          header: 'Cross-Origin-Opener-Policy',
          what: 'The page cannot share a browsing context with windows on other origins.',
        },
      ],
      observatoryLabel: 'Mozilla HTTP Observatory grade',
      observatoryGrade: '[grade]',
      observatoryLink: 'Run the site against the Mozilla HTTP Observatory',
      observatoryUrl:
        'https://developer.mozilla.org/en-US/observatory/analyze?host=side-quest-digital.com',
    },
    changelog: {
      title: 'Recent changes',
      intro:
        'The last ten commits on main, read from git at build time. Each one is a single logical change, and each one shipped a moment after it was pushed.',
      moreLabel: 'See the full history on GitHub',
      moreUrl: 'https://github.com/julianaijal/side-quest-digital/commits/main',
      commitUrlPrefix: 'https://github.com/julianaijal/side-quest-digital/commit/',
      emptyNote: 'No history available in this build.',
    },
    stats: {
      title: 'Traffic',
      intro:
        'What Cloudflare sees at the edge, without cookies and whether the visitor allowed analytics or not. Bots count too, so these are not visitor numbers. They refresh every morning and on every deploy.',
      sinceLabel: 'Since',
      pageViewsLabel: 'pages served',
      requestsLabel: 'requests',
      countriesLabel: 'countries',
      countryListLabel: 'Requests by country',
      otherCountriesLabel: 'Other countries',
      trendLabel: 'Verified crawler requests per day',
      trendNote:
        'Bots Cloudflare has verified as who they claim to be, grouped by what they do. AI covers AI Search, AI Crawler and AI Assistant. All three charts share one scale, and the counts are estimates from a sample.',
      trendGroups: { ai: 'AI', search: 'Search engines', other: 'Other verified bots' },
      trendTotalLabel: 'in {days} days',
      trendTableLabel: 'Show the numbers',
      trendDateLabel: 'Date',
      categoryTableLabel: 'Show the bot categories',
      categoryLabel: 'Cloudflare category',
      categoryGroupLabel: 'Chart',
      categoryRequestsLabel: 'Requests in {days} days',
      pendingNote:
        'Live numbers appear here once the Cloudflare Analytics token is added as a CI secret.',
    },
    measured: {
      title: 'Measured',
      intro:
        'The numbers of the build that is live now, measured in CI before it shipped, and how the site does for real Chrome users.',
      lighthouseLabel: 'Lighthouse',
      lighthouseNote:
        'The homepage on a simulated phone, median of three runs in CI on {date}.',
      lighthousePending: 'Lighthouse numbers appear here after the next deploy.',
      scoreLabels: {
        performance: 'Performance',
        accessibility: 'Accessibility',
        bestPractices: 'Best practices',
        seo: 'SEO',
      },
      labLabels: {
        lcp: 'Largest Contentful Paint',
        tbt: 'Total Blocking Time',
        cls: 'Cumulative Layout Shift',
      },
      weightLabel: 'Page weight',
      weightNote: '{size} in {requests} requests',
      carbonLabel: 'CO₂ per view',
      carbonNote:
        'Green hosted on Cloudflare, so the estimate uses the renewable multiplier of the Sustainable Web Design model.',
      fieldLabel: 'Real users',
      fieldNote:
        'Chrome UX Report: the 75th percentile of real Chrome visits in the 28 days up to {date}, on all devices.',
      fieldInsufficient:
        'Not enough Chrome users have visited yet for Google to publish field data for this site. The numbers appear here once it does.',
      fieldLabels: {
        lcp: 'Largest Contentful Paint',
        inp: 'Interaction to Next Paint',
        cls: 'Cumulative Layout Shift',
      },
    },
    structuredData: {
      title: 'Structured data',
      intro:
        'Schema.org markup tells search engines and AI assistants what each page is about. It is built from the same copy as the pages, so the two never drift apart.',
      items: [
        { where: 'Every page', types: ['WebSite', 'Organization', 'ProfessionalService', 'Person'] },
        { where: 'Blog', types: ['Blog', 'BlogPosting'] },
        { where: 'Blog posts', types: ['BlogPosting', 'WebPage', 'BreadcrumbList'] },
        { where: 'Event reports', types: ['Event'] },
        { where: 'Tools', types: ['CollectionPage', 'ItemList'] },
        { where: 'Each tool', types: ['SoftwareApplication', 'Offer', 'BreadcrumbList'] },
      ],
      testLabel: 'Check the homepage in the Rich Results Test',
      testUrl: 'https://search.google.com/test/rich-results?url=https%3A%2F%2Fside-quest-digital.com%2F',
    },
    cta: {
      title: 'Want this on your site?',
      text: 'The same care for speed, accessibility and search goes into client work. Tell me what you are working on.',
      label: 'Get in touch',
      href: '/#contact',
    },
    palette: {
      title: 'Palette',
      intro:
        'The Night Reef palette. A dark theme with sea green neutrals, mint as the brand color and sand reserved for action.',
      items: [
        { name: 'Zeenacht', hex: '#0E1A18', what: 'Page background and insets.' },
        { name: 'Mist', hex: '#C2CEC8', what: 'Hero lead and intro paragraphs.' },
        { name: 'Mint', hex: '#8CCFB2', what: 'Links, icons, lines and the focus ring.' },
        { name: 'Zand', hex: '#E9B96E', what: 'The call to action button and the quest marker. Used sparingly.' },
      ],
    },
    credits: {
      title: 'Credits',
      intro:
        'This site stands on the work of others. These are the ones it leans on most.',
      items: [
        { name: 'Inter', what: 'The typeface across the site, by Rasmus Andersson.' },
        { name: 'OpenNext', what: 'Compiles Next.js for Cloudflare Workers so this site runs on the edge.' },
        { name: 'Pages CMS', what: 'The browser based editor the blog is written in.' },
        { name: 'ai.robots.txt', what: 'The crowdsourced list of AI crawlers the AI crawler policy tool relies on.' },
        { name: 'web.dev and Baseline', what: 'The reference for what counts as a modern web platform feature.' },
        { name: 'Lighthouse', what: 'The performance, accessibility and SEO audit CI runs against every build.' },
        { name: 'specification.website', what: 'The website specification this site is checked against every week.' },
      ],
    },
    principles: {
      title: 'What this site does not do',
      intro:
        'The negative space. These choices are as deliberate as the rest.',
      items: [
        'No comments, no reactions, no social share widgets.',
        'No tracking before you consent. Analytics only runs after you click Allow.',
        'No UI library, animation library or icon package.',
        'No ads, no affiliate links, no sponsored content.',
        'No dark patterns in the cookie bar. Decline is a plain button, same weight as Allow.',
        'No invented stats or scores. Any missing number stays in brackets until it is replaced with a real one.',
      ],
    },
    packages: {
      title: 'Packages',
      intro: 'The runtime pieces, with versions pulled from package.json at build time.',
      items: [
        { pkg: 'next', what: 'The framework. App Router, prerendering, static routes.' },
        { pkg: 'react', what: 'The UI primitives. Server components by default.' },
        { pkg: '@opennextjs/cloudflare', what: 'Compiles the Next output to a Cloudflare Worker.' },
        { pkg: 'sass', what: 'Styles. Each page has its own module that shares one token file.' },
        { pkg: 'typescript', what: 'Types across copy, components and config.' },
        { pkg: 'lighthouse', what: 'Runs against each pull request in CI and fails below the threshold.' },
        { pkg: 'wrangler', what: 'Deploys the Worker to Cloudflare.' },
      ],
    },
  },

  tools: {
    meta: {
      title: 'Tools · Side Quest Digital',
      description:
        'Free technical SEO tools: measure rendering time, generate AI crawler policies and resolve crawl directive conflicts.',
    },
    title: 'Tools',
    intro: 'Tools I build and use in my own work.',
    backLabel: 'Back to tools',
    items: [
      {
        slug: 'rendering-timer',
        title: 'Rendering timer',
        description: 'Measure how long Googlebot spends rendering JavaScript on a page.',
        tag: 'Technical SEO',
        intro:
          'Googlebot renders JavaScript, but not forever. If your page needs more rendering time than it gets, content stays invisible to Google. I built this to find out how much time Googlebot actually spends. Each milestone below appears after a set number of milliseconds. I paste the ?auto URL into URL Inspection in my Search Console, hit "Test Live URL", and check the rendered HTML. The last milestone that shows up tells me how far Googlebot got. URL Inspection only works on your own site, so to try this yourself you would need to host a similar page on your domain.',
        startLabel: 'Start',
        resetLabel: 'Reset',
        completeLabel: 'Complete',
        autoDescription:
          'The ?auto parameter starts the timer on page load so it runs without a click.',
        copyLabel: 'Copy URL',
        copiedLabel: 'Copied',
      },
      {
        slug: 'ai-crawler-policy',
        title: 'AI crawler policy generator',
        description: 'Generate robots.txt rules, meta tags and Content Signals for AI crawlers.',
        tag: 'Technical SEO',
        intro:
          'AI crawlers, search engines and training bots each need different rules. This tool generates the robots.txt entries, meta tags, HTTP headers and Content Signals you need, based on what you want to allow.',
        searchLabel: 'Search indexing',
        aiSearchLabel: 'AI search answers',
        aiTrainingLabel: 'AI model training',
        copyLabel: 'Copy',
        copiedLabel: 'Copied',
        crawlersTitle: 'Known AI crawlers',
        crawlersNoteBefore:
          'These are all the AI related user agents I know of. The list is compiled from ',
        crawlersSource1Label: 'ai.robots.txt',
        crawlersSource2Label: 'Crawler user agents',
        crawlersNoteAfter: ' (both MIT licensed) and checked for updates every week.',
        crawlersSearchLabel: 'AI search only',
        crawlersSearchDescription:
          'Dedicated search bots that fetch your content for AI powered answers. Blocking them removes your site from their results.',
        crawlersTrainingLabel: 'Training only',
        crawlersTrainingDescription:
          'These bots scrape content to train AI models. Blocking them does not affect your visibility in search or AI answers.',
        crawlersBothLabel: 'Search and training',
        crawlersBothDescription:
          'These bots both answer search queries and collect training data. Most major AI assistants (ChatGPT, Claude, Perplexity, Gemini) fall into this category. Blocking them affects your AI search visibility.',
        resourcesTitle: 'Crawler documentation',
        resourcesNote:
          'Each operator documents its own bots and how to control them. These are the official pages I check when the rules change. The crawler list and these links are checked automatically every week.',
      },
      {
        slug: 'crawl-policy-resolver',
        title: 'Crawl policy conflict resolver',
        description: 'Check whether your crawl and index directives from different sources conflict.',
        tag: 'Technical SEO',
        intro:
          'Your robots.txt, meta robots tag and HTTP robot headers can contradict each other in ways that catch even experienced SEOs off guard. Paste your directives and see the effective policy, with any conflicts explained.',
        resolveLabel: 'Resolve',
        userAgentLabel: 'User agent',
        crawlerNoteBefore: 'Looking for more user agents? The ',
        crawlerNoteLink: 'AI crawler policy generator',
        crawlerNoteAfter: ' has the full list.',
      },
    ],
  },

  // Copy around the posts. The posts themselves are Markdown files in
  // content/blog (see lib/posts.ts).
  blog: {
    meta: {
      title: 'Blog · Side Quest Digital',
      description:
        'Notes on SEO, AI search and web development by Julian Aijal, including reports from industry events.',
    },
    title: 'Blog',
    intro: 'Notes from my work and from the events I go to.',
    empty: 'No posts yet.',
    backLabel: 'Back to the homepage',
    allPostsLabel: 'All posts',
    bylineLabel: 'By',
    publishedLabel: 'Published',
    updatedLabel: 'Updated',
    eventLabel: 'Notes from',
    feedTitle: 'Side Quest Digital blog',
  },

  // Plain text summary served at /llms.txt.
  llms: {
    // The one canonical bio, reused as the llms.txt intro and as the Person
    // description in the JSON-LD so AI assistants see the same sentence
    // everywhere.
    intro:
      'Julian Aijal is a senior SEO specialist with a frontend development background. He runs Side Quest Digital, a freelance practice in Amsterdam.',
    servicesTitle: 'Services',
    toolsTitle: 'Tools',
    blogTitle: 'Blog',
    aiSearchTitle: 'AI search',
    contactTitle: 'Contact',
    websiteLabel: 'Website',
    mailLabel: 'Email',
    linkedinLabel: 'LinkedIn',
    locationLabel: 'Location',
  },
} as const;

export type Site = typeof site;
export type ServiceItem = Site['services']['items'][number];
