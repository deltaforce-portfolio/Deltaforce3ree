import { useEffect, useRef, useState } from 'react';
import Choice from '../Choice/Choice.jsx';
import Panel from '../Panel/Panel.jsx';
import Section from '../Section/Section.jsx';
import Letters from './Letters.jsx';
import Sum from './Sum.jsx';
import Swap from './Swap.jsx';
import WhoCan from './WhoCan.jsx';
import { backup, team } from '../../data/content.js';
import { animate } from '../../utils/motion.js';
import { deal, withCheck } from './parity.js';
import './Backup.css';

const SENTENCE = 'Your project goes on, whoever is away today.';
const COLUMNS = deal(SENTENCE, team.length).map(withCheck);

// Who is away, as a place in the team. Behind the last of us comes the check value: its place means nobody
const NOBODY = team.length;
const CHOICES = [{ value: NOBODY, label: 'Nobody' }, ...team.map(({ name }, place) => ({ value: place, label: name }))];

const LOOK = 600; // ms the holes can be seen before the work begins
const STEP = 80; // ms per column

/** What it means for the work when this person is away. */
function covering({ id, name }) {
  const alone = backup.filter(({ who }) => who.every((other) => other === id)).length;
  return (
    <>
      <span className={`by--${id}`}>{name}</span> is away.{' '}
      {alone
        ? `For ${alone} of ${backup.length} kinds of work, the documents step in.`
        : 'The other two can do all of it.'}
    </>
  );
}
const STATUS = [...team.map(covering), 'All three of us are here.'];

/**
 * Parity, the arithmetic that lets a server lose a disk. A sentence is dealt out to the three of us, and the
 * documents keep a check value for every column. Whoever is away, the sentence is worked out again: calculated in
 * front of the visitor, not played back.
 */
export default function Backup() {
  const [away, setAway] = useState(NOBODY);
  const [restored, setRestored] = useState(COLUMNS.length); // how many columns can be read
  const [current, setCurrent] = useState(0); // the one whose sum is shown
  const stop = useRef(null);
  useEffect(() => () => stop.current?.(), []);

  function choose(place) {
    stop.current?.();
    setAway(place);
    if (place === NOBODY) setRestored(COLUMNS.length);
    else workOut();
  }

  function workOut() {
    const whole = LOOK + STEP * COLUMNS.length;
    const evenly = (t) => t;
    const show = (t) => {
      const done = Math.max(0, Math.ceil((t * whole - LOOK) / STEP));
      setRestored(done);
      setCurrent(Math.max(0, done - 1));
    };
    show(0);
    stop.current = animate(whole, show, evenly);
  }

  function point(column) {
    if (restored === COLUMNS.length) setCurrent(column);
  }

  return (
    <Section id="backup">
      <div className="wrap">
        <div className="backup__head">
          <h2 id="backup-title" className="title">
            What if one of us is away?
          </h2>
          <div>
            <p className="lead">
              Servers keep their data on several disks, plus a check value worked out from all of them. Pull out any one
              disk, and the others can work out what was on it. We work the same way. Our check value is the
              documentation.
            </p>
            <div className="backup__ask">
              <span aria-hidden="true">Who is away?</span>
              <Choice legend="Who is away?" options={CHOICES} value={away} onChange={choose} />
            </div>
          </div>
        </div>

        <Panel name="backup.bin" foot="Pick a column, see its sum" className="backup__data">
          <p className="sr-only">{SENTENCE}</p>
          <Letters columns={COLUMNS} wanted={away} restored={restored} current={current} onPoint={point} />
          <Sum codes={COLUMNS[current]} wanted={away} known={current < restored} />
        </Panel>

        <div className="backup__people">
          <Swap texts={STATUS} shown={away} className="backup__status" role="status" />
          <WhoCan away={team[away]?.id} />
        </div>
      </div>
    </Section>
  );
}
