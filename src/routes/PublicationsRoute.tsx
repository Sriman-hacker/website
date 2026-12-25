import { ConceptCover, PublicationExplorer } from '../components/layout/ExplorerWidgets';
import { FEATURED_BOOKS, OUTPUT_TALLY } from '../data/publications';
import { SubPage } from './SubPage';

export default function PublicationsRoute() {
  return (
    <SubPage title="Publication library" lines={['Publication', 'library.']}>
      <ul className="swipe swipe--page" tabIndex={0} aria-label="Edited book chapter covers">
        {FEATURED_BOOKS.map((book) => (
          <li key={book.id}>
            <ConceptCover book={book} />
            <p>{book.title}</p>
          </li>
        ))}
      </ul>
      <p className="page__note">
        Covers shown are procedural concept designs generated for this website, not the published
        covers. Conference Proceeding #5 omits a publication date until verified.
      </p>
      <PublicationExplorer />
      <dl className="tally">
        {OUTPUT_TALLY.map((row) => (
          <div key={row.id}>
            <dt>{row.label}</dt>
            <dd>{row.count}</dd>
          </div>
        ))}
      </dl>
    </SubPage>
  );
}
