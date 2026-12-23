export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Slow start, slow end. */
export const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Overshoots a little, then settles, like something heavy landing. */
export const spring = (t) => 1 - Math.exp(-6 * t) * Math.cos(11 * t);

/**
 * Calls onFrame with a number going from 0 to 1 over `ms`. With reduced motion it goes straight to 1.
 * Returns a function that cancels it.
 */
export function animate(ms, onFrame, ease = easeInOut) {
  if (prefersReducedMotion()) {
    onFrame(1);
    return () => {};
  }
  const start = performance.now();
  let frame = requestAnimationFrame(function step(now) {
    const t = Math.min(1, Math.max(0, now - start) / ms);
    onFrame(t === 1 ? 1 : ease(t));
    if (t < 1) frame = requestAnimationFrame(step);
  });
  return () => cancelAnimationFrame(frame);
}
