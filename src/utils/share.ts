import type { ScamAlert } from '../types';

export function formatUkDate(dateStr: string): string {
  if (!dateStr) return '';
  const ts = Date.parse(dateStr);
  if (Number.isNaN(ts)) return dateStr;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(ts));
}

export function buildShareText(scam: ScamAlert): string {
  const lines: string[] = [
    `⚠️ UK Scam Alert: ${scam.title}`,
    `Channel: ${scam.channel}`,
    '',
    scam.shortSummary,
  ];

  if (scam.redFlags.length > 0) {
    lines.push('', 'What to watch out for:');
    for (const flag of scam.redFlags) {
      lines.push(`• ${flag}`);
    }
  }

  if (scam.sourceUrl) {
    lines.push('', `More info (${scam.sourceName}): ${scam.sourceUrl}`);
  } else if (scam.sourceName) {
    lines.push('', `Source: ${scam.sourceName}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(scam: ScamAlert): string {
  const text = buildShareText(scam);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
