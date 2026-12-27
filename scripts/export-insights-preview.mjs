import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, basename } from 'node:path';

// The preview is an offline review artifact, not an additional deployable route.
const output = '.insights-preview';
const site = join(output, 'site');
const read = (path) => readFileSync(path, 'utf8');
const index = read(join(site, 'insights/index.html'));
const canonical = index.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!canonical) throw new Error('Missing preview canonical URL');
const insightsUrl = new URL(canonical);
const root = insightsUrl.pathname.replace(/insights\/$/, '');
const main = (html) => {
  const match = html.match(/<main id="main">([\s\S]*?)<\/main>/);
  if (!match) throw new Error('Missing rendered main');
  return match[1];
};
const routes = [
  'insights',
  ...readdirSync(join(site, 'insights'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name),
];
function rewrite(html) {
  return html.replace(/href="([^"]+)"/g, (original, href) => {
    if (!href.startsWith(root) || !href.startsWith('/')) return original;
    const rest = href.slice(root.length);
    if (rest === 'insights/') return 'href="#review-insights"';
    if (rest.startsWith('insights/') && rest.endsWith('/')) {
      const slug = rest.slice('insights/'.length, -1);
      if (routes.includes(slug)) return 'href="#review-' + slug + '"';
    }
    return 'href="' + new URL(href, insightsUrl.origin).href + '"';
  });
}
let html = index.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) => {
  if (!href.includes('/_astro/')) throw new Error('Unexpected preview stylesheet');
  return '<style>' + read(join(site, '_astro', basename(href))) + '</style>';
});
const panels = routes
  .map((route) => {
    const path = route === 'insights' ? 'insights/index.html' : 'insights/' + route + '/index.html';
    return (
      '<section class="review-page" id="review-' +
      route +
      '">' +
      main(read(join(site, path))) +
      '</section>'
    );
  })
  .join('');
html = html.replace(
  /<main id="main">[\s\S]*?<\/main>/,
  () =>
    '<main id="main"><p class="wrap draft-notice" style="margin-block:16px">Offline editorial review · Contains drafts. Do not deploy or distribute publicly.</p>' +
    panels +
    '</main>',
);
html = rewrite(html);
// Keep the index's real filter/pagination logic and shared theme/menu scripts.
html = html.replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, href) => {
  const code = read(join(site, '_astro', basename(href)));
  if (/\bimport\s+(?:[^'"]*?from\s*)?['"]\./.test(code))
    throw new Error('Preview script has unresolved imports');
  return '<script type="module">' + code.replace(/<\/script/gi, '<\\/script') + '</script>';
});
const router = `<style>.review-js .review-page:not(.review-active){display:none}</style>
<script>
(function() {
  const panels = [...document.querySelectorAll('.review-page')];
  function update() {
    const target = panels.find(panel => '#'+panel.id===location.hash) || panels[0];
    panels.forEach(panel => panel.classList.toggle('review-active',panel===target));
    document.documentElement.classList.add('review-js');
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',update);
  update();
})();
</script>`;
html = html.replace('</body>', () => router + '</body>');
writeFileSync(join(output, 'Insights-review.html'), html);
console.log('Created ' + join(output, 'Insights-review.html') + ' (offline; do not deploy)');
