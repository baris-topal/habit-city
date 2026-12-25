import { REDUCED_MOTION } from './device.js';

/** While `skip` is true every animation jumps to its end. */
export const playback = { skip: false };

export const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Calls `frame` with 0…1 over `duration` ms. */
export const tw = (duration, frame) =>
  new Promise((resolve) => {
    const finish = () => {
      frame(1);
      resolve();
    };
    if (REDUCED_MOTION || playback.skip || duration <= 0) return finish();
    const start = performance.now();
    const step = (now) => {
      const t = (now - start) / duration;
      if (playback.skip || t >= 1) return finish();
      frame(Math.max(0, t));
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
