import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { ArrowIcon, PhoneIcon } from '@/components/icons';

export type ButtonVariant = 'accent' | 'ink' | 'ivory' | 'outline' | 'phone' | 'chip';

type Common = {
  variant?: ButtonVariant;
  /** The label. A string rolls on hover; anything else is shown as is. */
  children: ReactNode;
  className?: string;
};

type AsLink = Common & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children' | 'className'>;
type AsButton = Common & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

export type ButtonProps = AsLink | AsButton;

/**
 * The one button. Renders <a> (internal routes through next/link) or <button>.
 * Hover: the trailing circle blooms into the pill's fill, the label rolls up
 * one line, the arrow swaps. The magnetic pull and press live in ButtonMotion
 * (one document listener, pointer devices only); everything here is markup and
 * CSS, so the button works and keeps its final look without JavaScript.
 */
export function Button(props: ButtonProps) {
  const { variant = 'accent', children, className = '', ...rest } = props;
  const withArrow = variant === 'accent' || variant === 'ink' || variant === 'ivory';
  const cls = `btn btn-${variant} ${className}`.trim();

  const inner = (
    <>
      <span aria-hidden="true" className="btn-fill" />
      {variant === 'phone' && <PhoneIcon className="btn-phone-icon" />}
      {typeof children === 'string' ? (
        <span className="btn-label">
          <span className="btn-roll">
            <span className="btn-text">{children}</span>
            <span className="btn-text" aria-hidden="true">
              {children}
            </span>
          </span>
        </span>
      ) : (
        <span className="btn-label">{children}</span>
      )}
      {withArrow && (
        <span aria-hidden="true" className="btn-circle">
          <ArrowIcon width={18} height={18} strokeWidth={2.25} />
          <ArrowIcon width={18} height={18} strokeWidth={2.25} />
        </span>
      )}
    </>
  );

  if ('href' in props && props.href !== undefined) {
    const { href, ...a } = rest as AsLink;
    const external = /^(https?:|tel:|mailto:|#)/.test(href);
    return external ? (
      <a href={href} className={cls} data-btn {...a}>
        {inner}
      </a>
    ) : (
      <Link href={href} className={cls} data-btn {...a}>
        {inner}
      </Link>
    );
  }
  const b = rest as AsButton;
  return (
    <button type={b.type ?? 'button'} className={cls} data-btn {...b}>
      {inner}
    </button>
  );
}
