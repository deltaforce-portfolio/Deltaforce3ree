import { useState } from 'react';
import { site } from '../../data/content.js';
import { useStyle } from '../style.js';
import './Nameplate.css';

const DATE = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };

/** The top of the front page, with a box in either corner as the old papers had them. It is always today's paper. */
export default function Nameplate() {
  const { words } = useStyle();
  const { motto, weather, volume, edition } = words.hero.nameplate;
  const [today] = useState(() => new Date().toLocaleDateString('en-GB', DATE));

  return (
    <div className="nameplate" aria-hidden="true">
      <p className="nameplate__ear">{motto}</p>
      <p className="nameplate__name">{site.shortName}</p>
      <p className="nameplate__ear">{weather}</p>
      <p className="nameplate__line">
        <span>{volume}</span>
        <span>{today}</span>
        <span>{edition}</span>
      </p>
    </div>
  );
}
