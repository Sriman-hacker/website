import type { AwardItem } from './types';

/**
 * Patents are strictly labeled "Published Patent Application" per application
 * numbers (A suffix) and Patent Office Journal entries — never "granted".
 */
export const AWARDS: AwardItem[] = [
  {
    title: 'Prevention Mechanism on Cyber Attack in E-Banking Sector',
    placement: 'Published Patent Application',
    organiser: 'Application No. 202341007331 A · Patent Office Journal No. 07/2023',
    date: '2023',
    details: 'Published patent application focused on digital banking cyber-attack prevention.',
    symbol: 'gear',
  },
  {
    title: 'Integrated Customer Feedback System for Enhancing Satisfaction in Two Wheeler Sales and Services',
    placement: 'Published Patent Application',
    organiser: 'Application No. 202341040383 A · Patent Office Journal No. 26/2023',
    date: '2023',
    details: 'Published patent application for customer feedback management in sales and service operations.',
    symbol: 'poster',
  },
  {
    title: 'Scopus-Indexed Publication in YMER Journal',
    placement: 'Journal Article',
    organiser: 'YMER Vol. 24, Issue 12 · ISSN 0044-0477 · pp. 481–489',
    date: 'Dec. 2025',
    details: 'Financial literacy and investment awareness toward SDGs in Chennai City.',
    symbol: 'scroll',
  },
  {
    title: '21 Research Papers Presented',
    placement: 'Conference Milestone',
    organiser: 'Verified across detailed records (7 National, 8 International, 6 level not specified in CV)',
    date: '2021–2026',
    symbol: 'nib',
  },
  {
    title: 'Four International Edited Book Chapters',
    placement: 'Published Chapters',
    organiser: 'Beyondline Publisher & Social Science Researchers Foundation (SSRF)',
    date: '2025–2026',
    symbol: 'cup',
  },
  {
    title: 'Life Member — Social Science Researchers Association',
    placement: 'Professional Body',
    organiser: 'Social Science Researchers Association (SSRA), Chennai',
    symbol: 'medal',
  },
  {
    title: 'Senior Grade Typewriting (English) — Distinction',
    placement: 'First Class with Distinction',
    organiser: 'Government of Tamil Nadu — Department of Technical Education',
    date: 'Aug. 2019',
    symbol: 'mask',
  },
];
