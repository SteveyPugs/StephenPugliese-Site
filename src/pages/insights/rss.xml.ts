import type { APIRoute } from 'astro';
import { getInsights } from '../../lib/insights';

const escapeXml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&apos;',
      })[char] ?? char,
  );

export const GET: APIRoute = async ({ site, url }) => {
  const root = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const page = new URL(root + 'insights/', site ?? url);
  const posts = await getInsights(false);
  const items = posts.map((post) => {
    const link = escapeXml(new URL(post.id + '/', page).href);
    return `<item><title>${escapeXml(post.data.title)}</title><link>${link}</link><guid>${link}</guid><description>${escapeXml(post.data.description)}</description><pubDate>${post.data.publishedAt.toUTCString()}</pubDate><category>${escapeXml(post.data.category)}</category></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Stephen Pugliese — Insights</title><link>${escapeXml(page.href)}</link><description>Perspectives on engineering leadership, AI, and software engineering.</description><atom:link href="${escapeXml(new URL('rss.xml', page).href)}" rel="self" type="application/rss+xml"/>${items.join('')}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
};
