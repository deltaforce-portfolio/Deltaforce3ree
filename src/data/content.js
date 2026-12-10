/**
 * ──────────────────────────────────────────────────────────────
 *  SITE CONTENT — edit everything here.
 *  All personal details below are PLACEHOLDERS. Replace the
 *  intros, skills, links, images and projects with your own.
 * ──────────────────────────────────────────────────────────────
 */

export const site = {
  name: 'DELTAFORCE3REE',
  shortName: 'Deltaforce3ree',
  year: 2026,
  // Optional: a form backend URL (e.g. Formspree "https://formspree.io/f/xxxx").
  // Leave empty and the form will validate + show a confirmation without sending.
  formEndpoint: '',
};

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Team', href: '#team' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

// Team-wide social links. Replace '#' with real URLs.
export const teamSocials = {
  github: '#',
  linkedin: '#',
  instagram: '#',
};

export const team = [
  {
    name: 'Praveen',
    role: 'Developer',
    // Put a photo in /public (e.g. /team/praveen.webp) and set its path here.
    image: '',
    intro:
      'Add a short introduction for Praveen here — what you enjoy building, the problems you like solving, and what drives you.',
    skills: ['React.js', 'JavaScript', 'Node.js', 'MongoDB'],
    socials: { github: '#', linkedin: '#' },
  },
  {
    name: 'Hemanth',
    role: 'Developer',
    image: '',
    intro:
      'Add a short introduction for Hemanth here — what you enjoy building, the problems you like solving, and what drives you.',
    skills: ['Next.js', 'React.js', 'Express.js', 'Git & GitHub'],
    socials: { github: '#', linkedin: '#' },
  },
  {
    name: 'Navaneeth',
    role: 'Developer',
    image: '',
    intro:
      'Add a short introduction for Navaneeth here — what you enjoy building, the problems you like solving, and what drives you.',
    skills: ['UI/UX Design', 'HTML', 'CSS', 'JavaScript'],
    socials: { github: '#', linkedin: '#' },
  },
];

// Placeholder projects — swap in your real work.
export const projects = [
  {
    title: 'Project One',
    description:
      'Placeholder project. Describe what it does, the problem it solves, and who it is for.',
    tech: ['React.js', 'Tailwind CSS', 'Node.js'],
    image: '', // e.g. /projects/project-one.webp
    link: '#',
  },
  {
    title: 'Project Two',
    description:
      'Placeholder project. Highlight the key features and the part each of you contributed.',
    tech: ['Next.js', 'MongoDB', 'Express.js'],
    image: '',
    link: '#',
  },
  {
    title: 'Project Three',
    description:
      'Placeholder project. Share the idea, the stack you chose, and what you learned building it.',
    tech: ['JavaScript', 'HTML', 'CSS'],
    image: '',
    link: '#',
  },
];

export const skills = [
  { name: 'HTML', icon: 'FileCode2' },
  { name: 'CSS', icon: 'Palette' },
  { name: 'JavaScript', icon: 'Braces' },
  { name: 'React.js', icon: 'Atom' },
  { name: 'Next.js', icon: 'Layers' },
  { name: 'Node.js', icon: 'Server' },
  { name: 'Express.js', icon: 'Route' },
  { name: 'MongoDB', icon: 'Database' },
  { name: 'Git & GitHub', icon: 'GitBranch' },
  { name: 'UI/UX Design', icon: 'PenTool' },
];
