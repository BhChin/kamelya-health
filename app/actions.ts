'use server';

import { callbackSchema, type CallbackField, type CallbackState } from '@/lib/callback';

/**
 * Callback request. Validates and logs only.
 *
 * TODO(kamelya): deliver to an approved, HIPAA-appropriate destination (no
 * vendor is approved yet). Until then nothing is stored or sent anywhere.
 * The log line deliberately omits name and phone.
 */
export async function requestCallback(_prev: CallbackState, formData: FormData): Promise<CallbackState> {
  // Honeypot: real people never see or fill this field. Pretend success.
  if (String(formData.get('website') ?? '').trim() !== '') {
    return { status: 'success' };
  }

  const raw = {
    name: String(formData.get('name') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    role: String(formData.get('role') ?? ''),
    bestTime: String(formData.get('bestTime') ?? ''),
  };

  const parsed = callbackSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Partial<Record<CallbackField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as CallbackField;
      errors[key] ??= issue.message;
    }
    return { status: 'error', errors, values: raw };
  }

  console.info('[callback] request received', {
    role: parsed.data.role,
    bestTime: parsed.data.bestTime,
    at: new Date().toISOString(),
  });

  return { status: 'success' };
}
