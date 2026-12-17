import { z } from 'zod';

export const roleOptions = [
  { value: 'family', label: 'Family' },
  { value: 'patient', label: 'Patient' },
  { value: 'clinician', label: 'Clinician' },
] as const;

export const timeOptions = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'any', label: 'Any time' },
] as const;

export const callbackSchema = z.object({
  name: z.string().trim().min(1, 'Please tell us your name.').max(100, 'Please shorten your name.'),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Please enter a phone number with the area code.')
    .refine((v) => v.replace(/\D/g, '').length <= 15, 'That phone number looks too long.'),
  role: z.enum(['family', 'patient', 'clinician'], { errorMap: () => ({ message: 'Please choose one.' }) }),
  bestTime: z.enum(['morning', 'afternoon', 'evening', 'any'], {
    errorMap: () => ({ message: 'Please choose a time.' }),
  }),
});

export type CallbackField = keyof z.infer<typeof callbackSchema>;

export type CallbackState = {
  status: 'idle' | 'error' | 'success';
  errors?: Partial<Record<CallbackField, string>>;
  values?: Partial<Record<CallbackField, string>>;
};
