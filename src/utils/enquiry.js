import { site } from '../data/content.js';

/** Opens a WhatsApp chat with the team, with `text` already typed in. */
export const whatsappUrl = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

/** Opens a new email to the team. Email line breaks must be CRLF. */
export const emailUrl = (subject, body) =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;

export const GREETING = `Hi ${site.shortName}, I'd like to talk about a project.`;

/** The project brief as a message, the way the client sends it to us. */
export const briefMessage = ({ name, service, budget, timeline, message }) =>
  [
    `Hi ${site.shortName}, here is my project brief.`,
    '',
    `From: ${name.trim()}`,
    `Wanted: ${service}`,
    `Budget: ${budget}`,
    `Timing: ${timeline}`,
    '',
    message.trim(),
  ].join('\n');
