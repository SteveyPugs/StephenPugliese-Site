import type { APIRoute } from 'astro';
import { getInsights, insightRevision } from '../lib/insights';

export function getStaticPaths() {
  return import.meta.env.MODE === 'linkedin'
    ? [{ params: { manifest: '_linkedin-manifest' } }]
    : [];
}

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('Missing canonical site URL');
  const root = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const posts = await Promise.all(
    (await getInsights(false))
      .filter((post) => post.data.linkedinPublish)
      .map(async (post) => ({
        slug: post.id,
        title: post.data.title,
        description: post.data.description,
        caption: post.data.linkedinCaption,
        url: new URL(root + 'insights/' + post.id + '/', site).href,
        revision: await insightRevision(post),
      })),
  );
  return new Response(JSON.stringify(posts), { headers: { 'Content-Type': 'application/json' } });
};
