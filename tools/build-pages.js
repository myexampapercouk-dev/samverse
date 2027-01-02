// Generates the industry landing pages from the PAGES data below.
// Header, process, contact form and footer are copied from index.html so they stay in sync.
// Run after editing index.html or this file:   node tools/build-pages.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://samverse.space';
// Answer-first summaries (40-60 words) shown under the lead on core service pages, for answer engines and skimmers
// Compact, citable facts shown in the "At a glance" list (only facts published elsewhere on the site)
const GLANCE_FACTS = {
  'wordpress-developer-pune': ['Typical cost in India: landing page ₹5,000 to ₹15,000, small business website ₹15,000 to ₹40,000, WooCommerce store ₹30,000 to ₹90,000 or more; your price is fixed in a written quote', 'Usual timeline: landing page 3 to 5 working days, small business website 1 to 2 weeks, WooCommerce store 2 to 4 weeks, once content is ready', 'Based in: Pune, working since 2020, with calls and WhatsApp in your working hours'],
  'wordpress-developer-for-agencies': ['Pricing: a fixed quote per project, based on the pages and features in your brief', 'White-label: under NDA, no Samverse credit, no contact with your clients, all logins and files handed over', 'Tools: Figma, XD or PDF designs built in WordPress and Elementor; updates in your Slack, project board, email or WhatsApp', 'Working hours: India Standard Time (UTC+5:30), with agreed overlap hours and a written update and staging link after each working session', 'Based in: Pune, India, working remotely since 2020; a small test project is welcome'],
  'shopify-developer': ['Pricing: a fixed quote after a free review, with the written scope listing every app and extra', 'Covers: store setup, Liquid theme customisation, Razorpay, UPI and COD, shipping and tax, speed, SEO and migrations', 'Safe edits: theme work on a duplicate theme, published only after you check it', 'Ownership: the store, domain and payment accounts stay in your name; access is via staff or collaborator account', 'Based in: Pune, India, working remotely with stores across India and abroad']
};
const ANSWER_FIRST = {
  'hire-wordpress-developer': 'Samverse is a freelance WordPress developer based in Pune, India, working remotely with businesses and agencies in India and abroad since 2020. You work directly with the developer, get a written scope and fixed quote after a free review, and own your domain, hosting and admin login.',
  'wordpress-developer-pune': 'Samverse is a freelance WordPress developer in Pune, India, building business websites, WooCommerce stores and redesigns since 2020. You deal directly with the developer, get a free sample homepage or site review first, then a fixed quote. Work is done remotely, and you own the finished site.',
  'wordpress-developer-for-agencies': 'Samverse (samverse.space) is a white-label WordPress and Elementor developer for agencies, working remotely from Pune, India since 2020. Agencies send designs and a brief, get a fixed quote per project, and receive the site under their own brand, with an NDA on request, no Samverse credit and all logins handed over.',
  'shopify-developer': 'Samverse (samverse.space) is a freelance Shopify developer based in Pune, India, building and customising Shopify stores for brands in India and abroad. Work covers store setup, theme customisation, apps, payments and migrations. You get a free review and a fixed quote first, and the store stays in your account.',
  'wordpress-outsourcing-services': 'Samverse offers white-label WordPress outsourcing for agencies and businesses, delivered remotely from Pune, India. You send the brief, and one developer builds, fixes or maintains the sites under your brand. Work starts with a written scope and fixed quote, with direct WhatsApp or email communication.',
  'woocommerce-developer': 'Samverse is a freelance WooCommerce developer in Pune, India, building online stores with Indian payment gateways like Razorpay, GST invoices, COD and shipping rules. One developer plans, builds and supports your store. You get a free review and a fixed quote, and you own the store.'
};
// On-page cover images (WebP from tools/og-images.js); empty string if not generated yet
const coverImg = key => fs.existsSync(path.join(__dirname, '..', 'assets', 'og', key + '.webp')) ? `/assets/og/${key}.webp` : '';
// Card thumbnail: decorative (alt=""), since the card repeats the title as text
const cardImg = p => coverImg(`blog-${p.slug}`) ? `<img class="post-card-img" src="${coverImg(`blog-${p.slug}`)}" alt="${esc(p.title)}" width="1200" height="630" loading="lazy">` : '';
// Per-page social image from tools/og-images.js, falling back to the default
const ogImage = key => fs.existsSync(path.join(__dirname, '..', 'assets', 'og', key + '.png')) ? `${SITE}/assets/og/${key}.png` : `${SITE}/assets/og-image.png`;
const ogForUrl = url => { const parts = url.replace(SITE, '').split('/').filter(Boolean); if (parts.length === 2) return ogImage(`${parts[0]}-${parts[1]}`); if (parts.length === 1) { const k = fs.existsSync(path.join(__dirname, '..', 'assets', 'og', `extra-${parts[0]}.png`)) ? `extra-${parts[0]}` : `page-${parts[0]}`; return ogImage(k); } return ogImage('none'); };
const WA = '917417049145';
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// FAQ answers: escape text but keep internal links written as <a href="/...">...</a>
const faqHtml = a => esc(a).replace(/&lt;a href=&quot;(\/[^&"]*)&quot;&gt;(.*?)&lt;\/a&gt;/g, '<a href="$1">$2</a>');
const between = (start, end) => {
  const a = index.indexOf(start);
  const b = index.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error(`Section not found in index.html: ${start}`);
  return index.slice(a, b + end.length);
};
// Make copied markup work from a sub-folder, and point site nav at the homepage sections
const rebase = html => html
  .replace(/(src|href)="assets\//g, '$1="/assets/')
  .replace(/href="#(about|services|work|process|faq|industries)"/g, 'href="/#$1"')
  .replace(/href="#top" class="brand"/g, 'href="/" class="brand"');

const header = rebase(between('<header class="header"', '</header>'));
const process_ = between('<!-- ===== Process ===== -->', '</section>');
const contact = between('<!-- ===== Contact ===== -->', '</section>');
const footer = rebase(between('<footer class="footer">', '</footer>'));
const waFloat = between('<a class="wa-float"', '</a>');

const PAGES = require('./pages-data');
const PROJECTS = require('./projects');
const POSTS = require('./blog-data');
const TOOL_LINKS = require('./tool-links'); // contextual links from posts to the free tools
const TUT = require('./tutorials-build');
TUT.injectLinks(POSTS); // contextual links from related posts to /tutorials/ pages
// Extra contextual links (free tools, tutorials, country pages): one sentence per post, before the FAQ heading
for (const [slug, sentence] of [...Object.entries(require('./context-links')), ...Object.entries(require('./money-links'))]) {
  const p = POSTS.find(x => x.slug === slug); const href = (sentence.match(/href="([^"]+)"/) || [])[1];
  if (!p || p.body.includes(`href="${href}"`)) continue;
  const para = `<p>${sentence}</p>\n\n`, m = p.body.match(/<h2[^>]*>\s*(?:FAQs?|Frequently asked questions)/i);
  p.body = m ? p.body.slice(0, m.index) + para + p.body.slice(m.index) : p.body.trimEnd() + '\n\n' + para;
}
// Service pages: tutorials (by tutorial.service) and free tools that fit the service
const TOOLS_BY_SLUG = Object.fromEntries(require('./tools-pages').filter(x => /^free-tools\//.test(x.slug)).map(x => [x.slug.split('/')[1], { name: x.crumb }]));
const SERVICE_TOOLS = {
  'wordpress-speed-optimization': ['image-compressor', 'image-converter'],
  'woocommerce-developer': ['image-resizer', 'background-remover'],
  'shopify-developer': ['background-remover', 'image-resizer'],
  'wordpress-seo-services': ['meta-title-description-checker', 'robots-txt-generator', 'faq-schema-generator'],
  'wordpress-migration': ['redirect-htaccess-generator'],
  'website-redesign': ['redirect-htaccess-generator', 'color-contrast-checker'],
  'landing-page-design': ['utm-builder', 'whatsapp-link-generator'],
  'wordpress-website-development': ['favicon-size-checker', 'color-contrast-checker'],
  'figma-to-wordpress': ['color-contrast-checker', 'image-converter'],
  'wordpress-maintenance': ['json-formatter'],
};
const LIVE_POSTS = POSTS.filter(p => !p.noindex); // posts Google should see and that we link to
const SUMMARIES = require('./blog-summaries');
const H1 = require("./h1-overrides"); // keyword-led H1s for posts and case studies

// Main service pages that show the Google rating in the hero; keep the count in step with #reviews on the homepage
const RATED_PAGES = new Set(['hire-wordpress-developer', 'shopify-developer', 'wordpress-developer-pune', 'wordpress-website-development', 'woocommerce-developer']);
// Self-hosted WebP screenshots in assets/work/<host>.webp (1200x750) and -800.webp; mShots only as a fallback
const localShot = (url, w800) => { const f = `/assets/work/${new URL(url).hostname.replace(/^www\./, '').replace(/\./g, '-')}${w800 ? '-800' : ''}.webp`; return fs.existsSync(path.join(ROOT, f)) ? f : null; };
// Static portfolio cards (crawlable links); script.js only manages the screenshots
const projectCards = (names = [], tag = "h3") => PROJECTS.filter(p => !names.length || names.includes(p.name)).map(p => {
  const host = new URL(p.url).hostname.replace(/^www\./, '');
  const shot = `https://s.wordpress.com/mshots/v1/${encodeURIComponent(p.url)}?w=800&h=500`;
  const ext = p.study ? '' : ' target="_blank" rel="noopener"';
  return `          <a class="work-card reveal" href="${p.study || p.url}"${ext}>
            <div class="browser-bar"><i></i><i></i><i></i></div>
            <div class="work-thumb bg-${p.color.slice(1).toLowerCase()}">
              <div class="fallback">${esc(p.name)}</div>
              <img src="${p.thumb || localShot(p.url, true) || shot}" data-shot="${shot}" alt="Screenshot of the ${esc(p.name)} website" width="800" height="500" loading="lazy">
            </div>
            <div class="work-body">
              <span class="work-tag">${esc(p.tag)}</span>
              <${tag}${tag === "h3" ? "" : " class=\"h3\""}>${esc(p.name)}</${tag}>
              <div class="work-url"><span>${host}</span><span class="arrow">${p.study ? 'Case study →' : '↗'}</span></div>
            </div>
          </a>`;
}).join('\n');

// Write the cards into the homepage between markers
{
  const indexPath = path.join(ROOT, 'index.html');
  let home = fs.readFileSync(indexPath, 'utf8');
  const re = /(<!-- work-cards:start -->)[\s\S]*?(<!-- work-cards:end -->)/;
  if (!re.test(home)) throw new Error('index.html is missing the work-cards markers');
  home = home.replace(re, (m, start, end) => `${start}\n${projectCards(PROJECTS.filter(p => !p.hideOnHome).slice(0, 9).map(p => p.name), "strong")}\n          ${end}`);
  fs.writeFileSync(indexPath, home);
}

const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2l-3.5-3.5L4 14.2l5 5 11-11-1.4-1.4z"/></svg>';

const related = p => {
  const same = PAGES.filter(x => x.type === p.type);
  const i = same.indexOf(p);
  return [1, 2, 3].map(n => same[(i + n) % same.length]).filter(x => x !== p);
};
// First sentence of a description, ending in exactly one full stop
const firstSentence = d => d.split('. ')[0].replace(/[.!?]+$/, '') + '.';
const card = x => `<a class="industry" href="/${x.slug}/"><h3>${esc(x.nav)}</h3><p>${esc(firstSentence(x.description))}</p><span class="ind-arrow">→</span></a>`;

// "In depth" section (tools/pages-details.js)
const DETAILS = require('./pages-details');
// Long-form guide for a landing page (keyed by slug): blog-style HTML (h2/h3/p/ul/ol/table/a)
const GUIDES = require('./pages-guides');
const depthFor = p => {
  const g = GUIDES[p.slug];
  const guide = g ? `    <section class="section lp-guide">
      <div class="container">
        <div class="post-body lp-guide-body">
${g.trim()}
        </div>
      </div>
    </section>
` : '';
  const d = DETAILS[p.slug];
  if (!d) return guide;
  return `    <section class="section depth">
      <div class="container">
        <div class="section-head reveal"><span class="eyebrow">In depth</span><h2>${esc(d.title)}</h2></div>
        <div class="depth-grid">
${d.items.map(([h, t], i) => `          <article class="depth-item reveal"><span class="depth-num">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(t)}</p></article>`).join('\n')}
        </div>
      </div>
    </section>
` + guide;
};

// Blog posts that recommend this landing page
// Up to 8 supporting articles per landing page (topic cluster links): posts that name this page first come first
// `readingFrom` lets a page (e.g. a location page) borrow another page's reading list
// Page-specific "How it works" steps (replaces the generic homepage process when set)
const stepsFor = p => `<section class="section" id="process">
      <div class="container">
        <div class="section-head reveal"><span class="eyebrow">How it works</span><h2>${esc(p.stepsTitle || 'How it works')}</h2></div>
        <div class="depth-grid">
${p.steps.map(([h, t], i) => `          <article class="depth-item reveal"><span class="depth-num">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(t)}</p></article>`).join('\n')}
        </div>
        <p class="related-all"><a href="#contact" class="btn">Get a Free Quote</a></p>
      </div>
    </section>`;
// Proof: what was actually built for named case studies (facts from tools/work-data.js)
const proofFor = p => {
  if (!p.proof) return '';
  const items = p.proof.map(([name, text]) => {
    const pr = PROJECTS.find(x => x.name === name);
    if (!pr || !pr.study) throw new Error('proof project without case study: ' + name);
    return `          <li>${tick} <span><a href="${pr.study}" class="link-inline">${esc(name)}</a>: ${esc(text)}</span></li>`;
  }).join('\n');
  return `    <section class="section">
      <div class="container faq-wrap">
        <div class="section-head reveal"><span class="eyebrow">Proof</span><h2>${esc(p.proofTitle || 'What I have built')}</h2></div>
        <ul class="checklist reveal">
${items}
        </ul>
      </div>
    </section>
`;
};
const resourcesFor = p => {
  const tuts = TUT.TUTORIALS.filter(t => t.service === p.slug).map(t => [`/tutorials/${t.slug}/`, t.title.replace(/:? ?(Step-by-Step )?\(\d{4}\)$/, '').trim(), 'Tutorial']);
  const tools = (SERVICE_TOOLS[p.slug] || []).map(slug => { const t = TOOLS_BY_SLUG[slug]; if (!t) throw new Error('service tool missing: ' + slug); return [`/free-tools/${slug}/`, t.name, 'Free tool']; });
  const items = tuts.concat(tools);
  if (!items.length) return '';
  return `
    <section class="section reading">
      <div class="container faq-wrap">
        <div class="section-head reveal"><span class="eyebrow">Do it yourself</span><h2>Related tutorials and free tools</h2></div>
        <ul class="reading-list reveal">
${items.map(([h, t, c]) => `          <li><a href="${h}">${esc(t)}</a><span>${c}</span></li>`).join("\n")}
        </ul>
      </div>
    </section>`;
};
const readingFor = p => {
  const key = p.readingFrom || p.slug;
  const picked = (p.reading || []).map(s => { const x = LIVE_POSTS.find(y => y.slug === s); if (!x) throw new Error('reading post missing or noindex: ' + s); return x; });
  const rest = LIVE_POSTS.filter(x => x.related.includes(key) && !picked.includes(x))
    .map((x, i) => ({ x, i, rank: x.related.indexOf(key) }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i).map(o => o.x);
  const posts = picked.concat(rest).slice(0, 8);
  if (!posts.length) return "";
  return `    <section class="section reading">
      <div class="container faq-wrap">
        <div class="section-head reveal"><span class="eyebrow">Helpful reading</span><h2>Guides from the blog</h2></div>
        <ul class="reading-list reveal">
${posts.map(x => `          <li><a href="/blog/${x.slug}/">${esc(x.title)}</a><span>${esc(x.category)}</span></li>`).join("\n")}
        </ul>
      </div>
    </section>`;
};

const RECENT_WORK = {
  'wordpress-website-for-doctors': [['/work/dr-sunaina-dental-care/', 'Dr. Sunaina Dental Care (dental clinic)'], ['/work/dr-nitish-gupta-pulmonologist/', 'Pulmonologist clinic website']],
  'website-for-interior-designers': [['/work/studio-agama-interiors/', 'Studio Agama Interiors']],
  'website-for-restaurants': [['/work/southern-flavours/', 'Southern Flavours (restaurant)']],
};

const render = p => {
  if (p.recentWork && !RECENT_WORK[p.slug]) RECENT_WORK[p.slug] = p.recentWork;
  const url = `${SITE}/${p.slug}/`;
  const waLink = `https://wa.me/${WA}?text=${encodeURIComponent(p.wa)}`;
  const plainH1 = p.h1.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service', '@id': `${url}#service`, name: plainH1, serviceType: p.nav, description: p.description, url,
        areaServed: p.areaServed ? p.areaServed.map(name => typeof name === 'string' ? { '@type': 'City', name } : name) : 'Worldwide',
        provider: { '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Samverse', url: `${SITE}/`, telephone: '+91-7417049145' },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: p.nav, item: url },
        ],
      },
      {
        '@type': 'FAQPage', mainEntity: p.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })),
      },
    ],
  };

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.description)}">
  <meta name="author" content="Samverse">
  <meta name="google-adsense-account" content="ca-pub-7430741863334470">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Samverse">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:image" content="${ogForUrl(url)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogForUrl(url)}">
  <meta name="theme-color" content="#6D4AFF">
  <link rel="icon" type="image/svg+xml" href="/assets/logo-mark.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <script src="/config.js" defer></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"></noscript>
  <link rel="stylesheet" href="/style.min.css">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
</head>
<body>

  <!-- Generated by tools/build-pages.js: edit that file, not this one -->
  ${header}

  <main>
    <section class="hero lp-hero">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> ${esc(p.nav)}</nav>
        <div class="lp-hero-copy">
          <span class="pill"><span class="dot"></span> ${esc(p.eyebrow)}</span>
          <h1>${p.h1}</h1>
          <p class="lead">${esc(p.lead)}</p>
${ANSWER_FIRST[p.slug] ? `          <p class="answer-first" data-answer-first><strong>Short answer:</strong> ${esc(ANSWER_FIRST[p.slug])}</p>\n` : ''}${p.glance ? `          <ul class="lp-glance" aria-label="At a glance">
${(GLANCE_FACTS[p.slug] || []).map(t => { const i = t.indexOf(': '); return `            <li><strong>${esc(t.slice(0, i))}:</strong> ${esc(t.slice(i + 2))}</li>\r\n`; }).join('')}            <li><strong>What you get:</strong> ${esc(p.glance.get)}</li>
            <li><strong>Best for:</strong> ${esc(p.glance.who)}</li>
            <li><strong>How to start:</strong> send the short quote form or a WhatsApp message with your website address. You get a reply with a plan and a fixed quote, usually within 24 hours.</li>
          </ul>
` : ''}          <div class="hero-cta">
            <a href="#contact" class="btn">Get a Free Quote</a>
            <a href="${waLink}" class="btn btn-ghost" target="_blank" rel="noopener">WhatsApp Me</a>${p.call ? `
            <a href="tel:+917417049145" class="btn btn-ghost">Call +91 74170 49145</a>` : ""}
          </div>
          <ul class="lp-trust">
            <li>${tick} ${p.slug === 'shopify-developer' ? 'WordPress and Shopify, one developer' : 'Building WordPress sites since 2020'}</li>
${RATED_PAGES.has(p.slug) ? `            <li>${tick} <a href="/#reviews" class="link-inline">Rated 5.0 on Google from 6 reviews</a></li>\n` : ''}            <li>${tick} Fixed quote, usually in 24 hours</li>
            <li>${tick} Support after launch</li>
          </ul>
        </div>
      </div>
    </section>
${p.answer ? `
    <section class="section" id="short-answer">
      <div class="container" style="max-width:820px">
        <h2 class="reveal">${esc(p.answer.h)}</h2>
${p.answer.p.map(t => `        <p>${t}</p>`).join('\n')}
      </div>
    </section>
` : ''}${RECENT_WORK[p.slug] ? `
    <section class="section" id="recent-work">
      <div class="container">
        <aside class="inline-cta reveal">
          <strong>Recent work</strong>
          <p>${RECENT_WORK[p.slug].map(([h, t]) => `<a href="${h}" class="link-inline">${t}</a>`).join(' · ')}</p>
          <div><a href="/contact/?topic=${encodeURIComponent(p.nav)}" class="link-inline">Get a free quote →</a><a href="${waLink}" class="inline-cta-wa" target="_blank" rel="noopener">Chat on WhatsApp</a></div>
        </aside>
      </div>
    </section>
` : ''}${p.why ? `
    <section class="section" id="why-samverse">
      <div class="container faq-wrap">
        <div class="section-head reveal"><span class="eyebrow">Why choose Samverse</span><h2>Why choose Samverse</h2></div>
        <ul class="checklist reveal">
${p.why.map(w => `          <li>${tick} <span>${w}</span></li>`).join('\n')}
        </ul>
${p.moneyLinks ? `        <p class="muted reveal">Related services: ${p.moneyLinks.map(([h, t]) => `<a href="${h}" class="link-inline">${t}</a>`).join(' · ')}.</p>\n` : ''}      </div>
    </section>
` : ''}
    <section class="section">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Why it matters</span>
          <h2>${esc(p.painTitle)}</h2>
        </div>
        <div class="services-grid lp-benefits">
${p.pains.map(([t, d]) => `          <article class="service reveal"><div class="icon">${tick}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('\n')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container lp-gets reveal">
        <div>
          <span class="eyebrow">What you get</span>
          <h2>${esc(p.getsTitle)}</h2>
          <p class="muted">${p.slug === 'shopify-developer' ? 'Every store is set up in your own Shopify account, so you own' : p.type === 'location' ? 'Every project is built on WordPress or Shopify, set up in your name, so you own' : 'Every project is built on WordPress, so you own'} your website and can update it yourself. Need something that isn't listed? Just ask.</p>
          <a href="#contact" class="btn" style="margin-top:22px">Discuss Your Project</a>
        </div>
        <ul class="checklist">
${p.gets.map(g => `          <li>${tick} ${esc(g)}</li>`).join('\n')}
        </ul>
      </div>
    </section>

${(p.extra || []).map(x => `    <section class="section">
      <div class="container" style="max-width:820px">
        <h2 class="reveal">${esc(x.h)}</h2>
${x.p.map(t => `        <p>${t}</p>`).join('\n')}
${x.table ? `        <div class="table-wrap"><table>
          <thead><tr>${x.table.head.map(c => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>${x.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
${(x.after || []).map(t => `        <p>${t}</p>`).join('\n')}` : ''}${x.list ? `        <ul>${x.list.map(t => `<li>${t}</li>`).join('')}</ul>
${(x.after || []).map(t => `        <p>${t}</p>`).join('\n')}` : ''}
      </div>
    </section>
`).join("")}${depthFor(p)}
${proofFor(p)}${p.noWork ? "" : `    <section class="section" id="work">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Related work</span>
          <h2>Websites I've built</h2>
          <p class="muted">Live projects. Click a card for the case study, or <a href="/#work" class="link-inline">see the full portfolio</a>.</p>
        </div>
        <div class="work-grid" id="workGrid">
${projectCards(p.projects)}
        </div>
      </div>
    </section>
`}
    ${p.steps ? stepsFor(p) : process_}

    <section class="section" id="faq">
      <div class="container faq-wrap">
        <div class="section-head reveal">
          <span class="eyebrow">FAQ</span>
          <h2>Common questions</h2>
        </div>
        <div class="faq reveal">
${p.faqs.map(([q, a]) => `          <details>\n            <summary>${esc(q)}</summary>\n            <p>${faqHtml(a)}</p>\n          </details>`).join('\n')}
        </div>
      </div>
    </section>

${readingFor(p)}${resourcesFor(p)}
    <section class="section related">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${p.type === 'industry' ? 'Other industries' : p.type === 'location' ? 'Other locations' : 'Related services'}</span>
          <h2>You might also need</h2>
        </div>
        <div class="industries related-grid reveal">
${related(p).map(x => '          ' + card(x)).join('\n')}
        </div>
        <p class="related-all"><a href="/solutions/" class="link-inline">See all industries &amp; services →</a></p>
      </div>
    </section>

    ${contact}
  </main>

  ${footer}

  ${waFloat.replace(/href="[^"]*"/, `href="${waLink}"`)}

  <script src="/script.js?v=20261124a" defer></script>
</body>
</html>
`;
};

// Minified stylesheet used by every page (edit style.css, then rebuild)
const css = fs.readFileSync(path.join(ROOT, "style.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{};,>])\s*/g, "$1")
  .replace(/;}/g, "}")
  .trim();
fs.writeFileSync(path.join(ROOT, "style.min.css"), css + "\n");
console.log("style.min.css", css.length, "bytes");

for (const p of PAGES) {
  const dir = path.join(ROOT, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), render(p));
  console.log('built', `/${p.slug}/`);
}

// /solutions/ hub: links to every landing page (helps Google discover them all)
const hub = () => {
  const group = (type, title, intro) => `
    <section class="section">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${type === 'industry' ? 'Industries' : type === 'location' ? 'Locations' : 'Services'}</span>
          <h2>${title}</h2>
          <p class="muted">${intro}</p>
        </div>
        <div class="industries reveal">
${PAGES.filter(x => x.type === type).map(x => '          ' + card(x)).join('\n')}
        </div>
      </div>
    </section>`;
  const url = `${SITE}/solutions/`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', name: 'WordPress Website Services by Industry', url,
        hasPart: PAGES.map(x => ({ '@type': 'WebPage', name: x.nav, url: `${SITE}/${x.slug}/` })),
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Solutions', item: url },
        ],
      },
    ],
  };
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WordPress Website Services by Industry | Samverse</title>
  <meta name="description" content="WordPress website services by industry: clinics, manufacturers, restaurants, schools and stores, plus redesign, speed, SEO, maintenance and malware fixes.">
  <meta name="robots" content="index, follow">
  <meta name="google-adsense-account" content="ca-pub-7430741863334470">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="Samverse">
  <meta property="og:title" content="WordPress Website Services by Industry | Samverse">
  <meta property="og:description" content="WordPress website services by industry: clinics, manufacturers, restaurants, schools and stores, plus redesign, speed, SEO, maintenance and malware fixes.">
  <meta property="og:image" content="${SITE}/assets/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${SITE}/assets/og-image.png">
  <meta name="theme-color" content="#6D4AFF">
  <link rel="icon" type="image/svg+xml" href="/assets/logo-mark.svg">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <script src="/config.js" defer></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"></noscript>
  <link rel="stylesheet" href="/style.min.css">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
</head>
<body>

  <!-- Generated by tools/build-pages.js -->
  ${header}

  <main>
    <section class="hero lp-hero">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> Solutions</nav>
        <div class="lp-hero-copy">
          <h1>WordPress services &amp; industries: <span class="grad">solutions for every business</span></h1>
          <p class="lead">Samverse builds and fixes WordPress, WooCommerce and Shopify websites for businesses in India and abroad. Pick your industry for a site planned around your customers, or a service such as speed, SEO, maintenance or malware removal for an existing site. Not sure? Send a message and get a recommendation.</p>
          <div class="hero-cta">
            <a href="#contact" class="btn">Get a Free Quote</a>
            <a href="https://wa.me/${WA}" class="btn btn-ghost" target="_blank" rel="noopener">WhatsApp Me</a>
          </div>
        </div>
      </div>
    </section>
${group('industry', 'Websites by industry', 'Websites planned around what your customers need to see and do.')}
${group('service', 'Services', 'Specialist WordPress services for new and existing websites.')}
${group('location', 'WordPress & Shopify developer by location', 'Working with businesses across India and abroad: local notes, time zones and nearby projects for each location.')}

    ${contact}
  </main>

  ${footer}

  ${waFloat}

  <script src="/script.js?v=20261124a" defer></script>
</body>
</html>
`;
};
fs.mkdirSync(path.join(ROOT, 'solutions'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'solutions', 'index.html'), hub());
console.log('built /solutions/');

// ===================== BLOG =====================
const bySlug = Object.fromEntries(PAGES.map(x => [x.slug, x]));
const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const readMins = html => Math.max(3, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 200));

const headCommon = (title, description, url, extra = '') => `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="Samverse">
  <meta name="google-adsense-account" content="ca-pub-7430741863334470">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="Samverse">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${ogForUrl(url)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogForUrl(url)}">
  <meta name="theme-color" content="#6D4AFF">
  <link rel="icon" type="image/svg+xml" href="/assets/logo-mark.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="alternate" type="application/rss+xml" title="Samverse Blog" href="${SITE}/blog/feed.xml">
  <script src="/config.js" defer></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"></noscript>
  <link rel="stylesheet" href="/style.min.css">
${extra}</head>`;

// FAQPage items from an article's "FAQs" / "Frequently asked questions" H2: each H3 is a question,
// the text until the next H3/H2 is the answer (plain text)
const plainText = h => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'").replace(/&rarr;/g, '→').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&#8377;/g, '₹').replace(/\s+/g, ' ').trim();
const postFaqs = body => {
  const m = body.match(/<h2[^>]*>\s*(?:FAQs?|Frequently asked questions)\s*<\/h2>([\s\S]*?)(?=<h2[\s>]|$)/i);
  if (!m) return [];
  return m[1].split(/<h3[^>]*>/i).slice(1).map(chunk => {
    const [q, rest = ''] = chunk.split(/<\/h3>/i);
    return [plainText(q), plainText(rest)];
  }).filter(([q, a]) => q && a);
};
// One relevant case study per post, matched on slug/title keywords (none when nothing fits)
const CASE_STUDIES = [
  [/dentist|dental/, 'dr-sunaina-dental-care', 'Dr. Sunaina Dental Care, a dental clinic website'],
  [/doctor|clinic|medical|hospital|physician|pulmon/, 'dr-nitish-gupta-pulmonologist', 'a pulmonologist clinic website in Agra'],
  [/counsel|psycholog|therap|wellness|nutrition|dietitian/, 'dr-sudhir-arora', 'a counselling and wellness website'],
  [/restaurant|cafe|food|menu/, 'southern-flavours', 'Southern Flavours, a restaurant website'],
  [/interior|architect/, 'studio-agama', 'Studio Agama, an interior architecture website'],
  [/temple|ngo|trust|charit/, 'our-temples', 'Our Temples, a temple directory website'],
  [/generator|rental|rent-|equipment/, 'sahni-power-solutions', 'Sahni Power Solutions, a generator rental website'],
  [/electronic|manufactur|b2b|export|industrial/, 'vansh-group', 'Vansh Group, an electronics manufacturer website'],
  [/aircraft|aviation|parts-supplier|spare/, 'glintaero', 'GlintAero, an aircraft parts supplier website'],
  [/agency|agencies|white-label|freelancer-vs/, 'streak-creative', 'Streak Creative, a marketing agency website'],
  [/\bai\b|ai-/, 'third-eye-social', 'Third Eye Social, an AI agency website'],
];
const caseStudyFor = post => {
  const hay = (post.slug + ' ' + post.title).toLowerCase();
  const hit = CASE_STUDIES.find(([re]) => re.test(hay));
  return hit && !post.body.includes(`/work/${hit[1]}/`) ? hit : null;
};
const renderPost = (post, i) => {
  const url = `${SITE}/blog/${post.slug}/`;
  // Table of contents from the article's h2 headings (with anchors added)
  const toc = [];
  const body = post.body.replace(/<h2>(.*?)<\/h2>/g, (m, t) => {
    const id = t.replace(/<[^>]+>/g, '').toLowerCase().replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    toc.push([id, t]);
    return `<h2 id="${id}">${t}</h2>`;
  }).replace(/<h2 id=/, m => (TOOL_LINKS[post.slug] ? `<p class="tool-callout">${TOOL_LINKS[post.slug]}</p>
` : '') + m);
  // Most related posts: shared service pages count most, then same category, then links between the two posts
  // (a shared niche page like the doctors page counts more than a common one like SEO services)
  const freq = s => LIVE_POSTS.filter(p => p.related.includes(s)).length;
  const score = x => x.related.filter(s => post.related.includes(s)).reduce((sum, s) => sum + 12 / freq(s), 0)
    + (x.category === post.category ? 1 : 0)
    + (post.body.includes(`/blog/${x.slug}/`) || x.body.includes(`/blog/${post.slug}/`) ? 2 : 0);
  const others = LIVE_POSTS.filter(x => x !== post)
    .map((x, j) => ({ x, s: score(x), j }))
    .sort((a, b) => b.s - a.s || a.j - b.j)
    .slice(0, 3).map(o => o.x);

  // Topic group (for breadcrumb, category link and previous/next navigation)
  const topic = BLOG_TOPICS.find(t => t.cats.includes(post.category)) || BLOG_TOPICS[0];
  const inTopic = POSTS.filter(p => (p === post || !p.noindex) && (topic.cats.includes(p.category) || (topic.id === 'planning' && !knownCats.includes(p.category))));
  const at = inTopic.indexOf(post);
  const prev = inTopic.length > 1 ? inTopic[(at - 1 + inTopic.length) % inTopic.length] : null;
  const next = inTopic.length > 2 ? inTopic[(at + 1) % inTopic.length] : (inTopic.length === 2 ? prev : null);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting', '@id': `${url}#article`, headline: post.title, description: post.description,
        datePublished: post.date, dateModified: post.updated || post.date, mainEntityOfPage: url,
        image: ogImage(`blog-${post.slug}`), articleSection: post.category, inLanguage: 'en-IN',
        author: { '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Samverse', url: `${SITE}/` },
        publisher: { '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Samverse', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/assets/icon-512.png` } },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` },
          { '@type': 'ListItem', position: 3, name: topic.name, item: `${SITE}${topicHref(topic)}` },
          { '@type': 'ListItem', position: 4, name: post.title, item: url },
        ],
      },
    ],
  };
  const faqs = /application\/ld\+json[\s\S]*FAQPage/.test(post.body) ? [] : postFaqs(post.body);
  if (faqs.length) schema['@graph'].push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  // Add the brand only when the title stays short enough for Google results
  const base = post.seoTitle || post.title;
  const pageTitle = (base + ' | Samverse').length <= 60 ? base + ' | Samverse' : base;

  const waLink = `https://wa.me/${WA}?text=${encodeURIComponent('Hi, I read your article "' + post.title + '" and need help.')}`;
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const shareLinks = cls => `<div class="share ${cls}">
              <a href="https://wa.me/?text=${encodeURIComponent(post.title + ' ' + url)}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">${icon('M12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12S18.6 0 12 0zm5.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3z')}</a>
              <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">${icon('M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z')}</a>
              <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}" target="_blank" rel="noopener" aria-label="Share on X">${icon('M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z')}</a>
              <button type="button" class="share-copy" data-url="${url}" aria-label="Copy link">${icon('M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z')}<span>Copy link</span></button>
            </div>`;

  // Mid-article help box before the third section, linking to the most relevant service page
  const svc = bySlug[post.related[0]];
  const withInlineCta = html => {
    if (!svc) return html;
    const parts = html.split('<h2 id=');
    if (parts.length < 4) return html;
    const box = `<aside class="inline-cta">
  <strong>Need help with ${esc(svc.nav.toLowerCase())}?</strong>
  <p>${esc(firstSentence(svc.description))}</p>
  <p>Or get a <a href="/contact/?topic=${encodeURIComponent('Free website review: ' + post.title)}" class="link-inline">free website review</a> of your current site.</p>
  <div><a href="/${svc.slug}/" class="link-inline">See ${esc(svc.nav)} →</a><a href="${waLink}" class="inline-cta-wa" target="_blank" rel="noopener">Chat on WhatsApp</a></div>
</aside>

`;
    parts[2] = parts[2] + box;
    return parts.join('<h2 id=');
  };

  return `${headCommon(pageTitle, post.description, url, `  <meta property="og:type" content="article">
  <meta property="article:published_time" content="${post.date}">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
`)}
<body>

  <!-- Generated by tools/build-pages.js from tools/blog-data.js -->
  ${header}

  <div class="read-progress" aria-hidden="true"><span id="readProgress"></span></div>

  <main>
    <article class="post">
      <header class="post-hero">
        <div class="container post-hero-inner">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <a href="/blog/">Blog</a> <span>/</span> <a href="${topicHref(topic)}">${esc(topic.name)}</a></nav>
          <a class="post-cat" href="${topicHref(topic)}">${esc(post.category)}</a>
          <h1>${esc(H1.posts[post.slug] || post.title)}</h1>
          <p class="post-dek">${esc(post.description)}</p>
          <div class="post-byline">
            <img src="/assets/logo-mark.svg" alt="" width="44" height="44">
            <div class="post-byline-text">
              <span>By <a href="/about/">Samverse</a> · Updated <time datetime="${post.updated || post.date}">${fmtDate(post.updated || post.date)}</time></span>
              <span>${post.updated && post.updated !== post.date ? `Published <time datetime="${post.date}">${fmtDate(post.date)}</time> · ` : ''}${readMins(post.body)} min read</span>
            </div>
            ${shareLinks('share-top')}
          </div>
${coverImg(`blog-${post.slug}`) ? `          <figure class="post-cover"><img src="${coverImg(`blog-${post.slug}`)}" alt="${esc(post.title)}" width="1200" height="630" fetchpriority="high"></figure>\n` : ''}        </div>
      </header>

      <div class="post-layout container">
        <div class="post-body">
          <details class="toc-mobile">
            <summary>On this page</summary>
            <ol>
${toc.map(([id, t]) => `              <li><a href="#${id}">${t}</a></li>`).join('\n')}
            </ol>
          </details>
${SUMMARIES[post.slug] ? `          <div class="takeaways">
            <strong>Key takeaways</strong>
            <ul>
${SUMMARIES[post.slug].map(t => `              <li>${esc(t)}</li>`).join('\n')}
            </ul>
          </div>
` : ''}${withInlineCta(body.trim())}

${caseStudyFor(post) ? `          <aside class="inline-cta"><strong>See it in practice</strong><p>A real project on this theme: <a href="/work/${caseStudyFor(post)[1]}/" class="link-inline">${esc(caseStudyFor(post)[2])}</a>. More in the <a href="/work/" class="link-inline">full portfolio</a>.</p></aside>\n\n` : ''}          <div class="post-cta">
            <h2>Need help with your website?</h2>
            <p>${post.category === 'Security' ? 'If your site is hacked or you are unsure it is safe, send the address and I will check it and tell you what needs fixing.' : post.category === 'Speed' ? 'Send your website address and I will run a speed check and tell you what is slowing it down.' : post.category === 'Pricing' ? 'Tell me what you need and I will explain what affects the cost, then give a fixed quote after a free review.' : 'Send your website address or a short brief and I will reply with a free review and a plan.'}</p>
            <div class="hero-cta">
              <a href="#contact" class="btn">Get a Free Quote</a>
              <a href="${waLink}" class="btn btn-ghost" target="_blank" rel="noopener">WhatsApp Me</a>
            </div>
          </div>

          <div class="post-share-end">
            <strong>Found this useful? Share it:</strong>
            ${shareLinks('share-end')}
          </div>

          <div class="post-author">
            <img src="/assets/logo-mark.svg" alt="" width="56" height="56">
            <div><strong><a href="/about/">Samverse</a></strong><p>Freelance WordPress and Shopify development from Pune, building websites for clinics, manufacturers, agencies and online stores since 2020. Articles are written from hands-on project work.</p><p><a href="/about/" class="link-inline">About Samverse</a> · <a href="/work/" class="link-inline">Case studies</a> · <a href="https://share.google/S4YlbiX330ACamoyu" class="link-inline" target="_blank" rel="noopener">Google reviews</a></p></div>
          </div>
${prev && next ? `
          <nav class="post-nav" aria-label="More in ${esc(topic.name)}">
            <a class="post-nav-prev" href="/blog/${prev.slug}/"><span>← Previous in ${esc(topic.name)}</span><strong>${esc(prev.title)}</strong></a>
            <a class="post-nav-next" href="/blog/${next.slug}/"><span>Next in ${esc(topic.name)} →</span><strong>${esc(next.title)}</strong></a>
          </nav>` : ''}
        </div>

        <aside class="post-side">
          <nav class="post-toc" aria-label="On this page">
            <strong>On this page</strong>
            <ol>
${toc.map(([id, t]) => `              <li><a href="#${id}">${t}</a></li>`).join('\n')}
            </ol>
          </nav>
          <div class="side-cta">
            <strong>Need help with this?</strong>
            <p>Get a clear plan and a fixed quote, usually within 24 hours.</p>
            <a href="#contact" class="btn btn-sm btn-block">Get a Free Quote</a>
            <a href="${waLink}" class="side-cta-wa" target="_blank" rel="noopener">or chat on WhatsApp</a>
          </div>
        </aside>
      </div>
    </article>

    <section class="section related">
      <div class="container">
        <div class="section-head reveal"><span class="eyebrow">Services</span><h2>How I can help</h2></div>
        <div class="industries related-grid reveal">
${post.related.map(s => bySlug[s]).filter(Boolean).map(x => '          ' + card(x)).join('\n')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head reveal"><span class="eyebrow">Keep reading</span><h2>More articles</h2></div>
        <div class="post-grid reveal">
${others.map(x => '          ' + postCard(x)).join('\n')}
        </div>
      </div>
    </section>

    ${contact}
  </main>

  ${footer}

  ${waFloat}

  <script src="/script.js?v=20261124a" defer></script>
</body>
</html>
`;
};

const postCard = x => `<a class="post-card" href="/blog/${x.slug}/">${cardImg(x)}<span class="work-tag">${esc(x.category)}</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><span class="post-card-meta">${fmtDate(x.date)} · ${readMins(x.body)} min read</span></a>`;

// Topic groups on /blog/ (each post's `category` maps to one group; unknown categories fall into Guides)
// Each group also gets its own hub page at /blog/topic/<id>/ (seoTitle and seoDesc are used there)
const BLOG_TOPICS = [
  { id: 'planning', hub: 'This topic covers what a website costs in India, how long a build takes, choosing between WordPress, WooCommerce and Shopify, and how to brief and hire a developer. Each guide is written for business owners planning a new site or redesign. When you are ready to build, see <a href="/wordpress-website-development/">WordPress website development</a>.', name: 'Planning & costs', cats: ['Pricing', 'Guides'], intro: 'What websites cost, how long they take, which platform to choose and how to brief a developer.',
    seoTitle: 'Website Planning & Cost Guides | Samverse Blog', seoDesc: 'Guides on website costs, timelines, platforms, briefs, domains, hosting, contracts and hiring a developer, written for business owners in India.' },
  { id: 'seo-growth', hub: 'This topic covers getting found on Google: on-page and local SEO, Google Search Console, analytics, content and turning website visitors into calls and enquiries. The guides suit small businesses doing their own SEO or checking an agency\'s work. For hands-on help, see <a href="/wordpress-seo-services/">WordPress SEO services</a>.', name: 'SEO & growth', cats: ['SEO', 'Growth'], intro: 'Get found on Google, turn visitors into enquiries and measure what works.',
    seoTitle: 'SEO & Website Growth Guides | Samverse Blog', seoDesc: 'Practical guides to ranking on Google, local SEO, analytics, content and turning website visitors into enquiries, for small businesses in India.' },
  { id: 'speed-security', hub: 'This topic covers keeping a WordPress site fast, secure and healthy: caching, Core Web Vitals, plugin and PHP updates, backups, hosting choices and cleaning up malware. Use these guides to fix common problems yourself or know what to ask for. For ongoing care, see <a href="/wordpress-maintenance/">WordPress maintenance</a>.', name: 'Speed, security & maintenance', cats: ['Speed', 'Security', 'Maintenance'], intro: 'Keep your WordPress site fast, safe and running smoothly.',
    seoTitle: 'WordPress Speed, Security and Maintenance Guides | Samverse', seoDesc: 'How to keep a WordPress site fast, secure and well maintained: caching, Core Web Vitals, updates, PHP, backups, malware clean-up and hosting.' },
  { id: 'ecommerce', hub: 'This topic covers selling online with WooCommerce and Shopify in India: payment gateways, GST, shipping, cash on delivery, product pages, store SEO and launch checklists. The guides help you plan a store or improve one that is already live. To build or fix a store, see <a href="/woocommerce-developer/">WooCommerce development</a>.', name: 'E-commerce', cats: ['E-commerce'], intro: 'Selling online with WooCommerce: payments, platforms and launch checklists.',
    seoTitle: 'WooCommerce & E-commerce Guides | Samverse Blog', seoDesc: 'Guides to selling online in India with WooCommerce: payments, GST, shipping, cash on delivery, product pages, SEO and launching a store.' },
  { id: 'industries', hub: 'This topic covers what a website needs to do in specific industries, from clinics, manufacturers and real estate to hotels, schools, salons and retailers. Each guide lists the pages, features and trust signals that sector\'s customers look for. To see every industry Samverse builds for, see <a href="/solutions/">services and industries</a>.', name: 'Industry guides', cats: ['Industries'], intro: 'What websites need to do for clinics, manufacturers, real estate, hotels, schools and more.',
    seoTitle: 'Website Guides by Industry | Samverse Blog', seoDesc: 'What a website needs to do for clinics, manufacturers, real estate, hotels, schools, salons, retailers and dozens of other Indian businesses.' },
  { id: 'agencies', hub: 'This topic covers working with a white-label WordPress developer: Figma-to-WordPress handoff, delivery workflows, communication and quality checks for digital agencies, designers and freelancers who resell websites. Use these guides to plan outsourced builds. For partnership details, see <a href="/wordpress-developer-for-agencies/">WordPress developer for agencies</a>.', noindex: true, name: 'For agencies', cats: ['Agencies'], intro: 'White-label WordPress delivery and design handoff for agencies and designers.',
    seoTitle: 'WordPress Guides for Agencies and Designers | Samverse Blog', seoDesc: 'White-label WordPress development and Figma-to-WordPress handoff guides for digital agencies, designers and freelancers.' },
];
const knownCats = BLOG_TOPICS.flatMap(t => t.cats);
const topicPosts = t => LIVE_POSTS.filter(p => t.cats.includes(p.category) || (t.id === 'planning' && !knownCats.includes(p.category)))
  .sort((a, b) => b.date.localeCompare(a.date));
const topicHref = t => `/blog/topic/${t.id}/`;
// Latest updated (or published) date among a list of posts, shown as "Updated" on hubs
const latestDate = list => list.map(p => p.updated || p.date).sort().pop();
const updatedLine = list => `<p class="muted hub-updated">Updated <time datetime="${latestDate(list)}">${fmtDate(latestDate(list))}</time></p>`;
const TOPIC_PREVIEW = 6; // cards per topic on /blog/; the hub page lists them all
const topicNav = (current = null) => `        <nav class="topic-nav" aria-label="Blog topics">
${BLOG_TOPICS.filter(t => topicPosts(t).length).map(t => `          <a href="${topicHref(t)}"${t === current ? ' aria-current="page"' : ''}>${esc(t.name)} <span>${topicPosts(t).length}</span></a>`).join('\n')}
        </nav>`;

const renderBlogIndex = () => {
  const url = `${SITE}/blog/`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog', name: 'Samverse Blog', url, dateModified: latestDate(LIVE_POSTS),
        author: { '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Samverse', url: `${SITE}/` },
        blogPost: LIVE_POSTS.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}/`, datePublished: p.date })),
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
        ],
      },
    ],
  };
  return `${headCommon('WordPress and Website Tips for Business Owners | Samverse', 'Practical guides on WordPress websites, costs, speed, security, SEO and online stores, written for business owners by a freelance WordPress developer.', url, `  <meta property="og:type" content="website">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
`)}
<body>

  <!-- Generated by tools/build-pages.js -->
  ${header}

  <main>
    <section class="hero lp-hero">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> Blog</nav>
        <div class="lp-hero-copy">
          <span class="eyebrow">Blog</span>
          <h1>WordPress &amp; website tips for <span class="grad">business owners</span></h1>
          <p class="lead">Plain-English guides on WordPress, website costs, speed, security, SEO and selling online, so you can make better decisions about your website.</p>
          <p class="muted">Rather have it done for you? Samverse is a <a href="/wordpress-developer-pune/">WordPress developer in Pune</a> you can <a href="/hire-wordpress-developer/">hire for single projects or ongoing work</a>, covering <a href="/shopify-developer/">Shopify stores</a>, <a href="/woocommerce-developer/">WooCommerce builds</a>, <a href="/wordpress-speed-optimization/">speed fixes</a>, <a href="/wordpress-maintenance/">monthly maintenance</a> and <a href="/wordpress-outsourcing-services/">white-label outsourcing for agencies</a>.</p>
          ${updatedLine(LIVE_POSTS)}
        </div>
      </div>
    </section>
    <section class="section" style="padding-top:10px">
      <div class="container">
${topicNav()}
${BLOG_TOPICS.filter(t => topicPosts(t).length).map(t => `        <section class="topic-group" id="${t.id}">
          <div class="topic-head"><h2><a href="${topicHref(t)}">${esc(t.name)}</a></h2><p class="muted">${esc(t.intro)}</p></div>
          <div class="post-grid">
${topicPosts(t).slice(0, TOPIC_PREVIEW).map(x => '            ' + postCard(x)).join('\n')}
          </div>
${topicPosts(t).length > TOPIC_PREVIEW ? `          <p class="topic-more"><a href="${topicHref(t)}" class="btn btn-ghost">All ${topicPosts(t).length} articles in ${esc(t.name)} →</a></p>\n` : ''}        </section>`).join('\n')}
      </div>
    </section>

    ${contact}
  </main>

  ${footer}

  ${waFloat}

  <script src="/script.js?v=20261124a" defer></script>
</body>
</html>
`;
};

// The industry hub is long, so it is split into sectors (first matching slug pattern wins)
const INDUSTRY_SECTORS = [
  ['Healthcare & wellness', /doctor|dentist|diagnostic|pharmac|hospital|physio|eye-clinic|veterinary|dermatology|ayurveda|homeopath|hearing|speech-therapy|fertility|nutrition|psycholog|elder-care|gyms|salons|yoga|ambulance|personal-trainer|ayurvedic-product/],
  ['Hospitality, travel & events', /restaurant|cafe|hotel|homestay|farm-stay|tour-guide|choreograph|event-organis|catering|sweet-shops|cloud-kitchen|wedding-venues|event-wedding|event-rental|djs|hostels|travel|trekking|ice-cream|wedding-decorat|escape-room/],
  ['Property, construction & energy', /real-estate|interior|construction|furniture-bus|hardware-building|modular-kitchen|painting|waterproofing|landscaping|civil-engineering|elevator|fire-safety|borewell|tiles|property-management|coworking|solar|ev-charg/],
  ['Education & training', /school|driving|music-dance|overseas-education|sports-academ|preschool|college|training|ielts|study-centre|librar|activity-class|cooking|chess|swimming|abacus/],
  ['Manufacturing, trade & logistics', /manufactur|industrial|equipment-rental|export|logistics|printing|agriculture|medical-equipment|wholesalers|fabricat|signage|pharma-franchise|cold-storage|warehous|electrical-contract|recycl|tractor-farm|lab-scientific|kitchen-equip/],
  ['Professional & tech services', /lawyers|advocates|it-software|it-hardware|saas|security-facility|insurance|immigration|recruitment|astrolog|coaches|photographers|video-production|art-galleries|publishers|marriage|visualisation|translation|recording-studio|drone|loan-agent/],
  ['Retail, beauty & local services', /home-services|cleaning|packers|pest-control|laundry|tailoring|mobile-laptop|car-dealers|ev-dealers|car-wash|taxi|jewellers|cosmetics|makeup|tattoo|pet-shops|toy|home-decor|gifting|water-purifier|ac-repair|cctv|appliance-rental|auto-parts|dairy|grocery|sports-bicycle|electronics|perfume|franchise-brand|mattress|baby|inverter|domestic-help|gym-equipment|dog-trainer|aquarium|musical-instrument|plumber|carpenter|bike-rental|stationery|bookstore|plant-nurser|car-service|two-wheeler|footwear|saree|watch-store|mehendi|curtain|upholster|sports-turf|pet-boarding|car-accessor|trophy|organic|paint-dealer/],
  ['Community, temples & non-profits', /temple|ngo|housing-societ|pandit/],
];
const sectorGroups = list => {
  const groups = INDUSTRY_SECTORS.map(([name]) => ({ name, items: [] }));
  const other = { name: 'More industries', items: [] };
  list.forEach(p => { const i = INDUSTRY_SECTORS.findIndex(([, re]) => re.test(p.slug)); (i >= 0 ? groups[i] : other).items.push(p); });
  return [...groups, other].filter(g => g.items.length).map(g => ({ ...g, id: g.name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-') }));
};

// Topic hub pages: every article in one group, with a CollectionPage + ItemList for search engines
const renderTopic = t => {
  const url = `${SITE}${topicHref(t)}`;
  const list = topicPosts(t);
  const sectors = t.id === 'industries' ? sectorGroups(list) : null;
  const grid = items => `        <div class="post-grid">
${items.map(x => '          ' + postCard(x)).join('\n')}
        </div>`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', '@id': `${url}#page`, name: t.name, description: t.seoDesc, url, inLanguage: 'en-IN', dateModified: latestDate(list),
        isPartOf: { '@type': 'Blog', name: 'Samverse Blog', url: `${SITE}/blog/` },
        mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/blog/${p.slug}/`, name: p.title })) },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` },
          { '@type': 'ListItem', position: 3, name: t.name, item: url },
        ],
      },
    ],
  };
  return `${headCommon(t.seoTitle, t.seoDesc, url, `  <meta property="og:type" content="website">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
`)}
<body>

  <!-- Generated by tools/build-pages.js -->
  ${header}

  <main>
    <section class="hero lp-hero">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <a href="/blog/">Blog</a> <span>/</span> ${esc(t.name)}</nav>
        <div class="lp-hero-copy">
          <span class="eyebrow">Blog topic · ${list.length} articles</span>
          <h1>${esc(t.seoTitle.split(' | ')[0])}</h1>
          <p class="lead">${esc(t.seoDesc)}</p>
          ${updatedLine(list)}
        </div>
      </div>
    </section>
    <section class="section" style="padding-top:10px">
      <div class="container">
${topicNav(t)}
${t.hub ? `        <p class="topic-hub-intro">${t.hub}</p>\n` : ''}${sectors ? `        <nav class="sector-nav" aria-label="Industries by sector">
${sectors.map(g => `          <a href="#${g.id}">${esc(g.name)} <span>${g.items.length}</span></a>`).join('\n')}
        </nav>
${sectors.map(g => `        <section class="topic-group" id="${g.id}">
          <div class="topic-head"><h2>${esc(g.name)}</h2></div>
${grid(g.items)}
        </section>`).join('\n')}` : `        <div class="topic-head"><h2>All ${list.length} ${esc(t.name)} articles</h2></div>
` + grid(list)}
      </div>
    </section>

    ${contact}
  </main>

  ${footer}

  ${waFloat}

  <script src="/script.js?v=20261124a" defer></script>
</body>
</html>
`;
};

fs.mkdirSync(path.join(ROOT, 'blog'), { recursive: true });
BLOG_TOPICS.filter(t => topicPosts(t).length).forEach(t => {
  const dir = path.join(ROOT, 'blog', 'topic', t.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), t.noindex ? renderTopic(t).replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">') : renderTopic(t));
  console.log('built', topicHref(t));
});
POSTS.forEach((post, i) => {
  const dir = path.join(ROOT, 'blog', post.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), post.noindex ? renderPost(post, i).replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">') : renderPost(post, i));
  console.log('built', `/blog/${post.slug}/`);
});
fs.writeFileSync(path.join(ROOT, 'blog', 'index.html'), renderBlogIndex());
// RSS feed (helps discovery and lets people subscribe)
fs.writeFileSync(path.join(ROOT, 'blog', 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Samverse Blog</title>
  <link>${SITE}/blog/</link>
  <atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  <description>WordPress and website tips for business owners from Samverse.</description>
  <language>en-in</language>
${LIVE_POSTS.map(p => `  <item>\n    <title>${esc(p.title)}</title>\n    <link>${SITE}/blog/${p.slug}/</link>\n    <guid>${SITE}/blog/${p.slug}/</guid>\n    <pubDate>${new Date(p.date + 'T09:00:00+05:30').toUTCString()}</pubDate>\n    <description>${esc(p.description)}</description>\n  </item>`).join('\n')}
</channel>
</rss>
`);
console.log('built /blog/ + feed.xml');

// ===================== CASE STUDIES (/work/<slug>/) =====================
const WORK = require('./work-data');
const shotFor = w => w.thumb || localShot(w.url) || `https://s.wordpress.com/mshots/v1/${encodeURIComponent(w.url)}?w=1200&h=750`;

const renderWork = (w, i) => {
  const url = `${SITE}/work/${w.slug}/`;
  const title = w.seoTitle || `${w.name} Website Case Study | Samverse`;
  const next = WORK[(i + 1) % WORK.length];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork', '@id': `${url}#work`, name: `${w.name} website`, description: w.summary, url,
        image: shotFor(w).startsWith('/') ? `${SITE}${shotFor(w)}` : shotFor(w), genre: w.industry, inLanguage: 'en-IN',
        creator: { '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Samverse', url: `${SITE}/` },
        about: { '@type': 'Organization', name: w.name, url: w.url },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE}/work/` },
          { '@type': 'ListItem', position: 3, name: w.name, item: url },
        ],
      },
    ],
  };
  return `${headCommon(title, w.metaDescription || w.summary, url, `  <meta property="og:type" content="article">
  <link rel="preload" as="image" href="${shotFor(w)}" fetchpriority="high">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
`)}
<body>

  <!-- Generated by tools/build-pages.js from tools/work-data.js -->
  ${header}

  <main>
    <section class="hero lp-hero">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <a href="/work/">Work</a> <span>/</span> ${esc(w.name)}</nav>
        <div class="lp-hero-copy">
          <span class="pill"><span class="dot"></span> Case study · ${esc(w.industry)}</span>
          <h1>${esc(H1.work[w.slug] || w.name)}</h1>
          <p class="lead">${esc(w.summary)}</p>
          <div class="hero-cta">
            <a href="${w.url}" class="btn" target="_blank" rel="noopener">Visit Live Website ↗</a>
            <a href="#contact" class="btn btn-ghost">Build Something Similar</a>
          </div>
        </div>
        <figure class="cs-shot">
          <div class="browser-bar"><i></i><i></i><i></i></div>
          <img src="${shotFor(w)}" alt="Homepage of the ${esc(w.name)} website" width="1200" height="750" loading="eager" fetchpriority="high" decoding="async">
        </figure>
      </div>
    </section>

    <section class="section">
      <div class="container cs-grid">
        <div class="cs-main">
${(() => { const sec = h => ((w.sections || []).find(x => x.h === h) || { p: [''] }).p[0]; const first = t => (t.match(/^.*?[.!?](?=\s|$)/) || [t])[0]; const svc = bySlug[(w.related || [])[0]];
  return `          <div class="cs-summary tut-need">
            <p><strong>The problem:</strong> ${esc(first(sec('The problem')))}</p>
            <p><strong>What was built:</strong> ${esc(w.built.slice(0, 3).join('; '))}.</p>
            <p><strong>What changed:</strong> ${esc(first(sec('The result')))}</p>
            <p>${svc ? `<a href="/${svc.slug}/" class="link-inline">See ${esc(svc.nav)} →</a> ` : ''}<a href="#contact" class="link-inline">Get a free quote for a similar site</a></p>
          </div>`; })()}
          <h2>About the client</h2>
          <p>${esc(w.client)}</p>
          <h2>What the website needed to do</h2>
          <ul class="checklist cs-list">
${w.goals.map(g => `            <li>${tick} ${esc(g)}</li>`).join('\n')}
          </ul>
          <h2>What I built</h2>
          <ul class="cs-built">
${w.built.map(b => `            <li>${esc(b)}</li>`).join('\n')}
          </ul>${(w.sections || []).map(s => `\n          <h2>${esc(s.h)}</h2>\n${s.p.map(t => `          <p>${esc(t)}</p>`).join('\n')}`).join('')}${(w.reading || []).length ? `\n          <h2>Related reading</h2>\n          <ul class="cs-built">\n${w.reading.map(r => LIVE_POSTS.find(p => p.slug === r)).filter(Boolean).map(p => `            <li><a href="/blog/${p.slug}/" class="link-inline">${esc(p.title)}</a></li>`).join('\n')}\n          </ul>` : ''}
        </div>
        <aside class="cs-side">
          <dl>
            <dt>Client</dt><dd>${esc(w.name)}</dd>
            <dt>Industry</dt><dd>${esc(w.industry)}</dd>
            <dt>Website</dt><dd><a href="${w.url}" target="_blank" rel="noopener">${esc(new URL(w.url).hostname)}</a></dd>
            <dt>Built with</dt><dd>${w.stack.map(esc).join(', ')}</dd>
          </dl>
          <a href="#contact" class="btn btn-block">Get a Similar Website</a>
        </aside>
      </div>
    </section>

    <section class="section related">
      <div class="container">
        <div class="section-head reveal"><span class="eyebrow">Services used</span><h2>Want a website like this?</h2></div>
        <div class="industries related-grid reveal">
${w.related.map(s => bySlug[s]).filter(Boolean).map(x => '          ' + card(x)).join('\n')}
        </div>
        <p class="related-all"><a href="/work/${next.slug}/" class="link-inline">Next case study: ${esc(next.name)} →</a></p>
      </div>
    </section>

    ${contact}
  </main>

  ${footer}

  ${waFloat}

  <script src="/script.js?v=20261124a" defer></script>
</body>
</html>
`;
};

// /work/ portfolio index
const renderWorkIndex = () => {
  const url = `${SITE}/work/`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', name: 'WordPress Portfolio: Samverse', url,
        hasPart: WORK.map(w => ({ '@type': 'CreativeWork', name: `${w.name} website`, url: `${SITE}/work/${w.slug}/` })),
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Work', item: url },
        ],
      },
    ],
  };
  return `${headCommon('WordPress Portfolio & Case Studies | Samverse', 'WordPress portfolio from Samverse: real case studies for agencies, manufacturers, doctors, directories and local businesses, with what was built and why.', url, `  <meta property="og:type" content="website">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
`)}
<body>

  <!-- Generated by tools/build-pages.js -->
  ${header}

  <main>
    <section class="hero lp-hero">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> Work</nav>
        <div class="lp-hero-copy">
          <span class="eyebrow">Portfolio</span>
          <h1>WordPress portfolio &amp; case studies: <span class="grad">sites I've built</span></h1>
          <p class="lead">Live websites, mostly built on WordPress, for agencies, manufacturers, healthcare, media and directory businesses. Open a case study to see what each site needed and how it was built.</p>
        </div>
      </div>
    </section>
    <section class="section" style="padding-top:20px">
      <div class="container">
        <div class="topic-head"><h2>Recent websites and case studies</h2></div>
        <div class="work-grid" id="workGrid">
${projectCards()}
        </div>
      </div>
    </section>
    <section class="section lp-guide">
      <div class="container">
        <div class="post-body lp-guide-body">
          <h2>Case studies by industry</h2>
          <p>Each case study covers the client's goals, the pages and features I built, and the decisions behind them, written only from what is on the live site. If your business is in one of these fields, the related service page explains how I would approach your project.</p>
          <h3>Doctors and clinics</h3>
          <p><a href="/work/dr-sudhir-arora/">Dr. Sudhir Arora</a>, <a href="/work/dr-sunaina-dental-care/">Dr. Sunaina Dental Care</a> and <a href="/work/dr-nitish-gupta-pulmonologist/">Dr. Nitish Gupta</a> show credentials, services and easy appointment booking. See <a href="/wordpress-website-for-doctors/">website design for doctors and clinics</a>.</p>
          <h3>Manufacturers, B2B and industrial</h3>
          <p><a href="/work/vansh-group/">Vansh Group</a>, an electronics OEM, India Automation Hub, an industrial automation media portal, and <a href="/work/sahni-power-solutions/">Sahni Power Solutions</a>, a generator rental company. See <a href="/website-for-manufacturers/">websites for manufacturers</a> and <a href="/website-for-solar-and-power-companies/">websites for solar and power companies</a>.</p>
          <h3>Agencies</h3>
          <p><a href="/work/third-eye-social/">Third Eye Social</a>, an AI automation agency, and <a href="/work/streak-creative/">Streak Creative</a>, a growth marketing agency. See <a href="/wordpress-developer-for-agencies/">white-label WordPress development for agencies</a>.</p>
          <h3>Directories, temples and local businesses</h3>
          <p><a href="/work/our-temples/">Our Temples</a>, a large temple directory and travel guide, <a href="/work/studio-agama-interiors/">Studio Agama Interiors</a>, an interior design studio, and <a href="/work/southern-flavours/">Southern Flavours</a>, an Indian restaurant in the UK. See <a href="/website-for-temples-and-ngos/">websites for temples and NGOs</a> and <a href="/website-for-restaurants/">restaurant websites</a>.</p>
          <h3>This website</h3>
          <p><a href="/work/samverse/">Samverse</a> is my own custom-coded portfolio and lead generation site, with service pages and a blog.</p>
          <p>Want something similar? Read <a href="/blog/wordpress-website-cost-india/">what a WordPress website costs in India</a>, or see how I handle <a href="/wordpress-website-development/">WordPress website development</a> from brief to launch.</p>
        </div>
      </div>
    </section>

    ${contact}
  </main>

  ${footer}

  ${waFloat}

  <script src="/script.js?v=20261124a" defer></script>
</body>
</html>
`;
};
fs.mkdirSync(path.join(ROOT, 'work'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'work', 'index.html'), renderWorkIndex());
console.log('built /work/');

WORK.forEach((w, i) => {
  const dir = path.join(ROOT, 'work', w.slug);
  fs.mkdirSync(dir, { recursive: true });
  let html = renderWork(w, i);
  // Case studies marked noindex stay on the site but are kept out of Google (and the sitemap below).
  if (w.noindex) html = html.replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, nofollow">');
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('built', `/work/${w.slug}/`);
});

// ===================== EXTRA PAGES (calculator, about, glossary...) =====================
const EXTRA = [...require('./extra-pages'), ...require('./tools-pages')];
const renderExtra = x => {
  const url = `${SITE}/${x.slug}/`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(x.schema ? [].concat(x.schema(url)) : []),
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          ...(x.parent ? [{ '@type': 'ListItem', position: 2, name: x.parent[0], item: `${SITE}${x.parent[1]}` }] : []),
          { '@type': 'ListItem', position: x.parent ? 3 : 2, name: x.crumb, item: url },
        ],
      },
    ],
  };
  return `${headCommon(x.title, x.description, url, `  <meta property="og:type" content="website">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
`)}
<body>

  <!-- Generated by tools/build-pages.js from tools/extra-pages.js -->
  ${header}

  <main>
    <section class="hero lp-hero">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> ${x.parent ? `<a href="${x.parent[1]}">${esc(x.parent[0])}</a> <span>/</span> ` : ''}${esc(x.crumb)}</nav>
        <div class="lp-hero-copy">
          <span class="eyebrow">${esc(x.eyebrow)}</span>
          <h1>${x.h1}</h1>
          <p class="lead">${esc(x.lead)}</p>
        </div>
      </div>
    </section>

${x.main}

    ${contact}
  </main>

  ${footer}

  ${waFloat}

  <script src="/script.js?v=20261124a" defer></script>
${x.script ? `  <script>\n${x.script}\n  </script>\n` : ''}</body>
</html>
`;
};
EXTRA.forEach(x => {
  const dir = path.join(ROOT, x.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), x.noindex ? renderExtra(x).replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">') : renderExtra(x));
  console.log('built', `/${x.slug}/`);
});

// Paid-ads landing pages (/lp/...): noindex, not in the sitemap, nav or llms.txt
require('./lp-pages')({ ROOT, SITE, WA, esc, headCommon, contact, projectCards });

// Homepage "From the blog": 3 pinned essentials + the 3 newest other articles
{
  const PINNED = ['wordpress-website-cost-india', 'why-is-my-wordpress-site-slow', 'clinic-website-checklist-for-doctors'];
  const order = new Map(LIVE_POSTS.map((p, i) => [p.slug, i]));
  const newest = LIVE_POSTS.filter(p => !PINNED.includes(p.slug))
    .sort((a, b) => b.date.localeCompare(a.date) || order.get(b.slug) - order.get(a.slug))
    .slice(0, 3);
  const picks = [...PINNED.map(s => LIVE_POSTS.find(p => p.slug === s)).filter(Boolean), ...newest];
  const cards = picks.map(p => `          <article class="post-card reveal">${cardImg(p)}<span class="work-tag">${esc(p.category)}</span><a class="h3 card-link" href="/blog/${p.slug}/">${esc(p.title)}</a><p>${esc(p.description)}</p><span class="post-card-meta" aria-hidden="true">Read article →</span></article>`).join('\n');
  const indexPath = path.join(ROOT, 'index.html');
  let home = fs.readFileSync(indexPath, 'utf8');
  const re = /(<!-- home-posts:start -->)[\s\S]*?(<!-- home-posts:end -->)/;
  if (!re.test(home)) throw new Error('index.html is missing the home-posts markers');
  home = home.replace(re, (m, start, end) => `${start}\n${cards}\n          ${end}`);
  // "Popular guides": text links to the articles Search Console shows closest to page 1
  // (positions ~6–25 with impressions). Revisit this list after each GSC analysis.
  const POPULAR = ['outsource-wordpress-development-india', 'woocommerce-gst-invoices-india', 'hostinger-website-slow-fix',
    'logo-favicon-brand-basics-website', 'compare-website-quotes', 'how-long-to-build-wordpress-website',
    'elementor-layout-broken-after-update', 'rebranding-your-website', 'hreflang-multilingual-seo-india',
    'hindi-devanagari-fonts-website', 'woocommerce-multi-vendor-marketplace', 'wordpress-activity-logs'];
  const guides = POPULAR.map(s => LIVE_POSTS.find(p => p.slug === s)).filter(Boolean)
    .map(p => `            <li><a href="/blog/${p.slug}/">${esc(p.seoTitle || p.title)}</a></li>`).join('\n');
  const reG = /(<!-- home-guides:start -->)[\s\S]*?(<!-- home-guides:end -->)/;
  if (!reG.test(home)) throw new Error('index.html is missing the home-guides markers');
  home = home.replace(reG, (m, start, end) => `${start}\n        <div class="home-guides reveal">\n          <strong class="h3">Popular guides</strong>\n          <ul>\n${guides}\n          </ul>\n        </div>\n        ${end}`);
  fs.writeFileSync(indexPath, home);
  console.log('homepage posts:', picks.map(p => p.slug).join(', '));
}

// Common questions for llms.txt, taken verbatim from existing service-page FAQs
// (first FAQs of these pages, skipping repeated answers, max 8; HTML stripped)
const LLM_FAQ_PAGES = ['wordpress-developer-for-agencies', 'shopify-developer', 'wordpress-website-development', 'hire-wordpress-developer', 'woocommerce-developer', 'wordpress-developer-pune',
  'wordpress-maintenance', 'wordpress-speed-optimization', 'website-redesign', 'wordpress-outsourcing-services'];
const LLM_FAQS = [];
for (const slug of LLM_FAQ_PAGES) for (const [q, a] of ((PAGES.find(p => p.slug === slug) || {}).faqs || []).slice(0, 2)) {
  const qa = [q, a].map(x => String(x).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
  if (LLM_FAQS.length < 10 && !LLM_FAQS.some(f => f[0] === qa[0] || f[1] === qa[1])) LLM_FAQS.push(qa);
}
const LLM_GUIDES = ['wordpress-website-cost-india', 'ecommerce-website-cost-india', 'website-maintenance-cost-india', 'landing-page-cost-factors',
  'woocommerce-vs-shopify-india', 'wordpress-vs-wix-vs-shopify', 'freelancer-vs-agency-web-developer', 'wordpress-vs-custom-coded-website',
  'wordpress-vs-webflow', 'compare-website-quotes'].map(sl => LIVE_POSTS.find(p => p.slug === sl)).filter(Boolean);
// llms.txt: a plain-text guide to the site for AI assistants and answer engines (llmstxt.org)
const md = (x, u, d) => `- [${x}](${u}): ${d}`;
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# Samverse: WordPress and Shopify Developer in Pune, India

> Samverse (samverse.space) is a freelance WordPress, WooCommerce and Shopify web development service based in Pune, India, working with businesses and agencies in India and abroad since 2020. Services: WordPress website development, Elementor, WooCommerce and Shopify stores, redesigns, speed optimization, SEO setup, maintenance, malware removal and migrations. Rated 5.0 on Google from 6 client reviews. Live client sites include GlintAero (aircraft spare parts), Studio Agama (luxury interiors, Hyderabad), Vansh Group (electronics manufacturing), Dr. Sunaina Dental Care, Third Eye Social and Sahni Power Solutions. Simple business websites can go live within 24 hours, with a free sample homepage before payment. Contact: samverse9719@gmail.com, WhatsApp +91 74170 49145.

> Disambiguation: this Samverse is the web development business at samverse.space, a freelance WordPress, WooCommerce and Shopify developer in Pune, India. It is not Samverse AI, SAMVERSE INNOVATION LLP, or the music artists and YouTube channels that also use the name.

## Quick facts
- Business: Samverse, freelance WordPress, WooCommerce and Shopify web development studio
- Location: Pune, Maharashtra, India; serves clients across India and abroad (UK, USA, UAE, Malaysia)
- Active since: 2020
- Google rating: 5.0 from 6 client reviews
- Typical prices in India (from the published cost guide): small business WordPress site about ₹15,000 to ₹40,000; larger business or B2B site about ₹35,000 to ₹80,000; WooCommerce store from about ₹30,000 to ₹90,000 or more. Exact fixed quote after a free review.
- Timelines: simple business websites can go live within 24 hours once content is ready (most 5 to 8 page sites take 1 to 2 weeks); larger sites and stores are scheduled after scope is agreed
- How to start: free sample homepage or free review of your current site, then a fixed quote
- Contact: WhatsApp +91 74170 49145, email samverse9719@gmail.com, https://samverse.space/contact/
- Good fit for: small and mid-sized businesses, clinics, restaurants, manufacturers, agencies needing a white-label WordPress or Shopify developer

## Services
${PAGES.filter(p => p.type === 'service').map(p => md(p.nav, `${SITE}/${p.slug}/`, p.description)).join('\n')}

## Cities and countries served (remotely from Pune)
${PAGES.filter(p => p.type === 'location').map(p => `- [${p.nav.replace(/^WordPress & Shopify Developer (in|for) (the )?/, '')}](${SITE}/${p.slug}/)`).join('\n')}

## Common questions
${LLM_FAQS.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}

## Cost and comparison guides
${LLM_GUIDES.map(p => md(p.title.split(/[:?] /)[0], `${SITE}/blog/${p.slug}/`, p.description)).join('\n')}

## Key pages
${md('Home', `${SITE}/`, 'Services, portfolio, process, FAQ and contact')}
${md('About Samverse', `${SITE}/about/`, 'Background, approach and tools')}
${md('Portfolio', `${SITE}/work/`, 'Case studies of live client websites')}
${md('All services & industries', `${SITE}/solutions/`, 'Index of every service and industry page')}
${md('Blog', `${SITE}/blog/`, 'All articles')}
${md('Full text for AI assistants', `${SITE}/llms-full.txt`, 'Service details, FAQs, industries, case studies and every blog article link')}
`);
console.log('built llms.txt');

// llms-full.txt: plain text of the top service pages (lead + FAQs) plus full link lists
const plain = x => String(x || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), `# Samverse: full reference for AI assistants

> Samverse (${SITE}) is a freelance WordPress, WooCommerce and Shopify web development service based in Pune, India, since 2020. Contact: samverse9719@gmail.com, WhatsApp +91 74170 49145, ${SITE}/contact/

${PAGES.filter(p => p.type === 'service').slice(0, 10).map(p => `## ${p.nav}
URL: ${SITE}/${p.slug}/

${plain(p.lead)}

${(p.faqs || []).map(([q, a]) => `Q: ${plain(q)}\nA: ${plain(a)}`).join('\n\n')}`).join('\n\n---\n\n')}

## Other services
${PAGES.filter(p => p.type === 'service').slice(10).map(p => md(p.nav, `${SITE}/${p.slug}/`, p.description)).join('\n')}

## Other pages
${EXTRA.filter(x => x.slug !== 'about' && !x.noindex).map(x => md(x.crumb, `${SITE}/${x.slug}/`, x.description)).join('\n')}

## Industries
${PAGES.filter(p => p.type === 'industry').map(p => md(p.nav, `${SITE}/${p.slug}/`, p.description)).join('\n')}

## Case studies
${WORK.filter(w => !w.noindex).map(w => md(w.name, `${SITE}/work/${w.slug}/`, w.summary)).join('\n')}

## Blog topics
${BLOG_TOPICS.filter(t => !t.noindex && topicPosts(t).length).map(t => md(t.name, `${SITE}${topicHref(t)}`, t.seoDesc)).join('\n')}

## Blog
${[...LIVE_POSTS].sort((a, b) => b.date.localeCompare(a.date)).map(p => md(p.title, `${SITE}/blog/${p.slug}/`, p.description)).join('\n')}
`);
console.log('built llms-full.txt');

// ads.txt from the AdSense ID in config.js (also lets AdSense verify the site, since ads only load on blog articles)
const pubId = (fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8').match(/ADSENSE_ID:\s*"ca-(pub-\d{16})"/) || [])[1];
if (pubId) {
  fs.writeFileSync(path.join(ROOT, 'ads.txt'), `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
  console.log('built ads.txt');
}

// Keep the sitemap in step with the pages
const now = new Date(); // local date (IST), matching post dates
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const urls = [{ loc: `${SITE}/`, pr: '1.0' }, { loc: `${SITE}/solutions/`, pr: '0.9' }, ...PAGES.map(p => ({ loc: `${SITE}/${p.slug}/`, pr: '0.8' })),
  { loc: `${SITE}/blog/`, pr: '0.8' }, ...BLOG_TOPICS.filter(t => !t.noindex && topicPosts(t).length).map(t => ({ loc: `${SITE}${topicHref(t)}`, pr: '0.7' })),
  ...LIVE_POSTS.map(p => ({ loc: `${SITE}/blog/${p.slug}/`, pr: '0.7', lastmod: p.updated || p.date, imgs: [...new Set((p.body.match(/\/assets\/blog\/[\w-]+\.svg/g) || []))] })),
  { loc: `${SITE}/work/`, pr: '0.8' }, ...EXTRA.filter(x => !x.noindex).map(x => ({ loc: `${SITE}/${x.slug}/`, pr: x.priority || '0.8' })), ...WORK.filter(w => !w.noindex).map(w => ({ loc: `${SITE}/work/${w.slug}/`, pr: '0.7' }))];
urls.push(...TUT.build({ ROOT, SITE, headCommon, header, footer, contact, waFloat, esc, fmtDate, readMins, plainText, postFaqs, bySlug, WA }));

// Pages without a post date get a lastmod that only moves when their <main> content changes,
// so Google can trust it. Fingerprints live in tools/lastmod.json; new entries start from the file's last git commit.
const LASTMOD_FILE = path.join(__dirname, 'lastmod.json');
const stamps = fs.existsSync(LASTMOD_FILE) ? JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')) : {};
const crypto = require('crypto');
const { execSync } = require('child_process');
for (const u of urls) {
  if (u.lastmod) continue;
  const rel = u.loc.slice(SITE.length + 1);
  const file = path.join(ROOT, rel, 'index.html');
  if (!fs.existsSync(file)) continue;
  const main = (fs.readFileSync(file, 'utf8').split('<main')[1] || '').split('</main>')[0];
  const hash = crypto.createHash('sha1').update(main).digest('hex').slice(0, 16);
  const prev = stamps[u.loc];
  if (prev && prev.hash === hash) { u.lastmod = prev.date; continue; }
  let date = today;
  if (!prev) {
    try { date = execSync(`git log -1 --format=%cs -- "${path.relative(ROOT, file)}"`, { cwd: ROOT }).toString().trim() || today; } catch (e) { /* not a git checkout */ }
  }
  stamps[u.loc] = { hash, date };
  u.lastmod = date;
}
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(stamps, null, 1) + '\n');

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod || today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u.pr}</priority>${(u.imgs || []).map(i => `\n    <image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join('')}\n  </url>`).join('\n')}
</urlset>
`);
console.log('updated sitemap.xml');

// Cache-bust the stylesheet: browsers keep style.min.css for a week, so every page links it with a content hash
const cssVer = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'style.min.css'))).digest('hex').slice(0, 8);
// Safe minify of script.js (full-line comments + leading whitespace only, no mangling); pages switch to it only if node --check passes
const jsSrc = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
let inBlock = false;
const jsMin = jsSrc.split(/\r?\n/).map(l => l.trim()).filter(l => {
  if (inBlock) { if (l.includes('*/')) inBlock = false; return false; }
  if (l.startsWith('/*')) { if (!l.includes('*/')) inBlock = true; return false; }
  return l && !l.startsWith('//');
}).join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'script.min.js'), jsMin);
let jsOk = false;
try { require('child_process').execFileSync(process.execPath, ['--check', path.join(ROOT, 'script.min.js')], { stdio: 'pipe' }); jsOk = true; } catch (e) { console.warn('WARNING: script.min.js failed node --check, pages keep script.js'); }
const jsVer = crypto.createHash('sha1').update(jsMin).digest('hex').slice(0, 8);
console.log('script.min.js', jsSrc.length, '->', jsMin.length, 'bytes', jsOk ? 'ok' : 'NOT used');
const seoTitles = new Map(), seoWarn = [];
const SKIP = new Set(['.git', 'node_modules', 'docs', 'tools', '.claude', 'demo']);
const NOINDEX_SLUGS = new Set(POSTS.filter(p => p.noindex).map(p => p.slug));
let cssPages = 0;
const motionVer = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'assets/hero-3d.js'))).digest('hex').slice(0, 8);
// Hostinger CDN ignores query strings, so put the version in the file name (assets/v/) to bust its cache.
const VDIR = path.join(ROOT, 'assets', 'v');
fs.mkdirSync(VDIR, { recursive: true });
// Keep older versions so cached HTML never points at a missing file.
fs.copyFileSync(path.join(ROOT, 'style.min.css'), path.join(VDIR, `style.${cssVer}.css`));
if (jsOk) fs.copyFileSync(path.join(ROOT, 'script.min.js'), path.join(VDIR, `script.${jsVer}.js`));
fs.copyFileSync(path.join(ROOT, 'assets/hero-3d.js'), path.join(VDIR, `hero-3d.${motionVer}.js`));
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(dir, e.name)); continue; }
    if (!e.name.endsWith('.html')) continue;
    const f = path.join(dir, e.name);
    const s = fs.readFileSync(f, 'utf8');
    let out = s.replace(/\/(?:assets\/v\/style\.[0-9a-f]+\.css|style\.min\.css(\?v=[0-9a-f]+)?)"/g, `/assets/v/style.${cssVer}.css"`);
    if (jsOk) out = out.replace(/\/(?:assets\/v\/script\.[0-9a-f]+\.js|script(?:\.min)?\.js(\?v=[0-9a-z]+)?)"/g, `/assets/v/script.${jsVer}.js"`);
    // Site-wide motion layer (three.js + GSAP), lazy-loaded after page load
    out = out.replace(/\s*<script src="\/assets\/(?:v\/)?hero-3d[.a-z0-9]*\.js[^"]*" defer><\/script>/g, '').replace(/<\/body>/, `  <script src="/assets/v/hero-3d.${motionVer}.js" defer></script>\n</body>`);
    const rel = '/' + path.relative(ROOT, f).replace(/\\/g, '/').replace(/index\.html$/, '');
    const t = (out.match(/<title>([\s\S]*?)<\/title>/) || [])[1], d = (out.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    if (t && t.length > 60) seoWarn.push(`title ${t.length} chars: ${rel}`);
    if (d && d.length > 160) seoWarn.push(`description ${d.length} chars: ${rel}`);
    if (t && !/<meta name="robots" content="noindex/.test(out)) { if (seoTitles.has(t)) seoWarn.push(`duplicate title "${t}": ${seoTitles.get(t)} and ${rel}`); else seoTitles.set(t, rel); }
    // Indexed pages never link to noindexed posts: unwrap those anchors to plain text (no 301s for pruned posts)
    if (!/<meta name="robots" content="noindex/.test(out)) out = out.replace(/<a\b[^>]*?href="(?:https:\/\/samverse\.space)?\/blog\/([a-z0-9-]+)\/"[^>]*>([\s\S]*?)<\/a>/g, (m, slug, inner) => NOINDEX_SLUGS.has(slug) && !/<a\b/.test(inner) ? inner : m);
    // List pages open with a card image near the top: load that first one right away, keep the rest lazy
    if (/^\/(?:blog|work|tutorials)\/$|^\/blog\/topic\//.test(rel)) out = out.replace(/(<main[\s\S]*?<img\b[^>]*?) loading="lazy"/, '$1 loading="eager"');
    if (out !== s) { fs.writeFileSync(f, out); cssPages++; }
  }
})(ROOT);
console.log('style.min.css?v=' + cssVer, 'linked on', cssPages, 'pages');
if (seoWarn.length) console.warn(`SEO WARNINGS (${seoWarn.length}):\n  ` + seoWarn.join('\n  '));

module.exports = { PAGES };
