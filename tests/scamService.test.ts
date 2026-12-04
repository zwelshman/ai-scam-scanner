import { describe, expect, it, vi } from 'vitest';
import { ScamService } from '../server/scamService.ts';

const SAMPLE_CSV = [
  'Title,Date,Channel,Short Summary,Red Flags,Source Name,Source URL',
  'Fake Parcel Text,2026-12-01,Text/SMS,Asks for £1.99 fee.,Odd link | Asks for card,Which?,https://www.which.co.uk/',
].join('\n');

describe('ScamService', () => {
  it('returns built-in sample scams when SHEET_CSV_URL is not configured', async () => {
    const service = new ScamService({ sheetCsvUrl: '' });
    const result = await service.getScams();

    expect(result.meta.source).toBe('sample');
    expect(result.scams.length).toBeGreaterThan(0);
    expect(result.meta.notice).toContain('SHEET_CSV_URL');
  });

  it('caches Google Sheet responses for the configured TTL and refreshes after expiry', async () => {
    let now = 1_700_000_000_000;
    const fetchMock = vi.fn(async () => new Response(SAMPLE_CSV, { status: 200 }));

    const service = new ScamService({
      sheetCsvUrl: 'https://docs.google.com/spreadsheets/d/test/pub?output=csv',
      cacheTtlMs: 5 * 60 * 1000,
      fetchFn: fetchMock as unknown as typeof fetch,
      nowFn: () => now,
    });

    const first = await service.getScams();
    expect(first.meta.source).toBe('sheet');
    expect(first.scams).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 2 minutes later -> still cached
    now += 2 * 60 * 1000;
    const second = await service.getScams();
    expect(second.meta.source).toBe('sheet');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 6 minutes after initial fetch -> refreshes
    now += 4 * 60 * 1000;
    const third = await service.getScams();
    expect(third.meta.source).toBe('sheet');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('serves stale cached data if a subsequent refresh fails', async () => {
    let now = 1_700_000_000_000;
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(SAMPLE_CSV, { status: 200 }))
      .mockRejectedValueOnce(new Error('Network down'));

    const service = new ScamService({
      sheetCsvUrl: 'https://docs.google.com/spreadsheets/d/test/pub?output=csv',
      cacheTtlMs: 1000,
      fetchFn: fetchMock as unknown as typeof fetch,
      nowFn: () => now,
    });

    await service.getScams();

    // Advance past TTL and trigger failure
    now += 5000;
    const fallback = await service.getScams();
    expect(fallback.meta.source).toBe('cache-fallback');
    expect(fallback.scams).toHaveLength(1);
    expect(fallback.scams[0].title).toBe('Fake Parcel Text');
  });

  it('falls back to sample scams if the very first fetch fails', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('HTTP 500'));
    const service = new ScamService({
      sheetCsvUrl: 'https://docs.google.com/spreadsheets/d/test/pub?output=csv',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    const result = await service.getScams();
    expect(result.meta.source).toBe('sample');
    expect(result.scams.length).toBeGreaterThan(0);
  });
});
