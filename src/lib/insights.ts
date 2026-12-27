import { getCollection, type CollectionEntry } from 'astro:content';

export type Insight = CollectionEntry<'insights'>;
export const previewDrafts = import.meta.env.DEV || import.meta.env.MODE === 'preview';

export async function getInsights(includeDrafts = previewDrafts) {
  return (await getCollection('insights', ({ data }) => includeDrafts || !data.draft)).sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

export function readingTime(entry: Insight) {
  return Math.max(1, Math.ceil((entry.body ?? '').trim().split(/\s+/).length / 220));
}

export function displayDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

export async function relatedInsights(entry: Insight) {
  return (await getInsights())
    .filter((candidate) => candidate.id !== entry.id)
    .map((candidate) => ({
      candidate,
      score:
        Number(candidate.data.category === entry.data.category) * 2 +
        candidate.data.tags.filter((tag) => entry.data.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ candidate }) => candidate);
}

export async function insightRevision(post: Insight) {
  const content = new TextEncoder().encode(
    JSON.stringify([
      post.id,
      post.body,
      post.data.title,
      post.data.description,
      post.data.publishedAt,
      post.data.category,
      post.data.tags,
      post.data.linkedinCaption,
      post.data.linkedinPublish,
    ]),
  );
  const digest = await crypto.subtle.digest('SHA-256', content);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
