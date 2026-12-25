import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const file = path => new URL(path, import.meta.url);
const read = path => readFileSync(file(path), 'utf8');
const site = JSON.parse(read('../src/content/site.json'));
const landing = read('../src/components/LandingPage.tsx');
const navbar = read('../src/components/Navbar.tsx');

test('content records have unique stable IDs and useful text', () => {
  const ids = site.features.map(feature => feature.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), ['bills', 'ledger', 'qr', 'transfers']);
  const faqIds = site.faqs.map(faq => faq.id);
  assert.equal(new Set(faqIds).size, faqIds.length);
  for (const faq of site.faqs) {
    assert.match(faq.id, /^[a-z0-9-]+$/);
    assert.ok(faq.question.trim());
    assert.ok(faq.answer.trim());
  }
  for (const record of [...site.features, ...site.steps, ...site.security]) {
    assert.ok(record.title.trim());
    assert.ok(record.description.trim());
  }
});

test('public content consistently identifies the simulation', () => {
  assert.equal(site.brand, 'VUPAY');
  assert.equal(new URL(site.url).hostname, site.domain);
  assert.match(site.description, /simulation|simulated/i);
  assert.match(site.demoNotice, /no real money/i);
  assert.match(site.demoNotice, /sample data/i);
  assert.equal(site.repository, 'https://github.com/esJayaram/VUPay');
  assert.ok(site.faqs.some(faq => faq.id === 'real-money' && /no funds/i.test(faq.answer)));
  assert.ok(site.faqs.some(faq => faq.id === 'privacy' && /do not enter/i.test(faq.answer)));
});

test('landing navigation targets are present', () => {
  for (const id of ['features', 'how-it-works', 'security', 'developer-api', 'faq']) {
    assert.ok(landing.includes('id="' + id + '"'), 'Missing target: ' + id);
  }
  for (const [, id] of [ ...landing.matchAll(/href="#([a-z-]+)"/g), ...navbar.matchAll(/href="#([a-z-]+)"/g)]) {
    assert.ok(landing.includes('id="' + id + '"'), 'Broken navigation target: ' + id);
  }
});

test('landing images use existing build-resolved asset imports', () => {
  const imports = [...landing.matchAll(/from '([^']+\.jpg)'/g)];
  assert.equal(imports.length, 3);
  for (const [, path] of imports) {
    assert.ok(existsSync(new URL(path, file('../src/components/LandingPage.tsx'))), 'Missing asset: ' + path);
  }
  assert.ok(!landing.includes('src="/src/assets/'));
});

test('metadata and page copy exclude obsolete marketing references', () => {
  const text = [read('../index.html'), read('../metadata.json'), landing, read('../src/components/DeveloperApiView.tsx'), read('../src/components/OnboardingTour.tsx')].join('\n');
  for (const stale of ['github.com/vupay/vupay-core', '256-bit AES', '₹180+ Cr', '99.99%', 'npm install @vupay/sdk']) {
    assert.ok(!text.includes(stale), 'Stale copy: ' + stale);
  }
});
