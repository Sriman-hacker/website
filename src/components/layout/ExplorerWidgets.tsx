import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Plus, Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { unique } from '../../data/archive';
import { PROFILE } from '../../data/profile';
import { ALL_PUBLICATIONS, FEATURED_BOOKS } from '../../data/publications';
import type { FeaturedBook } from '../../data/types';
import { copyText } from '../../lib/clipboard';

export function FilterChips({
  options,
  value,
  onChange,
  label,
  all = 'All',
}: {
  options: string[];
  value: string;
  onChange: (next: string) => void;
  label: string;
  all?: string;
}) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {['', ...options].map((opt) => (
        <button
          key={opt || 'all'}
          type="button"
          aria-pressed={value === opt}
          onClick={() => onChange(opt)}
        >
          {opt || all}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  label,
  id,
}: {
  value: string;
  onChange: (next: string) => void;
  label: string;
  id: string;
}) {
  return (
    <label className="search" htmlFor={id}>
      <Search size={17} aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <input
        id={id}
        type="search"
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function AccordionItem({
  title,
  meta,
  aside,
  children,
}: {
  title: string;
  meta?: string;
  aside?: string | number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <motion.li
      layout="position"
      className={`acc ${open ? 'is-open' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button
        type="button"
        className="acc__head"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="acc__t">{title}</span>
        {meta && <span className="acc__m">{meta}</span>}
        {aside !== undefined && <span className="acc__a">{aside}</span>}
        <Plus size={20} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="acc__body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export function ConceptCover({ book }: { book: FeaturedBook }) {
  if (book.officialCover) {
    return (
      <div className="cover">
        <img src={book.officialCover} alt={`Cover of ${book.title}`} loading="lazy" />
      </div>
    );
  }
  return (
    <div
      className="cover"
      style={{ '--cloth': book.colour, '--foil': book.foil } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className="cover__front">
        <strong>{book.title}</strong>
        <span>{PROFILE.name}</span>
      </div>
    </div>
  );
}

export function CopyCodeButton({ code, label = 'Copy ISBN' }: { code: string; label?: string }) {
  const [status, setStatus] = useState('');
  return (
    <button
      type="button"
      className="copy"
      onClick={async () => {
        setStatus((await copyText(code)) ? 'Copied' : 'Select number to copy');
        setTimeout(() => setStatus(''), 2000);
      }}
    >
      {status === 'Copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}

export function BookFacts({ book }: { book: FeaturedBook }) {
  return (
    <dl className="facts">
      <div>
        <dt>Type</dt>
        <dd>{book.kind}</dd>
      </div>
      <div>
        <dt>Volume</dt>
        <dd>{book.bookTitle}</dd>
      </div>
      {book.isbn && (
        <div>
          <dt>ISBN</dt>
          <dd>
            {book.isbn} <CopyCodeButton code={book.isbn} />
          </dd>
        </div>
      )}
      <div>
        <dt>Publisher</dt>
        <dd>{book.publisher}</dd>
      </div>
      <div>
        <dt>Pages</dt>
        <dd>{book.pages}</dd>
      </div>
      <div>
        <dt>Published</dt>
        <dd>{book.year}</dd>
      </div>
      <div>
        <dt>Cover</dt>
        <dd>Concept design rendered procedurally for this site.</dd>
      </div>
    </dl>
  );
}

const CAT_LABEL: Record<string, string> = {
  journal: 'Journal article',
  chapter: 'Edited book chapter',
  proceeding: 'Conference proceeding',
};

const PUB_ENTRIES = [
  ...ALL_PUBLICATIONS.map((p) => {
    const kind = p.indexed ? `${CAT_LABEL[p.category]} (${p.indexed})` : CAT_LABEL[p.category];
    return {
      id: p.id,
      title: p.title,
      kind: CAT_LABEL[p.category],
      displayKind: kind,
      year: p.year?.match(/\d{4}/)?.[0],
      whenLabel: p.year ?? 'Date unverified',
      searchBlob: `${p.title} ${p.venue} ${p.publisher ?? ''} ${p.isbn ?? ''} ${p.issn ?? ''} ${p.indexed ?? ''}`.toLowerCase(),
      body: (
        <dl className="facts">
          <div><dt>Type</dt><dd>{kind}</dd></div>
          <div><dt>Venue</dt><dd>{p.venue}</dd></div>
          {p.publisher && <div><dt>Publisher</dt><dd>{p.publisher}</dd></div>}
          {p.year && <div><dt>Date</dt><dd>{p.year}</dd></div>}
          {p.pages && <div><dt>Pages</dt><dd>{p.pages}</dd></div>}
          {p.issn && (
            <div>
              <dt>ISSN</dt>
              <dd>{p.issn} <CopyCodeButton code={p.issn} label="Copy ISSN" /></dd>
            </div>
          )}
          {p.isbn && (
            <div>
              <dt>ISBN</dt>
              <dd>{p.isbn} <CopyCodeButton code={p.isbn} /></dd>
            </div>
          )}
          {p.level && <div><dt>Level</dt><dd>{p.level}</dd></div>}
        </dl>
      ),
    };
  }),
];

const PUB_TYPES = unique(PUB_ENTRIES.map((p) => p.kind));
const PUB_YEARS = unique(PUB_ENTRIES.map((p) => p.year)).sort().reverse();

export function PublicationExplorer() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [year, setYear] = useState('');

  const matches = PUB_ENTRIES.filter((entry) => {
    const q = query.trim().toLowerCase();
    return (
      (!type || entry.kind === type) &&
      (!year || entry.year === year) &&
      (!q || entry.searchBlob.includes(q))
    );
  });

  return (
    <div className="explorer">
      <div className="explorer__bar">
        <SearchInput
          id="pub-search"
          value={query}
          onChange={setQuery}
          label="Search title, ISBN, ISSN or publisher"
        />
        <FilterChips label="Filter by type" options={PUB_TYPES} value={type} onChange={setType} />
        {PUB_YEARS.length > 1 && (
          <FilterChips
            label="Filter by year"
            options={PUB_YEARS}
            value={year}
            onChange={setYear}
            all="All years"
          />
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {matches.length} {matches.length === 1 ? 'publication' : 'publications'} found
      </p>
      <ul className="acc-list">
        <AnimatePresence mode="popLayout">
          {matches.map((entry) => (
            <AccordionItem
              key={entry.id}
              title={entry.title}
              meta={entry.displayKind}
              aside={entry.whenLabel}
            >
              {entry.body}
            </AccordionItem>
          ))}
        </AnimatePresence>
      </ul>
      {!matches.length && (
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
            Clear the search
          </button>
        </p>
      )}
    </div>
  );
}

export { FEATURED_BOOKS };
