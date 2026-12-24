import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { SocialLinks } from '../BrandIcons/BrandIcons.jsx';
import File, { Facts } from '../File/File.jsx';
import { Signed } from '../Process/Signing.jsx';
import Section from '../Section/Section.jsx';
import { briefOptions, services, site, teamSocials } from '../../data/content.js';
import { briefMessage, emailUrl, whatsappUrl } from '../../utils/enquiry.js';
import './Contact.css';

const WANTED = [...services.map(({ title }) => title), 'Something else'];

const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const never = () => () => {};
/** The visitor's date. Empty in the pre-rendered page, which was made on another day. */
const useToday = () => useSyncExternalStore(never, today, () => '');

function Field({ label, optional, children }) {
  return (
    <label className="contact__field">
      <span>
        {label}
        {optional && <small> (optional)</small>}
      </span>
      {children}
    </label>
  );
}

/** One line of the brief. While it is empty there is a line to write on. */
function Row({ label, value }) {
  return (
    <div className="ln">
      <dt>{label}:</dt>
      <dd>{value || <span className="brief__blank" />}</dd>
    </div>
  );
}

/** The team's address, with a button that copies it. */
function Address() {
  const [status, setStatus] = useState('');
  const address = useRef(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus('Copied.');
      timer.current = setTimeout(() => setStatus(''), 2500);
    } catch {
      // The clipboard can be blocked, for example without HTTPS: select the address instead
      window.getSelection().selectAllChildren(address.current);
      setStatus('It is selected now, ready to copy.');
    }
  };
  const [user, domain] = site.email.split('@');

  return (
    <div className="contact__address">
      <p>Rather write it your own way?</p>
      <p>
        <a href={`mailto:${site.email}`} className="link">
          {/* Very narrow screens break the line at the @ */}
          <span ref={address}>
            {user}
            <wbr />@{domain}
          </span>
        </a>
      </p>
      <p>
        <button type="button" className="link" onClick={copy}>
          Copy the address
        </button>{' '}
        <span role="status">{status}</span>
      </p>
      <SocialLinks links={teamSocials} owner={site.shortName} className="contact__socials" />
    </div>
  );
}

/**
 * The client's answers become the first document of the project. It goes out as a WhatsApp message or an email
 * from their own app, or stays with them as a PDF. The site itself sends and stores nothing.
 */
export default function Contact({ brief, onBrief, signature }) {
  const [status, setStatus] = useState('');
  const date = useToday();
  const { name = '', service = '', budget = briefOptions.budget[0], timeline = briefOptions.timeline[0], message = '' } = brief;
  const answers = { name, service, budget, timeline, message };
  const missing = [
    [name, 'your name'],
    [service, 'what you need'],
    [message, 'your idea'],
  ].filter(([value]) => !value.trim());

  const field = (key) => ({
    name: key,
    value: answers[key],
    onChange: (event) => onBrief({ [key]: event.target.value }),
  });

  const send = (event) => {
    event.preventDefault();
    const text = briefMessage(answers);
    if (event.nativeEvent.submitter?.value === 'email') {
      window.location.assign(emailUrl(`Project brief from ${name.trim()}`, text));
      setStatus('Your brief is ready in your email app. Press send there and it is on its way.');
    } else {
      window.open(whatsappUrl(text), '_blank', 'noopener');
      setStatus('Your brief is ready in WhatsApp. Press send there and it is on its way.');
    }
  };

  /** Prints the file and nothing else (see print.css). Every browser offers "Save as PDF" there. */
  const print = () => {
    const page = document.documentElement;
    page.dataset.print = 'brief';
    window.addEventListener('afterprint', () => delete page.dataset.print, { once: true });
    window.print();
  };

  return (
    <Section id="contact">
      <div className="wrap contact__grid">
        <div className="contact__head">
          <h2 id="contact-title" className="title">
            The first file is yours.
          </h2>
          <p className="lead">
            Five short answers, and your project brief is written. Send it to us, or keep it: a good brief helps with any
            developer.
          </p>
        </div>

        <form className="contact__form" aria-label="Project brief" onSubmit={send}>
          <Field label="Your name">
            <input {...field('name')} type="text" autoComplete="name" required maxLength={80} pattern=".*\S.*" title="Please enter your name" />
          </Field>
          <Field label="What do you need?">
            <select {...field('service')} required>
              <option value="">Please choose</option>
              {WANTED.map((title) => (
                <option key={title}>{title}</option>
              ))}
            </select>
          </Field>
          <Field label="What should it do, and for whom?">
            <textarea {...field('message')} rows={5} required maxLength={1200} />
          </Field>
          <Field label="Budget" optional>
            <select {...field('budget')}>
              {briefOptions.budget.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label="Timing" optional>
            <select {...field('timeline')}>
              {briefOptions.timeline.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>

          <div className="contact__send">
            <button type="submit" value="whatsapp" className="btn">
              Send it on WhatsApp
            </button>
            <button type="submit" value="email" className="btn btn--plain">
              Send it by email
            </button>
            <button type="button" className="link" onClick={print}>
              Save as PDF
            </button>
          </div>
          <p role="status" className="contact__status">
            {status ||
              'This opens WhatsApp or your email app with the brief already written. Nothing is sent before you press send there.'}
          </p>
          <noscript>
            <p>The form needs JavaScript. The address below works without it.</p>
          </noscript>
        </form>

        <File name="brief.md" className="brief">
          <Facts
            of={[
              ['status', missing.length ? 'draft' : 'ready to send'],
              ['version', '0'],
              ['date', date || '\u00a0'],
            ]}
          />
          <h3 className="ln brief__title">
            <span aria-hidden="true"># </span>
            Project brief
          </h3>
          <dl>
            <Row label="from" value={name.trim()} />
            <Row label="wanted" value={service} />
            <Row label="budget" value={budget} />
            <Row label="timing" value={timeline} />
            <Row label="idea" value={message.trim()} />
            {signature && <Row label="signed" value={<Signed signature={signature} />} />}
          </dl>
          <p className="ln brief__state" data-ready={missing.length ? undefined : ''}>
            {missing.length ? `Still missing: ${missing.map(([, what]) => what).join(', ')}.` : 'Complete. Ready to send.'}
          </p>
        </File>

        <Address />
      </div>
    </Section>
  );
}
