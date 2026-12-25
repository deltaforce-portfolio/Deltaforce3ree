import Lamps from '../components/Hero/Lamps.jsx';
import Rollers from '../components/Process/Rollers.jsx';
import Bursts from './comic/Bursts.jsx';
import Chatter from './comic/Chatter.jsx';
import Print from './comic/Print.jsx';
import Strip from './comic/Strip.jsx';
import WordCount from './comic/WordCount.jsx';
import Crooked from './minimal/Crooked.jsx';
import Dots from './minimal/Dots.jsx';
import Line from './minimal/Line.jsx';
import Jewel from './origami/Jewel.jsx';
import Patterns from './origami/Patterns.jsx';
import Plane from './origami/Plane.jsx';
import Stopwatch from './origami/Stopwatch.jsx';
import './comic/comic.css';
import './common/common.css';
import './minimal/minimal.css';
import './origami/origami.css';

/**
 * What a style draws itself. Everything else it only dresses up, in its own stylesheet.
 *
 * Hero:     the triangle that takes three. Gets { hero, off, onToggle, children }; children are the words.
 * Process:  the drawing above the four steps. Gets { step, ref } and offers show(progress) on the ref.
 * Extras:   anything that belongs to the whole page.
 * Footnote: one line at the very end, about the player whose style it is.
 */
export const scenes = {
  common: { Hero: Lamps, Process: Rollers, Extras: [] },
  origami: { Hero: Jewel, Process: Plane, Extras: [Patterns], Footnote: Stopwatch },
  minimal: { Hero: Dots, Process: Line, Extras: [], Footnote: Crooked },
  comic: { Hero: Print, Process: Strip, Extras: [Chatter, Bursts], Footnote: WordCount },
};
