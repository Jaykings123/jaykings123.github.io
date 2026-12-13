import { useEffect, useRef, useState } from 'react';
import { PointCloud } from './ProjectArt';

// Play once when the pipeline comes into view. A replay starts a fresh
// illustration and trace without disturbing the reader's scroll position.
export default function SystemDiagram({ project, open, reduced }) {
  const diagram = useRef(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!open || reduced) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRun((r) => r + 1);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(diagram.current);
    return () => observer.disconnect();
  }, [open, reduced]);

  return (
    <div className="diagram" ref={diagram}>
      <div className="diagram-art">
        {open && (reduced || run > 0) && <PointCloud key={run} id={project.id} reduced={reduced} />}
      </div>
      <ol className="diagram-steps" key={run} data-running={open && run > 0} aria-label={`How ${project.title} works`}>
        {project.steps.map((step, i) => (
          <li className="diagram-step" key={step.label} style={{ '--i': i }}>
            <span className="diagram-label">{step.label}</span>
            {step.detail && <span className="diagram-detail">{step.detail}</span>}
          </li>
        ))}
      </ol>
      {!reduced && (
        <button className="diagram-replay" type="button" aria-label="Replay animation" title="Replay animation" onClick={() => setRun((r) => r + 1)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M3 4v6h6M3.5 10a8.6 8.6 0 1 1 .6 6" />
          </svg>
        </button>
      )}
    </div>
  );
}
