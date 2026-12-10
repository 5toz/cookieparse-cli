import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSetCookie } from '../src/parser.ts';

test('keeps expiry text unchanged', () => {
  const cookie = parseSetCookie('id=1; Expires=Thu, 01 Jan 2026 00:00:00 GMT');
  assert.equal(cookie.expires, 'Thu, 01 Jan 2026 00:00:00 GMT');
});

test('reports session cookies without expiry', () => {
  const cookie = parseSetCookie('id=1');
  assert.equal(cookie.expires, null);
  assert.equal(cookie.maxAge, null);
});
