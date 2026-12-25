import { useEffect, useRef, useState } from 'react';
import { pressures } from '../../data/content.js';
import useSeen from '../../hooks/useSeen.js';
import { useStyle } from '../../styles/style.js';
import { animate, spring } from '../../utils/motion.js';
import './About.css';

/*
 * A triangle is the only frame that can't be pushed out of shape: with three bars every angle is
 * fixed, with four they are free to lean. The word between the two frames is the thing that pushes.
 * It gets wider (Anybody's width axis), its right end stops at the triangle, so the square gives way.
 */
const GROUND = 380;
const BAR = 230; // length of the square's bars and height of the triangle
const LEFT = 205; // the square's two feet
const RIGHT = LEFT + BAR;
const TOP = GROUND - BAR;
const TIP = 742; // the triangle's top corner
const HALF = BAR / Math.sqrt(3);
const GAP = 26; // between the word and a corner
const ROOM = TIP - RIGHT - 2 * GAP; // the word's width before it pushes
const PUSH = BAR * Math.sin((52 * Math.PI) / 180); // how far it moves the square's top bar

const joints = (points) => points.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="19" />);

function Frames({ word }) {
  const svg = useRef(null);
  const seen = useSeen(svg);
  const { style } = useStyle();

  useEffect(() => {
    const find = (name) => svg.current.querySelector(`.frames__${name}`);
    const [text, left, right, top, triangle] = ['word', 'left', 'right', 'top', 'triangle'].map(find);

    // How wide the word is at both ends of the font's width axis
    const widthAt = (stretch) => {
      text.style.fontStretch = `${stretch}%`;
      return text.getComputedTextLength();
    };
    let narrow;
    let wide;

    /** 0 = upright, 1 = fully pushed over */
    const pose = (amount) => {
      const width = ROOM + PUSH * amount;
      const stretch = 50 + (100 * (width - narrow)) / (wide - narrow);
      text.style.fontStretch = `${Math.min(150, Math.max(50, stretch))}%`;
      text.setAttribute('textLength', width); // evens out the last pixel or two
      const lean = Math.asin((PUSH * amount) / BAR);
      const degrees = (-lean * 180) / Math.PI;
      left.setAttribute('transform', `rotate(${degrees} ${LEFT} ${GROUND})`);
      right.setAttribute('transform', `rotate(${degrees} ${RIGHT} ${GROUND})`);
      top.setAttribute('transform', `translate(${-PUSH * amount} ${BAR * (1 - Math.cos(lean))})`);
      // The triangle only shivers
      triangle.setAttribute('transform', `translate(${3 * Math.sin(amount * 40) * (1 - amount)})`);
    };

    let cancel = () => {};
    let stale = false;
    document.fonts.load('800 40px Anybody').then(() => {
      if (stale) return;
      text.removeAttribute('textLength');
      [narrow, wide] = [widthAt(50), widthAt(150)];
      pose(0);
      if (seen) cancel = animate(1300, pose, (t) => spring(t));
    });
    return () => {
      stale = true;
      cancel();
    };
  }, [word, seen]);

  return (
    <svg ref={svg} viewBox="-16 80 932 330" className="frames" role="img" aria-label="Pushed from the side, a square frame leans over. A triangle frame stays as it is.">
      <path className="frames__ground" d={`M-2000 ${GROUND + 22}H3000`} />
      <g className="frames__square">
        <path className="frames__left" d={`M${LEFT} ${GROUND}V${TOP}`} />
        <path className="frames__right" d={`M${RIGHT} ${GROUND}V${TOP}`} />
        <path d={`M${LEFT} ${GROUND}H${RIGHT}`} />
        <g className="frames__top">
          <path d={`M${LEFT} ${TOP}H${RIGHT}`} />
          {joints([[LEFT, TOP], [RIGHT, TOP]])}
        </g>
        {joints([[LEFT, GROUND], [RIGHT, GROUND]])}
      </g>
      <g className="frames__triangle">
        <path d={`M${TIP} ${TOP} ${TIP + HALF} ${GROUND}H${TIP - HALF}Z`} />
        {joints([[TIP, TOP], [TIP - HALF, GROUND], [TIP + HALF, GROUND]])}
      </g>
      <text
        className="frames__word"
        x={TIP - GAP}
        y={TOP + 14}
        textAnchor="end"
        // The minimal style never bends a letter: there they only move apart
        lengthAdjust={style === 'minimal' ? 'spacing' : 'spacingAndGlyphs'}
      >
        {word}
      </text>
    </svg>
  );
}

export default function About() {
  const [active, setActive] = useState(0);

  return (
    <section id="about" aria-labelledby="about-title" className="section about">
      <div className="wrap about__head">
        <h2 id="about-title" className="title">
          Push a square and it <span className="about__leans">leans.</span> Push a triangle and it holds.
        </h2>
        <div className="lead">
          <p>
            Deltaforce3ree is a team of three developers who enjoy building creative, functional and user-friendly
            digital solutions.
          </p>
          <p className="mt-4">
            Like the three points of a triangle, each of us brings something different, and together we form something
            stronger. We care about clean code, thoughtful design and products that feel good to use.
          </p>
        </div>
      </div>

      <Frames word={pressures[active].push} />

      <div className="wrap about__pressures">
        <div role="group" aria-labelledby="about-prompt">
          <p id="about-prompt" className="about__prompt">
            Pick something to push with:
          </p>
          <div className="about__pushes">
            {pressures.map(({ push }, i) => (
              <button key={push} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                {push}
              </button>
            ))}
          </div>
        </div>
        {/* All four sit in the same place, so switching never moves the page */}
        <div className="about__answers">
          {pressures.map(({ title, text }, i) => (
            <div key={title} className={i === active ? 'is-active' : undefined}>
              <h3>{title} holds.</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
