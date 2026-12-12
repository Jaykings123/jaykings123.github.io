import { earlier, projects } from '../data/portfolio';
import SystemDiagram from './SystemDiagram';

function ExternalLink({ href, children }) {
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

export default function Projects({ openId, setOpenId }) {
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
                    onClick={() => setOpenId(open ? null : p.id)}
                  >
                    <span className="project-title">{p.title}</span>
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
                        <SystemDiagram steps={p.steps} title={p.title} />
                        {p.stats && (
                          <dl className="stats">
                            {p.stats.map((stat) => (
                              <div key={stat.label}>
                                <dt>{stat.label}</dt>
                                <dd>{stat.value}</dd>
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
