import type { CookieRecord } from './parser.ts';

function shorten(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 3)}...`;
}

function flags(record: CookieRecord): string {
  const parts: string[] = [];
  if (record.secure) parts.push('Secure');
  if (record.httpOnly) parts.push('HttpOnly');
  if (record.sameSite) parts.push(record.sameSite);
  return parts.join(',') || '-';
}

function expiry(record: CookieRecord): string {
  if (record.maxAge !== null) return `Max-Age=${record.maxAge}`;
  if (record.expires) return record.expires;
  return 'session';
}

export function formatTable(records: CookieRecord[]): string {
  if (records.length === 0) return 'No cookies parsed.';

  const headers = ['NAME', 'VALUE', 'DOMAIN', 'PATH', 'EXPIRES', 'FLAGS'];
  const rows = records.map((record) => [
    shorten(record.name, 24),
    shorten(record.value, 28),
    record.domain ?? '-',
    record.path ?? '-',
    shorten(expiry(record), 30),
    flags(record),
  ]);
  const widths = headers.map((header, index) =>
    Math.max(header.length, ...rows.map((row) => row[index].length))
  );
  const render = (cells: string[]): string =>
    cells.map((cell, index) => cell.padEnd(widths[index])).join('  ');
  const divider = widths.map((width) => '-'.repeat(width)).join('  ');

  return [render(headers), divider, ...rows.map(render)].join('\n');
}

export function formatJson(records: CookieRecord[]): string {
  return JSON.stringify(records, null, 2);
}
