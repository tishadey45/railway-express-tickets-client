import type { Variants } from "framer-motion";

// Shared cubic-bezier easing (matches the reference design's ease-out curve).
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Fade in while rising slightly.
 * `custom` is an optional delay in seconds (see `custom={0.08}` usage).
 */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE, delay },
  }),
};

/** Reveal an image by wiping its left edge and fading it in. */
export const imageReveal: Variants = {
  hidden: { opacity: 0, clipPath: "inset(0 0 0 12%)", scale: 1.02 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    clipPath: "inset(0 0 0 0)",
    scale: 1,
    transition: { duration: 0.9, ease: EASE, delay },
  }),
};

/** Subtle downward settle for the navbar's inner content. */
export const navbarReveal: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

/** Gentle rise used when the footer scrolls into view. */
export const footerReveal: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};