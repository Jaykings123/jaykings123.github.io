import { useEffect, useRef, useState } from 'react';

const ticks = [0, 0.25, 0.5, 0.75, 1];

// Table II of the paper. The bars grow once, when the chart first scrolls into view.
export default function ResultsChart({ results }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className={`chart${shown ? ' is-shown' : ''}`} ref={ref}>
      <div className="chart-head">
        <h4>Ranking accuracy, NDCG@5</h4>
        <p>Test split, mean of three seeds. Higher is better.</p>
      </div>
      <table className="chart-table">
        <caption className="visually-hidden">NDCG@5 for each method in the DocMatchNet-JEPA paper</caption>
        <tbody>
          {results.map((r, i) => (
            <tr key={r.method} className={r.own ? 'is-own' : undefined} style={{ '--v': r.value, '--i': i }}>
              <th scope="row">{r.method}</th>
              <td className="chart-track" aria-hidden="true">
                <i />
              </td>
              <td className="chart-value">{r.value.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="chart-axis" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ '--t': t }}>
            {t === 0 ? '0' : t.toFixed(2).replace(/0$/, '')}
          </span>
        ))}
      </div>
    </figure>
  );
}
