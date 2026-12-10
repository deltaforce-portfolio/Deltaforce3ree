import { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import SectionHeading from './SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import { SocialLink } from './BrandIcons.jsx';
import { site, teamSocials } from '../data/content.js';

const initial = { name: '', email: '', subject: '', message: '' };
const fields = [
  { id: 'name', label: 'Name', type: 'text', autoComplete: 'name', placeholder: 'Your name' },
  { id: 'email', label: 'Email', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
  { id: 'subject', label: 'Subject', type: 'text', autoComplete: 'off', placeholder: 'What is this about?' },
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

  const describedBy = (id) => (errors[id] ? `${id}-error` : undefined);

  return (
    <section id="contact" aria-labelledby="contact-title" className="section">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2rem] glass p-7 sm:p-12 lg:p-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet/20 blur-[100px]" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-electric/20 blur-[100px]" aria-hidden="true" />

          <div className="relative grid gap-12 lg:grid-cols-5 lg:gap-16">
            <div className="lg:col-span-2">
              <SectionHeading eyebrow="Contact" title="Let's Build Something Together." id="contact-title" align="left">
                Have an idea, a project, or an opportunity in mind? We're open to collaborations and would love to hear
                from you.
              </SectionHeading>
              <Reveal delay={100}>
                <p className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-slate-500">Find us online</p>
                <div className="flex gap-3">
                  <SocialLink platform="github" href={teamSocials.github} owner="Deltaforce3ree" />
                  <SocialLink platform="linkedin" href={teamSocials.linkedin} owner="Deltaforce3ree" />
                  <SocialLink platform="instagram" href={teamSocials.instagram} owner="Deltaforce3ree" />
                </div>
              </Reveal>
            </div>

            <Reveal as="form" delay={150} onSubmit={onSubmit} noValidate className="space-y-5 lg:col-span-3">
              <div className="grid gap-5 sm:grid-cols-2">
                {fields.map((f) => (
                  <div key={f.id} className={f.id === 'subject' ? 'sm:col-span-2' : ''}>
                    <label htmlFor={f.id} className="mb-2 block text-sm font-medium text-slate-200">
                      {f.label}
                    </label>
                    <input
                      id={f.id}
                      name={f.id}
                      type={f.type}
                      autoComplete={f.autoComplete}
                      placeholder={f.placeholder}
                      value={values[f.id]}
                      onChange={onChange}
                      required
                      aria-invalid={!!errors[f.id]}
                      aria-describedby={describedBy(f.id)}
                      className={`field ${errors[f.id] ? 'border-rose-400/70' : ''}`}
                    />
                    {errors[f.id] && (
                      <p id={`${f.id}-error`} className="mt-1.5 text-xs text-rose-300">
                        {errors[f.id]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm font-medium text-slate-200">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Tell us a little about your project or idea…"
                  value={values.message}
                  onChange={onChange}
                  required
                  aria-invalid={!!errors.message}
                  aria-describedby={describedBy('message')}
                  className={`field resize-y ${errors.message ? 'border-rose-400/70' : ''}`}
                />
                {errors.message && (
                  <p id="message-error" className="mt-1.5 text-xs text-rose-300">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <button type="submit" className="btn-primary disabled:opacity-60" disabled={status === 'sending'}>
                  {status === 'sending' ? (
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Send size={16} aria-hidden="true" />
                  )}
                  {status === 'sending' ? 'Sending…' : 'Send Message'}
                </button>

                <p role="status" aria-live="polite" className="text-sm">
                  {status === 'sent' && (
                    <span className="inline-flex items-center gap-2 text-emerald-300">
                      <CheckCircle2 size={16} aria-hidden="true" /> Thanks! Your message is on its way.
                    </span>
                  )}
                  {status === 'error' && (
                    <span className="inline-flex items-center gap-2 text-rose-300">
                      <AlertCircle size={16} aria-hidden="true" /> Something went wrong. Please try again.
                    </span>
                  )}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
