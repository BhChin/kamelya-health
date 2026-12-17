/**
 * Single source of truth for the Daylight tokens.
 * Tailwind reads these for utilities, and emits them as CSS variables on :root.
 */
export const colors = {
  ivory: '#FBF6EE', // page ground
  ink: '#2A2018', // text, dark pills
  mute: '#5C4F42', // secondary text
  accent: '#D9381C', // buttons, call block (white text passes AA: 4.64:1)
  brand: '#ED4022', // logo orange-red: large fills and graphics only, never behind small text
  plum: '#894686', // sparing
  teal: '#11414B', // sparing
  amber: '#F4C36B', // highlights, chips, sun
  error: '#A82A12', // form errors only: accent is 4.3:1 on ivory, too low for 18px text; this is 6.5:1
} as const;

/** Move 2: the page ground drifts through these four stops. */
export const groundStops = ['#FBF6EE', '#FAF1E2', '#F8E6D2', '#F6DCC4'] as const;

export const radius = {
  photo: '32px',
  card: '28px',
  pill: '999px',
  petal: '120px',
} as const;
