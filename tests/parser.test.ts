import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHeaderText, parseSetCookie } from '../src/parser.ts';

test('parses name, value and flags', () => {
  const cookie = parseSetCookie('sid=abc123; Path=/; Domain=shop.test; Secure; HttpOnly; SameSite=Lax');
  assert.equal(cookie.name, 'sid');
  assert.equal(cookie.value, 'abc123');
  assert.equal(cookie.path, '/');
  assert.equal(cookie.domain, 'shop.test');
  assert.equal(cookie.secure, true);
  assert.equal(cookie.httpOnly, true);
  assert.equal(cookie.sameSite, 'Lax');
});

test('parses max-age and expires with comma', () => {
  const cookie = parseSetCookie('pref=xyz; Expires=Wed, 21 Oct 2015 07:28:00 GMT; Max-Age=3600');
  assert.equal(cookie.expires, 'Wed, 21 Oct 2015 07:28:00 GMT');
  assert.equal(cookie.maxAge, 3600);
});

test('ignores Set-Cookie prefix and collects issues', () => {
  const result = parseHeaderText('Set-Cookie: a=1; Secure\n\nbadline\nb=2; HttpOnly');
  assert.equal(result.records.length, 2);
  assert.equal(result.issues.length, 1);
  assert.equal(result.records[0].secure, true);
  assert.equal(result.records[1].httpOnly, true);
});

test('rejects empty cookie names', () => {
  assert.throws(() => parseSetCookie('=value'), /missing cookie name/);
});

test('handles unknown same-site values', () => {
  const cookie = parseSetCookie('c=3; SameSite=weird');
  assert.equal(cookie.sameSite, null);
});
