import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import { SocialLink } from '../BrandIcons/BrandIcons.jsx';
import { site, teamSocials } from '../../data/content.js';
import './Contact.css';

const openTo = ['Project collaborations', 'Websites & web apps', 'UI/UX design work', 'New opportunities'];

const initial = { name: '', email: '', subject: '', message: '' };
const fields = [
  { id: 'name', label: 'Name', type: 'text', autoComplete: 'name', placeholder: 'Your name' },
  { id: 'email', label: 'Email', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
  { id: 'subject', label: 'Subject', type: 'text', autoComplete: 'off', placeholder: 'What is this about?', wide: true },
];

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Please enter your name.';
  if (!v.email.trim()) e.email = 'Please enter your email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Please enter a valid email address.';
  if (!v.subject.trim()) e.subject = 'Please add a subject.';
  if (v.message.trim().length < 10) e.message = 'Message should be at least 10 characters.';
  return e;
}

export default function Contact() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setStatus('sending');
    try {
      if (site.formEndpoint) {
        const res = await fetch(site.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error('Request failed');
      } else {
        await new Promise((r) => setTimeout(r, 700)); // no backend configured yet
      }
      setStatus('sent');
      setValues(initial);
    } catch {
      setStatus('error');
    }
  };

  const fieldProps = (id) => ({
    id,
    name: id,
    value: values[id],
    onChange,
    required: true,
    'aria-invalid': !!errors[id],
    'aria-describedby': errors[id] ? `${id}-error` : undefined,
    className: `field ${errors[id] ? 'field--invalid' : ''}`,
  });

  const errorText = (id) =>
    errors[id] && (
      <p id={`${id}-error`} className="contact-form__error">
        {errors[id]}
      </p>
    );

  return (
    <section id="contact" aria-labelledby="contact-title" className="section contact">
      <div className="container-x">
        <SectionHeading index="07" eyebrow="Contact" title="Let's Build Something Together." id="contact-title" tone="dark">
          Have an idea, a project, or an opportunity in mind? We're open to collaborations and would love to hear from
          you.
        </SectionHeading>

        <div className="contact__grid">
          <Reveal className="contact__aside">
            <p className="contact__label">We're open to</p>
            <ul className="contact__open-list">
              {openTo.map((item) => (
                <li key={item} className="contact__open-item">
                  {item}
                </li>
              ))}
            </ul>
            <p className="contact__label">Find us online</p>
            <div className="contact__socials">
              <SocialLink platform="github" href={teamSocials.github} owner="Deltaforce3ree" tone="dark" />
              <SocialLink platform="linkedin" href={teamSocials.linkedin} owner="Deltaforce3ree" tone="dark" />
              <SocialLink platform="instagram" href={teamSocials.instagram} owner="Deltaforce3ree" tone="dark" />
            </div>
          </Reveal>

          <Reveal as="form" delay={100} onSubmit={onSubmit} noValidate className="contact-form">
            {fields.map((f) => (
              <div key={f.id} className={f.wide ? 'contact-form__field--wide' : ''}>
                <label htmlFor={f.id} className="contact-form__label">
                  {f.label}
                </label>
                <input type={f.type} autoComplete={f.autoComplete} placeholder={f.placeholder} {...fieldProps(f.id)} />
                {errorText(f.id)}
              </div>
            ))}

            <div className="contact-form__field--wide">
              <label htmlFor="message" className="contact-form__label">
                Message
              </label>
              <textarea
                rows={4}
                placeholder="Tell us a little about your project or idea…"
                {...fieldProps('message')}
                className={`${fieldProps('message').className} resize-y`}
              />
              {errorText('message')}
            </div>

            <div className="contact-form__footer">
              <button type="submit" className="btn-lime disabled:opacity-60" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send Message'}
                {status === 'sending' ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowUpRight size={16} aria-hidden="true" />
                )}
              </button>

              <p role="status" aria-live="polite">
                {status === 'sent' && (
                  <span className="contact-form__status contact-form__status--ok">
                    <CheckCircle2 size={14} aria-hidden="true" /> Thanks! Your message is on its way.
                  </span>
                )}
                {status === 'error' && (
                  <span className="contact-form__status contact-form__status--error">
                    <AlertCircle size={14} aria-hidden="true" /> Something went wrong. Please try again.
                  </span>
                )}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
