import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import Reveal from '../Reveal/Reveal.jsx';
import { SocialLink } from '../BrandIcons/BrandIcons.jsx';
import { site, teamSocials } from '../../data/content.js';
import './Contact.css';

export default function Contact() {
  const [copied, setCopied] = useState(false);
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
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const [user, domain] = site.email.split('@');

  return (
    <section id="contact" aria-labelledby="contact-title" className="section contact">
      <div className="container-x contact__grid">
        <Reveal className="contact__intro">
          <p className="contact__eyebrow label">
            <span className="text-lime">(07)</span> Contact
          </p>
          <h2 id="contact-title" className="contact__title">
            Let&apos;s Build Something Together.
          </h2>
          <p className="contact__lead">Have an idea, a project or an opportunity? We&apos;d love to hear from you.</p>
        </Reveal>

        <Reveal delay={100} className="contact__main">
          <a href={`mailto:${site.email}`} className="contact__mail">
            <span id="contact-email-text" className="contact__mail-text">
              {/* <wbr> lets very narrow screens wrap at the @ instead of mid-word */}
              {user}
              <wbr />@{domain}
            </span>
            <ArrowUpRight className="contact__mail-arrow" aria-hidden="true" />
          </a>

          <div className="contact__actions">
            <a href={`mailto:${site.email}`} className="btn-lime">
              <Mail size={16} aria-hidden="true" />
              Email us
            </a>
            <button type="button" onClick={copyEmail} className="contact__copy">
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
            <span role="status" aria-live="polite" className="sr-only">
              {copied ? 'Email address copied to clipboard' : ''}
            </span>

            <div className="contact__socials">
              <SocialLink platform="github" href={teamSocials.github} owner="Deltaforce3ree" tone="dark" />
              <SocialLink platform="linkedin" href={teamSocials.linkedin} owner="Deltaforce3ree" tone="dark" />
              <SocialLink platform="instagram" href={teamSocials.instagram} owner="Deltaforce3ree" tone="dark" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
