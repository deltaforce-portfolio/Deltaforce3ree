import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import Reveal from '../Reveal/Reveal.jsx';
import EnquiryForm from '../EnquiryForm/EnquiryForm.jsx';
import { SocialLinks, WhatsappIcon } from '../BrandIcons/BrandIcons.jsx';
import { site, teamSocials } from '../../data/content.js';
import { GREETING, whatsappUrl } from '../../utils/enquiry.js';
import { newTabProps } from '../../utils/links.js';
import './Contact.css';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState(''); // announced to screen readers
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // Clipboard can be blocked (e.g. non-HTTPS); fall back to selecting the address text
      const range = document.createRange();
      range.selectNodeContents(document.getElementById('contact-email-text'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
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
      <div className="container-x contact__grid">
        <Reveal className="contact__intro">
          <p className="contact__eyebrow label">
            <span className="text-lime">(08)</span> Contact
          </p>
          <h2 id="contact-title" className="contact__title">
            Let&apos;s Build Something Together.
          </h2>
          <p className="contact__lead">Have an idea, a project or an opportunity? We&apos;d love to hear from you.</p>

          <a href={`mailto:${site.email}`} className="contact__mail">
            <span id="contact-email-text" className="contact__mail-text">
              {/* <wbr> lets very narrow screens wrap at the @ instead of mid-word */}
              {user}
              <wbr />@{domain}
            </span>
            <ArrowUpRight className="contact__mail-arrow" aria-hidden="true" />
          </a>

          <div className="contact__actions">
            <a href={whatsappUrl(GREETING)} {...newTabProps} className="contact__button">
              <WhatsappIcon width={16} height={16} />
              WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <button type="button" onClick={copyEmail} className="contact__button">
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
            <span role="status" className="sr-only">
              {status}
            </span>

            <SocialLinks links={teamSocials} owner={site.shortName} tone="dark" className="contact__socials" />
          </div>
        </Reveal>

        <Reveal delay={100} className="contact__form">
          <EnquiryForm />
        </Reveal>
      </div>
    </section>
  );
}
