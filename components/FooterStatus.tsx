'use client';

import { useEffect, useState } from 'react';
import { site } from '@/content/site';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type Status = { open: boolean; text: string };

/** Hour and minute of `date` in the office time zone, plus the weekday (0 = Sunday). */
function officeTime(date: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: site.hours.timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = DAYS.findIndex((d) => d.startsWith(get('weekday')));
  const hour = Number(get('hour')) % 24;
  return { day, minutes: hour * 60 + Number(get('minute')) };
}

const split = (hhmm: string): [number, number] => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return [h, m];
};
const toMinutes = (hhmm: string) => {
  const [h, m] = split(hhmm);
  return h * 60 + m;
};

/** "8:30 am" from "08:30". */
function label(hhmm: string): string {
  const [h, m] = split(hhmm);
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function statusFor(date: Date): Status {
  const { day, minutes } = officeTime(date);
  const opens = toMinutes(site.hours.open);
  const closes = toMinutes(site.hours.close);
  const days = site.hours.days as readonly number[];
  const openDay = days.includes(day);
  if (openDay && minutes >= opens && minutes < closes) return { open: true, text: 'Open now' };

  let when: string;
  if (openDay && minutes < opens) when = 'today';
  else {
    let d = (day + 1) % 7;
    while (!days.includes(d)) d = (d + 1) % 7;
    when = d === (day + 1) % 7 ? 'tomorrow' : (DAYS[d] ?? '');
  }
  return { open: false, text: `Closed, opens ${when} ${label(site.hours.open)}` };
}

/** QA: `?now=2026-12-19T10:00` (an ISO wall-clock time, read as office time) fakes the clock. */
function nowForQa(): Date {
  if (typeof location === 'undefined') return new Date();
  const m = location.search.match(/[?&]now=([^&]+)/);
  if (!m?.[1]) return new Date();
  const naive = new Date(`${decodeURIComponent(m[1])}Z`);
  if (Number.isNaN(naive.getTime())) return new Date();
  // The office is UTC-7 or UTC-8: pick the offset whose office wall clock matches.
  const want = naive.getUTCHours() * 60 + naive.getUTCMinutes();
  for (const offset of [480, 420]) {
    const candidate = new Date(naive.getTime() + offset * 60000);
    if (officeTime(candidate).minutes === want) return candidate;
  }
  return naive;
}

/**
 * Open or closed right now, in the office's time zone (not the visitor's).
 * Rendered only on the client after mount, so the server HTML carries an
 * empty slot of the same height and nothing can mismatch on hydration.
 */
export function FooterStatus() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const tick = () => setStatus(statusFor(nowForQa()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="footer-status mt-2 flex min-h-[27px] items-center gap-2 text-[17px]" data-open={status?.open}>
      {status && (
        <>
          <span aria-hidden="true" className={`h-2 w-2 flex-none rounded-full ${status.open ? 'bg-amber' : 'bg-ivory/40'}`} />
          <span>{status.text}</span>
        </>
      )}
    </p>
  );
}
