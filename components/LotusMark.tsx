import { forwardRef } from 'react';

/**
 * The Kamelya lotus, inline so each petal can be animated (see Preloader).
 * Seven petals that all grow from the same base point, 455 470.
 * Paint order matters: purple at the back, amber at the front.
 */
export const LotusMark = forwardRef<SVGSVGElement, { className?: string }>(function LotusMark({ className }, ref) {
  return (
    <svg ref={ref} className={className} xmlns="http://www.w3.org/2000/svg" viewBox="30 30 850 640" role="img" aria-label="Kamelya lotus">
      <path
        id="petal-top"
        fill="none"
        stroke="#8A4A8C"
        strokeWidth="25"
        strokeLinejoin="miter"
        strokeMiterlimit="6"
        d="M360 352 C318 232 378 112 455 62 C532 112 592 232 550 352"
      />
      <path
        id="petal-upper-left"
        fill="#ED4023"
        fillRule="evenodd"
        d="M455.0 470.0 C467.4 311.8 339.3 125.9 222.0 132.0 C104.6 287.7 232.8 473.6 455.0 470.0Z M428.9 432.1 C435.0 306.9 331.4 156.6 240.4 158.8 C136.1 291.2 239.7 441.5 428.9 432.1Z"
      />
      <path
        id="petal-upper-right"
        fill="#ED4023"
        fillRule="evenodd"
        d="M455.0 470.0 C677.2 473.6 805.4 287.7 688.0 132.0 C570.7 125.9 442.6 311.8 455.0 470.0Z M481.1 432.1 C670.3 441.5 773.9 291.2 669.6 158.8 C578.6 156.6 475.0 306.9 481.1 432.1Z"
      />
      <path
        id="petal-mid-left"
        fill="#F16522"
        fillRule="evenodd"
        d="M455.0 470.0 C398.8 290.9 201.2 220.7 75.0 335.0 C100.8 503.3 298.4 573.5 455.0 470.0Z M411.7 454.6 C368.2 305.4 209.0 248.8 105.6 345.9 C124.6 486.4 283.8 543.0 411.7 454.6Z"
      />
      <path
        id="petal-mid-right"
        fill="#F16522"
        fillRule="evenodd"
        d="M455.0 470.0 C611.6 573.5 809.2 503.3 835.0 335.0 C708.8 220.7 511.2 290.9 455.0 470.0Z M498.3 454.6 C626.2 543.0 785.4 486.4 804.4 345.9 C701.0 248.8 541.8 305.4 498.3 454.6Z"
      />
      <path
        id="petal-low-left"
        fill="#FAA21B"
        fillRule="evenodd"
        d="M455.0 470.0 C309.9 387.0 107.1 449.4 65.0 590.0 C190.6 720.8 393.4 658.4 455.0 470.0Z M411.0 483.5 C294.0 416.9 130.2 467.3 96.1 580.4 C199.7 693.0 363.4 642.6 411.0 483.5Z"
      />
      <path
        id="petal-low-right"
        fill="#FAA21B"
        fillRule="evenodd"
        d="M455.0 470.0 C516.6 658.4 719.4 720.8 845.0 590.0 C802.9 449.4 600.1 387.0 455.0 470.0Z M499.0 483.5 C546.6 642.6 710.3 693.0 813.9 580.4 C779.8 467.3 616.0 416.9 499.0 483.5Z"
      />
    </svg>
  );
});
