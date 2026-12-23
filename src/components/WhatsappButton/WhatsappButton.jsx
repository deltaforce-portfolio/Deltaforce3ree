import { WhatsappIcon } from '../BrandIcons/BrandIcons.jsx';
import useContactNearby from '../../hooks/useContactNearby.js';
import { GREETING, whatsappUrl } from '../../utils/enquiry.js';
import { newTabProps } from '../../utils/links.js';
import './WhatsappButton.css';

/** Floating chat button. Steps aside in the Contact section, which has its own WhatsApp buttons. */
export default function WhatsappButton() {
  const hidden = useContactNearby();

  return (
    <a
      href={whatsappUrl(GREETING)}
      {...newTabProps}
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      inert={hidden}
      className={`whatsapp-button ${hidden ? 'whatsapp-button--hidden' : ''}`}
    >
      <WhatsappIcon width={24} height={24} />
      <span className="whatsapp-button__text">Chat with us</span>
    </a>
  );
}
