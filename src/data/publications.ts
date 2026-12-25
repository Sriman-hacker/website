import type { FeaturedBook, ResearchRecord } from './types';

export const RESEARCH_FIELDS = [
  'Fintech & Banking',
  'Artificial Intelligence',
  'Corporate Governance',
  'Taxation & GST',
  'Markets & Literacy',
  'Accounting & Fraud',
] as const;

/**
 * Four international edited book chapters displayed on the 3D bookshelf (#publications).
 * Covers are original procedural concept designs generated in Canvas2D.
 */
export const FEATURED_BOOKS: FeaturedBook[] = [
  {
    id: 'e-banking-digital-age',
    title: 'E-Banking in the Digital Age',
    bookTitle: 'Cutting-Edge Research in Commerce and Management: A Technology Perspective',
    kind: 'Edited book chapter',
    isbn: '978-93-95659-65-9',
    publisher: 'Beyondline Publisher, Bangalore',
    year: 'Sept. 2025',
    pages: '115–118',
    colour: '#1546b8',
    foil: '#ffd09a',
    topics: ['Fintech & Banking', 'Artificial Intelligence'],
  },
  {
    id: 'commodity-market-investment',
    title: 'Commodity Market as an Investment Instrument',
    bookTitle: 'Transformative Research in Business: From Theory to Tech Driven',
    kind: 'Edited book chapter',
    isbn: '978-93-95659-85-7',
    publisher: 'Beyondline Publisher',
    year: 'Apr. 2026',
    pages: '128–133',
    colour: '#f47b20',
    foil: '#061230',
    topics: ['Markets & Literacy'],
  },
  {
    id: 'bnpl-dynamics',
    title: 'BNPL Dynamics & Unplanned Debt',
    bookTitle: 'Interdisciplinary Dimensions of Contemporary Research — Marketing & Digital Business',
    kind: 'Edited book chapter',
    isbn: '978-81-180903-0-4',
    publisher: 'Social Science Researchers Foundation (SSRF)',
    year: 'Sep. 2026',
    pages: '180–189',
    colour: '#0f8f83',
    foil: '#ffffff',
    topics: ['Fintech & Banking', 'Markets & Literacy'],
  },
  {
    id: 'defi-inclusive-banking',
    title: 'Fintech, DeFi & MSME Credit Access',
    bookTitle: 'Interdisciplinary Dimensions of Contemporary Research — Business, Economics & SDGs',
    kind: 'Edited book chapter',
    isbn: '978-81-180903-1-1',
    publisher: 'Social Science Researchers Foundation (SSRF)',
    year: 'Sep. 2026',
    pages: '163–172',
    colour: '#0a2566',
    foil: '#ffc83d',
    topics: ['Fintech & Banking', 'Markets & Literacy'],
  },
];

export const JOURNAL_ARTICLES: ResearchRecord[] = [
  {
    id: 'journal-southern-economist-2024',
    category: 'journal',
    title: 'Budget 2024–2025: A Sector-By-Sector Analysis',
    venue: 'Southern Economist (Fortnightly)',
    publisher: 'Southern Economist',
    issn: '0038-4046',
    year: 'Aug. 2024',
    pages: '27–28',
    level: 'National',
    topics: ['Taxation & GST', 'Markets & Literacy'],
  },
  {
    id: 'journal-ymer-2025',
    category: 'journal',
    title:
      'Financial Literacy and Investment Awareness: A Pathway to Achieving Sustainable Development Goals with Special Reference to Chennai City',
    venue: 'YMER, Volume 24, Issue 12',
    publisher: 'YMER Journal — Open Access Academic Journal',
    issn: '0044-0477',
    year: 'Dec. 2025',
    pages: '481–489',
    indexed: 'Scopus Indexed',
    level: 'Scopus Indexed',
    topics: ['Markets & Literacy', 'Fintech & Banking'],
  },
];

/**
 * Five conference proceedings from PDF pages 2–3.
 * Proceeding #5 ("Sectoral Impact of GST 2.0") intentionally omits a publication
 * date because no month/year is stated in the source CV PDF.
 */
export const CONFERENCE_PROCEEDINGS: ResearchRecord[] = [
  {
    id: 'proc-digital-transformation-2023',
    category: 'proceeding',
    title: 'Digital Transformation in Business',
    venue: 'International Conference on Digital Transformation in Business',
    publisher: 'Chevalier T. Thomas Elizabeth College for Women, Chennai',
    isbn: '978-81-957433-7-7',
    year: 'Nov. 2023',
    pages: '171–177',
    level: 'International',
    topics: ['Artificial Intelligence', 'Fintech & Banking'],
  },
  {
    id: 'proc-corporate-governance-icae-2024',
    category: 'proceeding',
    title: 'The Evolution and Importance of Corporate Governance in Indian Companies',
    venue: 'ICAE 2024',
    publisher: 'Christ University (Department of Economics), Bangalore',
    isbn: '978-93-341-3762-0',
    year: 'Nov. 2024',
    pages: '36–37',
    level: 'International',
    topics: ['Corporate Governance'],
  },
  {
    id: 'proc-ai-cloud-accounting-2025',
    category: 'proceeding',
    title: 'The Application of Artificial Intelligence in Cloud Accounting',
    venue: 'Commerce and Artificial Intelligence: Transforming Business Operations',
    publisher: 'Vel Tech University (School of Commerce), Vol. 1, Issue 1',
    isbn: '978-93-92045-60-8',
    year: '2025',
    pages: '593–598',
    level: 'International',
    topics: ['Artificial Intelligence', 'Accounting & Fraud'],
  },
  {
    id: 'proc-corporate-governance-hindustan-2025',
    category: 'proceeding',
    title: 'The Development of Corporate Governance and Its Significance in Indian Business',
    venue: 'National Conference on Responsible Business Practices for Corporate Sustainability in India',
    publisher: 'Hindustan College of Arts and Science',
    isbn: '978-93-6260-401-9',
    year: 'Jan. 2025',
    pages: '279–287',
    level: 'National',
    topics: ['Corporate Governance'],
  },
  {
    id: 'proc-gst-2-0',
    category: 'proceeding',
    title: 'Sectoral Impact of GST 2.0',
    venue: 'One Day National Level Seminar on GST',
    publisher: 'GTN College, Dindigul',
    isbn: '978-66-30-20292-2',
    pages: '109–120',
    level: 'National',
    topics: ['Taxation & GST'],
  },
];

export const EDITED_BOOK_CHAPTERS: ResearchRecord[] = [
  {
    id: 'ch-e-banking-2025',
    category: 'chapter',
    title: 'E-Banking in the Digital Age: “A Descriptive Overview of Tools, Practices, and Barriers”',
    venue: 'Cutting-Edge Research in Commerce and Management: A Technology Perspective — Digital Transformation Perspective',
    publisher: 'Beyondline Publisher, Bangalore',
    isbn: '978-93-95659-65-9',
    year: 'Sept. 2025',
    pages: '115–118',
    level: 'International',
    topics: ['Fintech & Banking', 'Artificial Intelligence'],
  },
  {
    id: 'ch-commodity-market-2026',
    category: 'chapter',
    title: 'A Conceptual Analysis of the Commodity Market as an Investment Instrument',
    venue: 'Transformative Research in Business: From Theory to Tech Driven',
    publisher: 'Beyondline Publisher',
    isbn: '978-93-95659-85-7',
    year: 'Apr. 2026',
    pages: '128–133',
    level: 'International',
    topics: ['Markets & Literacy'],
  },
  {
    id: 'ch-bnpl-2026',
    category: 'chapter',
    title:
      'Buy Now, Pay Later (BNPL) Dynamics: The Impact of BNPL Financial Services on Unplanned Debt Accumulation Among Gen Z and Millennial Consumers',
    venue: 'Interdisciplinary Dimensions of Contemporary Research — Marketing and Digital Business Perspectives',
    publisher: 'Social Science Researchers Foundation (SSRF)',
    isbn: '978-81-180903-0-4',
    year: 'Sep. 2026',
    pages: '180–189',
    level: 'International',
    topics: ['Fintech & Banking', 'Markets & Literacy'],
  },
  {
    id: 'ch-defi-msme-2026',
    category: 'chapter',
    title:
      'Fintech & Inclusive Banking: The Role of Decentralized Finance (DeFi) Protocols in Enhancing Credit Accessibility for MSMEs in Emerging Markets',
    venue: 'Interdisciplinary Dimensions of Contemporary Research — Business, Economics and Sustainable Development Perspectives',
    publisher: 'Social Science Researchers Foundation (SSRF)',
    isbn: '978-81-180903-1-1',
    year: 'Sep. 2026',
    pages: '163–172',
    level: 'International',
    topics: ['Fintech & Banking', 'Markets & Literacy'],
  },
];

export const ALL_PUBLICATIONS: ResearchRecord[] = [
  ...JOURNAL_ARTICLES,
  ...EDITED_BOOK_CHAPTERS,
  ...CONFERENCE_PROCEEDINGS,
];

export const OUTPUT_TALLY = [
  { id: 'presented', count: 21, plus: true, label: 'Research papers presented (detailed records)' },
  { id: 'proceedings', count: 5, plus: true, label: 'Conference proceedings (ISBN)' },
  { id: 'chapters', count: 4, plus: true, label: 'Edited book chapters (ISBN)' },
  { id: 'journals', count: 2, plus: true, label: 'Journal articles (1 National, 1 Scopus indexed)' },
];
