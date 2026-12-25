/** Phones and low-power devices get a lighter scene. */
export const LOW =
  matchMedia('(pointer: coarse)').matches ||
  Math.min(screen.width, screen.height) < 600 ||
  (navigator.deviceMemory || 8) <= 4;

export const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
