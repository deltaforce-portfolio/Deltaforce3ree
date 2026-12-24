import { useEffect, useState } from 'react';
import { animate } from '../../utils/motion.js';
import { behind, tracks, walk } from './tracks.js';

const TIME = 3600; // ms the cursor takes from one end to the other
const WAIT = 8; // it stays this many times longer at a stop than on any other character

const isStop = ({ sign }) => sign === '■' || sign === '◆';
const key = ({ x, y }) => `${x},${y}`;
const at = ({ x, y }) => ({ '--x': x, '--y': y });

/** Cuts a row wherever the way of the cursor begins or ends, so that the part it has passed can be marked. */
function Row({ signs, isPassed }) {
  const pieces = [];
  signs.forEach((sign, x) => {
    const passed = isPassed(x);
    if (pieces.at(-1)?.passed === passed) pieces.at(-1).text += sign;
    else pieces.push({ passed, text: sign });
  });
  return (
    <span className="options__row">
      {pieces.map(({ passed, text }, i) => (passed ? <mark key={i}>{text}</mark> : text))}
    </span>
  );
}

/** `shape` is wide or tall, `progress` is how far along the cursor is, from 0 to 1. */
function Drawing({ id, shape, marks, times, progress }) {
  const { [shape]: rows, turns } = tracks[id];

  // The names are in the order in which the cursor meets the stops, those in the loop twice
  const stops = new Map(
    walk(rows, turns(1))
      .filter(({ sign }) => sign === '■')
      .map((place, i) => [key(place), { place, name: marks[i] }]),
  );

  const moments = walk(rows, turns(times)).flatMap((place) => Array(isStop(place) ? WAIT : 1).fill(place));
  const now = Math.round(progress * (moments.length - 1));
  const here = times ? moments[now] : null;
  const passed = new Set(here && moments.slice(0, now).map(key));

  return (
    <span className={`options__track options__track--${shape}`} aria-hidden="true">
      {rows.map((row, y) => (
        <Row
          key={y}
          signs={[...row].map((sign, x) => (isStop({ sign }) ? behind(rows, x, y) : sign))}
          isPassed={(x) => passed.has(key({ x, y }))}
        />
      ))}
      {here && <span className="options__cursor" style={at(here)} />}
      <span className="options__signs">{rows.map((row) => row.replace(/[^■◆]/g, ' ')).join('\n')}</span>
      {[...stops].map(([id, { place, name }]) => (
        <span key={id} className="options__stop" style={at(place)} data-here={(here && key(here) === id) || undefined}>
          {name}
        </span>
      ))}
    </span>
  );
}

/**
 * The track of one way to start. `times` is how often in a row it has been chosen: with 0 it lies still, otherwise the
 * cursor is on it and sets off as soon as the track is `seen`.
 */
export default function Track({ id, marks, times, seen }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => (times && seen ? animate(TIME, setProgress, (t) => t) : undefined), [times, seen]);

  return ['wide', 'tall'].map((shape) => (
    <Drawing key={shape} id={id} shape={shape} marks={marks} times={times} progress={progress} />
  ));
}
