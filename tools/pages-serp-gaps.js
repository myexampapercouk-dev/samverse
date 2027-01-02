// SERP-gap additions: comparison tables, vetting checklists, process and PAA-style FAQs.
// Content only restates what is already on the site; no prices, stats or client claims.
module.exports = function (PAGES) {
  const by = s => PAGES.find(p => p.slug === s);
  const add = (slug, extras, faqs) => {
    const p = by(slug); if (!p) return;
    p.extra = (p.extra || []).concat(extras.filter(x => !(p.extra || []).some(e => e.h === x.h)));
    p.faqs = (p.faqs || []).concat((faqs || []).filter(f => !(p.faqs || []).some(e => e[0] === f[0])));
  };
  const cta = 'Send the brief on <a href="/contact/">the contact page</a> or WhatsApp for a written scope and fixed quote.';

  add('wordpress-developer-pune', [
    { h: 'Freelancer, agency or marketplace in Pune: a comparison', p: ['Searches for a WordPress developer in Pune return job boards, marketplace profiles and agency pages side by side, which are three different ways to buy. This is how they compare for a typical business website.'],
      table: { head: ['', 'Freelance developer (Samverse)', 'Pune agency', 'Marketplace profile'],
        rows: [['Who you talk to', 'The person who builds the site', 'Account manager, then a team', 'The freelancer, within platform rules'],
          ['Quote', 'Written scope, fixed quote', 'Proposal, often with retainers', 'Hourly or fixed offer'],
          ['Ownership', 'Domain, hosting and admin in your name', 'Ask before you sign', 'Ask before you sign'],
          ['Best for', '5 to 15 page sites and small stores', 'Large teams and round-the-clock cover', 'Quick one-off tasks']] },
      after: ['Work is done remotely from Pune over calls, WhatsApp and email. ' + cta] }
  ], []);

  add('hire-wordpress-developer', [
  ], [['How do I hire a WordPress developer in India?', 'Write a short brief, ask for live examples and a written fixed quote, confirm you will own the domain, hosting and admin, and start with a small paid task. Message on WhatsApp or the contact page to begin.']]);

  add('shopify-developer', [
    { h: 'Shopify or WooCommerce: a quick comparison', p: ['Many searches for a Shopify developer are really platform decisions. This is the short version; the right choice depends on your catalogue, budget and how much control you need.'],
      table: { head: ['', 'Shopify', 'WooCommerce'],
        rows: [['Hosting', 'Included in the Shopify plan', 'Your own hosting'],
          ['Platform cost', 'Monthly Shopify plan, plus paid apps', 'No platform fee; hosting and extensions paid separately'],
          ['Control', 'Within Shopify rules and apps', 'Full control of code and data'],
          ['Best for', 'Brands that want a managed, quick launch', 'Stores that need custom logic or want no monthly platform fee']] },
      after: ['Details on <a href="/woocommerce-developer/">WooCommerce development</a>. ' + cta] }
  ], []);

  add('wordpress-outsourcing-services', [
    { h: 'Outsourcing options compared', p: ['Searches for WordPress outsourcing in India show large agencies, marketplaces and in-house hiring guides. The main options compared:'],
      table: { head: ['', 'One dedicated developer (Samverse)', 'Outsourcing agency', 'In-house hire'],
        rows: [['Contact', 'Direct, one consistent person', 'Account manager and rotating team', 'Your own employee'],
          ['Commitment', 'Per project or monthly retainer', 'Often monthly retainers', 'Salary and overheads'],
          ['Branding', 'White label available', 'Varies', 'Not applicable'],
          ['Best for', 'Agencies and businesses with steady WordPress work', 'Large parallel workloads', 'Full-time continuous work']] },
      after: ['Start small if you prefer: see <a href="/wordpress-developer-for-agencies/">white label work for agencies</a>. ' + cta] },
    { h: 'How outsourcing starts', p: ['<strong>1. Brief:</strong> describe the task or backlog in writing. <strong>2. Scope and quote:</strong> written scope, fixed price or agreed retainer. <strong>3. Staging delivery:</strong> work is delivered on staging for your review. <strong>4. Handover:</strong> files, notes and access, with NDA on request. <strong>5. Repeat:</strong> a small first task is the easiest way to test the fit.'] }
  ], [['How do I outsource WordPress development to India?', 'Write the task down, share it by WhatsApp or the contact page, agree a written scope and fixed quote or retainer, and review the work on a staging site. A small first task lets you test communication and quality before committing to more.']]);

  add('wordpress-developer-pune', [], [['Who is the best freelance WordPress developer in Pune?', 'Judge by evidence: live sites you can open, a written fixed quote, ownership of your domain and hosting, and clear support after launch. Samverse works remotely from Pune, directly with you, and you can compare it with other developers using the table above.']]);
};
