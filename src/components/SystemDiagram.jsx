import { useState } from 'react';

// The real steps of a project, left to right. A packet runs the pipeline twice
// when the project opens, and again whenever the pointer enters the diagram.
export default function SystemDiagram({ steps, title }) {
  const [run, setRun] = useState(0);
  return (
    <ol className="diagram" key={run} style={{ '--n': steps.length }} aria-label={`How ${title} works`} onPointerEnter={() => setRun((r) => r + 1)}>
      {steps.map((step, i) => (
        <li className="diagram-step" key={step.label} style={{ '--i': i }}>
          <span className="diagram-label">{step.label}</span>
          {step.detail && <span className="diagram-detail">{step.detail}</span>}
          {i < steps.length - 1 && (
            <span className="diagram-link" aria-hidden="true">
              <i />
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
