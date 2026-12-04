import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  normalizeChannel,
  parseCsvRows,
  parseRedFlags,
  parseScamsFromCsv,
  sanitizeHttpUrl,
} from '../server/csvParser.ts';

describe('csvParser', () => {
  it('parses RFC-4180 quoted fields, escaped quotes, and embedded commas', () => {
    const csv = 'Title,Summary\n"Hello, ""World""","Line 1\nLine 2"';
    const rows = parseCsvRows(csv);
    expect(rows).toEqual([
      ['Title', 'Summary'],
      ['Hello, "World"', 'Line 1\nLine 2'],
    ]);
  });

  it('parses the included sample-scams-sheet.csv cleanly and newest-first', () => {
    const csvPath = path.resolve(process.cwd(), 'sample-scams-sheet.csv');
    const csv = readFileSync(csvPath, 'utf8');
    const scams = parseScamsFromCsv(csv);

    expect(scams).toHaveLength(7);
    expect(scams[0].title).toContain('AI Voice-Cloned');
    expect(scams[0].channel).toBe('AI / Deepfake');
    expect(scams[0].redFlags).toHaveLength(3);
    expect(scams[0].sourceName).toBe('Action Fraud');
    expect(scams[0].sourceUrl).toBe('https://www.actionfraud.police.uk/');

    // Verify descending date order
    for (let i = 1; i < scams.length; i++) {
      expect(Date.parse(scams[i - 1].date)).toBeGreaterThanOrEqual(
        Date.parse(scams[i].date)
      );
    }
  });

  it('handles UK DD/MM/YYYY dates, BOM, flexible headers, and XSS URL rejection', () => {
    const csv = [
      '\uFEFFHeadline,Date Added,Category,Summary,Warning Signs,Source',
      'Older Scam,01/10/2026,sms,Text link scam,Flag A; Flag B,javascript:alert(1)',
      'Newer Scam,15/11/2026,Voice Clone,Clone scam,Flag 1 | Flag 2,https://www.ncsc.gov.uk/guidance/phishing',
    ].join('\r\n');

    const scams = parseScamsFromCsv(csv);
    expect(scams).toHaveLength(2);

    // Newer scam comes first
    expect(scams[0].title).toBe('Newer Scam');
    expect(scams[0].date).toBe('2026-11-15');
    expect(scams[0].channel).toBe('AI / Deepfake');
    expect(scams[0].redFlags).toEqual(['Flag 1', 'Flag 2']);
    expect(scams[0].sourceName).toBe('ncsc.gov.uk');
    expect(scams[0].sourceUrl).toBe('https://www.ncsc.gov.uk/guidance/phishing');

    // Older scam rejects javascript: URL
    expect(scams[1].title).toBe('Older Scam');
    expect(scams[1].date).toBe('2026-10-01');
    expect(scams[1].channel).toBe('Text/SMS');
    expect(scams[1].redFlags).toEqual(['Flag A', 'Flag B']);
    expect(scams[1].sourceUrl).toBe('');
  });

  it('normalizes channels and red flags safely', () => {
    expect(normalizeChannel('WhatsApp message')).toBe('WhatsApp');
    expect(normalizeChannel('Phishing Email')).toBe('Email');
    expect(normalizeChannel('Unknown thing')).toBe('Other');
    expect(parseRedFlags('• One\n- Two\n* Three')).toEqual(['One', 'Two', 'Three']);
    expect(sanitizeHttpUrl('https://example.com/a')).toBe('https://example.com/a');
    expect(sanitizeHttpUrl('javascript:void(0)')).toBe('');
  });
});
