import { useState } from 'react';
import { Mail } from 'lucide-react';
import { WhatsappIcon } from '../BrandIcons/BrandIcons.jsx';
import { enquiryOptions, services } from '../../data/content.js';
import { emailUrl, enquiryMessage, whatsappUrl } from '../../utils/enquiry.js';
import './EnquiryForm.css';

const serviceNames = [...services.map((s) => s.title), 'Something else'];

/** With a `prompt`, nothing is preselected and an answer is required. */
function SelectField({ label, name, options, prompt }) {
  return (
    <label className="enquiry__field">
      <span className="enquiry__label">{label}</span>
      <select name={name} required={Boolean(prompt)} className="enquiry__input">
        {prompt && <option value="">{prompt}</option>}
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

/**
 * Turns the answers into a ready-written WhatsApp message or email, which the client then sends
 * from their own app. The site itself never sends or stores anything, so no form service is needed.
 */
export default function EnquiryForm() {
  const [status, setStatus] = useState('');

  const onSubmit = (event) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const text = enquiryMessage(fields);
    if (event.nativeEvent.submitter?.value === 'email') {
      window.location.assign(emailUrl(`Project enquiry from ${fields.name.trim()}`, text));
      setStatus('Your message is ready in your email app. Press send there to reach us.');
    } else {
      window.open(whatsappUrl(text), '_blank', 'noopener');
      setStatus('Your message is ready in WhatsApp. Press send there to reach us.');
    }
  };

  return (
    <form className="enquiry" onSubmit={onSubmit} aria-labelledby="enquiry-title">
      <h3 id="enquiry-title" className="enquiry__title">
        Tell us about your project
      </h3>

      <label className="enquiry__field">
        <span className="enquiry__label">Your name</span>
        <input
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={80}
          pattern=".*\S.*"
          title="Please enter your name"
          className="enquiry__input"
        />
      </label>
      <SelectField label="What do you need?" name="service" options={serviceNames} prompt="Choose a service" />
      <div className="enquiry__pair">
        <SelectField label="Budget" name="budget" options={enquiryOptions.budget} />
        <SelectField label="Timeline" name="timeline" options={enquiryOptions.timeline} />
      </div>
      <label className="enquiry__field">
        <span className="enquiry__label">Your idea</span>
        <textarea name="message" rows={4} required maxLength={1000} className="enquiry__input" />
      </label>

      <div className="enquiry__actions">
        <button type="submit" value="whatsapp" className="btn-lime">
          <WhatsappIcon width={16} height={16} />
          Send on WhatsApp
        </button>
        <button type="submit" value="email" className="enquiry__secondary">
          <Mail size={16} aria-hidden="true" />
          Send by email
        </button>
      </div>
      <p className="enquiry__note" role="status">
        {status || 'This opens WhatsApp or your email app with the message written for you.'}
      </p>
      <noscript>
        <p className="enquiry__note">The form needs JavaScript. Please email or WhatsApp us directly instead.</p>
      </noscript>
    </form>
  );
}
