import type { ElementType, ReactNode } from 'react';

const isDev = process.env.NODE_ENV !== 'production';

function isEmpty(children: ReactNode): boolean {
  if (children === null || children === undefined || children === false || children === '') return true;
  if (Array.isArray(children)) return children.every(isEmpty);
  return false;
}

/**
 * Should a block built around an unconfirmed value render at all?
 * Always in dev (so the gap is visible); in prod only once the value exists.
 */
export function hasOrDev(value: string | null | readonly unknown[]): boolean {
  const present = Array.isArray(value) ? value.length > 0 : Boolean(value);
  return present || isDev;
}

type ConfirmProps = {
  /** What needs confirming, e.g. "Office hours". Shown in dev and listed in CONFIRM.md. */
  note: string;
  children?: ReactNode;
  as?: ElementType;
};

/**
 * Wraps content Kamelya has not confirmed yet.
 * Dev: outlined in magenta, with a visible marker when empty.
 * Prod: renders children unchanged, or nothing when empty.
 */
export function Confirm({ note, children, as: Tag = 'span' }: ConfirmProps) {
  const empty = isEmpty(children);
  if (!isDev) return empty ? null : <>{children}</>;
  return (
    <Tag className="confirm-outline" data-confirm={note} title={`CLIENT-CONFIRM: ${note}`}>
      {empty ? `[CLIENT-CONFIRM: ${note}]` : children}
    </Tag>
  );
}
