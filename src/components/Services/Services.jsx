import { useEffect, useRef, useState } from 'react';
import Choice from '../Choice/Choice.jsx';
import Panel from '../Panel/Panel.jsx';
import Section from '../Section/Section.jsx';
import Plate from './Plate.jsx';
import { APART, DEEP, arrange } from './stack.js';
import { parts, services } from '../../data/content.js';
import './Services.css';

const CHOICES = services.map(({ id, title }) => ({ value: id, label: title }));
const NUMBERS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const listOf = new Intl.ListFormat('en-GB');
const ROWS = { '--deep': DEEP, '--apart': APART, '--plates': parts.length };

/** 'Online shop' becomes 'an online shop'. Cloud and data are two things, so they get no article. */
function inWords({ id, title }) {
  const article = /^[aeiou]/i.test(title) ? 'an ' : 'a ';
  return (id === 'cloud' ? '' : article) + title.toLowerCase();
}

/** What stands on a layer that we don't build. */
const others = ({ brings }) => (brings ? `from ${brings}` : 'not needed');

function whatItNeeds(service) {
  const { brings } = service;
  const start = `For ${inWords(service)} you need `;
  if (service.parts.length === parts.length) return `${start}all ${NUMBERS[parts.length]}: the full stack.`;
  const ours = NUMBERS[service.parts.length];
  if (!brings) return `${start}${ours} of the ${NUMBERS[parts.length]}.`;
  return `${start}${ours}. ${brings[0].toUpperCase()}${brings.slice(1)} has the rest.`;
}

function whatPayNeeds({ parts: ours, brings }) {
  const rest = parts.length - ours.length;
  if (!rest) return `That one button needs all ${NUMBERS[parts.length]} layers.`;
  return `That one button needs ${NUMBERS[ours.length]} of our layers and ${NUMBERS[rest]} of ${brings}'s.`;
}

/** The stack, as programmers say: every layer a product is made of, taken apart so that clients can see them. */
export default function Services({ onBrief }) {
  const drawing = useRef(null);
  const [chosen, setChosen] = useState('web-app');
  const [apart, setApart] = useState(true);
  const [byHand, setByHand] = useState(false); // the visitor has put it together or taken it apart
  const [pointedAt, setPointedAt] = useState(null);
  const [passed, setPassed] = useState(null); // how many layers a click on Pay has gone through

  const service = services.find(({ id }) => id === chosen);
  const needs = (id) => service.parts.includes(id);
  const places = arrange(parts, service.parts);
  const marked = service.parts[passed] ?? pointedAt;

  // In one piece until you get there, then it comes apart in front of you
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setApart(entry.isIntersecting);
        if (entry.isIntersecting) observer.disconnect();
      },
      { rootMargin: '0px 0px -45%' },
    );
    observer.observe(drawing.current);
    return () => observer.disconnect();
  }, []);

  // One layer after the other, from the top down
  useEffect(() => {
    if (passed === null || passed === service.parts.length) return undefined;
    const timer = setTimeout(() => setPassed(passed + 1), 170);
    return () => clearTimeout(timer);
  }, [passed, service]);

  function choose(id) {
    setChosen(id);
    setPassed(null);
  }

  // A finger leaves as soon as it lifts, so the tap has to mark the layer once more
  const pointing = (id) => ({
    onPointerEnter: () => setPointedAt(id),
    onPointerLeave: () => setPointedAt(null),
    onClick: () => setPointedAt(id),
  });

  return (
    <Section id="services">
      <div className="wrap">
        <div className="services__head">
          <h2 id="services-title" className="title">
            See what you are paying for.
          </h2>
          <p className="lead">
            Pick what you need. The stack comes apart, and you see every layer it is made of and what that layer does
            for you.
          </p>
        </div>

        <div className="services__board">
          <div className="services__stack" style={ROWS}>
            <Choice legend="What you need" options={CHOICES} value={chosen} onChange={choose} />

            <div className="services__words">
              <p>One Pay button, seen from every layer.</p>
              <p role="status">
                {passed === service.parts.length ? whatPayNeeds(service) : whatItNeeds(service)}
              </p>
            </div>

            <div ref={drawing} className="services__drawing" data-apart={apart}>
              <div aria-hidden="true">
                {parts.map((part, index) => (
                  <Plate
                    key={part.id}
                    part={part}
                    number={index + 1}
                    absent={!needs(part.id) && others(service)}
                    shaded={index > 0 && needs(parts[index - 1].id)}
                    marked={part.id === marked}
                    {...places[index]}
                    {...pointing(part.id)}
                  />
                ))}
              </div>
              {needs('front') && needs('links') && (
                <button
                  type="button"
                  className="services__pay"
                  tabIndex={byHand ? undefined : -1} // before that it is about to go, and would take the focus along
                  style={{ '--slide': places[0].slide }}
                  onClick={() => setPassed(0)}
                >
                  Pay
                  <span className="sr-only"> (a drawing, nothing is charged)</span>
                </button>
              )}
            </div>

            <button
              type="button"
              className="btn btn--plain services__toggle"
              onClick={() => {
                setApart(!apart);
                setByHand(true);
              }}
            >
              {apart ? 'Put it together' : 'Take it apart'}
            </button>

            <ol className="services__layers">
              {parts.map((part, index) => (
                <li key={part.id}>
                  <button
                    type="button"
                    className="layer"
                    aria-pressed={part.id === marked}
                    data-off={!needs(part.id) || undefined}
                    {...pointing(part.id)}
                    onFocus={() => setPointedAt(part.id)}
                    onBlur={() => setPointedAt(null)}
                  >
                    <span className="layer__name">
                      <b>
                        {index + 1} {part.name}
                      </b>{' '}
                      {!needs(part.id) && others(service)}
                    </span>
                    <span className="layer__text">{part.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="services__chosen">
          {services.map((one) => (
            <Panel key={one.id} name={one.title} className="service" data-chosen={one.id === chosen || undefined}>
              <div>
                <p>{one.text}</p>
                <p className="service__tools">Built with {listOf.format(one.tools)}.</p>
              </div>
              <a href="#contact" className="btn" onClick={() => onBrief({ service: one.title })}>
                Start with {inWords(one)}
              </a>
            </Panel>
          ))}
        </div>
      </div>
    </Section>
  );
}
