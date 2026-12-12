import { useEffect, useRef, useState } from 'react';
import { person } from '../data/portfolio';

function useLocalTime(timeZone) {
  const format = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 20000);
    return () => window.clearInterval(id);
    // format is stable for a given time zone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return time;
}

export default function Contact() {
  const time = useLocalTime(person.timeZone);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="contact-title">Contact</h2>
          <p className="section-lede">
            Email reaches me fastest. It’s <time>{time}</time> in {person.city} right now.
          </p>
        </div>
        <div className="contact-email">
          <a className="email-link" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <button type="button" className="button button-accent copy-button" onClick={copy}>
            {copied ? 'Copied' : 'Copy address'}
          </button>
          <span className="visually-hidden" aria-live="polite">
            {copied ? 'Email address copied' : ''}
          </span>
        </div>
        <ul className="contact-links">
          {person.links.map((link) => (
            <li key={link.label}>
              <a className="text-link" href={link.href} target="_blank" rel="noreferrer">
                {link.label}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
          <li>
            <a className="text-link" href={person.resume} target="_blank" rel="noreferrer">
              Résumé<span className="link-note"> (PDF)</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
      <footer className="wrap site-footer">
        <p>© 2026 {person.name}</p>
        <p>
          Updated <time dateTime={person.updated.iso}>{person.updated.label}</time>
        </p>
      </footer>
    </section>
  );
}
