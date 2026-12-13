import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createCorpus, normalize, search } from '../lib/corpus';
import CorpusMap from './CorpusMap';

const suggestions = ['retrieval', 'vLLM', 'LoRA', 'PostgreSQL', 'approvals', 'summarization'];

function Highlighted({ text, terms }) {
  return text.split(/([A-Za-z0-9]+)/).map((part, i) => (i % 2 === 1 && terms.has(normalize(part)) ? <mark key={i}>{part}</mark> : part));
}

function SearchContent({ onOpen, reduced, inputRef, close }) {
  const [corpus] = useState(createCorpus);
  const [query, setQuery] = useState('retrieval');
  const deferred = useDeferredValue(query);
  const result = useMemo(() => search(corpus, deferred), [corpus, deferred]);
  const inputId = useId();
  const trimmed = query.trim();
  let status;
  if (!trimmed) status = 'Type a tool or a task.';
  else if (!result.results.length) status = `Nothing here matches “${trimmed}”. Try a tool or a task, like vLLM or retrieval.`;
  else status = `${result.matched} matching sentence${result.matched === 1 ? '' : 's'}, best ${result.results.length} source${result.results.length === 1 ? '' : 's'}`;

  return (
    <>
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
            Search my work
          </label>
          <p className="search-note">
            {corpus.points.length} sentences, placed by shared words, ranked with BM25
          </p>
          <button type="button" className="search-close" onClick={close} aria-label="Close search">×</button>
        </div>
        <div className="search-field">
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            placeholder="Search projects, tools or research"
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

      <div className="search-map">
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
    </>
  );
}

export default function Search({ onOpen, reduced }) {
  const dialog = useRef(null);
  const inputRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  function open() {
    // Pay the cost of the force layout only on the first search.
    setLoaded(true);
    dialog.current.showModal();
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }

  useEffect(() => {
    function onKey(event) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || event.target.isContentEditable) return;
      if (event.target.matches('input:not([type="radio"]), textarea, select') || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      open();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const close = () => dialog.current.close();
  const navigate = (target) => {
    close();
    onOpen(target);
  };

  return (
    <>
      <button className="search-trigger" type="button" aria-label="Search my work" aria-haspopup="dialog" onClick={open}>
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7" />
          <path d="m16 16 5 5" />
        </svg>
        <span>Search</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
      <dialog
        className="search-dialog"
        aria-label="Search my work"
        ref={dialog}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            close();
          }
        }}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        {loaded && <SearchContent inputRef={inputRef} onOpen={navigate} close={close} reduced={reduced} />}
      </dialog>
    </>
  );
}
