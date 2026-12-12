import { courses, toolkit } from '../data/portfolio';
import DitherPortrait from './DitherPortrait';

export default function About({ reduced }) {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="wrap about">
        <DitherPortrait src="/images/jay-portrait-2026.jpg" alt="Jay Viramgami, smiling, in a black t-shirt and clear-framed glasses" reduced={reduced} />
        <div className="about-text">
          <h2 id="about-title">About</h2>
          <p className="about-lede">
            I’m an AI/ML engineer in Ahmedabad. I finished a B.E. in Artificial Intelligence and Machine Learning at LD College of Engineering in May 2026.
          </p>
          <p>
            Most of my work is the engineering around a model: the guard between an LLM and a database, the load tests that show a deployment will hold, the tests that catch a provider failing. I’m glad to talk about agent runtimes, LLM serving, or the DocMatchNet work with anyone building ranking systems.
          </p>
          <dl className="toolkit">
            {toolkit.map((t) => (
              <div key={t.group}>
                <dt>{t.group}</dt>
                <dd>{t.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
          <h3 className="courses-title">Courses</h3>
          <ul className="courses">
            {courses.map((c) => (
              <li key={c.title}>
                <span>
                  {c.href ? (
                    <a className="text-link" href={c.href} target="_blank" rel="noreferrer">
                      {c.title}
                      <span className="visually-hidden"> (certificate, opens in a new tab)</span>
                    </a>
                  ) : (
                    c.title
                  )}
                </span>
                <span className="course-by">{c.by}</span>
                <span className="course-year">{c.year}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
