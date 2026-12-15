import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, normalizeUrl, parseBookmarks } from '../src/lib/bookmarks.mjs';

test('normalizes URLs with and without https to the same value', () => {
  assert.equal(normalizeUrl('example.com'), normalizeUrl('https://example.com'));
  assert.equal(normalizeUrl('  example.com/path  '), 'https://example.com/path');
  assert.equal(normalizeUrl('localhost:4321'), 'https://localhost:4321/');
});

test('recovers gracefully from empty, corrupted, legacy, and non-array storage', () => {
  const invalidStorageValues = [
    null,
    '',
    '   ',
    '{not-json',
    JSON.stringify({ url: 'https://example.com', slug: 'mona-7fk2' }),
    JSON.stringify(['https://example.com']),
  ];

  for (const value of invalidStorageValues) {
    assert.doesNotThrow(() => parseBookmarks(value));
    assert.deepEqual(parseBookmarks(value), []);
  }
});

test('drops malformed entries and returns only validated bookmark fields', () => {
  const parsed = parseBookmarks(JSON.stringify([
    { url: 'example.com', slug: 'mona-7fk2', extra: 'ignored' },
    { url: 'javascript:alert(1)', slug: 'mona-8gk2' },
    { url: 'https://example.com', slug: 'invalid' },
    null,
  ]));

  assert.deepEqual(parsed, [{ url: 'https://example.com/', slug: 'mona-7fk2' }]);
});

test('formats saved bookmarks with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://example.com/', slug: 'mona-7fk2' }),
    'https://example.com/ :: mona-7fk2',
  );
});

test('generates a unique four-character Base62 slug', () => {
  let suffix = 0;
  const slug = generateSlug(['mona-0000'], () => new Uint8Array([0, 0, 0, suffix++]));
  assert.equal(slug, 'mona-0001');
  assert.match(slug, /^mona-[0-9a-zA-Z]{4}$/);
});
