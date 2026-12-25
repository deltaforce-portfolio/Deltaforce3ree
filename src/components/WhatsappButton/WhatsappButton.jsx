import { useRef } from 'react';
import { WhatsappIcon } from '../BrandIcons/BrandIcons.jsx';
import useCovering from '../../hooks/useCovering.js';
import { useStyle } from '../../styles/style.js';
import { GREETING, whatsappUrl } from '../../utils/enquiry.js';
import { newTabProps } from '../../utils/links.js';
import './WhatsappButton.css';

/**
 * The corner of the screen, turned into a chat button. Steps aside for buttons it would cover and
 * for the Contact section, which has its own.
 */
export default function WhatsappButton() {
  const ref = useRef(null);
  const { style } = useStyle();
  const hidden = useCovering(ref, '#contact, .hero__actions > a, .corner a, .bulb, .cloud .lamp', style);

  return (
    <a
      ref={ref}
      href={whatsappUrl(GREETING)}
      {...newTabProps}
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      inert={hidden}
      className="whatsapp-button"
      data-hidden={hidden || undefined}
    >
      <WhatsappIcon width={28} height={28} />
    </a>
  );
}
