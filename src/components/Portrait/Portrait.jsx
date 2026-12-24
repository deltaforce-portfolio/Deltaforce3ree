import { useState } from 'react';
import BinaryPortrait from '../BinaryPortrait/BinaryPortrait.jsx';
import memberArt from '../../data/memberArt.json';
import './Portrait.css';

/** The character-art portrait, with a button that swaps in the photo it was made from. */
export default function Portrait({ person: { name, image, imageAlt, photo, photoAlt } }) {
  const [showPhoto, setShowPhoto] = useState(false);
  const [requested, setRequested] = useState(false); // the photo is only downloaded once asked for

  return (
    <div className="portrait">
      <BinaryPortrait
        cols={memberArt.cols}
        rows={memberArt.rows}
        cells={memberArt.members[name.toLowerCase()]}
        label={imageAlt}
      />
      <noscript>
        <img src={image} alt={imageAlt} width="800" height="1000" />
      </noscript>
      {requested && (
        <img
          src={photo}
          alt={photoAlt}
          width="800"
          height="1000"
          decoding="async"
          className={`portrait__photo${showPhoto ? ' is-visible' : ''}`}
          aria-hidden={!showPhoto}
        />
      )}
      <button
        type="button"
        onClick={() => {
          setRequested(true);
          setShowPhoto((v) => !v);
        }}
      >
        {showPhoto ? 'View art' : 'View photo'}
        <span className="sr-only"> of {name}</span>
      </button>
    </div>
  );
}
