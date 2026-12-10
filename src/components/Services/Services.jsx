import { MonitorSmartphone, AppWindow, ServerCog, PenTool } from 'lucide-react';
import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import { services } from '../../data/content.js';
import './Services.css';

const iconMap = { MonitorSmartphone, AppWindow, ServerCog, PenTool };

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="section">
      <div className="container-x">
        <SectionHeading index="02" eyebrow="What We Do" title="From idea to interface to launch." id="services-title">
          We combine design and engineering to build complete digital products — not just pages.
        </SectionHeading>

        <ul className="services__list">
          {services.map(({ icon, title, text }, i) => {
            const Icon = iconMap[icon] ?? AppWindow;
            return (
              <Reveal as="li" key={title} delay={i * 60} className="service-row">
                <span className="service-row__index label">({String(i + 1).padStart(2, '0')})</span>
                <h3 className="service-row__title">{title}</h3>
                <p className="service-row__text">{text}</p>
                <span className="service-row__icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.5} />
                </span>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
