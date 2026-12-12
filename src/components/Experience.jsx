import { experience } from '../data/portfolio';

export default function Experience() {
  return (
    <section className="section" id="experience" aria-labelledby="experience-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="experience-title">Experience</h2>
          <p className="section-lede">My current role, two internships and my degree, newest first.</p>
        </div>
        <ol className="jobs">
          {experience.map((job) => (
            <li className="job" key={job.id}>
              <div className="job-head">
                <h3>{job.org}</h3>
                <p>{job.role}</p>
              </div>
              <div className="job-points">
                {job.points.map((point) => (
                  <p key={point.slice(0, 24)}>{point}</p>
                ))}
              </div>
              <p className="job-dates">
                <time dateTime={job.start.iso}>{job.start.label}</time>
                <span aria-hidden="true"> – </span>
                <span className="visually-hidden"> to </span>
                {job.end.iso ? <time dateTime={job.end.iso}>{job.end.label}</time> : <span>{job.end.label}</span>}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
