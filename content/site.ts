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
  licence: null as string | null,
  videoUrl: null as string | null,
} as const;

export type PendingKey = 'address' | 'fax' | 'hours' | 'insurers' | 'zips' | 'licence' | 'videoUrl';

/** Human notes for each CLIENT-CONFIRM field. Source for CONFIRM.md. */
export const pending: Record<PendingKey, string> = {
  address: 'Street address in La Mesa, CA',
  fax: 'Referral fax number',
  hours: 'Office hours',
  insurers: 'Accepted insurers and payers',
  zips: 'ZIP codes / areas served in San Diego County',
  licence: 'State licence and certification numbers',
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

/** Alt text describes the scene in the approved mockup. Re-check against final photos. */
export const images: Record<ImageKey, { file: string; alt: string }> = {
  hero: { file: 'hero.jpg', alt: 'A patient laughing with a visiting nurse at home.' },
  nurse: { file: 'nurse.jpg', alt: 'A nurse caring for a patient at home.' },
  therapy: { file: 'therapy.jpg', alt: 'A therapist guiding a patient through an exercise at home.' },
  behavioral: { file: 'behavioral.jpg', alt: 'A clinician in conversation with a patient at home.' },
  pier: { file: 'pier.jpg', alt: 'A San Diego pier at sunset.' },
  videoPoster: { file: 'video-poster.jpg', alt: 'A family member speaking about their care with Kamelya.' },
  roleFamily: { file: 'role-family.jpg', alt: 'A family member sitting with an older relative.' },
  rolePatient: { file: 'role-patient.jpg', alt: 'A patient at home.' },
  roleReferrer: { file: 'role-referrer.jpg', alt: 'A clinician reviewing a referral.' },
  // Care-page headers beyond the brief's image list: photos still needed (CONFIRM.md).
  woundCare: { file: 'wound-care.jpg', alt: 'A nurse tending to a wound at home.' },
  fallPrevention: { file: 'fall-prevention.jpg', alt: 'A therapist helping a patient move safely at home.' },
  careManagement: { file: 'care-management.jpg', alt: 'A care manager talking with a family at home.' },
  developmental: { file: 'developmental-disabilities.jpg', alt: 'A caregiver spending time with a client at home.' },
};
