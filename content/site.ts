/**
 * Site facts. Anything we have not been given by Kamelya is `null` and listed
 * in `pending` below so it renders through <Confirm> and lands in CONFIRM.md.
 * Never fill a null with a guess.
 */

export const site = {
  name: 'Kamelya Home Health',
  shortName: 'Kamelya',
  phone: { display: '(619) 303-8341', tel: '+16193038341' },
  city: 'La Mesa, CA',
  region: 'San Diego County',
  since: 2014,
  ownership: 'Locally and veteran-family owned',

  // CLIENT-CONFIRM
  address: null as string | null,
  fax: null as string | null,
  hours: null as string | null,
  insurers: [] as string[],
  zips: [] as string[],
  license: null as string | null,
  videoUrl: null as string | null,
} as const;

export type PendingKey = 'address' | 'fax' | 'hours' | 'insurers' | 'zips' | 'license' | 'videoUrl';

/** Human notes for each CLIENT-CONFIRM field. Source for CONFIRM.md. */
export const pending: Record<PendingKey, string> = {
  address: 'Street address in La Mesa, CA',
  fax: 'Referral fax number',
  hours: 'Office hours',
  insurers: 'Accepted insurers and payers',
  zips: 'ZIP codes / areas served in San Diego County',
  license: 'State license and certification numbers',
  videoUrl: 'Testimonial video source URL and permission to embed',
};

export type ImageKey =
  | 'hero'
  | 'nurse'
  | 'therapy'
  | 'behavioral'
  | 'pier'
  | 'videoPoster'
  | 'roleFamily'
  | 'rolePatient'
  | 'roleReferrer'
  | 'woundCare'
  | 'fallPrevention'
  | 'careManagement'
  | 'developmental';

/**
 * `alt` describes what is actually in each photo (written against the files in
 * public/images). `position` is the CSS object-position that keeps faces in frame.
 * A portrait crop of a wide two-person photo cannot keep both faces whole, so
 * `phonePosition` (full-bleed photos under 768px) and `cardPosition` (the
 * portrait care cards) re-centre on the main person.
 * Entries whose file is missing render the amber placeholder until it is supplied.
 */
export const images: Record<ImageKey, {
  file: string;
  alt: string;
  position?: string;
  phonePosition?: string;
  cardPosition?: string;
}> = {
  hero: {
    file: 'hero.jpg',
    alt: 'A nurse in blue scrubs takes the blood pressure of a smiling older man on his living-room sofa.',
    position: '60% 20%',
    phonePosition: '72% 20%',
  },
  nurse: {
    file: 'nurse.jpg',
    alt: 'A nurse in blue scrubs hands an older man his tablets in his living room.',
    position: '50% 30%',
    phonePosition: '20% 30%',
    cardPosition: '80% 30%',
  },
  therapy: {
    file: 'therapy.jpg',
    alt: 'A therapist supports an older woman’s arm as she lifts a small hand weight.',
    position: '50% 30%',
    phonePosition: '70% 30%',
    cardPosition: '70% 35%',
  },
  behavioral: {
    file: 'behavioral.jpg',
    alt: 'An older woman in a yellow top leans her head against a smiling clinician, who has an arm around her.',
    position: '50% 30%',
    phonePosition: '63% 30%',
    cardPosition: '63% 30%',
  },
  pier: {
    file: 'pier.jpg',
    alt: 'A long pier stretching out over the ocean at sunset, with waves washing between its pilings.',
  },
  videoPoster: {
    file: 'video-poster.jpg',
    alt: 'An older woman sitting up in bed smiles at a nurse holding a clipboard, with a man seated beside her.',
    position: '50% 30%',
  },
  roleFamily: {
    file: 'role-family.jpg',
    alt: 'An older couple smiling together on a green sofa.',
    position: '50% 30%',
  },
  rolePatient: {
    file: 'role-patient.jpg',
    alt: 'An older woman with a walking cane sits on a sofa while a clinician with a stethoscope rests a hand on her shoulder.',
    position: '40% 25%',
  },
  roleReferrer: {
    file: 'role-referrer.jpg',
    alt: 'A man in a shirt and tie goes over paperwork at a desk with an older couple.',
    position: '50% 25%',
  },
  // Care-page headers beyond the brief's image list: photos still needed (CONFIRM.md).
  woundCare: { file: 'wound-care.jpg', alt: 'A nurse tending to a wound at home.' },
  fallPrevention: { file: 'fall-prevention.jpg', alt: 'A therapist helping a patient move safely at home.' },
  careManagement: { file: 'care-management.jpg', alt: 'A care manager talking with a family at home.' },
  developmental: { file: 'developmental-disabilities.jpg', alt: 'A caregiver spending time with a client at home.' },
};
