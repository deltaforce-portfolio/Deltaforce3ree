import { useState } from 'react';
import { Mail } from 'lucide-react';
import { WhatsappIcon } from '../BrandIcons/BrandIcons.jsx';
import { enquiryOptions, services } from '../../data/content.js';
import { emailUrl, enquiryMessage, whatsappUrl } from '../../utils/enquiry.js';
import './EnquiryForm.css';

const serviceNames = [...services.map((s) => s.title), 'Something else'];
const REQUIRED = ['name', 'service', 'message'];

/** With a `prompt`, nothing is preselected and an answer is required. */
function SelectField({ label, name, options, prompt }) {
  return (
    <label className="enquiry__field">
      <span>{label}</span>
      <select name={name} required={Boolean(prompt)}>
        {prompt && <option value="">{prompt}</option>}
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

/**
 * The message exactly as it will be sent, shone from three lamps. They start out pointing past each
 * other; every answer brings them closer, and when nothing is missing they meet and the text is white.
 */
function Beams({ fields }) {
  const filled = REQUIRED.filter((name) => fields[name]?.trim()).length;
  const text = enquiryMessage({
    name: fields.name?.trim() || '…',
    service: fields.service || '…',
    budget: fields.budget || enquiryOptions.budget[0],
    timeline: fields.timeline || enquiryOptions.timeline[0],
    message: fields.message?.trim() || '…',
  }).replace('….', '…');
  const short = text.length > 420 ? `${text.slice(0, 420)}…` : text;
  return (
    <div className="beams" style={{ '--apart': 1 - filled / REQUIRED.length }} aria-hidden="true">
      <p>{short}</p>
      <p>{short}</p>
      <p>{short}</p>
    </div>
  );
}

/**
 * Turns the answers into a ready-written WhatsApp message or email, which the client then sends
 * from their own app. The site itself never sends or stores anything, so no form service is needed.
 */
export default function EnquiryForm() {
  const [fields, setFields] = useState({});
  const [status, setStatus] = useState('');

  const onSubmit = (event) => {
    event.preventDefault();
    const answers = Object.fromEntries(new FormData(event.currentTarget));
    const text = enquiryMessage(answers);
    if (event.nativeEvent.submitter?.value === 'email') {
      window.location.assign(emailUrl(`Project enquiry from ${answers.name.trim()}`, text));
      setStatus('Your message is ready in your email app. Press send there to reach us.');
    } else {
      window.open(whatsappUrl(text), '_blank', 'noopener');
      setStatus('Your message is ready in WhatsApp. Press send there to reach us.');
    }
  };

  return (
    <form
      className="enquiry"
      aria-label="Project enquiry"
      onSubmit={onSubmit}
      onChange={(e) => setFields(Object.fromEntries(new FormData(e.currentTarget)))}
    >
      <div className="enquiry__fields">
        <label className="enquiry__field">
          <span>Your name</span>
          <input
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            pattern=".*\S.*"
            title="Please enter your name"
          />
        </label>
        <SelectField label="What do you need?" name="service" options={serviceNames} prompt="Choose a service" />
        <SelectField label="Budget" name="budget" options={enquiryOptions.budget} />
        <SelectField label="Timeline" name="timeline" options={enquiryOptions.timeline} />
        <label className="enquiry__field">
          <span>Your idea</span>
          <textarea name="message" rows={4} required maxLength={1000} />
        </label>
      </div>

      <Beams fields={fields} />

      <div className="enquiry__send">
        <button type="submit" value="whatsapp" className="btn enquiry__whatsapp">
          <WhatsappIcon width={20} height={20} />
          Send on WhatsApp
        </button>
        <button type="submit" value="email" className="btn btn--light">
          <Mail size={20} aria-hidden="true" />
          Send by email
        </button>
        <p role="status">{status || 'This opens WhatsApp or your email app with the message written for you.'}</p>
        <noscript>
          <p>The form needs JavaScript. Please email or WhatsApp us directly instead.</p>
        </noscript>
      </div>
    </form>
  );
}
