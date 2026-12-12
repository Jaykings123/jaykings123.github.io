import { essay, paper } from '../data/portfolio';
import ResultsChart from './ResultsChart';

function DocLink({ link }) {
  return (
    <a className="text-link" href={link.href} target="_blank" rel="noreferrer">
      {link.label}
      {link.note && <span className="link-note"> ({link.note})</span>}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

export default function Research() {
  return (
    <section className="section section-raised" id="research" aria-labelledby="research-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="research-title">Research</h2>
          <p className="section-lede">A ranking paper in which my model lost to the baselines, and a review of how AI systems affect the people who use them.</p>
        </div>
        <article className="paper">
          <div className="paper-text">
            <h3 className="paper-title">{paper.title}</h3>
            <p className="paper-kind">{paper.kind}</p>
            {paper.body.map((para) => (
              <p key={para.slice(0, 24)}>{para}</p>
            ))}
            <p className="paper-links">
              {paper.links.map((link) => (
                <DocLink link={link} key={link.href} />
              ))}
            </p>
          </div>
          <div className="paper-figure">
            <ResultsChart results={paper.results} />
          </div>
        </article>
        <article className="essay">
          <div className="essay-head">
            <h3 className="essay-title">{essay.title}</h3>
            <p className="paper-kind">{essay.kind}</p>
          </div>
          <p className="essay-body">{essay.body}</p>
          <p className="essay-link">
            <DocLink link={essay.link} />
          </p>
        </article>
      </div>
    </section>
  );
}
