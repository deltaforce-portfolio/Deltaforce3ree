import { Cargo } from '../../components/Process/Rollers.jsx';
import { outline } from './plates.js';
import { star, toPath } from './star.js';

/*
 * What happens in the four panels, drawn on 300 × 280. The project itself is the hero of all of them: a page that is
 * still a question, then a sketch, a build, and at last a finished page with a flag. Colours are attributes, so that
 * Strip.css can take them away while a panel is still a pencil sketch.
 */
const RED = 'var(--color-red)';
const GREEN = 'var(--color-green)';
const BLUE = 'var(--color-blue)';
const YELLOW = 'var(--color-yellow)';
const CYAN = 'var(--color-cyan)';
const WHITE = '#fff';

const SPARK = toPath(star(8, 0.42), 27);

/** A sound effect. SVG letters can't have a shadow, so the word is there twice. */
function Sound({ x, y, size, turn, fill, children }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} style={{ fontSize: size }}>
      <g className="strip__sound">
        <text x="3" y="4" className="strip__shade">
          {children}
        </text>
        <text fill={fill}>{children}</text>
      </g>
    </g>
  );
}

/** We listen: the question is at the microphone, and whoever talks to it stands outside the panel. */
export function Listen({ sound }) {
  return (
    <>
      <path d="M-5 238H305" />
      <g className="strip__pop" style={{ '--n': 3 }}>
        <path fill={WHITE} d="M178 20H262Q282 20 282 40L312 28 282 58Q282 78 262 78H178Q158 78 158 58V40Q158 20 178 20Z" />
        <path className="strip__scribble" d="M174 40q6-8 12 0t12 0 12 0 12 0 12 0 12 0 12 0M174 60q6-8 12 0t12 0 12 0 12 0" />
      </g>
      <g className="strip__hero">
        <g transform="translate(176 238) scale(1.2)">
          <Cargo step={0} />
        </g>
      </g>
      <g className="strip__pop" style={{ '--n': 4 }}>
        <path fill={YELLOW} d="M246 146H284L312 136 290 162V178Q290 192 276 192H246Q232 192 232 178V160Q232 146 246 146Z" />
        <path d="M248 184V156" />
        <path fill={RED} strokeWidth="4" d="M248 156L274 164 248 173Z" />
      </g>
      <path d="M58 232V152Q58 138 70 132" strokeWidth="8" />
      <path fill="var(--color-ink)" d="M30 239Q32 225 58 225T86 239Z" />
      <g className="strip__shake">
        <g transform="translate(76 116) rotate(24)">
          <rect fill={RED} x="-23" y="-35" width="46" height="68" rx="23" />
          <path d="M-22-15H22M-23-3H23" strokeWidth="4" />
          <rect fill={WHITE} x="-23" y="8" width="46" height="9" strokeWidth="4" />
        </g>
      </g>
      <path className="strip__pop" style={{ '--n': 1 }} d="M40 96L26 88M34 114L16 114M39 132L25 141" />
      <Sound x={84} y={62} size={52} turn={-9} fill={YELLOW}>
        {sound}
      </Sound>
    </>
  );
}

/** We draw: everything is still a dotted line. The set square is an old friend from the cover. */
export function Sketch({ sound }) {
  return (
    <>
      <g className="strip__hero">
        <g transform="translate(158 248) rotate(-4) scale(1.75)">
          <Cargo step={1} />
        </g>
      </g>
      <g className="strip__pop" style={{ '--n': 2 }}>
        <g transform="translate(62 190) rotate(-16)">
          <path fill={CYAN} fillRule="evenodd" d={outline(118)} />
          <path strokeWidth="3" d="M-36 34V28M-24 34V26M-12 34V28M0 34V26M12 34V28M24 34V26M36 34V28" />
        </g>
      </g>
      <g className="strip__draw">
        <g transform="translate(190 152) rotate(-54)">
          <path fill={WHITE} d="M0 0L30-11V11Z" />
          <path fill="var(--color-ink)" d="M0 0L10-3.5V3.5Z" />
          <path fill={WHITE} d="M30-13H48V13H30Z" />
          <path fill={GREEN} d="M48-17H220V17H48Z" />
          <path d="M62-6H220" strokeWidth="4" />
        </g>
      </g>
      <Sound x={88} y={64} size={54} turn={-7} fill="var(--color-pink)">
        {sound}
      </Sound>
    </>
  );
}

/** One of the three of us at work: an arm, bent at the elbow, with a claw at its end. */
function Arm({ fill, d, elbow, claw, n }) {
  return (
    <g className="strip__arm" style={{ '--n': n }}>
      <path d={d} strokeWidth="25" />
      <path d={d} stroke={fill} strokeWidth="15" />
      {elbow && <circle fill={WHITE} cx={elbow[0]} cy={elbow[1]} r="11" />}
      <path fill={WHITE} transform={claw} d="M-19-6H19L25 14 15 26 10 10H-10L-15 26-25 14Z" />
    </g>
  );
}

/** We build: three arms, three parts, and it all has to come together. */
export function Build({ sound }) {
  return (
    <>
      <path d="M-5 242H305" />
      <g className="strip__hero">
        <g transform="translate(150 242) scale(1.32)">
          <Cargo step={2} />
        </g>
      </g>
      <Arm n={1} fill={GREEN} d="M150-14V112" claw="translate(150 122)" />
      <Arm n={0} fill={RED} d="M-14 128L34 104 68 168" elbow={[34, 104]} claw="translate(74 179) rotate(-28)" />
      <Arm n={2} fill={BLUE} d="M314 128L266 104 232 168" elbow={[266, 104]} claw="translate(226 179) rotate(28)" />
      <g className="strip__pop" style={{ '--n': 4 }}>
        <path fill={YELLOW} strokeWidth="4" transform="translate(150 206)" d={SPARK} />
      </g>
      <Sound x={150} y={66} size={60} turn={-5} fill={YELLOW}>
        {sound}
      </Sound>
    </>
  );
}

/** Beams of light in all directions, wide enough to leave the panel. */
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const at = (turn) => `${(150 + 320 * Math.cos(turn)).toFixed(0)} ${(150 + 320 * Math.sin(turn)).toFixed(0)}`;
  const turn = ((i * 30 + 4) * Math.PI) / 180;
  return `M150 150L${at(turn - 0.13)}L${at(turn + 0.13)}Z`;
}).join('');

/** We launch, and leave a lot of smoke behind. */
export function Launch({ sound }) {
  return (
    <>
      <path className="strip__rays" fill={WHITE} stroke="none" d={RAYS} />
      <path className="strip__pop" style={{ '--n': 2 }} d="M34 92V150M56 128V178M22 168V204M268 96V156M246 134V182M282 172V206" />
      <g className="strip__lift">
        <g transform="translate(150 178) rotate(-6)">
          <path fill={RED} d="M-46-4Q-56 34-34 66L-22 42 0 84 22 42 34 66Q56 34 46-4Z" />
          <path fill={YELLOW} strokeWidth="4" d="M-24-4Q-28 22-14 36L0 60 14 36Q28 22 24-4Z" />
          <g transform="scale(1.15)">
            <Cargo step={3} />
          </g>
        </g>
      </g>
      <path
        className="strip__smoke"
        fill={WHITE}
        d="M-12 246a24 24 0 0 1 44-10a28 28 0 0 1 52 5a21 21 0 0 1 38 9a27 27 0 0 1 50 0a21 21 0 0 1 38-9a28 28 0 0 1 52-5a24 24 0 0 1 46 10V300H-12Z"
      />
      <Sound x={84} y={56} size={50} turn={-8} fill={RED}>
        {sound}
      </Sound>
    </>
  );
}
