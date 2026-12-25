// Runs before anything is drawn, so whoever comes back never sees another style first (see src/styles/style.js).
const KEY = 'deltaforce3ree-style';
try {
  const style = localStorage.getItem(KEY);
  if (style) document.documentElement.dataset.style = style;
} catch {
  // Storage is switched off in this browser
}

// On a slow connection the opening screen is there before React is. Until then this does the picking.
document.addEventListener(
  'click',
  (e) => {
    const style = e.target.closest('.select:not(:modal) [data-pick]')?.dataset.pick;
    if (!style) return;
    document.documentElement.dataset.style = style;
    try {
      localStorage.setItem(KEY, style);
    } catch {
      // Then it is only for this visit
    }
  },
  true,
);
