import { bridge } from '../../data/content.js';
import { spansFor } from '../../components/Skills/truss.js';
import Letter from './Letter.jsx';
import { asanoha, kikko, seigaiha, shippo, uroko, yagasuri } from './patterns.js';

/*
 * Papers for the drawings on the page. The style sheets use them as `fill: url(#washi-red)`. Their colours come from
 * origami.css, so they change with everything else.
 */
const PAPERS = [
  { color: 'red', tile: uroko(15) },
  { color: 'yellow', tile: kikko(8.5) },
  { color: 'green', tile: asanoha(22) },
  { color: 'cyan', tile: yagasuri(10) },
  { color: 'blue', tile: seigaiha(12) },
  { color: 'pink', tile: shippo(12) },
];
/** Only the print, for the large sheets of the jewel */
const PRINTS = [
  { id: 'praveen', tile: uroko(62) },
  { id: 'hemanth', tile: asanoha(96) },
  { id: 'navaneeth', tile: seigaiha(52) },
];

function Print({ tile: { d, lines } }) {
  return <path className={lines ? 'washi__lines' : 'washi__shapes'} d={d} />;
}

/**
 * The frames in About are strips, folded lengthwise: each has a side in the light and one in the shade. All of these
 * follow the numbers in About.jsx. The bars of the square are 230 apart and 24 thick. The triangle needs one paper for
 * the outer half of its strips and one for the inner half, and seen from its middle every strip takes up a third.
 */
const HALVES = [
  { half: 'outside', tones: ['lit', 'mid', 'dim'] },
  { half: 'inside', tones: ['dim', 'lit', 'lit'] },
];

function Strips() {
  return (
    <>
      <pattern id="strip-upright" patternUnits="userSpaceOnUse" x="193" width="230" height="600">
        <path className="strip__lit" d="M0 0H12V600H0Z" />
        <path className="strip__dim" d="M12 0H24V600H12Z" />
      </pattern>
      <pattern id="strip-level" patternUnits="userSpaceOnUse" y="138" width="1000" height="230">
        <path className="strip__lit" d="M0 0H1000V12H0Z" />
        <path className="strip__dim" d="M0 12H1000V24H0Z" />
      </pattern>
      {HALVES.map(({ half, tones: [left, right, bottom] }) => (
        <pattern key={half} id={`strip-${half}`} patternUnits="userSpaceOnUse" x="562" y="83.33" width="360" height="330">
          <path className={`strip--red strip__${left}`} d="M180 90.67V0H0V324L68 284.67Z" />
          <path className={`strip--green strip__${right}`} d="M180 90.67V0H360V324L292 284.67Z" />
          <path className={`strip--blue strip__${bottom}`} d="M68 284.67 0 324V330H360V324L292 284.67Z" />
        </pattern>
      ))}
    </>
  );
}

const BEAM = 1020 / spansFor(bridge.length); // as long as in Skills.jsx
/** The six facets of a folded hexagon, clockwise from the upper right, in the light from the upper left */
const FACETS = ['#f1ead6', '#cdbf9c', '#b5a67f', '#d8ccae', '#f8f3e5', '#ffffff'];

function Papers() {
  return (
    <svg className="washi" width="0" height="0" aria-hidden="true">
      {PAPERS.map(({ color, tile }) => (
        <pattern
          key={color}
          id={`washi-${color}`}
          className={`washi__paper washi__paper--${color}`}
          patternUnits="userSpaceOnUse"
          width={tile.width}
          height={tile.height}
        >
          <rect width={tile.width} height={tile.height} />
          <Print tile={tile} />
        </pattern>
      ))}
      {PRINTS.map(({ id, tile }) => (
        <pattern
          key={id}
          id={`print-${id}`}
          className="washi__print"
          patternUnits="userSpaceOnUse"
          width={tile.width}
          height={tile.height}
        >
          <Print tile={tile} />
        </pattern>
      ))}
      <Strips />
      {/* The upper half of a beam in Skills, laid over the whole of it. As a marker it turns with its beam. */}
      <marker id="strip-lit" markerUnits="userSpaceOnUse" orient="auto" overflow="visible">
        <path className="strip__lit" d={`M0-29H${BEAM}V0H0Z`} />
      </marker>
      {/* The joints of that bridge */}
      <pattern id="twist" patternUnits="objectBoundingBox" width="1" height="1" viewBox="-1 -1 2 2">
        {FACETS.map((fill, i) => (
          <path key={fill} d="M0 0V-1L.866-.5Z" transform={`rotate(${i * 60})`} style={{ fill, stroke: fill, strokeWidth: 0.01 }} />
        ))}
      </pattern>
      {/* The click that crosses the bridge is a square, folded along both diagonals */}
      <pattern id="click-fold" patternUnits="userSpaceOnUse" x="-44" y="-88" width="88" height="88">
        <g className="strip--red">
          <path className="strip__mid" d="M0 0H88V88H0Z" />
          <path className="strip__lit" d="M0 0H88L0 88Z" />
          <path className="strip__dim" d="M88 88H0L44 44Z" />
        </g>
      </pattern>
    </svg>
  );
}

/** What belongs to the whole page: its papers, and the folds it opens with */
export default function Patterns() {
  return (
    <>
      <Papers />
      <Letter />
    </>
  );
}
