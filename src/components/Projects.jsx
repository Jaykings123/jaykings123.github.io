import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { earlier, projects } from '../data/portfolio';
import CountUp from './CountUp';
import { ProjectIcon } from './ProjectArt';
import SystemDiagram from './SystemDiagram';

// A small copy of a closed project's pipeline follows the pointer over its row.
// Fine pointers only; it is decoration, so it is hidden from assistive tech.
function Preview({ project }) {
  const ref = useRef(null);
  const pos = useRef({ x: -999, y: -999, tx: -999, ty: -999, raf: 0 });

  useEffect(() => {
    const node = ref.current;
    const state = pos.current;
    const tick = () => {
      state.x += (state.tx - state.x) * 0.18;
      state.y += (state.ty - state.y) * 0.18;
      node.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
      state.raf = Math.abs(state.tx - state.x) + Math.abs(state.ty - state.y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (event) => {
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      let x = event.clientX + 28;
      let y = event.clientY + 20;
      if (x + width > window.innerWidth - 12) x = event.clientX - width - 28;
      if (y + height > window.innerHeight - 12) y = event.clientY - height - 20;
      if (state.x < -900) {
        state.x = x;
        state.y = y;
      }
      state.tx = x;
      state.ty = y;
      if (!state.raf) state.raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(state.raf);
    };
  }, []);

  return (
    <div className={`preview${project ? ' is-on' : ''}`} ref={ref} aria-hidden="true">
      {project && (
        <>
          <p className="preview-title">How it works</p>
          <ol className="preview-steps" key={project.id}>
            {project.steps.map((step, i) => (
              <li key={step.label} style={{ '--i': i }}>
                {step.label}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

function useFinePointer() {
  const query = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
  const [fine, setFine] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setFine(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return fine;
}

function ExternalLink({ href, children }) {
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

export default function Projects({ openId, setOpenId, reduced }) {
  const clicked = useRef(null);
  const fine = useFinePointer();
  const [hovered, setHovered] = useState(null);
  const preview = fine && hovered && hovered !== openId ? projects.find((p) => p.id === hovered) : null;

  // Closing an earlier row moves every following title up. Preserve the
  // clicked title's position before paint, then make room for the new details.
  useLayoutEffect(() => {
    if (!clicked.current) return;
    const { button, top } = clicked.current;
    clicked.current = null;
    const shift = button.getBoundingClientRect().top - top;
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
    if (top > window.innerHeight * 0.3 || top < 64) {
      button.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    }
  }, [openId, reduced]);

  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="projects-title">Projects</h2>
          <p className="section-lede">
            Agent runtimes, natural-language-to-data, private LLM serving, retrieval at catalog scale, and two full-stack apps. Open one to see how it works.
          </p>
        </div>
        <ul className="projects">
          {projects.map((p) => {
            const open = openId === p.id;
            return (
              <li className={`project${open ? ' is-open' : ''}`} id={`project-${p.id}`} key={p.id}>
                <h3 className="project-heading">
                  <button
                    type="button"
                    className="project-toggle"
                    aria-expanded={open}
                    aria-controls={`panel-${p.id}`}
                    onClick={({ currentTarget }) => {
                      if (!open) clicked.current = { button: currentTarget, top: currentTarget.getBoundingClientRect().top };
                      setOpenId(open ? null : p.id);
                    }}
                    onPointerEnter={() => setHovered(p.id)}
                    onPointerLeave={() => setHovered(null)}
                  >
                    <span className="project-title">
                      <ProjectIcon id={p.id} />
                      {p.title}
                    </span>
                    <span className="project-summary">{p.summary}</span>
                    <span className="project-fact">{p.fact}</span>
                    <span className="project-icon" aria-hidden="true" />
                  </button>
                </h3>
                <div className="project-panel" id={`panel-${p.id}`} role="region" aria-label={p.title} inert={!open}>
                  <div className="project-panel-inner">
                    <div className="project-body">
                      <div className="project-text">
                        {p.body.map((para) => (
                          <p key={para.slice(0, 24)}>{para}</p>
                        ))}
                        <dl className="project-meta">
                          <dt>Built with</dt>
                          <dd>{p.stack.join(', ')}</dd>
                        </dl>
                        {p.links.length > 0 && (
                          <p className="project-links">
                            {p.links.map((link) => (
                              <ExternalLink href={link.href} key={link.href}>
                                {link.label}
                              </ExternalLink>
                            ))}
                          </p>
                        )}
                      </div>
                      <div className="project-visual">
                        <SystemDiagram project={p} open={open} reduced={reduced} />
                        {p.stats && (
                          <dl className="stats">
                            {p.stats.map((stat) => (
                              <div key={stat.label}>
                                <dt>{stat.label}</dt>
                                <dd>
                                  <CountUp value={stat.value} active={open} reduced={reduced} />
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {fine && <Preview project={preview} />}
        <div className="earlier">
          <h3 className="earlier-title">Earlier, with public code</h3>
          <ul>
            {earlier.map((e) => (
              <li key={e.href}>
                <ExternalLink href={e.href}>{e.title}</ExternalLink>
                <span>{e.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
