import type { ScamAlert, ScamsApiResponse } from '../src/types.ts';
import { parseScamsFromCsv } from './csvParser.ts';
import { SAMPLE_SCAMS } from './sampleScams.ts';

export const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const DEFAULT_FETCH_TIMEOUT_MS = 8000;

interface CacheEntry {
  scams: ScamAlert[];
  fetchedAt: number;
}

export interface ScamServiceOptions {
  sheetCsvUrl?: string;
  cacheTtlMs?: number;
  fetchTimeoutMs?: number;
  fetchFn?: typeof fetch;
  nowFn?: () => number;
}

export class ScamService {
  private readonly sheetCsvUrl: string;
  private readonly cacheTtlMs: number;
  private readonly fetchTimeoutMs: number;
  private readonly fetchFn: typeof fetch;
  private readonly nowFn: () => number;
  private cache: CacheEntry | null = null;

  constructor(options: ScamServiceOptions = {}) {
    this.sheetCsvUrl = (options.sheetCsvUrl ?? process.env.SHEET_CSV_URL ?? '').trim();
    this.cacheTtlMs = options.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;
    this.fetchTimeoutMs = options.fetchTimeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS;
    this.fetchFn = options.fetchFn ?? fetch;
    this.nowFn = options.nowFn ?? (() => Date.now());
  }

  async getScams(): Promise<ScamsApiResponse> {
    const now = this.nowFn();

    if (!this.sheetCsvUrl) {
      return {
        scams: SAMPLE_SCAMS,
        meta: {
          source: 'sample',
          lastUpdated: new Date(now).toISOString(),
          total: SAMPLE_SCAMS.length,
          notice:
            'Showing sample UK scam alerts. Add your published Google Sheet CSV link to SHEET_CSV_URL in Replit Secrets to go live.',
        },
      };
    }

    // Serve fresh cache if still within TTL
    if (this.cache && now - this.cache.fetchedAt < this.cacheTtlMs) {
      return {
        scams: this.cache.scams,
        meta: {
          source: 'sheet',
          lastUpdated: new Date(this.cache.fetchedAt).toISOString(),
          total: this.cache.scams.length,
        },
      };
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.fetchTimeoutMs);
      let csvText: string;

      try {
        const res = await this.fetchFn(this.sheetCsvUrl, {
          signal: controller.signal,
          headers: {
            Accept: 'text/csv, text/plain;q=0.9, */*;q=0.8',
          },
        });

        if (!res.ok) {
          throw new Error(`Google Sheet responded with HTTP ${res.status}`);
        }

        csvText = await res.text();
      } finally {
        clearTimeout(timeout);
      }

      const scams = parseScamsFromCsv(csvText);
      this.cache = { scams, fetchedAt: now };

      return {
        scams,
        meta: {
          source: 'sheet',
          lastUpdated: new Date(now).toISOString(),
          total: scams.length,
        },
      };
    } catch (err) {
      console.error('[ScamService] Failed to refresh Google Sheet CSV:', err);

      if (this.cache) {
        return {
          scams: this.cache.scams,
          meta: {
            source: 'cache-fallback',
            lastUpdated: new Date(this.cache.fetchedAt).toISOString(),
            total: this.cache.scams.length,
            notice:
              'Showing the most recent saved alerts while we reconnect to the live feed.',
          },
        };
      }

      return {
        scams: SAMPLE_SCAMS,
        meta: {
          source: 'sample',
          lastUpdated: new Date(now).toISOString(),
          total: SAMPLE_SCAMS.length,
          notice:
            'Could not reach the Google Sheet right now, so sample UK alerts are shown instead.',
        },
      };
    }
  }
}
