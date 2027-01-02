// Standalone pages built by tools/build-pages.js: calculator, about, glossary.
// Each entry: slug, title, description, crumb, eyebrow, h1 (HTML), lead, main (HTML), optional script (plain JS), schema(url).
const SITE = 'https://samverse.space';
const WORK = require('./work-data');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// Glossary terms (plain-English definitions for business owners)
// ---------------------------------------------------------------------------
const GLOSSARY = [
  ['301 redirect', 'A permanent redirect that sends visitors and search engines from an old URL to a new one, passing on most of the old page\'s ranking value. Essential when you change URLs or redesign a site.'],
  ['Backup', 'A saved copy of your website\'s files and database that can be restored if something goes wrong. Good backups run automatically and are stored off-site.'],
  ['Block editor (Gutenberg)', 'WordPress\'s built-in editor, where pages are built from blocks like paragraphs, images and buttons. It\'s lightweight and free.'],
  ['Bounce rate', 'The share of visitors who leave without interacting further. In Google Analytics 4 the related metric is engagement rate.'],
  ['Cache / caching', 'Storing ready-made copies of pages so they load instantly instead of being built from scratch for every visitor. One of the biggest speed improvements for WordPress.'],
  ['CDN (Content Delivery Network)', 'A network of servers around the world that delivers your images and files from a location close to each visitor, making the site faster.'],
  ['CMS (Content Management System)', 'Software that lets you create and edit website content without coding. WordPress is the most widely used CMS.'],
  ['Conversion', 'A visitor taking the action you want, such as submitting a form, calling, clicking WhatsApp or buying.'],
  ['Core Web Vitals', 'Google\'s three user-experience metrics: LCP (loading), INP (responsiveness) and CLS (visual stability).'],
  ['CTA (Call to Action)', 'A button or link that tells visitors what to do next, like "Get a Free Quote" or "Book an Appointment".'],
  ['DNS (Domain Name System)', 'The system that connects your domain name to the server hosting your website and email. Nameservers and DNS records control where your domain points.'],
  ['Domain name', 'Your website\'s address, like example.com. It\'s renewed every year with a domain registrar.'],
  ['Elementor', 'A popular drag-and-drop page builder for WordPress that lets you design pages visually. Elementor Pro adds theme templates, forms and popups.'],
  ['Favicon', 'The small icon shown in browser tabs and bookmarks next to your site\'s name.'],
  ['Google Business Profile', 'Your free business listing on Google Search and Maps, showing your hours, reviews, photos and website. Key for local SEO.'],
  ['Google Search Console', 'A free Google tool showing how your site appears in search, which queries bring clicks, and any indexing or security problems.'],
  ['GA4 (Google Analytics 4)', 'Google\'s free analytics tool for measuring visitors, traffic sources and conversions on your website.'],
  ['Hosting', 'The service that stores your website on a server and makes it available on the internet. Quality hosting affects speed and uptime.'],
  ['HTTPS / SSL certificate', 'Encryption that secures the connection between visitors and your website, shown by the padlock in the browser. Required for trust and SEO.'],
  ['Indexing', 'When Google adds a page to its database so it can appear in search results. Pages that aren\'t indexed can\'t rank.'],
  ['Keyword', 'A word or phrase people type into search engines. SEO involves creating pages that match the keywords your customers use.'],
  ['Landing page', 'A focused page designed for one goal, usually capturing leads from an ad campaign.'],
  ['Lazy loading', 'Loading images and videos only when they are about to scroll into view, which speeds up the initial page load.'],
  ['Local SEO', 'Optimizing your website and Google Business Profile to appear in local searches like "dentist near me" and in Google Maps.'],
  ['Meta description', 'A short summary of a page (around 150–160 characters) that often appears under the title in Google results.'],
  ['Mobile-first / responsive design', 'Design that adapts to every screen size, built primarily for phones since most visitors browse on mobile.'],
  ['Payment gateway', 'A service like Razorpay, PayU or Cashfree that processes online payments by UPI, card and net banking on your website.'],
  ['Plugin', 'An add-on that extends WordPress with new features, such as forms, SEO tools, security or WooCommerce.'],
  ['Schema markup (structured data)', 'Code that helps search engines understand your content, such as your business details, FAQs, products or articles, and can enable rich results.'],
  ['SEO (Search Engine Optimization)', 'Improving your website so it ranks higher in search engines for the searches your customers make.'],
  ['Sitemap (XML sitemap)', 'A file listing the pages on your website to help search engines find and index them.'],
  ['Slug', 'The part of a URL that identifies a specific page, like /wordpress-maintenance/.'],
  ['Staging site', 'A private copy of your website used to build and test changes before they go live.'],
  ['Theme', 'The design framework that controls how a WordPress site looks. Popular lightweight themes include Astra and Hello Elementor.'],
  ['Title tag', 'The page title shown in browser tabs and as the clickable headline in Google results. One of the most important on-page SEO elements.'],
  ['Uptime', 'The percentage of time your website is online and working. Good hosting keeps uptime very high.'],
  ['UX (User Experience)', 'How easy and pleasant your website is to use, from navigation and readability to speed and mobile usability.'],
  ['WooCommerce', 'A free plugin that turns WordPress into a full online store with products, cart, checkout and payment gateways.'],
  ['WordPress', 'Free, open-source software for building websites. It powers a large share of all websites, from blogs to large business sites.'],
  ['White-label development', 'Work done by a developer on behalf of an agency and delivered under the agency\'s brand, without the developer being credited.'],
];
const termId = t => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------------------------------------------------------------------------
// Cost calculator (numbers mirror /blog/wordpress-website-cost-india/)
// ---------------------------------------------------------------------------
const calculatorMain = `
    <section class="section" style="padding-top:10px">
      <div class="container calc">
        <form class="calc-form" id="calc" onsubmit="return false">
          <fieldset>
            <legend>1. What kind of website?</legend>
            <div class="calc-options">
              <label><input type="radio" name="type" value="landing"> <span><strong>Landing page</strong><small>1 page for ads or a single offer</small></span></label>
              <label><input type="radio" name="type" value="business" checked> <span><strong>Business website</strong><small>5–8 pages</small></span></label>
              <label><input type="radio" name="type" value="large"> <span><strong>Large / B2B website</strong><small>Many pages, catalogue</small></span></label>
              <label><input type="radio" name="type" value="store"> <span><strong>Online store</strong><small>WooCommerce</small></span></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>2. How many pages? <output id="pagesOut">8</output></legend>
            <input type="range" id="pages" name="pages" min="1" max="40" value="8" aria-label="Number of pages">
          </fieldset>

          <fieldset id="productsSet" hidden>
            <legend>3. How many products? <output id="productsOut">50</output></legend>
            <input type="range" id="products" name="products" min="10" max="500" step="10" value="50" aria-label="Number of products">
          </fieldset>

          <fieldset>
            <legend>Extras you need</legend>
            <div class="calc-checks">
              <label><input type="checkbox" name="extra" value="design"> Custom design from Figma / XD</label>
              <label><input type="checkbox" name="extra" value="blog"> Blog section</label>
              <label><input type="checkbox" name="extra" value="booking"> Appointment / booking system</label>
              <label><input type="checkbox" name="extra" value="payments"> Online payments (fees, donations)</label>
              <label><input type="checkbox" name="extra" value="multilingual"> Multiple languages</label>
              <label><input type="checkbox" name="extra" value="seo"> Full SEO setup</label>
              <label><input type="checkbox" name="extra" value="speed"> Advanced speed optimization</label>
              <label><input type="checkbox" name="extra" value="content"> Content writing</label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Ongoing care</legend>
            <label class="calc-single"><input type="checkbox" id="maint"> Monthly maintenance (updates, backups, security, small changes)</label>
          </fieldset>
        </form>

        <aside class="calc-result" aria-live="polite">
          <span class="eyebrow">Estimated cost</span>
          <p class="calc-price" id="price">₹15,000 – ₹40,000</p>
          <p class="calc-maint" id="maintOut" hidden></p>
          <ul class="calc-summary" id="summary"></ul>
          <a class="btn btn-block" id="calcWa" href="https://wa.me/917417049145" target="_blank" rel="noopener">Get an Exact Quote on WhatsApp</a>
          <a class="btn btn-ghost btn-block" href="#contact" style="margin-top:10px">Or Send Your Requirements</a>
          <p class="calc-note">Estimates use typical Indian freelance market ranges and are a guide, not a quote. Your final price depends on design, content and features. See <a href="/blog/wordpress-website-cost-india/">the full cost breakdown</a>.</p>
        </aside>
      </div>
    </section>

    <section class="section">
      <div class="container faq-wrap">
        <div class="section-head"><span class="eyebrow">FAQ</span><h2>About website costs</h2></div>
        <div class="faq">
          <details><summary>Why do website prices vary so much?</summary><p>Prices depend on the number of unique page designs, features like payments or bookings, whether content is ready, and how much speed and SEO work is included. A clear brief gets you an accurate fixed quote.</p></details>
          <details><summary>What yearly costs should I budget for?</summary><p>A domain (roughly ₹500–₹1,200 a year), hosting (roughly ₹2,500–₹15,000 a year) and any premium plugin licences. Maintenance plans are optional but recommended.</p></details>
          <details><summary>Is the estimate a fixed price?</summary><p>No. It's a guide based on typical market ranges. Share your requirements and you'll get a fixed quote, usually within 24 hours.</p></details>
          <details><summary>Do I own the website after it's built?</summary><p>Yes. With WordPress you own your website, content and data, and you get full admin access.</p></details>
        </div>
      </div>
    </section>`;

const calculatorScript = `
(function () {
  var BASE = { landing: [5000, 15000, 1], business: [15000, 40000, 8], large: [35000, 80000, 20], store: [30000, 90000, 10] };
  var LABEL = { landing: 'Landing page', business: 'Business website', large: 'Large / B2B website', store: 'WooCommerce store' };
  var EXTRA = {
    design: [10000, 30000, 'Custom design'], blog: [3000, 6000, 'Blog'], booking: [8000, 20000, 'Booking system'],
    payments: [5000, 12000, 'Online payments'], multilingual: [10000, 25000, 'Multiple languages'], seo: [5000, 12000, 'Full SEO setup'],
    speed: [5000, 12000, 'Speed optimization'], content: [0, 0, 'Content writing']
  };
  var f = document.getElementById('calc');
  var inr = function (n) { return '\\u20B9' + (Math.round(n / 500) * 500).toLocaleString('en-IN'); };
  function calc() {
    var type = f.querySelector('input[name=type]:checked').value;
    var pages = +f.pages.value, products = +f.products.value;
    document.getElementById('pagesOut').textContent = pages;
    document.getElementById('productsOut').textContent = products;
    document.getElementById('productsSet').hidden = type !== 'store';
    var b = BASE[type], lo = b[0], hi = b[1], items = [LABEL[type]];
    var extraPages = Math.max(0, pages - b[2]);
    if (type === 'landing') extraPages = Math.max(0, pages - 1);
    if (extraPages) { lo += extraPages * 1500; hi += extraPages * 3000; items.push(pages + ' pages'); }
    if (type === 'store') { var blocks = Math.max(0, Math.ceil((products - 50) / 50)); lo += blocks * 3000; hi += blocks * 6000; items.push(products + ' products'); }
    f.querySelectorAll('input[name=extra]:checked').forEach(function (c) {
      var e = EXTRA[c.value];
      if (c.value === 'content') { lo += pages * 1000; hi += pages * 2500; } else { lo += e[0]; hi += e[1]; }
      items.push(e[2]);
    });
    document.getElementById('price').textContent = inr(lo) + ' \\u2013 ' + inr(hi);
    var m = document.getElementById('maint').checked, mo = document.getElementById('maintOut');
    mo.hidden = !m; mo.textContent = '+ ' + inr(2000) + ' \\u2013 ' + inr(6000) + ' per month for maintenance';
    if (m) items.push('Monthly maintenance');
    document.getElementById('summary').innerHTML = items.map(function (i) { return '<li>' + i + '</li>'; }).join('');
    var msg = 'Hi, I used your website cost calculator.\\n\\nProject: ' + items.join(', ') + '\\nEstimate shown: ' + inr(lo) + ' - ' + inr(hi) + '\\n\\nCan you give me an exact quote?';
    document.getElementById('calcWa').href = 'https://wa.me/917417049145?text=' + encodeURIComponent(msg);
    if (typeof gtag === 'function') gtag('event', 'calculator_used', { type: type });
  }
  f.addEventListener('input', calc);
  f.addEventListener('change', calc);
  calc();
})();`;

module.exports = [
  {
    slug: 'about',
    crumb: 'About',
    title: 'About Samverse | WordPress & Shopify studio, Pune',
    description: 'Who is Samverse? A Pune-based freelance WordPress, WooCommerce and Shopify developer building fast, SEO-ready sites for India, UK, USA and UAE since 2020.',
    eyebrow: 'About',
    h1: 'About <span class="grad">Samverse</span>',
    lead: 'Samverse is a freelance WordPress, WooCommerce and Shopify developer based in Pune, working with clients across India, the UK, USA and UAE. I build fast, responsive, SEO-friendly websites for businesses, professionals and agencies, and I\'ve been doing it since 2020.',
    priority: '0.7',
    main: `
    <section class="section" style="padding-top:10px">
      <div class="container about-page">
        <div class="about-page-body">
          <p><strong>In short:</strong> <a href="/">Samverse</a> is a one-person WordPress, WooCommerce and Shopify development studio in Pune. You deal directly with the developer, get a fixed quote after a free review, and own your domain, hosting and logins.</p>
          <h2>Samverse at a glance</h2>
          <ul>
            <li><strong>What:</strong> WordPress, WooCommerce and Shopify website design and development, redesigns, speed optimisation, SEO setup, maintenance and migrations.</li>
            <li><strong>Where:</strong> Pune, Maharashtra, India; working remotely with clients across India and abroad (UK, US, UAE, Malaysia).</li>
            <li><strong>Since:</strong> 2020.</li>
            <li><strong>Reviews:</strong> rated 5.0 on Google from 6 client reviews (<a href="/#reviews">read them</a>).</li>
            <li><strong>Recent live sites:</strong> <a href="/work/glintaero/">GlintAero</a> (aircraft spare parts), <a href="/work/studio-agama/">Studio Agama</a> (luxury interiors, Hyderabad), <a href="/work/vansh-group/">Vansh Group</a> (electronics manufacturing), <a href="/work/dr-sunaina-dental-care/">Dr. Sunaina Dental Care</a>, <a href="/work/sahni-power-solutions/">Sahni Power Solutions</a>. <a href="/work/">Full portfolio</a>.</li>
            <li><strong>How to start:</strong> a free sample homepage or a free review of your current site, then a fixed quote. Simple business websites can go live within 24 hours once the content is ready; most 5 to 8 page sites take 1 to 2 weeks.</li>
            <li><strong>Contact:</strong> <a href="mailto:samverse9719@gmail.com">samverse9719@gmail.com</a>, WhatsApp <a href="https://wa.me/917417049145">+91 74170 49145</a>.</li>
          </ul>

          <h2>Frequently asked questions about Samverse</h2>
          <h3>What is Samverse?</h3>
          <p>Samverse (samverse.space) is a freelance WordPress, WooCommerce and Shopify web development studio based in Pune, India, building websites for businesses and agencies since 2020.</p>
          <h3>Where is Samverse based?</h3>
          <p>Pune, Maharashtra, India. Samverse works remotely with clients across India and abroad, including the UK, USA, UAE and Malaysia.</p>
          <h3>What does Samverse build?</h3>
          <p>Business websites on WordPress and Elementor, WooCommerce and Shopify online stores, redesigns, speed optimisation, SEO setup, maintenance, malware removal and migrations.</p>
          <h3>How do I start a project with Samverse?</h3>
          <p>Send your current site or idea on WhatsApp (+91 74170 49145) or email (samverse9719@gmail.com). You get a free sample homepage or a free review first, then a fixed quote before any work starts.</p>
          <h3>How fast can Samverse deliver a website?</h3>
          <p>Simple business websites can go live within 24 hours once the content is ready; most 5 to 8 page sites take 1 to 2 weeks. Larger sites and online stores are scheduled after the scope is agreed.</p>
          <h3>Does Samverse have client reviews?</h3>
          <p>Yes. Samverse is rated 5.0 on Google from 6 client reviews, and live client sites include GlintAero, Studio Agama, Vansh Group, Dr. Sunaina Dental Care and Sahni Power Solutions.</p>
          <h2>How Samverse started</h2>
          <p>When COVID pushed businesses online in 2020, many owners suddenly needed a proper website, fast. I started building WordPress websites to help them get there, and it has kept me busy ever since.</p>
          <p>Since then I've built websites for an electronics manufacturer, an AI automation agency, a growth marketing agency, an industrial automation media portal, a large temple directory, a doctor's wellness practice and a generator rental company, among others. You can see them in my <a href="/work/">portfolio</a>.</p>

          <h2>What I focus on</h2>
          <p>I care about the things that actually bring business: a site that looks professional on every phone, loads quickly, shows up on Google, and makes it easy for visitors to get in touch. And I build sites you can update yourself, so you're never stuck waiting for a developer.</p>

          <h2>Projects I've built</h2>
          <p>Every project below has a case study showing what the client needed, what I built and why. They are real, live websites, and the case studies describe only what is on them.</p>
          <ul>
${(Array.isArray(WORK) ? WORK : Object.values(WORK)[0]).map(w => `            <li><a href="/work/${w.slug}/">${esc(w.name)}</a>: ${esc(w.industry || '')}</li>`).join('\n')}
          </ul>

          <h2>What I can help with</h2>
          <ul>
            <li><a href="/wordpress-website-development/">WordPress website development</a>, from small business sites to directories and portals</li>
            <li><a href="/woocommerce-developer/">WooCommerce stores</a>, with Indian payment gateways, GST and shipping set up</li>
            <li><a href="/shopify-developer/">Shopify stores</a>: setup, theme customisation in Liquid, speed fixes and migrations</li>
            <li><a href="/website-redesign/">Website redesigns</a> and <a href="/figma-to-wordpress/">Figma to WordPress</a> builds</li>
            <li><a href="/landing-page-design/">Landing pages</a> for Google and Meta ad campaigns</li>
            <li><a href="/wordpress-speed-optimization/">Speed optimization</a> and Core Web Vitals fixes</li>
            <li><a href="/wordpress-malware-removal/">Malware removal</a> and hacked site recovery</li>
            <li><a href="/wordpress-maintenance/">Maintenance</a>, updates, backups and <a href="/wordpress-migration/">migrations</a></li>
            <li><a href="/wordpress-seo-services/">Technical and on-page SEO</a> for WordPress sites</li>
            <li><a href="/wordpress-developer-for-agencies/">White-label development</a> for agencies</li>
          </ul>

          <h2>What I write about</h2>
          <p>The <a href="/blog/">blog</a> is where I explain the problems I see on WordPress sites and how to fix them, in plain English. A few of the most-read guides:</p>
          <ul>
            <li><a href="/blog/why-is-my-wordpress-site-slow/">Why is my WordPress site slow?</a></li>
            <li><a href="/blog/signs-wordpress-site-hacked/">How to tell if your WordPress site has been hacked</a></li>
            <li><a href="/blog/wordpress-website-cost-india/">How much a WordPress website costs in India</a></li>
            <li><a href="/blog/technical-seo-audit-wordpress/">How to run a technical SEO audit on WordPress</a></li>
            <li><a href="/blog/woocommerce-speed-optimization/">How to speed up a WooCommerce store</a></li>
            <li><a href="/blog/outsource-wordpress-development-india/">Outsourcing WordPress development to India</a></li>
          </ul>

          <h2>Where I work</h2>
          <p>I'm based in <a href="/wordpress-developer-pune/">Pune</a> and work with businesses in Pune, Pimpri-Chinchwad and Mumbai, and with clients across India and abroad online, including a restaurant in the UK. Most projects run over WhatsApp, email, calls and video, so location rarely matters.</p>

          <h2>Who I work with</h2>
          <ul>
            <li><strong>Business owners</strong> who need a new website, a redesign or an online store</li>
            <li><strong>Doctors, consultants and professionals</strong> building a personal brand</li>
            <li><strong>Manufacturers and B2B companies</strong> that want more enquiries</li>
            <li><strong>Agencies</strong> that need a reliable <a href="/wordpress-developer-for-agencies/">white-label WordPress developer</a></li>
          </ul>

          <h2>How Samverse works</h2>
          <ol>
            <li>A free review of your current site or idea</li>
            <li>A clear, fixed quote before we start, usually within 24 hours</li>
            <li>Direct communication with me on WhatsApp, email or calls, with no middlemen</li>
            <li>Designs shared for feedback before the full build</li>
            <li>Testing on real devices, speed optimization and SEO basics before launch</li>
            <li>Support after launch, and ongoing <a href="/wordpress-maintenance/">maintenance</a> if you want it</li>
          </ol>

          <h2>What you own</h2>
          <p>You own your domain, hosting and all logins. Everything is set up in your name, so you are never locked in to Samverse.</p>

          <h2>Who Samverse is</h2>
          <p><strong>Samverse</strong> (<a href="/">samverse.space</a>) is a freelance WordPress, WooCommerce and Shopify developer working remotely from Pune, India, since 2020. See <a href="/work/">recent work</a>, read <a href="https://share.google/S4YlbiX330ACamoyu" target="_blank" rel="noopener">Google reviews</a>, or <a href="/contact/">get in touch</a>.</p>
          <p class="muted"><strong>Not to be confused with:</strong> Samverse AI, SAMVERSE INNOVATION LLP, or any music artist or channel named Samverse. This site is the web development studio only.</p>
          <p class="muted"><strong>Official profiles:</strong> <a href="https://www.google.com/search?kgmid=/g/11p1ctt_s6" target="_blank" rel="noopener">Google Business Profile</a>, <a href="https://www.sortlist.com/agency/samverse" target="_blank" rel="noopener">Sortlist</a> and <a href="https://clutch.co/profile/samverse" target="_blank" rel="noopener">Clutch</a>.</p>
        </div>

        <aside class="about-page-side">
          <div class="about-card">
            <div class="avatar">S</div>
            <p class="about-name">Samverse</p>
            <p class="muted">WordPress &amp; Web Developer</p>
            <ul class="about-meta">
              <li><span>Based in</span> <a href="/wordpress-developer-pune/">Pune</a>, India</li>
              <li><span>Working since</span> 2020</li>
              <li><span>Works with</span> Clients &amp; agencies</li>
            </ul>
          </div>
          <div class="about-skills">
            <strong>Tools I use</strong>
            <ul>
              <li>WordPress</li><li>Elementor Pro</li><li>WooCommerce</li><li>Astra</li><li>Hello Elementor</li><li>Rank Math</li><li>Yoast SEO</li><li>LiteSpeed Cache</li><li>WP Rocket</li><li>Google Search Console</li><li>Google Analytics 4</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>`,
    schema: url => [{
      '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: [{"@type":"Question","name":"What is Samverse?","acceptedAnswer":{"@type":"Answer","text":"Samverse (samverse.space) is a freelance WordPress, WooCommerce and Shopify web development studio based in Pune, India, building websites for businesses and agencies since 2020."}},{"@type":"Question","name":"Where is Samverse based?","acceptedAnswer":{"@type":"Answer","text":"Pune, Maharashtra, India. Samverse works remotely with clients across India and abroad, including the UK, USA, UAE and Malaysia."}},{"@type":"Question","name":"What does Samverse build?","acceptedAnswer":{"@type":"Answer","text":"Business websites on WordPress and Elementor, WooCommerce and Shopify online stores, redesigns, speed optimisation, SEO setup, maintenance, malware removal and migrations."}},{"@type":"Question","name":"How do I start a project with Samverse?","acceptedAnswer":{"@type":"Answer","text":"Send your current site or idea on WhatsApp (+91 74170 49145) or email (samverse9719@gmail.com). You get a free sample homepage or a free review first, then a fixed quote before any work starts."}},{"@type":"Question","name":"How fast can Samverse deliver a website?","acceptedAnswer":{"@type":"Answer","text":"Simple business websites can go live within 24 hours once the content is ready; most 5 to 8 page sites take 1 to 2 weeks. Larger sites and online stores are scheduled after the scope is agreed."}},{"@type":"Question","name":"Does Samverse have client reviews?","acceptedAnswer":{"@type":"Answer","text":"Yes. Samverse is rated 5.0 on Google from 6 client reviews, and live client sites include GlintAero, Studio Agama, Vansh Group, Dr. Sunaina Dental Care and Sahni Power Solutions."}}] }, {
      '@type': 'ProfilePage', url, name: 'About Samverse',
      mainEntity: {
        '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Samverse', description: 'Freelance WordPress development',
        url: `${SITE}/`, email: 'samverse9719@gmail.com', telephone: '+91-7417049145',
        address: { '@type': 'PostalAddress', addressLocality: 'Pune', addressRegion: 'Maharashtra', addressCountry: 'IN' },
        knowsAbout: ['WordPress', 'Elementor', 'WooCommerce', 'Shopify', 'Website Speed Optimization', 'Search Engine Optimization', 'Responsive Web Design', 'WordPress Security', 'Malware Removal', 'WordPress Maintenance', 'Landing Page Design'],
      },
    }],
  },
  {
    slug: 'wordpress-glossary',
    crumb: 'WordPress Glossary',
    title: 'WordPress Glossary for Business Owners | Samverse',
    description: 'Plain-English definitions of 40 website terms business owners hear: WordPress, hosting, DNS, SSL, SEO, Core Web Vitals, WooCommerce, schema and caching.',
    eyebrow: 'Glossary',
    h1: 'WordPress &amp; website glossary, <span class="grad">in plain English</span>',
    lead: 'Confused by hosting, DNS, SSL or Core Web Vitals? Here are 40 terms you\'ll hear when building a website, explained simply for business owners.',
    priority: '0.6',
    main: `
    <section class="section" style="padding-top:10px">
      <div class="container faq-wrap">
        <nav class="glossary-index" aria-label="Glossary terms">
${GLOSSARY.map(([t]) => `          <a href="#${termId(t)}">${esc(t)}</a>`).join('\n')}
        </nav>
        <dl class="glossary">
${GLOSSARY.map(([t, d]) => `          <div class="glossary-item" id="${termId(t)}"><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('\n')}
        </dl>
        <p class="related-all">Want to go deeper? Read the <a href="/blog/" class="link-inline">blog</a> or <a href="#contact" class="link-inline">ask me a question</a>.</p>
      </div>
    </section>`,
    schema: url => ({
      '@type': 'DefinedTermSet', '@id': `${url}#terms`, name: 'WordPress & Website Glossary', url,
      hasDefinedTerm: GLOSSARY.map(([t, d]) => ({ '@type': 'DefinedTerm', name: t, description: d, url: `${url}#${termId(t)}` })),
    }),
  },
  {
    // Describes only what this site actually does: contact form email, WhatsApp, GA4, Clarity and Google AdSense (blog pages).
    slug: 'privacy-policy',
    crumb: 'Privacy Policy',
    title: 'Privacy Policy | Samverse WordPress & Shopify Developer',
    description: 'How samverse.space uses information: contact form enquiries, WhatsApp, Google Analytics, Microsoft Clarity and AdSense cookies, and your choices.',
    eyebrow: 'Legal',
    h1: 'Privacy <span class="grad">policy</span>',
    lead: 'This page explains what information samverse.space collects, why, and the choices you have. Last updated: 15 October 2026.',
    priority: '0.3',
    main: `
    <section class="section" style="padding-top:10px">
      <div class="container about-page">
        <div class="about-page-body">
          <h2>Who we are</h2>
          <p>samverse.space is the website of Samverse, run by a freelance WordPress developer based in Pune, India ("I", "me"). For any privacy question, email <a href="mailto:samverse9719@gmail.com">samverse9719@gmail.com</a>.</p>

          <h2>Information you give me</h2>
          <p>When you use the contact form, you share your name, phone or WhatsApp number, email address (optional), project type and message. This is emailed to me so I can reply to your enquiry. After you submit the form, WhatsApp may open so we can continue the conversation there; WhatsApp's own privacy policy applies to chats on WhatsApp.</p>
          <p>I use these details only to respond to your enquiry and, if we work together, to deliver the project. I don't sell your information or add you to marketing lists without your consent.</p>

          <h2>Analytics</h2>
          <p>To understand how visitors use the site and improve it, the site may use:</p>
          <ul>
            <li><strong>Google Analytics 4</strong>, which uses cookies to measure visits, pages viewed, traffic sources and actions like form submissions or WhatsApp clicks</li>
            <li><strong>Microsoft Clarity</strong>, which uses cookies to show aggregated heatmaps and session recordings of how pages are used</li>
          </ul>
          <p>These tools collect information such as your device, browser, approximate location and interactions with the site. I don't use them to identify you personally.</p>

          <h2>Advertising</h2>
          <p>Some blog pages may show ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this and other sites on the internet.</p>
          <p>You can opt out of personalised advertising by visiting Google's Ads Settings. You can also learn how Google uses information from sites that use its services on Google's "How Google uses information from sites or apps that use our services" page.</p>

          <h2>Cookies and your choices</h2>
          <p>You can block or delete cookies in your browser settings. The site works without analytics and advertising cookies, although some measurements won't be recorded.</p>

          <h2>Hosting and security</h2>
          <p>The site is hosted on Hostinger and served over HTTPS. Form submissions are processed by a script on the server and delivered by email. No payment information is collected on this site.</p>

          <h2>How long information is kept</h2>
          <p>Enquiry emails are kept as long as needed to respond and for reasonable business records. Analytics data is kept according to the retention settings of the analytics tools.</p>

          <h2>Your rights</h2>
          <p>You can ask me to access, correct or delete the personal information you've shared by emailing <a href="mailto:samverse9719@gmail.com">samverse9719@gmail.com</a>. I'll respond within a reasonable time.</p>

          <h2>Links to other websites</h2>
          <p>This site links to client websites and other services. Their privacy practices are their own, so please review their policies.</p>

          <h2>Changes to this policy</h2>
          <p>I may update this policy when the site or the tools it uses change. The date at the top shows when it was last updated.</p>
        </div>
      </div>
    </section>`,
    schema: url => ({ '@type': 'WebPage', '@id': `${url}#page`, name: 'Privacy Policy', url, dateModified: '2026-09-28' }),
  },
  {
    slug: 'contact',
    crumb: 'Contact',
    title: 'Contact Samverse | WordPress & Shopify Developer',
    description: 'Contact Samverse on WhatsApp (+91 74170 49145) or email for WordPress, WooCommerce and Shopify projects. Send your site URL, goal and deadline for a quote.',
    eyebrow: 'Contact',
    h1: 'Contact <span class="grad">Samverse</span>',
    lead: 'Send a message on WhatsApp, email, or use the form below. I reply within 24 hours, usually the same day.',
    main: `
    <section class="section" style="padding-top:10px">
      <div class="container">
        <div class="post-body lp-guide-body">
          <h2>WhatsApp and email</h2>
          <ul>
            <li><strong>WhatsApp:</strong> <a href="https://wa.me/917417049145?text=Hi%2C%20I%20found%20you%20on%20samverse.space%20and%20have%20a%20project." target="_blank" rel="noopener">+91 74170 49145</a></li>
            <li><strong>Phone:</strong> <a href="tel:+917417049145">+91 74170 49145</a></li>
            <li><strong>Email:</strong> <a href="mailto:samverse9719@gmail.com?subject=WordPress%20project%20enquiry">samverse9719@gmail.com</a></li>
          </ul>
          <h2>What to send</h2>
          <p>A short message is enough to get started. It helps if you include:</p>
          <ul>
            <li><strong>Your website URL</strong>, if you already have a site (or a site you like, if you are starting fresh).</li>
            <li><strong>Your goal</strong>: a new website, a redesign, a store, a speed or SEO fix, malware clean-up or ongoing maintenance.</li>
            <li><strong>Your deadline</strong>, or the date you need the site live.</li>
          </ul>
          <p>Then I'll send you a clear, fixed quote, usually within 24 hours. See <a href="/solutions/">all services and industries</a> or <a href="/work/">recent work</a> if you want to look around first.</p>
          <h2>Where I work</h2>
          <p>Samverse works remotely from Pune, India, with businesses and agencies across <a href="/wordpress-shopify-developer-india/">India</a>, the <a href="/wordpress-shopify-developer-uk/">UK</a>, the <a href="/wordpress-shopify-developer-usa/">USA</a>, <a href="/wordpress-shopify-developer-canada/">Canada</a>, the <a href="/wordpress-shopify-developer-uae/">UAE</a> and <a href="/wordpress-shopify-developer-europe/">Europe</a>.</p>
        </div>
      </div>
    </section>`,
    schema: url => ({
      '@type': 'ContactPage', '@id': `${url}#page`, url, name: 'Contact Samverse',
      mainEntity: {
        '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Samverse', url: `${SITE}/`,
        email: 'samverse9719@gmail.com', telephone: '+91-7417049145',
        address: { '@type': 'PostalAddress', addressLocality: 'Pune', addressRegion: 'Maharashtra', addressCountry: 'IN' },
        areaServed: ['India', 'United Kingdom', 'United States', 'Canada', 'United Arab Emirates', 'Europe'].map(name => ({ '@type': 'Place', name })),
        contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+91-7417049145', email: 'samverse9719@gmail.com' },
      },
    }),
  },
];
