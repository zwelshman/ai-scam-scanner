import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Share2,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import type { ScamAlert, ScamChannel } from '../types';
import {
  buildShareText,
  buildWhatsAppShareUrl,
  formatUkDate,
} from '../utils/share';

interface ScamCardProps {
  scam: ScamAlert;
}

function getChannelBadgeMeta(channel: ScamChannel): {
  className: string;
  Icon: typeof MessageSquare;
} {
  switch (channel) {
    case 'AI / Deepfake':
      return { className: 'badge-ai', Icon: Sparkles };
    case 'Text/SMS':
      return { className: 'badge-sms', Icon: MessageSquare };
    case 'Phone Call':
      return { className: 'badge-phone', Icon: Phone };
    case 'WhatsApp':
      return { className: 'badge-whatsapp', Icon: MessageCircle };
    case 'Email':
      return { className: 'badge-email', Icon: Mail };
    case 'Social Media':
      return { className: 'badge-social', Icon: Users };
    case 'Website':
      return { className: 'badge-web', Icon: Globe };
    default:
      return { className: 'badge-other', Icon: Tag };
  }
}

export function ScamCard({ scam }: ScamCardProps) {
  const [copied, setCopied] = useState(false);
  const { className, Icon } = getChannelBadgeMeta(scam.channel);

  const handleCopy = async () => {
    const text = buildShareText(scam);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older browsers or non-HTTPS contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <article className="scam-card">
      <div className="card-top">
        <span className={`channel-badge ${className}`}>
          <Icon size={14} aria-hidden="true" />
          <span>{scam.channel}</span>
        </span>
        {scam.date && (
          <time className="card-date" dateTime={scam.date}>
            {formatUkDate(scam.date)}
          </time>
        )}
      </div>

      <h2 className="card-title">{scam.title}</h2>

      {scam.shortSummary && (
        <p className="card-summary">{scam.shortSummary}</p>
      )}

      {scam.redFlags.length > 0 && (
        <div className="red-flags-box">
          <h3 className="red-flags-heading">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>What to watch out for</span>
          </h3>
          <ul className="red-flags-list">
            {scam.redFlags.map((flag, index) => (
              <li key={index}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="card-footer">
        <div className="source-wrap">
          {scam.sourceUrl ? (
            <a
              href={scam.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="source-link"
            >
              <span>Source: {scam.sourceName}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : (
            <span className="source-text">Source: {scam.sourceName}</span>
          )}
        </div>

        <div className="share-actions">
          <a
            href={buildWhatsAppShareUrl(scam)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-share btn-whatsapp"
            aria-label={`Share ${scam.title} on WhatsApp`}
          >
            <Share2 size={15} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className={`btn-share btn-copy ${copied ? 'btn-copied' : ''}`}
            aria-label={`Copy ${scam.title} alert text`}
          >
            {copied ? (
              <>
                <Check size={15} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={15} aria-hidden="true" />
                <span>Copy alert</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
