import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FilterChips, SearchInput } from '../components/layout/ExplorerWidgets';
import { ARCHIVE_RECORDS, unique } from '../data/archive';
import { SubPage } from './SubPage';

const TYPES = unique(ARCHIVE_RECORDS.map((r) => r.type));
const YEARS = unique(ARCHIVE_RECORDS.map((r) => r.year)).sort().reverse();

export default function ArchiveRoute() {
  const { state } = useLocation() as { state?: { type?: string } };
  const [query, setQuery] = useState('');
  const [type, setType] = useState(state?.type || '');
  const [year, setYear] = useState('');

  const filtered = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return ARCHIVE_RECORDS.filter(
      (rec) =>
        (!type || rec.type === type) &&
        (!year || rec.year === year) &&
        terms.every((term) =>
          `${rec.type} ${rec.title} ${rec.meta} ${rec.when ?? ''} ${rec.details ?? ''}`
            .toLowerCase()
            .includes(term)
        )
    );
  }, [query, type, year]);

  return (
    <SubPage title="Academic archive" lines={['Academic', 'archive.']}>
      <div className="explorer__bar">
        <SearchInput
          id="archive-search"
          value={query}
          onChange={setQuery}
          label="Search every verified record"
        />
        <FilterChips label="Filter by category" options={TYPES} value={type} onChange={setType} />
        <label className="select">
          Year
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">Any</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="page__count" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
      </p>

      <ul className="ledger">
        <AnimatePresence mode="popLayout">
          {filtered.map((rec) => (
            <motion.li
              key={rec.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32 }}
            >
              <span className="ledger__type">{rec.type}</span>
              <div>
                <h2>{rec.title}</h2>
                {rec.meta && <p>{rec.meta}</p>}
                {rec.details && <p>{rec.details}</p>}
              </div>
              <span className="ledger__when">{rec.when || ''}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {!filtered.length && (
        <p className="empty">
          Nothing matches.{' '}
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setType('');
              setYear('');
            }}
          >
            Clear all filters
          </button>
        </p>
      )}
    </SubPage>
  );
}
