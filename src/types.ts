export type ScamChannel =
  | 'Text/SMS'
  | 'Phone Call'
  | 'Email'
  | 'WhatsApp'
  | 'Social Media'
  | 'AI / Deepfake'
  | 'Website'
  | 'Other';

export const SCAM_CHANNELS: readonly ScamChannel[] = [
  'Text/SMS',
  'Phone Call',
  'Email',
  'WhatsApp',
  'Social Media',
  'AI / Deepfake',
  'Website',
] as const;

export interface ScamAlert {
  id: string;
  title: string;
  date: string;
  channel: ScamChannel;
  shortSummary: string;
  redFlags: string[];
  sourceName: string;
  sourceUrl: string;
}

export type DataSourceMode = 'sheet' | 'cache-fallback' | 'sample';

export interface ScamsApiResponse {
  scams: ScamAlert[];
  meta: {
    source: DataSourceMode;
    lastUpdated: string;
    total: number;
    notice?: string;
  };
}
