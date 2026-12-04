import { Search, X } from 'lucide-react';
import type { ScamChannel } from '../types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedChannel: ScamChannel | 'All';
  onSelectChannel: (channel: ScamChannel | 'All') => void;
  availableChannels: Array<{ channel: ScamChannel; count: number }>;
  totalCount: number;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  selectedChannel,
  onSelectChannel,
  availableChannels,
  totalCount,
}: FilterBarProps) {
  return (
    <section className="filter-section" aria-label="Search and filter scam alerts">
      <div className="search-wrap">
        <Search size={19} className="search-icon" aria-hidden="true" />
        <label htmlFor="scam-search" className="sr-only">
          Search scams
        </label>
        <input
          id="scam-search"
          type="search"
          className="search-input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search scams (e.g. Evri, HMRC, WhatsApp, bank, voice)..."
          autoComplete="off"
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="channel-pills" role="group" aria-label="Filter by channel">
        <button
          type="button"
          className={`pill ${selectedChannel === 'All' ? 'pill-active' : ''}`}
          aria-pressed={selectedChannel === 'All'}
          onClick={() => onSelectChannel('All')}
        >
          All <span className="pill-count">{totalCount}</span>
        </button>

        {availableChannels.map(({ channel, count }) => (
          <button
            key={channel}
            type="button"
            className={`pill ${selectedChannel === channel ? 'pill-active' : ''}`}
            aria-pressed={selectedChannel === channel}
            onClick={() => onSelectChannel(channel)}
          >
            {channel} <span className="pill-count">{count}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
