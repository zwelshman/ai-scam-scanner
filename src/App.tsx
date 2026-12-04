import { useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { ScamChannel, ScamsApiResponse } from './types';
import { SCAM_CHANNELS } from './types';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { ScamCard } from './components/ScamCard';
import { UkHelpFooter } from './components/UkHelpFooter';

export function App() {
  const [data, setData] = useState<ScamsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<ScamChannel | 'All'>('All');

  const fetchScams = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/scams');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json: ScamsApiResponse = await res.json();
      setData(json);
    } catch {
      setError('We could not load the latest scam alerts right now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchScams();
  }, []);

  const scams = data?.scams ?? [];

  const availableChannels = useMemo(() => {
    const counts = new Map<ScamChannel, number>();
    for (const scam of scams) {
      counts.set(scam.channel, (counts.get(scam.channel) ?? 0) + 1);
    }

    const ordered: Array<{ channel: ScamChannel; count: number }> = [];
    for (const ch of SCAM_CHANNELS) {
      const count = counts.get(ch);
      if (count) ordered.push({ channel: ch, count });
    }
    const otherCount = counts.get('Other');
    if (otherCount) ordered.push({ channel: 'Other', count: otherCount });
    return ordered;
  }, [scams]);

  const filteredScams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scams.filter((scam) => {
      if (selectedChannel !== 'All' && scam.channel !== selectedChannel) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        scam.title,
        scam.channel,
        scam.shortSummary,
        scam.sourceName,
        ...scam.redFlags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [scams, searchQuery, selectedChannel]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedChannel('All');
  };

  return (
    <div className="page-shell">
      <Header meta={data?.meta ?? null} />

      <main className="container main-content">
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedChannel={selectedChannel}
          onSelectChannel={setSelectedChannel}
          availableChannels={availableChannels}
          totalCount={scams.length}
        />

        {loading && (
          <div className="status-box" role="status" aria-live="polite">
            Loading the latest UK scam alerts...
          </div>
        )}

        {!loading && error && (
          <div className="status-box status-error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn-retry" onClick={fetchScams}>
              <RefreshCw size={16} aria-hidden="true" />
              <span>Try again</span>
            </button>
          </div>
        )}

        {!loading && !error && filteredScams.length === 0 && (
          <div className="status-box">
            <p className="empty-title">No scam alerts match your search.</p>
            <p className="empty-desc">
              Try a simpler word (like &ldquo;bank&rdquo;, &ldquo;delivery&rdquo;, or &ldquo;WhatsApp&rdquo;) or clear your filters.
            </p>
            {(searchQuery || selectedChannel !== 'All') && (
              <button type="button" className="btn-retry" onClick={resetFilters}>
                Show all alerts
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredScams.length > 0 && (
          <section className="scam-list" aria-label="Latest UK scam alerts">
            {filteredScams.map((scam) => (
              <ScamCard key={scam.id} scam={scam} />
            ))}
          </section>
        )}
      </main>

      <UkHelpFooter />
    </div>
  );
}

export default App;
