import { Printer } from 'lucide-react';
import { useEffect } from 'react';
import { MEMBERSHIPS, PARTICIPATED_PROGRAMMES, TECHNICAL_QUALIFICATIONS } from '../data/activities';
import { AWARDS } from '../data/awards';
import { CV_PDF_PATH, EDUCATION, PROFILE, STATS } from '../data/profile';
import { PAPERS_PRESENTED, PRESENTATION_LEVEL_COUNTS } from '../data/presentations';
import {
  CONFERENCE_PROCEEDINGS,
  EDITED_BOOK_CHAPTERS,
  JOURNAL_ARTICLES,
} from '../data/publications';
import { SKILLS } from '../data/skills';
import { setDustState } from '../lib/dustState';

const join = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join(', ');

export default function CvRoute() {
  useEffect(() => {
    document.title = `Curriculum vitae | ${PROFILE.name}`;
    document.body.style.backgroundColor = '#061230';
    setDustState({ opacity: 0, front: false });
  }, []);

  const patents = AWARDS.filter((a) => a.placement === 'Published Patent Application');

  return (
    <div className="cv-wrap">
      <div className="cv-tools">
        <button type="button" className="toggle" onClick={() => window.print()}>
          <Printer size={17} aria-hidden="true" />
          Print
        </button>
        <a className="toggle" href={CV_PDF_PATH} download>
          Download PDF
        </a>
      </div>

      <article className="cv">
        <header>
          <h1>{PROFILE.name}</h1>
          <p>{PROFILE.qualifications.join(', ')}</p>
          <p>
            {PROFILE.designation} in {PROFILE.specialisation}
            <br />
            {PROFILE.institution}, {PROFILE.city}
            <br />
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          </p>
          <div className="cv__links">
            <a href={PROFILE.orcid} target="_blank" rel="noopener noreferrer">
              ORCID: {PROFILE.orcidId}
            </a>
            <a href={PROFILE.scholar} target="_blank" rel="noopener noreferrer">
              Google Scholar
            </a>
            <a href={PROFILE.sites} target="_blank" rel="noopener noreferrer">
              Google Sites
            </a>
          </div>
        </header>

        <section>
          <h2>Profile</h2>
          <p>{PROFILE.description}</p>
        </section>

        <section>
          <h2>Educational Qualification</h2>
          {EDUCATION.map((e) => (
            <div className="cv__row" key={`${e.degree}-${e.year}`}>
              <span>{e.year}</span>
              <p>
                <b>
                  {e.degree}
                  {e.field ? ` (${e.field})` : ''}
                </b>
                {e.score !== undefined ? `, ${e.score}%` : ''}
                <br />
                {join(e.institution, e.boardOrStatus)}
              </p>
            </div>
          ))}
        </section>

        <section>
          <h2>Summary of Verified Academic Output</h2>
          <ul className="cv__cols">
            {STATS.map((s) => (
              <li key={s.label}>
                <b>{s.value}</b> {s.label}
              </li>
            ))}
            <li>
              <b>{PRESENTATION_LEVEL_COUNTS.national}</b> National,{' '}
              <b>{PRESENTATION_LEVEL_COUNTS.international}</b> International,{' '}
              <b>{PRESENTATION_LEVEL_COUNTS.unspecified}</b> level unspecified in source CV (papers presented)
            </li>
          </ul>
        </section>

        <section>
          <h2>Journal Publications</h2>
          <ul>
            {JOURNAL_ARTICLES.map((p) => (
              <li key={p.id}>
                <b>{p.title}</b>. {join(p.venue, p.issn && `ISSN ${p.issn}`, p.year, p.pages && `pp. ${p.pages}`, p.indexed)}.
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Chapters in Edited Books</h2>
          <ul>
            {EDITED_BOOK_CHAPTERS.map((p) => (
              <li key={p.id}>
                <b>{p.title}</b>. {join(p.venue, p.publisher, p.isbn && `ISBN ${p.isbn}`, p.year, p.pages && `pp. ${p.pages}`)}.
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Conference Proceedings</h2>
          <ul>
            {CONFERENCE_PROCEEDINGS.map((p) => (
              <li key={p.id}>
                <b>{p.title}</b>. {join(p.venue, p.publisher, p.isbn && `ISBN ${p.isbn}`, p.year, p.pages && `pp. ${p.pages}`)}.
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Papers Presented ({PAPERS_PRESENTED.length})</h2>
          <ul>
            {PAPERS_PRESENTED.map((p) => (
              <li key={p.id}>
                <b>{p.title}</b>. {join(p.event, p.institution, p.date)}
                {p.level !== 'Unspecified' ? ` (${p.level})` : ''}.
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Seminars, Conferences, Workshops, Webinars &amp; FDPs Attended ({PARTICIPATED_PROGRAMMES.length})</h2>
          <ul>
            {PARTICIPATED_PROGRAMMES.map((p, idx) => (
              <li key={`${p.date}-${idx}`}>
                <b>{p.seminar}</b>. {join(p.title, p.organiser, p.date)}.
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Published Patent Applications ({patents.length})</h2>
          <ul>
            {patents.map((a) => (
              <li key={a.title}>
                <b>{a.title}</b>. {a.organiser}.
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Technical Qualifications &amp; Membership</h2>
          <ul>
            {TECHNICAL_QUALIFICATIONS.map((t) => (
              <li key={`${t.title}-${t.date}`}>
                <b>{t.title}</b>. {join(t.organiser, t.details, t.date)}.
              </li>
            ))}
            {MEMBERSHIPS.map((m) => (
              <li key={m.title}>
                <b>{m.title}</b> — {m.details}.
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Skills &amp; Digital Toolkit</h2>
          <p>{SKILLS.map((s) => s.name).join(', ')}.</p>
          <p style={{ marginTop: '6pt' }}>Tools: {PROFILE.tools.join(', ')}.</p>
        </section>
      </article>
    </div>
  );
}
