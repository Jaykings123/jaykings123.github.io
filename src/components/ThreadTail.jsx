import { useLayoutEffect, useRef } from 'react';

// Run the loose end into the first pin of the drawing. The curve shares the
// canvas coordinate system, even as the heading and canvas resize separately.
export default function ThreadTail({ reduced }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const path = ref.current;
    const canvas = path.closest('button');
    const hero = canvas.closest('.hero-inner');
    const name = hero.querySelector('.hero-name');
    const reel = hero.querySelector('.reel-trigger');
    const wide = matchMedia('(min-width: 741px)');
    let x, y, height, frame, current = 0, goal = 0;

    function paint() {
      const w = 7.5 - x;
      const h = height * (1 + current * 0.36);
      const p = (u, v) => (x + u * w) + ' ' + (y + v * h);
      path.setAttribute('d', [
        'M' + p(0, 0.06),
        'C' + p(0.09, 0.34) + ' ' + p(0.25, -0.08) + ' ' + p(0.21, -0.36),
        'S' + p(0.05, 0.25) + ' ' + p(0.3, 0.29),
        'C' + p(0.52, 0.33) + ' ' + p(0.57, -0.82) + ' ' + p(0.44, -0.78),
        'S' + p(0.28, 0.75) + ' ' + p(0.63, 0.13),
        'C' + p(0.74, -0.06) + ' ' + (7.5 - w * 0.14) + ' 66 7.5 88.5',
      ].join(' '));
    }

    function measure() {
      if (!wide.matches) return;
      const art = canvas.getBoundingClientRect();
      const text = name.getBoundingClientRect();
      const scale = 256 / art.width;
      path.setAttribute('stroke-width', 1.4 * scale);
      const start = reel.getBoundingClientRect();
      x = (start.right + 12 - art.left) * scale;
      y = (start.top + start.height / 2 - art.top) * scale;
      height = Math.min(text.height * 0.44 * scale, (7.5 - x) * 0.39);
      paint();
    }
    function tick() {
      current += (goal - current) * 0.13;
      paint();
      frame = Math.abs(goal - current) > 0.002 ? requestAnimationFrame(tick) : 0;
    }
    function move(event) {
      if (!wide.matches || event.pointerType === 'touch') return;
      const rect = name.getBoundingClientRect();
      goal = event.type === 'pointerleave' ? 0 : Math.tanh((event.clientY - rect.top) / rect.height - 0.25);
      if (!frame) frame = requestAnimationFrame(tick);
    }
    measure();
    const observer = new ResizeObserver(measure);
    [hero, name, canvas, reel].forEach((el) => observer.observe(el));
    if (!reduced) {
      hero.addEventListener('pointermove', move);
      hero.addEventListener('pointerleave', move);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', move);
    };
  }, [reduced]);

  return (
    <svg className="thread-tail" viewBox="0 0 256 256" fill="none" stroke="currentColor" aria-hidden="true">
      <path ref={ref} pathLength="1" strokeLinecap="round" />
    </svg>
  );
}
