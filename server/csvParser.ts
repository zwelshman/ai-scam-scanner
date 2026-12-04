import { createHash } from 'node:crypto';
import type { ScamAlert, ScamChannel } from '../src/types.ts';

/**
 * RFC-4180 compliant CSV parser.
 * Handles quoted fields, escaped quotes (""), embedded commas, and CRLF/LF newlines.
 */
export function parseCsvRows(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, ''); // Strip UTF-8 BOM if present
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  // Push trailing field/row if non-empty
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

export function normalizeChannel(raw: string): ScamChannel {
  const val = raw.trim().toLowerCase();
  if (!val) return 'Other';

  if (/\bai\b/.test(val) || val.includes('deepfake') || val.includes('voice clone')) {
    return 'AI / Deepfake';
  }
  if (val.includes('whatsapp')) {
    return 'WhatsApp';
  }
  if (val.includes('sms') || val.includes('text')) {
    return 'Text/SMS';
  }
  if (val.includes('phone') || val.includes('call') || val.includes('vishing')) {
    return 'Phone Call';
  }
  if (val.includes('email') || val.includes('phishing')) {
    return 'Email';
  }
  if (
    val.includes('social') ||
    val.includes('facebook') ||
    val.includes('instagram') ||
    val.includes('tiktok') ||
    val.includes('youtube') ||
    val.includes('marketplace')
  ) {
    return 'Social Media';
  }
  if (val.includes('web') || val.includes('site') || val.includes('qr') || val.includes('online')) {
    return 'Website';
  }
  return 'Other';
}

export function parseRedFlags(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  let parts: string[];
  if (trimmed.includes('|')) {
    parts = trimmed.split('|');
  } else if (trimmed.includes('\n')) {
    parts = trimmed.split(/\r?\n/);
  } else if (trimmed.includes(';')) {
    parts = trimmed.split(';');
  } else {
    parts = [trimmed];
  }

  return parts
    .map((item) => item.trim().replace(/^[-•*]\s*/, '').trim())
    .filter((item) => item.length > 0);
}

export function sanitizeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function deriveSourceName(rawName: string, sourceUrl: string): string {
  const cleaned = rawName.trim();
  if (cleaned) return cleaned;
  if (!sourceUrl) return 'Official Source';
  try {
    const host = new URL(sourceUrl).hostname.replace(/^www\./, '');
    return host;
  } catch {
    return 'Official Source';
  }
}

function parseSortableTimestamp(dateStr: string): number {
  const trimmed = dateStr.trim();
  if (!trimmed) return 0;

  // Support DD/MM/YYYY (common in UK Google Sheets)
  const ukMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (ukMatch) {
    const [, dd, mm, yyyy] = ukMatch;
    const iso = `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}T00:00:00Z`;
    const ts = Date.parse(iso);
    return Number.isNaN(ts) ? 0 : ts;
  }

  const ts = Date.parse(trimmed);
  return Number.isNaN(ts) ? 0 : ts;
}

function normalizeDateString(dateStr: string): string {
  const trimmed = dateStr.trim();
  if (!trimmed) return '';
  const ukMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (ukMatch) {
    const [, dd, mm, yyyy] = ukMatch;
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  }
  return trimmed;
}

function makeScamId(title: string, date: string, index: number): string {
  const digest = createHash('sha1')
    .update(`${title}|${date}|${index}`)
    .digest('hex')
    .slice(0, 10);
  return `scam-${digest}`;
}

export function parseScamsFromCsv(csvText: string): ScamAlert[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headerMap = new Map<string, number>();
  rows[0].forEach((col, idx) => {
    headerMap.set(normalizeHeader(col), idx);
  });

  const getCol = (row: string[], ...candidates: string[]): string => {
    for (const key of candidates) {
      const idx = headerMap.get(key);
      if (idx !== undefined && idx < row.length) {
        return row[idx] ?? '';
      }
    }
    return '';
  };

  const parsed: Array<{ alert: ScamAlert; ts: number; order: number }> = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const title = getCol(row, 'title', 'scamtitle', 'headline', 'name').trim();
    const shortSummary = getCol(
      row,
      'shortsummary',
      'summary',
      'description',
      'details'
    ).trim();

    // Skip incomplete rows without a title
    if (!title) continue;

    const rawDate = getCol(row, 'date', 'dateadded', 'published', 'lastseen');
    const date = normalizeDateString(rawDate);
    const channel = normalizeChannel(getCol(row, 'channel', 'category', 'type', 'medium'));
    const redFlags = parseRedFlags(getCol(row, 'redflags', 'warningsigns', 'whattowatchfor', 'flags'));

    // Support either separate Source Name + Source URL columns, or a single Source column
    const rawSourceUrl = getCol(row, 'sourceurl', 'sourcelink', 'url', 'link');
    const rawSourceName = getCol(row, 'sourcename', 'source', 'publisher');

    let sourceUrl = sanitizeHttpUrl(rawSourceUrl);
    let sourceName = rawSourceName.trim();

    if (!sourceUrl && sourceName) {
      const urlFromSource = sanitizeHttpUrl(sourceName);
      if (urlFromSource) {
        sourceUrl = urlFromSource;
        sourceName = '';
      }
    }

    const alert: ScamAlert = {
      id: makeScamId(title, date, i),
      title,
      date,
      channel,
      shortSummary,
      redFlags,
      sourceName: deriveSourceName(sourceName, sourceUrl),
      sourceUrl,
    };

    parsed.push({
      alert,
      ts: parseSortableTimestamp(date),
      order: i,
    });
  }

  // Sort newest-first; tie-break by original sheet order
  parsed.sort((a, b) => {
    if (b.ts !== a.ts) return b.ts - a.ts;
    return a.order - b.order;
  });

  return parsed.map((entry) => entry.alert);
}
