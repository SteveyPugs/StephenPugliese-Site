import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterPage } from '../src/lib/insight-filter.ts';

const items = Array.from({ length: 14 }, (_, i) => ({
  category: i % 2 === 0 ? 'Engineering leadership' : 'AI & platforms',
  search: i % 2 === 0 ? 'Leadership team growth' : 'AI MCP agents',
  id: i,
}));

test('six articles per page, clamps page bounds', () => {
  assert.equal(filterPage(items, 'all', '', 1).visible.length, 6);
  const last = filterPage(items, 'all', '', 99);
  assert.deepEqual(
    last.visible.map((item) => item.id),
    [12, 13],
  );
  assert.equal(last.page, 3);
});

test('category and query combine case-insensitively across words', () => {
  const result = filterPage(items, 'AI & platforms', 'MCP agents', 1);
  assert.equal(result.matches.length, 7);
  assert.equal(result.totalPages, 2);
  assert.equal(filterPage(items, 'Engineering leadership', 'MCP', 3).matches.length, 0);
});
