import type { ImageKey } from './site';

/**
 * Service pages. Only facts from the brief are written out; everything clinical
 * (what a visit involves, who comes, how often) is `null` until Kamelya confirms it,
 * and renders through <Confirm>.
 */

export type CareSlug =
  | 'nursing'
  | 'therapy'
  | 'behavioral-health'
  | 'wound-care'
  | 'fall-prevention'
  | 'care-management'
  | 'developmental-disabilities';

export type CarePage = {
  slug: CareSlug;
  title: string;
  /** One large statement line under the header. */
  statement: string;
  /** Short detail line, from the brief where we have one. */
  detail: string | null;
  photo: ImageKey;
  /** "What a visit looks like": CLIENT-CONFIRM. */
  visit: string[] | null;
  /** Kamelya's own claim, shown as theirs and flagged until its basis is confirmed. */
  claim?: string;
};

export const care: Record<CareSlug, CarePage> = {
  nursing: {
    slug: 'nursing',
    title: 'Nursing',
    statement: 'Nursing that comes to your door.',
    detail: 'IV therapy, wound care, tube feeding.',
    photo: 'nurse',
    visit: null,
  },
  therapy: {
    slug: 'therapy',
    title: 'Therapy',
    statement: 'Therapy that comes to your door.',
    detail: 'Physical, occupational and speech therapy.',
    photo: 'therapy',
    visit: null,
  },
  'behavioral-health': {
    slug: 'behavioral-health',
    title: 'Behavioral health',
    statement: 'Psychiatric care that comes to you.',
    detail: null,
    photo: 'behavioral',
    visit: null,
    claim: 'Kamelya describes its in-home behavioral health care as the first in San Diego County.',
  },
  'wound-care': {
    slug: 'wound-care',
    title: 'Wound care',
    statement: 'Wound care that comes to your door.',
    detail: null,
    photo: 'woundCare',
    visit: null,
  },
  'fall-prevention': {
    slug: 'fall-prevention',
    title: 'Fall prevention',
    statement: 'Fall prevention, in the home you live in.',
    detail: null,
    photo: 'fallPrevention',
    visit: null,
  },
  'care-management': {
    slug: 'care-management',
    title: 'Care management',
    statement: 'Care management that comes to your door.',
    detail: null,
    photo: 'careManagement',
    visit: null,
  },
  'developmental-disabilities': {
    slug: 'developmental-disabilities',
    title: 'Developmental disabilities',
    statement: 'Care for developmental disabilities, at home.',
    detail: null,
    photo: 'developmental',
    visit: null,
  },
};

export const careSlugs = Object.keys(care) as CareSlug[];

/** Move 4 ribbon, in order. Decorative; the footer carries the same list as links. */
export const ribbonServices = [
  'Nursing',
  'Physical therapy',
  'Wound care',
  'Speech therapy',
  'Fall prevention',
  'Occupational therapy',
  'Care management',
  'Dementia care',
] as const;

/** Footer service links. Dementia care has no page yet (CLIENT-CONFIRM), so it goes to contact. */
export const footerServices: { label: string; href: string }[] = [
  { label: 'Nursing', href: '/care/nursing' },
  { label: 'Physical therapy', href: '/care/therapy' },
  { label: 'Occupational therapy', href: '/care/therapy' },
  { label: 'Speech therapy', href: '/care/therapy' },
  { label: 'Wound care', href: '/care/wound-care' },
  { label: 'Fall prevention', href: '/care/fall-prevention' },
  { label: 'Care management', href: '/care/care-management' },
  { label: 'Behavioral health', href: '/care/behavioral-health' },
  { label: 'Developmental disabilities', href: '/care/developmental-disabilities' },
  { label: 'Dementia care', href: '/contact' },
];
