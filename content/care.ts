import type { ImageKey } from './site';

/**
 * Service pages. Filled on 18 December 2026 from the client's current site,
 * kamelyahealth.com, using only what it publishes. Nothing here is
 * embellished; where the old site gave no detail, the field stays null.
 */

export type CareSlug =
  | 'nursing'
  | 'therapy'
  | 'behavioral-health'
  | 'wound-care'
  | 'fall-prevention'
  | 'care-management'
  | 'developmental-disabilities';

export type CareGroup = {
  /** Omitted when the page has one list. */
  title?: string;
  /** One short introductory sentence, optional. */
  lead?: string;
  items: string[];
};

export type CarePage = {
  slug: CareSlug;
  title: string;
  /** One large statement line under the header. */
  statement: string;
  /** Short detail line. */
  detail: string | null;
  photo: ImageKey;
  /** Heading over the groups. */
  listTitle: string;
  /** What the service includes, from the old site, grouped. */
  groups: CareGroup[];
  /** Short closing notes, shown after the lists. */
  notes?: string[];
  /** Kamelya's own claim, worded as theirs. */
  claim?: string;
};

export const care: Record<CareSlug, CarePage> = {
  nursing: {
    slug: 'nursing',
    title: 'Nursing',
    statement: 'Nursing that comes to your door.',
    detail: 'Skilled nursing care at home, from multilingual clinicians.',
    photo: 'nurse',
    listTitle: 'What our nurses do',
    groups: [
      {
        items: [
          'Skilled observation and assessment',
          'Diabetes education and management',
          'Disease education and management: COPD, CHF, peripheral vascular disease, atrial fibrillation',
          'Medication management and anticoagulant monitoring',
          'IV therapy',
          'Wound and ostomy care',
          'Pain management and education',
          'Infection control and education',
          'Tube feeding',
          'Patient and family health education',
          'Remote patient monitoring and telehealth',
        ],
      },
    ],
  },
  therapy: {
    slug: 'therapy',
    title: 'Therapy',
    statement: 'Therapy that comes to your door.',
    detail: 'Physical, occupational and speech therapy.',
    photo: 'therapy',
    listTitle: 'What our therapists do',
    groups: [
      {
        title: 'Physical therapy',
        items: [
          'In-home safety assessments',
          'Therapeutic exercise programs',
          'Stair and gait training',
          'Range of motion and stretching',
          'Balance and coordination training',
          'Strength training',
          'Cold and heat treatment',
          'Cardiac rehabilitation',
          'Chest physiotherapy',
          'Total joint replacement therapy',
          'Pain management',
          'Balance and fall prevention therapy',
          'Training with medical equipment (DME)',
          'Transfers and bed mobility',
          'Orthotic and prosthetic training',
        ],
      },
      {
        title: 'Occupational therapy',
        items: [
          'Restoring independence',
          'Sensory integration therapy',
          'Fall prevention',
          'Activities of daily living',
          'Assessment for adaptive equipment',
          'Safety assessments',
          'Chronic condition self-management training',
        ],
      },
      {
        title: 'Speech therapy',
        items: ['Communication', 'Swallow training', 'Vocal rehabilitation'],
      },
    ],
    notes: ['Therapists also set up communication aids such as picture boards for people who need them.'],
  },
  'behavioral-health': {
    slug: 'behavioral-health',
    title: 'Behavioral health',
    statement: 'Psychiatric care that comes to you.',
    detail: 'In-home behavioral health and psychiatric care, with support for families and caregivers.',
    photo: 'behavioral',
    listTitle: 'Who we care for, and how',
    groups: [
      {
        title: 'Who we care for',
        lead: 'People living with:',
        items: [
          'Depression',
          'Bipolar disorder',
          'PTSD',
          'Anxiety and panic',
          'OCD',
          'ADHD',
          'Schizophrenia',
          'Substance use and addiction',
          'Emotional trauma',
          'Dementia',
        ],
      },
      {
        title: 'What the team does',
        items: [
          'Assesses patients at the bedside or at intake',
          'Manages medications',
          'Coordinates care',
          'Connects patients and families with services, with the aim of reducing re-hospitalization and relapse',
          'Family and caregiver support, placement options, training and education',
        ],
      },
      {
        title: 'At Torrey Coast Behavioral Health Center',
        items: [
          'Psychotherapy in person at Torrey Coast Behavioral Health Center in Mission Valley, or by telehealth',
          'Transcranial Magnetic Stimulation (TMS), following an evaluation by a psychiatrist. Sessions last about 20 minutes',
        ],
      },
    ],
    notes: ['Insurance and private pay accepted.'],
    claim: 'Kamelya says it was the first agency in San Diego County to develop and launch an all-inclusive behavioral health and psychiatric home health program.',
  },
  'wound-care': {
    slug: 'wound-care',
    title: 'Wound care',
    statement: 'Wound care that comes to your door.',
    detail: 'Surgical incisions, lacerations and pressure ulcers, treated at home.',
    photo: 'woundCare',
    listTitle: 'What we treat, and how',
    groups: [
      {
        title: 'Wounds we treat',
        items: ['Surgical incisions', 'Avulsions', 'Lacerations', 'Punctures', 'Abrasions', 'Pressure ulcers'],
      },
      {
        title: 'Dressings',
        items: ['Hydrocolloid', 'Hydrogel', 'Alginate', 'Collagen'],
      },
      {
        title: 'Treatments',
        items: [
          'Negative pressure wound therapy (wound VAC)',
          'Debridement',
          'Compression wraps for leg swelling',
          'Ostomy care',
        ],
      },
    ],
  },
  'fall-prevention': {
    slug: 'fall-prevention',
    title: 'Fall prevention',
    statement: 'Fall prevention, in the home you live in.',
    detail: 'A fall prevention and balance program, introduced in 2019 at local independent living facilities, assisted living facilities and group homes.',
    photo: 'fallPrevention',
    listTitle: 'How the program works',
    groups: [
      {
        items: [
          'A portable balance machine tests the systems that control balance, vision and movement.',
          'Testing is done by a physical therapist or exercise physiologist and overseen by a physician.',
          'The physician works with the therapists on a treatment plan.',
        ],
      },
    ],
  },
  'care-management': {
    slug: 'care-management',
    title: 'Care management',
    statement: 'Care management that comes to your door.',
    detail: 'One plan, reviewed regularly, with you, your family and your doctors.',
    photo: 'careManagement',
    listTitle: 'What care management includes',
    groups: [
      {
        title: 'At the start',
        items: [
          'A comprehensive assessment covering diagnoses and health history, medications, clinical needs, challenges and family circumstances',
          'A care plan built from it',
        ],
      },
      {
        title: 'Then',
        items: [
          'Regular reviews of the care plan',
          'Case conferences',
          'Regular communication with the patient, family and doctors',
        ],
      },
      {
        title: 'Along the way',
        items: [
          'Help with placement and moves to and from a higher level of care',
          'Help applying for community-based and veterans programs',
          'Ordering medical equipment such as walkers, wheelchairs, hospital beds and communication devices',
        ],
      },
      {
        title: 'Medical social services',
        items: ['Emotional counseling', 'Recovery assistance', 'Psychosocial support', 'Information on community resources'],
      },
      {
        title: 'Registered dietitians',
        items: ['Nutrition education and meal planning, including diabetic and cardiac diets'],
      },
    ],
  },
  'developmental-disabilities': {
    slug: 'developmental-disabilities',
    title: 'Developmental disabilities',
    statement: 'Care for developmental disabilities, at home.',
    detail: 'A full clinical home health program for people with developmental and intellectual disabilities.',
    photo: 'developmental',
    listTitle: 'How the program works',
    groups: [
      {
        items: [
          'Nurses, physical, speech and occupational therapists and dietitians receive additional training from the agency’s behavioral health specialists.',
          'The program uses sensory integration and related therapy methods.',
        ],
      },
    ],
    claim: 'Kamelya says it is the only agency in San Diego County with a full clinical program built for this population.',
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

/** Footer service links. Dementia care has no page of its own; it is covered on the behavioral health page. */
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
  { label: 'Dementia care', href: '/care/behavioral-health' },
];
