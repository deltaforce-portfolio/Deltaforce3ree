import { useStyle } from '../style.js';
import { useWordsSaid } from './said.js';

/** The last line of the page. Really counted (said.js), and it goes on counting while somebody reads it. */
export default function WordCount() {
  const { words } = useStyle();
  return <p>{words.footnote(useWordsSaid())}</p>;
}
