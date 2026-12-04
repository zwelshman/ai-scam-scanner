import { ShieldAlert, Info } from 'lucide-react';
import type { ScamsApiResponse } from '../types';
import { formatUkDate } from '../utils/share';

interface HeaderProps {
  meta: ScamsApiResponse['meta'] | null;
}

export function Header({ meta }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true">
            <ShieldAlert size={26} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="site-title">Scam Watch AI</h1>
            <p className="site-subtitle">
              The latest scams going around the UK and possibly globally, explained in plain English so you can spot them.
            </p>
          </div>
        </div>

        {meta && (
          <div className="header-meta" aria-live="polite">
            <span className="meta-pill">
              {meta.total} {meta.total === 1 ? 'alert' : 'alerts'}
            </span>
            <span className="meta-updated">
              Updated {formatUkDate(meta.lastUpdated)}
            </span>
          </div>
        )}
      </div>

      {meta?.notice && (
        <div className="container">
          <div className="notice-banner" role="status">
            <Info size={18} className="notice-icon" aria-hidden="true" />
            <span>{meta.notice}</span>
          </div>
        </div>
      )}
    </header>
  );
}
