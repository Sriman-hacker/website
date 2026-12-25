export interface SectionDef {
  id: string;
  label: string;
}

export interface StatItem {
  value: number;
  label: string;
  plus?: boolean;
}

export interface EducationItem {
  year: string;
  degree: string;
  field?: string;
  institution: string;
  boardOrStatus: string;
  score?: number;
  scoreLabel?: string;
  division?: string;
}

export interface JourneyChapter {
  from: string;
  to: string;
  institution: string;
  city: string;
  role: string;
  current?: boolean;
}

export interface FeaturedBook {
  id: string;
  title: string;
  bookTitle: string;
  kind: 'Edited book chapter' | 'Journal article';
  isbn?: string;
  issn?: string;
  publisher: string;
  year: string;
  pages: string;
  colour: string;
  foil: string;
  topics: string[];
  indexed?: string;
  officialCover?: string;
}

export interface ResearchRecord {
  id: string;
  category: 'journal' | 'proceeding' | 'chapter';
  title: string;
  venue: string;
  publisher?: string;
  issn?: string;
  isbn?: string;
  year?: string;
  pages?: string;
  indexed?: string;
  level?: 'National' | 'International' | 'Scopus Indexed';
  topics: string[];
}

export interface PaperPresented {
  id: string;
  title: string;
  event: string;
  institution: string;
  date: string;
  year: string;
  level: 'National' | 'International' | 'Unspecified';
  topics: string[];
  glyph: string;
}

export interface ParticipationItem {
  title: string;
  seminar: string;
  organiser: string;
  date: string;
  year: string;
}

export interface ActivityGroup {
  category: string;
  items: {
    title: string;
    organiser?: string;
    date?: string;
    details?: string;
  }[];
}

export interface SkillNode {
  name: string;
  group: string;
  about: string;
  topics: string[];
}

export interface AwardItem {
  title: string;
  placement?: string;
  organiser?: string;
  date?: string;
  details?: string;
  symbol: 'poster' | 'gear' | 'nib' | 'scroll' | 'mask' | 'cup' | 'medal';
}

export interface ArchiveRecord {
  id: string;
  type: string;
  title: string;
  meta: string;
  when?: string;
  year?: string;
  details?: string;
}
