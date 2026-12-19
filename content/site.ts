/**
 * Site facts. Filled on 18 December 2026 from the client's current site,
 * kamelyahealth.com (every page, including its structured data). Anything
 * Kamelya has not published is `null` and listed in `pending` below so it
 * renders through <Confirm> and lands in CONFIRM.md. Never fill a null with
 * a guess.
 */

export const site = {
  name: 'Kamelya Home Health',
  legalName: 'Kamelya Home Health Inc',
  shortName: 'Kamelya',
  phone: { display: '(619) 303-8341', tel: '+16193038341' },
  fax: { display: '(619) 303-8806', tel: '+16193038806' },
  email: 'info@kamelyahealth.com',
  /**
   * The old site's page titles say La Mesa, but its published address and
   * structured data are in San Diego (Mission Valley, 92108). CONFIRM.md
   * carries the question; visible copy says San Diego or the county.
   */
  city: 'San Diego, CA',
  region: 'San Diego County',
  address: {
    street: '3465 Camino Del Rio South, Suite 480',
    locality: 'San Diego',
    region: 'CA',
    postalCode: '92108',
  },
  since: 2014,
  ownership: 'Locally and veteran-family owned',
  hours: {
    /** Short, for the footer. */
    short: 'Mon to Fri, 8:30 am to 5:00 pm',
    long: 'Monday to Friday, 8:30 am to 5:00 pm. Closed Saturday and Sunday.',
    /** 0 = Sunday. Office time zone below. */
    days: [1, 2, 3, 4, 5],
    open: '08:30',
    close: '17:00',
    timeZone: 'America/Los_Angeles',
  },
  /** As the client publishes it. Not a general promise of 24/7 availability. */
  afterHours: 'Emergency 24/7 after-hours service available.',
  /** As the client publishes it. */
  payment: 'We accept Medicare and most other insurance, as well as private pay.',
  /** Published as labels only; no numbers are published (CONFIRM.md). */
  credentials: ['State licensed', 'Medicare and Medicaid certified', 'The Joint Commission', 'Certified Senior Advisor'],
  sisterClinic: 'Torrey Coast Behavioral Health Center',
  /**
   * 2020 promotional video about the agency, produced and hosted by the
   * current site's vendor. Not a testimonial. Rights to reuse: CONFIRM.md.
   */
  videoUrl: 'https://videos.hibustudio.com/2020/kamelya-home-health-inc-526915469-7021261408.mp4',

  // CLIENT-CONFIRM: nothing published.
  insurers: [] as string[],
  license: null as string | null,
  languages: [] as string[],
} as const;

/** Address on one line, for metadata, JSON-LD and the maps link. */
export const addressLine = `${site.address.street}, ${site.address.locality}, ${site.address.region} ${site.address.postalCode}`;

export const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressLine)}`;

export type PendingKey = 'insurers' | 'license' | 'languages';

/** Human notes for each CLIENT-CONFIRM field. Source for CONFIRM.md. */
export const pending: Record<PendingKey, string> = {
  insurers: 'List of specific insurance plans accepted, if the client wants them named',
  license: 'State license number, Medicare provider number, and the exact wording of the Joint Commission accreditation',
  languages: 'Which languages the clinicians speak',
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
 * `phonePosition` (full-bleed photos under 768px) re-centres on the main person.
 * Entries whose file is missing render the amber placeholder until it is supplied.
 */
export const images: Record<ImageKey, {
  file: string;
  alt: string;
  position?: string;
  phonePosition?: string;
}> = {
  hero: {
    file: 'hero.jpg',
    alt: 'A nurse in blue scrubs takes the blood pressure of a smiling older man on his living-room sofa.',
    position: '60% 20%',
    // Phones: enlarged 1.5x about the top centre (app/globals.css), this puts
    // the patient's face in the right half with his smile above the card.
    phonePosition: '77% 0%',
  },
  nurse: {
    file: 'nurse.jpg',
    alt: 'A nurse in blue scrubs hands an older man his tablets in his living room.',
    position: '50% 30%',
    phonePosition: '20% 30%',
  },
  therapy: {
    file: 'therapy.jpg',
    alt: 'A therapist supports an older woman’s arm as she lifts a small hand weight.',
    position: '50% 30%',
    phonePosition: '70% 30%',
  },
  behavioral: {
    file: 'behavioral.jpg',
    alt: 'An older woman in a yellow top leans her head against a smiling clinician, who has an arm around her.',
    position: '50% 30%',
    phonePosition: '63% 30%',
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
