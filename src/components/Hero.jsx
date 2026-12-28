import { useEffect, useState } from 'react';
import { person } from '../data/portfolio';
import AgentReel from './AgentReel';
import KineticName from './KineticName';
import ProjectArt from './ProjectArt';

function useClock(timeZone) {
  const format = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 15000);
    return () => window.clearInterval(id);
    // format only depends on the time zone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return time;
}

export default function Hero({ onOpen, reduced }) {
  const time = useClock(person.timeZone);

  return (
    <section className="hero" id="top" aria-labelledby="hero-name">
      <div className="wrap hero-inner">
        <div className="hero-heading">
          <p className="hero-location">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <ellipse cx="12" cy="12" rx="4.5" ry="10" />
              <path d="M2 12h20M4 6.5q8 2.5 16 0M4 17.5q8-2.5 16 0" />
            </svg>
            {person.city}, India <time>{time} IST</time>
          </p>
          <div className="hero-signature">
            <h1 className="hero-name" id="hero-name">
              <span className="visually-hidden">{person.name}</span>
              <KineticName text={person.name} reduced={reduced} stacked />
            </h1>
            <AgentReel onOpen={onOpen} />
          </div>
        </div>
        <div className="hero-copy">
          <p className="hero-intro">
            {person.role}. I build agents, search systems and private infrastructure for language models.
          </p>
          <div className="hero-actions">
            <a className="button button-accent" href={`mailto:${person.email}`}>
              Email me
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M4 16 16 4M5 4h11v11" />
              </svg>
            </a>
            <a className="button button-line" href={person.resume} download>
              Download résumé
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M10 2v11m-5-5 5 5 5-5M3 13v4h14v-4" />
              </svg>
            </a>
          </div>
        </div>
        <ProjectArt onOpen={onOpen} reduced={reduced} />
        <dl className="hero-facts">
          <div>
            <dt>Now</dt>
            <dd><a href="#experience">AI/ML and automation engineer at Pucho.ai</a></dd>
          </div>
          <div>
            <dt>Degree</dt>
            <dd><a href="#about">B.E. in AI and ML, LD College of Engineering, 2026</a></dd>
          </div>
          <div>
            <dt>Research</dt>
            <dd><a href="#research">DocMatchNet-JEPA, on doctor–patient matching</a></dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
