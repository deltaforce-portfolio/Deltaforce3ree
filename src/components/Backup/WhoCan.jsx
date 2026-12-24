import { backup, team } from '../../data/content.js';
import Hole from './Hole.jsx';

/** A sign to look at and the word for it, for those who listen. */
function Mark({ sign, word }) {
  return (
    <>
      <span aria-hidden="true">{sign}</span>
      <span className="sr-only">{word}</span>
    </>
  );
}

function Person({ id, can, away }) {
  if (away) return <Mark sign={<Hole wide={3} />} word="away" />;
  return can ? (
    <span className={`by--${id}`}>
      <Mark sign="[x]" word="yes" />
    </span>
  ) : (
    <Mark sign="·" word="no" />
  );
}

/** Who can do which work. Work that nobody present can do is marked: there, what is in writing takes over. */
export default function WhoCan({ away }) {
  return (
    <table className="backup__table">
      <caption>Who can do what</caption>
      <thead>
        <tr>
          <th scope="col">Work</th>
          {team.map(({ id, name }) => (
            <th key={id} scope="col" className={`by--${id}`} data-away={id === away || undefined}>
              {name}
            </th>
          ))}
          <th scope="col">In writing</th>
        </tr>
      </thead>
      <tbody>
        {backup.map(({ work, who }) => {
          const nobody = who.every((id) => id === away);
          return (
            <tr key={work} data-nobody={nobody || undefined}>
              <th scope="row">
                <span>{work}</span>
              </th>
              {team.map(({ id }) => (
                <td key={id}>
                  <Person id={id} can={who.includes(id)} away={id === away} />
                </td>
              ))}
              <td>
                <Mark sign="[x]" word={nobody ? 'yes, and this is where the documents step in' : 'yes'} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
