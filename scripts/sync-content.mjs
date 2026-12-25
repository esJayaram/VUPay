import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const site = JSON.parse(read('../src/content/site.json'));
const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
);
const title = escapeHtml(site.title);
const description = escapeHtml(site.description);
const canonical = escapeHtml(site.url);
const brand = escapeHtml(site.brand);

// Generate the public metadata from the same content source as the website.
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#101B35" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:site_name" content="${brand}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonical}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body>
    <noscript>VUPAY is a simulated digital wallet demonstration. Enable JavaScript to explore the interactive demo.</noscript>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

const metadata = JSON.stringify({
  ...JSON.parse(read('../metadata.json')),
  name: site.title,
  description: site.description,
}, null, 2) + '\n';

const outputs = [['../index.html', html], ['../metadata.json', metadata]];
const check = process.argv.includes('--check');
let drift = false;
for (const [path, expected] of outputs) {
  if (check) {
    if (read(path) !== expected) {
      console.error(`Out-of-date content metadata: ${path}`);
      drift = true;
    }
  } else {
    writeFileSync(new URL(path, import.meta.url), expected, 'utf8');
    console.log(`Updated ${path}`);
  }
}
if (drift) {
  console.error('Run npm run content:sync and commit the generated changes.');
  process.exitCode = 1;
} else if (check) {
  console.log('Content metadata is synchronized.');
}
