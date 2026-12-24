export const pageSize = 6;
export function filterPage<T extends { category: string; search: string }>(
  items: T[],
  category: string,
  query: string,
  requestedPage: number,
) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = items.filter(
    (item) =>
      (category === 'all' || category === item.category) &&
      terms.every((term) => item.search.toLowerCase().includes(term)),
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  return {
    matches,
    page,
    totalPages,
    visible: matches.slice((page - 1) * pageSize, page * pageSize),
  };
}
