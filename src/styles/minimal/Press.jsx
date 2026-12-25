const HATCHES = [
  ['hatch-lines', 1.7, 'M0 .85H1.7', 0.42, 45], // the tones of an engraving are lines, closer or further apart
  ['hatch-cross', 2, 'M0 1H2M1 0V2', 0.4, 45],
  ['hatch-ground', 11, 'M0 5.5H11', 2, -45],
];

/** What the page is printed with: letters whose edges bleed a little into the paper, and the hatching of engravings. */
export default function Press() {
  return (
    <svg className="press" width="0" height="0" aria-hidden="true">
      <defs>
        <filter id="press-ink" x="-2%" y="-10%" width="104%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="1.3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {HATCHES.map(([id, size, d, width, angle]) => (
          <pattern key={id} id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
            <path d={d} strokeWidth={width} />
          </pattern>
        ))}
      </defs>
    </svg>
  );
}
