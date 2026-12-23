import { ArrowUpRight } from 'lucide-react';
import Reveal from '../Reveal/Reveal.jsx';
import { GithubIcon } from '../BrandIcons/BrandIcons.jsx';
import { isRealUrl, newTabProps } from '../../utils/links.js';
import './ProjectCard.css';

export default function ProjectCard({ project, index }) {
  const { title, category, description, tech, image, link, code } = project;
  const flip = index % 2 === 1;
  const hasLink = isRealUrl(link);
  const hasCode = isRealUrl(code);

  const visual = image ? (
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
    <div className="project-card__placeholder" aria-hidden="true">
      <span className="project-card__placeholder-label">{title}</span>
    </div>
  );

  return (
    <Reveal as="article" className={`project-card ${flip ? 'project-card--flip' : ''}`}>
      <div className="project-card__media">
        {hasLink ? (
          // Mouse shortcut only: keyboard and screen-reader users get the "View Project" button below
          <a href={link} {...newTabProps} className="block h-full" tabIndex={-1} aria-hidden="true">
            {visual}
          </a>
        ) : (
          visual
        )}
        {category && <span className="project-card__category">{category}</span>}
      </div>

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

        {(hasLink || hasCode) && (
          <div className="project-card__actions">
            {hasLink && (
              <a
                href={link}
                {...newTabProps}
                className="btn-primary"
                aria-label={`View Project: ${title} (opens in a new tab)`}
              >
                View Project
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {hasCode && (
              <a
                href={code}
                {...newTabProps}
                className="text-link"
                aria-label={`Source code for ${title} (opens in a new tab)`}
              >
                <GithubIcon width={13} height={13} />
                Source
              </a>
            )}
          </div>
        )}
      </div>
    </Reveal>
  );
}
