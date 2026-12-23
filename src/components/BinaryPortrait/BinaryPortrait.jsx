import { useEffect, useRef } from 'react';
import './BinaryPortrait.css';

/*
 * Animated character-art portrait (symbols, letters, numbers) drawn on a <canvas>.
 *
 *  • Before it scrolls into view every cell shows a faint mark.
 *  • When it enters the viewport the portrait is revealed top-to-bottom,
 *    each cell flickering through random characters before it settles.
 *  • Characters near the pointer are pushed away, opening space around the cursor,
 *    and spring back when the pointer leaves.
 *
 * `cells` is a string with one glyph per cell, from scripts/member_art.py. Heavy glyphs
 * mark dark areas and thin marks light ones; each glyph's colour (ink → faint grey) is
 * looked up from its row in GLYPH_RAMP. Keep the ramp and colours in sync with the script.
 * A space leaves the cell empty. To colour cells independently of their glyph, pass `shades`:
 * one GLYPH_RAMP row number per cell (0 = ink, 15 = faint). Without a `label` the drawing is treated as decorative.
 */

const GLYPH_RAMP = [
  '@W', 'M#', 'B8&', '%Q$', '0DN', 'XKA', '96G', 'Zbd',
  'kh4', 'aeo', 'x3?', '7c+', '=*v', '~<>', ':;-', ".'`",
];
const INK = [23, 23, 23]; // #171717
const FAINT = [196, 194, 184];
const PAPER = '#e9e7df';

const mix = (t) => `rgb(${INK.map((c, i) => Math.round(c + (FAINT[i] - c) * t)).join(',')})`;

/** Glyph → colour, darkest row = ink */
const COLOR = {};
GLYPH_RAMP.forEach((group, tone) => {
  for (const glyph of group) COLOR[glyph] = mix(tone / (GLYPH_RAMP.length - 1));
});
/** Ramp row → colour */
const SHADES = GLYPH_RAMP.map((_, tone) => mix(tone / (GLYPH_RAMP.length - 1)));
const FIELD = { char: '.', color: mix(1) }; // shown before a cell is revealed
const FLICKER_COLOR = mix(0.45);
const FLICKER_GLYPHS = GLYPH_RAMP.slice(2, 12).join('');

// Timing (ms)
const SWEEP = 1100; // how long the top-to-bottom reveal takes
const JITTER = 450; // random extra delay per cell
const SCRAMBLE = 220; // flicker time before a cell settles

// Cursor interaction (in CSS pixels)
const RADIUS = 95; // how far the cursor's influence reaches
const PUSH = 34; // maximum displacement at the cursor
const EASE = 0.16; // how quickly digits follow their target position

export default function BinaryPortrait({ cols, rows, cells, shades, label }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const count = cols * rows;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Per-cell state, kept in typed arrays so each frame stays cheap
    const revealAt = new Float32Array(count); // ms after start when the cell settles
    const offX = new Float32Array(count); // current displacement from the cursor
    const offY = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols);
      revealAt[i] = (row / rows) * SWEEP + Math.random() * JITTER;
    }

    let width = 0;
    let height = 0;
    let cellW = 0;
    let cellH = 0;
    let startTime = reduceMotion ? -Infinity : null; // null = not yet in view
    let pointer = null; // { x, y } in CSS pixels, or null
    let frame = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cellW = width / cols;
      cellH = height / rows;
      ctx.font = `500 ${Math.max(6, cellH / 1.2)}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    };

    /** Draws one frame. Returns true while anything is still moving. */
    const draw = (now) => {
      const elapsed = startTime === null ? -1 : now - startTime;
      let moving = false;

      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < count; i++) {
        if (cells[i] === ' ') continue;
        const col = i % cols;
        const row = (i - col) / cols;
        const baseX = (col + 0.5) * cellW;
        const baseY = (row + 0.5) * cellH;

        // Cursor repulsion: target offset falls off smoothly with distance
        let tx = 0;
        let ty = 0;
        if (pointer) {
          const dx = baseX - pointer.x;
          const dy = baseY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < RADIUS && dist > 0.001) {
            const force = (1 - dist / RADIUS) ** 2 * PUSH;
            tx = (dx / dist) * force;
            ty = (dy / dist) * force;
          }
        }
        offX[i] += (tx - offX[i]) * EASE;
        offY[i] += (ty - offY[i]) * EASE;
        if (Math.abs(tx - offX[i]) > 0.05 || Math.abs(ty - offY[i]) > 0.05) moving = true;

        // Which character to show at this moment of the reveal
        let char;
        let color;
        const t = elapsed - revealAt[i];
        if (elapsed < 0 || t < -SCRAMBLE) {
          char = FIELD.char; // not revealed yet: faint mark
          color = FIELD.color;
        } else if (t < 0) {
          char = FLICKER_GLYPHS[(Math.random() * FLICKER_GLYPHS.length) | 0];
          color = FLICKER_COLOR;
          moving = true;
        } else {
          char = cells[i];
          color = shades ? SHADES[shades[i]] : (COLOR[char] ?? FIELD.color);
        }

        ctx.fillStyle = color;
        ctx.fillText(char, baseX + offX[i], baseY + offY[i]);
      }

      // Keep animating until the whole sweep has finished
      if (startTime !== null && elapsed < SWEEP + JITTER + SCRAMBLE) moving = true;
      return moving;
    };

    const loop = (now) => {
      frame = 0;
      // Stop once everything has settled; pointer moves restart the loop.
      if (draw(now)) frame = requestAnimationFrame(loop);
    };
    // Only draw while the portrait is on (or near) the screen: keeps page load and scrolling light
    let nearView = false;
    const kick = () => {
      if (nearView && !frame) frame = requestAnimationFrame(loop);
    };

    // Size, then redraw whenever the card resizes
    resize();
    const resizeObserver = new ResizeObserver(() => {
      resize();
      kick();
    });
    resizeObserver.observe(canvas);

    // Redraw once the web font is ready (canvas doesn't re-render on its own)
    document.fonts?.load(ctx.font).then(kick);

    // Start the reveal when the portrait scrolls into view
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && startTime === null) {
          startTime = performance.now();
          kick();
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    if (!reduceMotion) io.observe(canvas);

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        nearView = entry.isIntersecting;
        if (nearView) kick();
        else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: '300px 0px' },
    );
    nearObserver.observe(canvas);

    // Cursor interaction (skipped for reduced motion)
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };
    if (!reduceMotion) {
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('pointercancel', onLeave);
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      io.disconnect();
      nearObserver.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onLeave);
    };
  }, [cols, rows, cells, shades]);

  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return <canvas ref={canvasRef} className="binary-portrait" {...a11y} />;
}
