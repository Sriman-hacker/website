import type { EducationItem, JourneyChapter, StatItem } from './types';

export const CV_PDF_PATH = '/cv/Bio-Data-of-D-Harikesavan.pdf';

export const PROFILE = {
  name: 'D. Harikesavan',
  displayLines: ['D.', 'HARIKESAVAN'] as const,
  shortMark: 'H',
  roles: ['Ph.D. Scholar', 'Commerce Researcher', 'Author'],
  qualifications: ['B.Com. (CS)', 'M.Com.', 'Ph.D. (Pursuing)'],
  titles: [
    'Ph.D. Scholar (Full Time)',
    'Commerce Researcher',
    'Published Author',
    'Conference Presenter',
    'Fintech & AI Enthusiast',
    'SSRA Life Member',
  ],
  tagline: ['Exploring digital finance,', 'commerce & intelligent research.'],
  designation: 'Ph.D. Scholar (Full Time)',
  specialisation: 'Commerce',
  institution: 'Presidency College',
  city: 'Chennai',
  email: 'harikesavanvenus@gmail.com',
  orcid: 'https://orcid.org/0009-0004-2474-6867',
  orcidId: '0009-0004-2474-6867',
  scholar: 'https://scholar.google.com/citations?user=uKd76lgAAAAJ',
  sites: 'https://sites.google.com/view/dharikesavan',
  description:
    'Full-time Ph.D. Scholar in Commerce at Presidency College, Chennai, researching financial literacy, fintech, artificial intelligence in accounting, corporate governance and GST compliance through journals, edited volumes, conference papers and published patent applications.',
  /**
   * Set heroPortraitUrl and aboutPortraitUrl once a standalone authorized
   * photograph is supplied (e.g. '/img/harikesavan-hero.avif').
   * While null, an editorial portrait placeholder renders without duplicate downloads.
   */
  heroPortraitUrl: '/img/harikesavan-hero.webp' as string | null,
  aboutPortraitUrl: '/img/harikesavan-about.webp' as string | null,
  portraitAlt: 'Portrait of D. Harikesavan in a burgundy shirt',
  coreAreas: [
    'Financial Literacy & SDGs',
    'Fintech & Digital Banking',
    'AI in Accounting & Research',
    'Corporate Governance',
    'GST & Tax Administration',
    'Forensic Accounting',
    'Capital & Commodity Markets',
    'MSME & Consumer Behaviour',
  ],
  tools: [
    'SPSS',
    'JASP',
    'Microsoft Excel',
    'Tally ERP 9',
    'AI Tools for Research',
    'Generative AI',
    'Citation Management',
    'Research Methodology',
    'Academic Writing',
    'Data Interpretation',
    'Questionnaire Validation',
    'Google Scholar',
    'ORCID',
    'English Typewriting (Sr.)',
    'Tamil Typewriting (Jr.)',
  ],
};

/**
 * Counts reflect the verified detailed rows in Bio Data of D.Harikesavan.pdf:
 * - 21 Papers Presented (7 explicitly National, 8 explicitly International, 6 level unspecified)
 * - 25 Participated Seminars/Conferences/Workshops/Webinars/FDPs
 * - 2 Published Patent Applications (not described as granted)
 * - 11 Publications (2 Journals + 5 Conference Proceedings + 4 Edited Book Chapters)
 */
export const STATS: StatItem[] = [
  { value: 25, plus: true, label: 'Seminars, conferences, workshops, webinars & FDPs attended' },
  { value: 21, plus: true, label: 'Research papers presented' },
  { value: 11, plus: true, label: 'Total publications (journals, proceedings & chapters)' },
  { value: 4, plus: true, label: 'International edited book chapters (ISBN)' },
  { value: 5, plus: true, label: 'Conference proceedings (ISBN)' },
  { value: 2, plus: true, label: 'Published patent applications' },
  { value: 2, plus: true, label: 'Journal articles (1 National, 1 Scopus indexed)' },
];

export const EDUCATION: EducationItem[] = [
  {
    year: 'Pursuing',
    degree: 'Ph.D. (Full Time)',
    field: 'Commerce',
    institution: 'Presidency College, Chennai',
    boardOrStatus: 'Doctoral Research',
  },
  {
    year: '2026',
    degree: 'M.Com. (General)',
    field: 'Commerce',
    institution: 'D.G. Vaishnav College, Chennai',
    boardOrStatus: 'First Class',
    score: 73.0,
    division: 'First Class',
  },
  {
    year: '2024',
    degree: 'B.Com. (CS)',
    field: 'Commerce',
    institution: 'D.G. Vaishnav College, Chennai',
    boardOrStatus: 'First Class',
    score: 66.64,
    division: 'First Class',
  },
  {
    year: '2021',
    degree: 'HSE — 2nd Year',
    field: 'Commerce',
    institution: 'Bharathidhasanar MHSS, Arakonnam',
    boardOrStatus: 'Higher Secondary',
    score: 89.46,
  },
  {
    year: '2020',
    degree: 'HSE — 1st Year',
    field: 'Commerce',
    institution: 'Bharathidhasanar MHSS, Arakonnam',
    boardOrStatus: 'Higher Secondary',
    score: 78.8,
  },
  {
    year: '2019',
    degree: 'SSLC',
    institution: 'Sudandira MHSS, Tiruttani',
    boardOrStatus: 'Secondary School',
    score: 80.2,
  },
];

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    from: '2019',
    to: '2021',
    institution: 'Bharathidhasanar MHSS',
    city: 'Arakonnam',
    role: 'Higher Secondary — Commerce (89.46% in HSE 2nd Year)',
  },
  {
    from: '2021',
    to: '2026',
    institution: 'D.G. Vaishnav College',
    city: 'Chennai',
    role: 'B.Com. (CS) & M.Com. (General) — First Class; Early Publications & Conference Presentations',
  },
  {
    from: '2026',
    to: 'Present',
    institution: 'Presidency College',
    city: 'Chennai',
    role: 'Ph.D. Scholar (Full Time), Department of Commerce',
    current: true,
  },
];
