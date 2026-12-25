import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import EnquiryForm from '../EnquiryForm/EnquiryForm.jsx';
import { SocialLinks, WhatsappIcon } from '../BrandIcons/BrandIcons.jsx';
import { site, teamSocials } from '../../data/content.js';
import { useStyle } from '../../styles/style.js';
import { GREETING, whatsappUrl } from '../../utils/enquiry.js';
import { newTabProps } from '../../utils/links.js';
import './Contact.css';

export default function Contact() {
  const { words } = useStyle();
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState(''); // announced to screen readers
  const address = useRef(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // Clipboard can be blocked (e.g. non-HTTPS); fall back to selecting the address text
      window.getSelection().selectAllChildren(address.current);
      setStatus('Could not copy automatically. The email address is selected, ready to copy.');
      return;
    }
    setCopied(true);
    setStatus('Email address copied to clipboard');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
      setStatus('');
    }, 2000);
  };

  const [user, domain] = site.email.split('@');

  return (
    <section id="contact" aria-labelledby="contact-title" className="section contact">
      <div className="wrap contact__grid">
        <div className="contact__head">
          <h2 id="contact-title" className="title">
            {words.contact.title}
          </h2>
          <p className="lead">{words.contact.lead}</p>
        </div>

        <EnquiryForm />

        <div className="contact__direct">
          <p>Would you rather write it yourself?</p>
          <a href={`mailto:${site.email}`} className="link contact__mail">
            {/* <wbr> lets very narrow screens wrap at the @ instead of mid-word */}
            <span ref={address}>
              {user}
              <wbr />@{domain}
            </span>
          </a>
          <div className="contact__buttons">
            <button type="button" onClick={copyEmail}>
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
            <a href={whatsappUrl(GREETING)} {...newTabProps}>
              <WhatsappIcon width={18} height={18} />
              WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <span role="status" className="sr-only">
            {status}
          </span>
          <SocialLinks links={teamSocials} owner={site.shortName} className="contact__socials" />
        </div>
      </div>
    </section>
  );
}
