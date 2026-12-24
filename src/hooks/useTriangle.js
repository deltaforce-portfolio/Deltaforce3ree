import { useCallback, useEffect, useRef, useState } from 'react';
import { blend, describe, pull } from '../components/Triangle/triangle.js';
import { site, team } from '../data/content.js';
import { animate } from '../utils/motion.js';

const issued = site.issued.replace(/ \d{4}$/, ''); // "24 Dec"
const STEPS = [
  [[500, 34], [962, 742], [38, 742]],
  [[404, 34], [962, 742], [38, 742]],
  [[404, 34], [962, 602], [38, 742]],
];
/* The three we made ourselves. So the visitor's first change is number 3, and a delta with a 3 in it is our name. */
const OURS = [
  { points: STEPS[0], text: 'draw a triangle', by: 'us', when: issued },
  { points: STEPS[1], text: 'move praveen 0.19 left', by: 'us', when: issued },
  { points: STEPS[2], text: 'move hemanth 0.36 up', by: 'us', when: issued },
];

const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/**
 * The triangle and the record of everything that was changed on it. Nothing is ever taken out of the record:
 * going back to an older version is a change too, and gets a line of its own.
 */
export default function useTriangle() {
  const [changes, setChanges] = useState(OURS);
  const [points, setPoints] = useState(OURS.at(-1).points);
  const latest = useRef({ changes, points }); // for handlers that run between two renders
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);

  const show = useCallback((next) => {
    latest.current.points = next;
    setPoints(next);
  }, []);
  const file = useCallback((change) => {
    latest.current.changes = [...latest.current.changes, { by: 'you', when: now(), ...change }];
    setChanges(latest.current.changes);
  }, []);

  /** Moves a corner, without a record yet: that comes when the visitor lets go. */
  const move = useCallback(
    (corner, target) => {
      stop.current();
      show(pull(latest.current.points, corner, target));
    },
    [show],
  );
  const commit = useCallback(
    (corner) => {
      const before = latest.current.changes.at(-1).points;
      const after = latest.current.points;
      const change = describe(before[corner], after[corner]);
      if (change) file({ points: after, text: `move ${team[corner].id} ${change}` });
      else show(before);
    },
    [file, show],
  );
  const restore = useCallback(
    (n) => {
      const from = latest.current.points;
      const to = latest.current.changes[n].points;
      file({ points: to, text: `go back to version ${n}` });
      stop.current();
      stop.current = animate(420, (t) => show(t === 1 ? to : blend(from, to, t)));
    },
    [file, show],
  );

  const ours = points === OURS.at(-1).points; // as it was when the page was opened
  return { points, changes, ours, move, commit, restore };
}
