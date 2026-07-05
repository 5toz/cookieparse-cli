export type SameSite = 'Strict' | 'Lax' | 'None';

export interface CookieRecord {
  name: string;
  value: string;
  domain: string | null;
  path: string | null;
  expires: string | null;
  maxAge: number | null;
  secure: boolean;
  httpOnly: boolean;
  sameSite: SameSite | null;
}

export interface ParseIssue {
  line: number;
  message: string;
}

export interface ParseResult {
  records: CookieRecord[];
  issues: ParseIssue[];
}

function stripHeaderPrefix(line: string): string {
  const trimmed = line.trim();
  if (trimmed.toLowerCase().startsWith('set-cookie:')) {
    return trimmed.slice(11).trim();
  }
  return trimmed;
}

function applyAttribute(record: CookieRecord, attribute: string): void {
  const equal = attribute.indexOf('=');
  const key = (equal === -1 ? attribute : attribute.slice(0, equal)).trim().toLowerCase();
  const value = equal === -1 ? '' : attribute.slice(equal + 1).trim();

  switch (key) {
    case 'domain':
      record.domain = value || null;
      break;
    case 'path':
      record.path = value || null;
      break;
    case 'expires':
      record.expires = value || null;
      break;
    case 'max-age': {
      const parsed = Number.parseInt(value, 10);
      if (!Number.isFinite(parsed)) {
        throw new Error('invalid max-age value');
      }
      record.maxAge = parsed;
      break;
    }
    case 'secure':
      record.secure = true;
      break;
    case 'httponly':
      record.httpOnly = true;
      break;
    case 'samesite': {
      const mode = value.toLowerCase();
      if (mode === 'strict') record.sameSite = 'Strict';
      else if (mode === 'lax') record.sameSite = 'Lax';
      else if (mode === 'none') record.sameSite = 'None';
      else record.sameSite = null;
      break;
    }
  }
}

export function parseSetCookie(line: string): CookieRecord {
  const header = stripHeaderPrefix(line);
  if (!header) throw new Error('empty Set-Cookie header');

  const semicolon = header.indexOf(';');
  const pair = semicolon === -1 ? header : header.slice(0, semicolon);
  const attributes = semicolon === -1 ? '' : header.slice(semicolon + 1);
  const equal = pair.indexOf('=');
  if (equal <= 0) throw new Error('missing cookie name or value');

  const record: CookieRecord = {
    name: pair.slice(0, equal).trim(),
    value: pair.slice(equal + 1).trim(),
    domain: null,
    path: null,
    expires: null,
    maxAge: null,
    secure: false,
    httpOnly: false,
    sameSite: null,
  };

  if (!record.name) throw new Error('missing cookie name or value');

  for (const part of attributes.split(';')) {
    const attribute = part.trim();
    if (attribute) applyAttribute(record, attribute);
  }

  return record;
}

export function parseHeaderText(text: string): ParseResult {
  const records: CookieRecord[] = [];
  const issues: ParseIssue[] = [];
  const lines = text.split('\n');

  lines.forEach((rawLine, index) => {
    const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    try {
      records.push(parseSetCookie(line));
    } catch (error) {
      issues.push({
        line: index + 1,
        message: error instanceof Error ? error.message : 'parse failed',
      });
    }
  });

  return { records, issues };
}
