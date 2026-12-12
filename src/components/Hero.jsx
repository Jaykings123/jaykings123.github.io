import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { person } from '../data/portfolio';
import { createCorpus, normalize, search } from '../lib/corpus';
import CorpusMap from './CorpusMap';
import KineticName from './KineticName';

const corpus = createCorpus();
const suggestions = ['retrieval', 'vLLM', 'LoRA', 'PostgreSQL', 'approvals', 'summarization'];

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

function Highlighted({ text, terms }) {
  return text.split(/([A-Za-z0-9]+)/).map((part, i) => (i % 2 === 1 && terms.has(normalize(part)) ? <mark key={i}>{part}</mark> : part));
}

export default function Hero({ onOpen, reduced }) {
  const [query, setQuery] = useState('retrieval');
  const deferred = useDeferredValue(query);
  const result = useMemo(() => search(corpus, deferred), [deferred]);
  const inputRef = useRef(null);
  const inputId = useId();
  const time = useClock(person.timeZone);

  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target.tagName;
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const trimmed = query.trim();
  let status;
  if (!trimmed) status = 'Type a tool or a task.';
  else if (!result.results.length) status = `Nothing here matches “${trimmed}”. Try a tool or a task, like vLLM or retrieval.`;
  else status = `${result.matched} matching sentence${result.matched === 1 ? '' : 's'}, best ${result.results.length} source${result.results.length === 1 ? '' : 's'}`;

  return (
    <section className="hero" id="top" aria-labelledby="hero-name">
      <div className="wrap hero-inner">
        <h1 className="hero-name" id="hero-name">
          <span className="visually-hidden">{person.name}</span>
          <KineticName text={person.name} reduced={reduced} />
        </h1>

        <div className="hero-copy">
          <p className="hero-intro">
            {person.role} in {person.city}, building {person.focus}.
          </p>
          <div className="hero-actions">
            <a className="button button-accent" href={`mailto:${person.email}`}>
              Email me
            </a>
            <a className="button button-line" href={person.resume} download>
              Download résumé
            </a>
          </div>
          <dl className="hero-facts">
            <div>
              <dt>Now</dt>
              <dd>AI/ML and automation engineer at Pucho.ai</dd>
            </div>
            <div>
              <dt>Degree</dt>
              <dd>B.E. in AI and ML, LD College of Engineering, 2026</dd>
            </div>
            <div>
              <dt>Research</dt>
              <dd>DocMatchNet-JEPA, on doctor–patient matching</dd>
            </div>
            <div>
              <dt>Local time</dt>
              <dd>
                <time className="clock">{time}</time> in {person.city}, India
              </dd>
            </div>
          </dl>
        </div>

        <div className="hero-panel">
          <form
            className="search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              if (result.results[0]) onOpen(result.results[0].point.target);
            }}
          >
            <div className="search-head">
              <label htmlFor={inputId} className="search-label">
                Search everything on this site
              </label>
              <p className="search-note">
                {corpus.points.length} sentences, placed by shared words, ranked with BM25
              </p>
            </div>
            <div className="search-field">
              <input
                ref={inputRef}
                id={inputId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoComplete="off"
                spellCheck="false"
                enterKeyHint="go"
              />
              <kbd aria-hidden="true">/</kbd>
            </div>
            <div className="search-suggest" aria-label="Example searches">
              {suggestions.map((s) => (
                <button key={s} type="button" aria-pressed={query === s} onClick={() => setQuery(s)}>
                  {s}
                </button>
              ))}
            </div>
          </form>

          <div className="hero-map">
            <CorpusMap corpus={corpus} result={result} onOpen={onOpen} reduced={reduced} />
          </div>

          <div className="search-out">
            <p className="search-status" aria-live="polite">
              {status}
            </p>
            <ol className="search-results">
              {result.results.map(({ point, score }, rank) => (
                <li key={point.source}>
                  <a
                    href={`#${point.target.type === 'project' ? `project-${point.target.id}` : point.target.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onOpen(point.target);
                    }}
                  >
                    <span className="result-rank">{rank + 1}</span>
                    <span className="result-source">
                      {point.source} <span>{point.kind}</span>
                    </span>
                    <span className="result-text">
                      <Highlighted text={point.text} terms={result.terms} />
                    </span>
                    <span className="result-score">{score.toFixed(2)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
