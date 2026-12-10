import { ArrowUpRight } from 'lucide-react';
import Reveal from '../Reveal/Reveal.jsx';
import { GithubIcon } from '../BrandIcons/BrandIcons.jsx';
import './ProjectCard.css';

const isReal = (url) => url && url !== '#';
const extProps = (url) => (isReal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

export default function ProjectCard({ project, index }) {
  const { title, category, description, tech, image, link, code } = project;
  const flip = index % 2 === 1;

  return (
    <Reveal as="article" className={`project-card ${flip ? 'project-card--flip' : ''}`}>
      <a href={link || '#'} {...extProps(link)} className="project-card__media" tabIndex={-1} aria-hidden="true">
        {image ? (
          <img
            src={image}
            alt=""
            width="1280"
            height="800"
            loading="lazy"
            decoding="async"
            className="project-card__image"
          />
        ) : (
          <div className="project-card__placeholder">
            <span className="project-card__placeholder-label">
              Screenshot
              <br />
              1280 × 800
            </span>
          </div>
        )}
        {category && <span className="project-card__category">{category}</span>}
      </a>

      <div className="project-card__body">
        <span
          className="project-card__index"
          aria-hidden="true"
          data-index={String(index + 1).padStart(2, '0')}
        />
        <h3 className="project-card__title">{title}</h3>
        <p className="project-card__desc">{description}</p>
        <ul className="project-card__tech" aria-label="Technologies used">
          {tech.map((t) => (
            <li key={t} className="tag">
              {t}
            </li>
          ))}
        </ul>

        <div className="project-card__actions">
          <a href={link || '#'} {...extProps(link)} className="btn-primary" aria-label={`View Project: ${title}`}>
            View Project
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          {code && (
            <a href={code} {...extProps(code)} className="text-link" aria-label={`Source code for ${title}`}>
              <GithubIcon width={13} height={13} />
              Source
            </a>
          )}
        </div>
      </div>
    </Reveal>
  );
}
