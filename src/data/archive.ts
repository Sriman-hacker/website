import { MEMBERSHIPS, PARTICIPATED_PROGRAMMES, TECHNICAL_QUALIFICATIONS } from './activities';
import { AWARDS } from './awards';
import { EDUCATION, JOURNEY_CHAPTERS } from './profile';
import { PAPERS_PRESENTED } from './presentations';
import { ALL_PUBLICATIONS, RESEARCH_FIELDS } from './publications';
import type { ArchiveRecord } from './types';

const extractYear = (value?: string): string | undefined =>
  value ? String(value).match(/\d{4}/)?.[0] : undefined;

const joinMeta = (...parts: (string | undefined | false)[]): string =>
  parts.filter(Boolean).join(' · ');

export const RESEARCH_LINKS = (() => {
  const map = new Map<string, { a: string; b: string; via: string[] }>();
  const sourceItems = [
    ...PAPERS_PRESENTED.map((p) => ({ title: p.title, topics: p.topics })),
    ...ALL_PUBLICATIONS.map((p) => ({ title: p.title, topics: p.topics })),
  ];
  for (const item of sourceItems) {
    const valid = item.topics.filter((t) =>
      (RESEARCH_FIELDS as readonly string[]).includes(t)
    );
    for (let i = 0; i < valid.length; i++) {
      for (let j = i + 1; j < valid.length; j++) {
        const [a, b] = [valid[i], valid[j]].sort();
        const key = `${a}|${b}`;
        if (!map.has(key)) map.set(key, { a, b, via: [] });
        map.get(key)!.via.push(item.title);
      }
    }
  }
  return [...map.values()];
})();

export function getWorkForTopic(topic: string): { kind: string; title: string }[] {
  const pubKind = (cat: string) =>
    cat === 'journal'
      ? 'Journal article'
      : cat === 'chapter'
        ? 'Edited book chapter'
        : 'Conference proceeding';
  return [
    ...ALL_PUBLICATIONS.filter((p) => p.topics.includes(topic)).map((p) => ({
      kind: pubKind(p.category),
      title: p.title,
    })),
    ...PAPERS_PRESENTED.filter((p) => p.topics.includes(topic)).map((p) => ({
      kind: p.level === 'Unspecified' ? 'Paper presented' : `${p.level} paper presented`,
      title: p.title,
    })),
  ];
}

export const unique = <T,>(items: (T | undefined | null | '')[]): T[] => [
  ...new Set(items.filter(Boolean) as T[]),
];

export const ARCHIVE_RECORDS: ArchiveRecord[] = [
  ...JOURNEY_CHAPTERS.map((c) => ({
    id: `journey-${c.institution}-${c.from}`,
    type: 'Academic journey',
    title: c.role,
    meta: joinMeta(c.institution, c.city),
    when: `${c.from}–${c.to}`,
    year: c.from,
  })),
  ...EDUCATION.map((e) => ({
    id: `edu-${e.degree}-${e.year}`,
    type: 'Education',
    title: e.field ? `${e.degree} (${e.field})` : e.degree,
    meta: joinMeta(e.institution, e.boardOrStatus, e.score !== undefined && `${e.score}%`),
    when: e.year,
    year: extractYear(e.year),
  })),
  ...ALL_PUBLICATIONS.map((p) => ({
    id: `pub-${p.id}`,
    type: 'Publications',
    title: p.title,
    meta: joinMeta(
      p.category === 'journal'
        ? p.indexed || 'Journal article'
        : p.category === 'chapter'
          ? 'Edited book chapter'
          : 'Conference proceeding',
      p.venue,
      p.publisher,
      p.issn && `ISSN ${p.issn}`,
      p.isbn && `ISBN ${p.isbn}`,
      p.pages && `pp. ${p.pages}`
    ),
    when: p.year,
    year: extractYear(p.year),
  })),
  ...PAPERS_PRESENTED.map((p) => ({
    id: `paper-${p.id}`,
    type: 'Papers presented',
    title: p.title,
    meta: joinMeta(
      p.level === 'Unspecified' ? 'Conference/seminar paper' : `${p.level} seminar/conference`,
      p.institution
    ),
    when: p.date,
    year: extractYear(p.year || p.date),
    details: p.event,
  })),
  ...PARTICIPATED_PROGRAMMES.map((p, idx) => ({
    id: `part-${idx}-${p.date}`,
    type: 'Programmes attended',
    title: p.seminar,
    meta: joinMeta(p.title, p.organiser),
    when: p.date,
    year: extractYear(p.year || p.date),
  })),
  ...AWARDS.filter((a) => a.placement === 'Published Patent Application').map((a) => ({
    id: `patent-${a.title}`,
    type: 'Published patent applications',
    title: a.title,
    meta: a.organiser || '',
    when: a.date,
    year: extractYear(a.date),
    details: a.details,
  })),
  ...TECHNICAL_QUALIFICATIONS.map((t) => ({
    id: `tech-${t.title}-${t.date}`,
    type: 'Technical qualifications',
    title: t.title,
    meta: joinMeta(t.organiser, t.details),
    when: t.date,
    year: extractYear(t.date),
  })),
  ...MEMBERSHIPS.map((m) => ({
    id: `mem-${m.title}`,
    type: 'Membership',
    title: m.title,
    meta: joinMeta(m.organiser, m.details),
  })),
];
