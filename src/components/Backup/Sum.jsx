import { Fragment } from 'react';
import { team } from '../../data/content.js';
import Swap from './Swap.jsx';
import { bits, hex, rebuild } from './parity.js';

const Name = ({ of: { id, name } }) => <span className={`by--${id}`}>{name}</span>;

/** What stands behind the = when this person is away. After the three of them: when nobody is. */
const WORDS = [
  ...team.map((away) => {
    const [one, other] = team.filter((person) => person !== away);
    return (
      <>
        <span className="backup__found">Worked out</span> from <Name of={one} />, <Name of={other} /> and the documents.
      </>
    );
  }),
  'The check value, worked out from all three of us.',
];

/** A number, as two digits and as bits. Above it stands what it means: a letter of one of us, or the check value. */
function Term({ code, owner, found }) {
  const letter = String.fromCharCode(code).replace(' ', 'space');
  return (
    <span className={`backup__term ${found ? 'backup__found' : owner ? `by--${owner.id}` : ''}`}>
      <span>{owner ? letter : <i>check</i>}</span>
      <b>{hex(code)}</b>
      <small>{bits(code)}</small>
    </span>
  );
}

/** The sum for one column. `wanted` is the place of what it works out, `known` whether that has happened yet. */
export default function Sum({ codes, wanted, known }) {
  const given = codes.map((_, place) => place).filter((place) => place !== wanted);
  return (
    <div className="backup__sum">
      <p className="backup__terms" aria-hidden="true">
        {given.map((place) => (
          <Fragment key={place}>
            <Term code={codes[place]} owner={team[place]} />
            <b>{place === given.at(-1) ? '=' : '^'}</b>
          </Fragment>
        ))}
        {known ? (
          <Term code={rebuild(codes, wanted)} owner={team[wanted]} found={wanted < team.length} />
        ) : (
          <span className="backup__term backup__hole" />
        )}
      </p>
      <div>
        <Swap texts={WORDS} shown={wanted} />
        <p className="backup__note">^ keeps the bits in which two numbers differ. Programmers call it XOR.</p>
      </div>
    </div>
  );
}
