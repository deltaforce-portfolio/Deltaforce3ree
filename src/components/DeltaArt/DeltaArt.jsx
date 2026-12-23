import BinaryPortrait from '../BinaryPortrait/BinaryPortrait.jsx';
import { deltaCode } from './deltaCode.js';

const COLS = 64;
const ROWS = 35;
const { cells, shades } = deltaCode(COLS, ROWS);

/** Decorative hero artwork: the logo's delta written in code. Fills its container. */
export default function DeltaArt() {
  return <BinaryPortrait cols={COLS} rows={ROWS} cells={cells} shades={shades} />;
}
