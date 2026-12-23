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
