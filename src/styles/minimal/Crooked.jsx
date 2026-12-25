import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useStyle } from '../style.js';

const never = () => () => {};
/** The questions section, once it is on the page */
const useQuestions = () =>
  useSyncExternalStore(
    never,
    () => document.getElementById('faq'),
    () => null,
  );

/**
 * Every section starts with a straight line, except one. The last sentence of the page says so but not where, and
 * whoever finds the line can click it straight.
 */
export default function Crooked() {
  const { words } = useStyle();
  const [straight, setStraight] = useState(false);
  const questions = useQuestions();

  return (
    <>
      {questions &&
        createPortal(
          <button
            type="button"
            className="crooked"
            aria-label="Straighten this line"
            disabled={straight}
            onClick={() => setStraight(true)}
          />,
          questions,
        )}
      <p role="status">{straight ? words.footnote.straight : words.footnote.crooked}</p>
    </>
  );
}
