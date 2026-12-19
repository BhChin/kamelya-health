'use client';

import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { requestCallback } from '@/app/actions';
import { roleOptions, timeOptions, type CallbackState } from '@/lib/callback';
import { site } from '@/content/site';
import { Button } from './ui/Button';

const initial: CallbackState = { status: 'idle' };

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full text-[20px] sm:w-auto disabled:opacity-70">
      {pending ? 'Sending…' : label}
    </Button>
  );
}

type Props = {
  defaultRole?: 'family' | 'patient' | 'clinician';
  submitLabel?: string;
};

/**
 * Name, phone, "I am", best time. Works without JS (server action), shows
 * errors inline, and never asks for medical details.
 */
export function CallbackForm({ defaultRole, submitLabel = 'Request a call back' }: Props) {
  const [state, action] = useActionState(requestCallback, initial);
  const statusRef = useRef<HTMLDivElement>(null);
  const v = state.values ?? {};
  const e = state.errors ?? {};

  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus();
  }, [state]);

  if (state.status === 'success') {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-card bg-ivory p-7 md:p-9">
        <p className="display text-[clamp(2rem,4vw,3rem)]">Thank you.</p>
        <p className="mt-3 text-[20px]">
          We call back the same business day. For anything urgent, call{' '}
          <a href={`tel:${site.phone.tel}`} className="font-medium underline underline-offset-4">
            {site.phone.display}
          </a>
        </p>
      </div>
    );
  }

  const role = v.role ?? defaultRole;

  return (
    <form action={action} noValidate className="space-y-7">
      {state.status === 'error' && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="rounded-card border-2 border-error bg-ivory p-5 text-[20px]">
          Please check the fields marked below.
        </div>
      )}

      <Field id="cb-name" label="Your name" error={e.name}>
        <input
          id="cb-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          defaultValue={v.name}
          aria-invalid={!!e.name}
          aria-describedby={e.name ? 'cb-name-error' : undefined}
          className="field-input"
        />
      </Field>

      <Field id="cb-phone" label="Phone number" error={e.phone}>
        <input
          id="cb-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          defaultValue={v.phone}
          aria-invalid={!!e.phone}
          aria-describedby={e.phone ? 'cb-phone-error' : undefined}
          className="field-input"
        />
      </Field>

      <Choice name="role" legend="I am" options={roleOptions} value={role} error={e.role} />
      <Choice name="bestTime" legend="Best time to call" options={timeOptions} value={v.bestTime} error={e.bestTime} />

      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="cb-website">Website</label>
        <input id="cb-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="text-[18px] leading-snug text-mute">
        Please don’t include medical details here. We’ll ask on the phone.
      </p>
      <Submit label={submitLabel} />
      <p className="text-[18px] leading-snug text-mute">
        We call back the same business day. For anything urgent, call{' '}
        <a href={`tel:${site.phone.tel}`} className="font-medium underline underline-offset-4">
          {site.phone.display}
        </a>
        .
      </p>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[20px] font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[18px] font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function Choice({
  name,
  legend,
  options,
  value,
  error,
}: {
  name: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  value?: string;
  error?: string;
}) {
  const errorId = `cb-${name}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="mb-3 text-[20px] font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => (
          <label key={o.value} className="choice">
            <input type="radio" name={name} value={o.value} defaultChecked={value === o.value} className="choice-input" />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-[18px] font-medium text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
