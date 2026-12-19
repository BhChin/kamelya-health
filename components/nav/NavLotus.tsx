import { forwardRef } from 'react';
import { LotusMark } from '@/components/LotusMark';

/**
 * The lotus as the nav's logo: LotusMark untouched, sized by the wrapper and
 * hidden from assistive tech (the link around it carries the name).
 */
export const NavLotus = forwardRef<SVGSVGElement, { className?: string }>(function NavLotus({ className = '' }, ref) {
  return (
    <span aria-hidden="true" className={`nav-lotus ${className}`.trim()}>
      <LotusMark ref={ref} />
    </span>
  );
});

/** One amber petal (LotusMark's lower-left petal), for the menu rows' hover. */
export function PetalIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" className={className} viewBox="60 382 400 300" xmlns="http://www.w3.org/2000/svg">
      <path
        fill="#FAA21B"
        fillRule="evenodd"
        d="M455.0 470.0 C309.9 387.0 107.1 449.4 65.0 590.0 C190.6 720.8 393.4 658.4 455.0 470.0Z M411.0 483.5 C294.0 416.9 130.2 467.3 96.1 580.4 C199.7 693.0 363.4 642.6 411.0 483.5Z"
      />
    </svg>
  );
}
