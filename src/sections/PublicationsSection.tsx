import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { lazy, useRef, useState } from 'react';
import { BookFacts, ConceptCover } from '../components/layout/ExplorerWidgets';
import { Section } from '../components/layout/Section';
import { MagneticButton, SplitHeading } from '../components/motion/SplitText';
import { Stage } from '../components/three/Stage';
import { FEATURED_BOOKS } from '../data/publications';
import { isWide, supportsWebGL2 } from '../lib/motion';

const LibraryScene = lazy(() => import('../components/three/LibraryScene'));

function SwipeShelf() {
  return (
    <ul className="swipe" tabIndex={0} aria-label="Edited book chapters, swipe sideways">
      {FEATURED_BOOKS.map((book) => (
        <li key={book.id}>
          <ConceptCover book={book} />
          <h3>{book.title}</h3>
          <BookFacts book={book} />
        </li>
      ))}
    </ul>
  );
}

export function PublicationsSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [use3D] = useState(() => supportsWebGL2 && isWide());
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const active = FEATURED_BOOKS.find((b) => b.id === selectedId) ?? null;

  return (
    <Section id="publications" tone="light" className="library">
      <div className="library__head">
        <SplitHeading id="publications-title" lines={['The library.']} />
        <p>
          Four international edited book chapters with ISBN.{' '}
          {use3D ? 'Take one off the shelf to open it.' : 'Swipe to browse.'}
        </p>
      </div>

      {use3D ? (
        <div className="library__room">
          <Stage className="library__stage" fallback={<SwipeShelf />} aria-label="Interactive 3D bookshelf">
            {(live) => (
              <LibraryScene
                live={live}
                books={FEATURED_BOOKS}
                selected={selectedId}
                onSelect={setSelectedId}
              />
            )}
          </Stage>
          <div className={`library__picks ${selectedId ? 'is-hidden' : ''}`} aria-hidden={!!selectedId}>
            {FEATURED_BOOKS.map((book) => (
              <button
                key={book.id}
                type="button"
                tabIndex={selectedId ? -1 : 0}
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  setSelectedId(book.id);
                }}
              >
                <small>{book.kind}</small>
                {book.title}
              </button>
            ))}
          </div>
          <AnimatePresence>
            {active && (
              <motion.aside
                className="library__panel"
                aria-label={active.title}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  className="icon-btn"
                  autoFocus
                  aria-label="Close and return book to shelf"
                  onClick={() => {
                    setSelectedId(null);
                    setTimeout(() => triggerRef.current?.focus(), 50);
                  }}
                >
                  <X size={18} aria-hidden="true" />
                </button>
                <h3>{active.title}</h3>
                <BookFacts book={active} />
                <p className="library__hint">Drag the open book to inspect it.</p>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <SwipeShelf />
      )}

      <div className="library__foot">
        <MagneticButton to="/publications">Open the publication library</MagneticButton>
      </div>
    </Section>
  );
}
