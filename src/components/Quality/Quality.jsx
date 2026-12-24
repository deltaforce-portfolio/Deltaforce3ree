import { useEffect, useState } from 'react';
import { Tick } from '../Pencil/Pencil.jsx';
import Section from '../Section/Section.jsx';
import { limits, site, team } from '../../data/content.js';
import { newTabProps } from '../../utils/links.js';
import { watch } from './measure.js';
import './Quality.css';

const seconds = (ms) => `${(ms / 1000).toFixed(ms < 995 ? 2 : 1)} s`;
const GAUGES = [
  { key: 'firstContent', name: 'First words on the screen', show: seconds },
  { key: 'mainContent', name: 'Everything important on the screen', show: seconds },
  {
    key: 'reaction',
    name: 'Slowest answer to a click or a key',
    show: (ms) => `${Math.round(ms)} ms`,
    waiting: 'Click something first',
  },
  { key: 'shift', name: 'How much the page jumped while loading', show: (n) => (n < 0.0005 ? '0' : n.toFixed(3)) },
  { key: 'otherCompanies', name: 'Requests to other companies', show: String },
  { key: 'cookies', name: 'Cookies', show: String },
];
const CHECKS = [
  'It fits every screen from 280 to 3,440 pixels wide.',
  'It passes an accessibility check, section by section.',
  'It can be used with the keyboard alone.',
  'It can be read without JavaScript.',
  'The brief that leaves the form says what was typed in.',
];

/** Two jaws, exactly as far apart as the limit allows. What was measured fits between them, or it doesn't. */
function Gauge({ gauge: { key, name, show, waiting }, value }) {
  const limit = limits[key];
  const measured = typeof value === 'number';
  const fits = measured && value <= limit;
  // The gap takes up two thirds of the width. Beyond the right edge a bar can only be cut off
  const share = limit ? value / limit : value ? 1.5 : 0;
  let words = 'Needs JavaScript to measure';
  if (value === null) words = 'This browser does not measure it';
  else if (measured) words = show(value);
  else if (waiting && value === undefined) words = waiting;

  return (
    <li className="gauge" data-result={measured ? (fits ? 'fits' : 'over') : undefined} data-closed={limit ? undefined : ''}>
      <h3>{name}</h3>
      <div className="gauge__tool" aria-hidden="true">
        <i className="gauge__jaws" />
        {measured && <i className="gauge__bar" style={{ '--share': Math.min(share, 1.5) }} />}
      </div>
      <p className="gauge__limit">{limit ? `Limit ${show(limit)}` : 'Limit 0'}</p>
      <p className="gauge__value">
        {words}
        {measured && !fits && <small>outside the limit</small>}
        {fits && (
          <>
            <Tick />
            <span className="sr-only">, within the limit</span>
          </>
        )}
      </p>
    </li>
  );
}

/** A test report that is made in front of the visitor: measured on their own device, failures included. */
export default function Quality() {
  const [report, setReport] = useState(null);
  const [round, setRound] = useState(0);

  useEffect(
    () =>
      watch((values) =>
        setReport({ ...values, at: new Date(), screen: `${window.innerWidth} × ${window.innerHeight}` }),
      ),
    [round],
  );

  return (
    <Section id="quality">
      <div className="wrap">
        <div className="quality__head">
          <h2 id="quality-title" className="title">
            This page, inspected.
          </h2>
          <p className="lead">
            A test report is worth more when it is made in front of you. This one was measured just now, on your device.
            What doesn&apos;t fit between the jaws of a gauge has failed, and stays in the report.
          </p>
        </div>

        <ul className="quality__gauges">
          {GAUGES.map((gauge) => (
            // Before the first report there is no JavaScript yet, or none at all
            <Gauge key={gauge.key} gauge={gauge} value={report ? report[gauge.key] : 'none'} />
          ))}
        </ul>

        <div className="quality__foot">
          <div>
            {report && (
              <p>
                Measured at {report.at.toLocaleTimeString('en-GB')}. Your window is {report.screen} pixels, and the page
                has fitted itself to it.{' '}
                {report.bytes > 1000
                  ? `Until now it has loaded ${report.files} files, ${Math.round(report.bytes / 1000)} kB in all.`
                  : 'All of it came from the memory of your browser.'}
              </p>
            )}
            <button type="button" className="link" onClick={() => setRound((n) => n + 1)}>
              Measure again
            </button>
          </div>
          <div>
            <h3>Checked by a machine before every release</h3>
            <ul>
              {CHECKS.map((check, i) => (
                <li key={check}>
                  <Tick by={team[i % 3].id} />
                  {check}
                </li>
              ))}
            </ul>
            <p>Not checked by a machine: Safari and Firefox.</p>
            <p className="quality__links">
              <a href={`${site.repository}/blob/main/tests/site.spec.js`} {...newTabProps} className="link">
                Read the tests<span className="sr-only"> on GitHub (opens in a new tab)</span>
              </a>
              <a href={`${site.repository}/actions`} {...newTabProps} className="link">
                See the latest results<span className="sr-only"> on GitHub (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
