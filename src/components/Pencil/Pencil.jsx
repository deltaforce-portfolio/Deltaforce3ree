import './Pencil.css';

/*
 * Everything a hand adds to the drawing: ticks, clouds, signatures. Strokes get their grain from the
 * filter in <PencilDefs>, which is on the page once.
 *
 * Two things to know about the filter: it needs a box to work in, so it hides strokes that are perfectly
 * horizontal or vertical (bend them a little, as a hand would), and it is slow on anything that moves.
 */
export function PencilDefs() {
  return (
    <svg className="pencil-defs" width="0" height="0" aria-hidden="true">
      <filter id="pencil" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="wobble" />
        <feDisplacementMap in="SourceGraphic" in2="wobble" scale="4" result="line" />
        <feTurbulence type="fractalNoise" baseFrequency="1.1 0.8" numOctaves="2" seed="8" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4 3" />
        <feComposite in="line" operator="in" />
      </filter>
    </svg>
  );
}

/** Checked. `by` is the id of whoever checked it, and colours the tick. */
export function Tick({ by = 'hemanth', className = '' }) {
  return (
    <svg viewBox="0 0 28 24" className={`pencil pencil--${by} tick ${className}`} aria-hidden="true">
      <path d="M3 13C6 16 8 18 10.5 21 14 14 19 7 25 3" />
    </svg>
  );
}

const SIGNATURES = {
  praveen:
    'M14 64C21 46 27 26 31 8M16 20C28 4 58 2 60 18 61 33 40 39 27 38M54 62C57 52 60 46 63 41 64 47 70 42 76 40M98 42C88 38 79 46 81 55 84 63 95 55 98 44 97 54 99 60 104 58 110 54 113 48 115 42 117 50 119 56 122 58 127 52 130 47 132 41M136 51C144 52 150 46 146 42 140 39 134 48 137 56 141 62 150 58 155 52 161 53 166 46 162 42 156 39 151 48 154 56 157 62 166 58 171 50 172 47 172 44 173 42 172 48 171 54 170 59 174 50 180 42 185 43 189 46 184 57 189 59 194 59 200 54 206 50',
  hemanth:
    'M21 10C18 30 15 48 12 66M52 6C49 26 46 46 45 64M8 40C24 35 42 32 62 31M66 51C74 52 80 46 76 42 70 39 64 48 67 56 71 62 78 58 83 52 84 48 85 45 86 42 85 48 84 54 83 59 87 50 92 42 96 43 99 46 96 54 95 59 99 50 104 42 108 43 112 46 107 57 112 59M130 43C121 39 113 46 114 55 117 62 127 55 130 45 129 54 131 60 135 58 138 53 139 48 140 43 139 49 138 54 137 59 141 50 147 42 151 43 155 46 150 57 155 59 162 53 166 34 169 18 166 34 163 50 167 57M157 33C164 31 172 30 179 29M184 12C181 30 178 46 176 59 180 49 186 42 190 43 194 46 189 57 194 59 198 59 202 56 206 53',
  navaneeth:
    'M10 66C14 46 17 27 20 9 28 28 37 47 47 64 50 44 54 25 59 7M80 43C71 39 62 46 64 55 67 62 77 55 80 45 79 54 80 60 84 58 88 53 90 48 91 43 93 50 95 56 98 58 103 53 106 48 108 42M126 43C117 39 109 46 110 55 113 62 123 55 126 45 125 54 126 60 130 58 133 53 135 48 136 43 135 49 134 54 133 59 137 50 142 42 146 43 150 46 145 57 150 59 154 59 157 54 158 51 166 52 172 46 168 42 162 39 156 48 159 56 163 62 171 58 176 50 182 46 186 32 189 18 186 34 183 50 187 57M178 34C184 32 190 31 196 30M202 12C199 30 196 46 194 59 198 49 203 43 207 44 210 47 206 57 210 59',
};

/** A person's name in their own pencil. Decorative: say the name in words next to it. */
export function Signature({ by, className = '' }) {
  return (
    <svg viewBox="0 0 216 74" className={`pencil pencil--${by} signature ${className}`} aria-hidden="true">
      <path d={SIGNATURES[by]} />
    </svg>
  );
}

/** Path of a revision cloud, the wavy ring drawn around whatever was changed. */
export function cloud([x, y], radius, bumps = 9) {
  const at = (i) => {
    const angle = (i / bumps) * 2 * Math.PI;
    return `${(x + radius * Math.cos(angle)).toFixed(1)} ${(y + radius * Math.sin(angle)).toFixed(1)}`;
  };
  const bump = (radius * 0.37).toFixed(1);
  const arcs = Array.from({ length: bumps }, (_, i) => `A${bump} ${bump} 0 0 1 ${at(i + 1)}`);
  return `M${at(0)}${arcs.join('')}`;
}

/** The mark of a change: a triangle with the number of the revision in it. Goes inside an <svg>. */
export function DeltaMark({ x = 0, y = 0, n, size = 1 }) {
  return (
    <g className="delta-mark" transform={`translate(${x} ${y}) scale(${size})`}>
      <path className="delta-mark__back" d="M0 -31 35 29H-35Z" />
      <path className="delta-mark__line" d="M0 -31C12 -11 24 9 35 28.5 12 29.5 -12 29 -35 29 -24 9 -12 -11 0 -31" />
      <text textAnchor="middle" y="20">
        {n}
      </text>
    </g>
  );
}
