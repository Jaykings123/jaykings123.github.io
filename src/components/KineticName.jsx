import { useEffect, useLayoutEffect, useRef } from 'react';

// The name is set in Archivo, whose width axis runs from 62 to 125.
// Letters near the pointer widen and the rest narrow, so the line keeps its length.

const BASE = 100;
const AMP = 60;

export default function KineticName({ text, reduced, sweep = true }) {
  const ref = useRef(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const node = ref.current;
    const host = node.parentElement;
    const fit = () => {
      const stacked = host.clientWidth < 640;
      node.dataset.stacked = stacked ? 'true' : 'false';
      node.style.fontSize = '100px';
      // Measure at the resting width, whatever the animation is doing.
      const chars = [...node.querySelectorAll('.kinetic-char')];
      const saved = chars.map((el) => el.style.fontStretch);
      chars.forEach((el) => {
        el.style.fontStretch = '';
      });
      const wordsEls = [...node.querySelectorAll('.kinetic-word')];
      const widest = stacked ? Math.max(...wordsEls.map((el) => el.getBoundingClientRect().width)) : node.getBoundingClientRect().width;
      chars.forEach((el, i) => {
        el.style.fontStretch = saved[i];
      });
      const size = (100 * host.clientWidth * 0.995) / widest;
      node.style.fontSize = `${size}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    // Refit once the display face has loaded; until then the fallback has different widths.
    const fonts = document.fonts;
    let alive = true;
    fonts?.load(`300 100px ${getComputedStyle(node).fontFamily}`).then(() => alive && fit());
    fonts?.addEventListener?.('loadingdone', fit);
    return () => {
      alive = false;
      ro.disconnect();
      fonts?.removeEventListener?.('loadingdone', fit);
    };
  }, [text]);

  useEffect(() => {
    if (reduced) return undefined;
    const node = ref.current;
    const chars = [...node.querySelectorAll('.kinetic-char')];
    const current = chars.map(() => BASE);
    let target = chars.map(() => BASE);
    let raf = 0;
    let sweepUntil = sweep ? performance.now() + 2200 : 0;
    const sweepStart = performance.now() + 500;
    let pointerX = null;

    const centres = () => chars.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });

    const aim = (x, y) => {
      const rect = node.getBoundingClientRect();
      const sigma = Math.max(rect.width * 0.11, 70);
      const c = centres();
      const g = c.map((p) => Math.exp(-(((p.x - x) / sigma) ** 2) - (((p.y - y) / (sigma * 1.6)) ** 2)));
      const mean = g.reduce((a, b) => a + b, 0) / g.length;
      target = g.map((v) => Math.min(125, Math.max(66, BASE + AMP * (v - mean) * 1.6)));
    };

    const tick = (now) => {
      raf = 0;
      if (now < sweepUntil && pointerX === null) {
        const rect = node.getBoundingClientRect();
        const t = Math.min(1, Math.max(0, (now - sweepStart) / 1500));
        const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        if (t > 0 && t < 1) aim(rect.left - rect.width * 0.1 + eased * rect.width * 1.2, rect.top + rect.height / 2);
        else if (t >= 1) target = chars.map(() => BASE);
      }
      let moving = false;
      chars.forEach((el, i) => {
        const next = current[i] + (target[i] - current[i]) * 0.12;
        if (Math.abs(next - current[i]) > 0.05) moving = true;
        current[i] = next;
        el.style.fontStretch = `${next.toFixed(1)}%`;
      });
      if (moving || now < sweepUntil) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const hero = node.closest('section') ?? node;
    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      pointerX = event.clientX;
      sweepUntil = 0;
      aim(event.clientX, event.clientY);
      kick();
    };
    const onLeave = () => {
      pointerX = null;
      target = chars.map(() => BASE);
      kick();
    };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    kick();
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced, sweep, text]);

  return (
    <span className="kinetic" ref={ref} aria-hidden="true">
      {words.map((word, w) => (
        <span className="kinetic-word" key={word + w}>
          {[...word].map((ch, i) => (
            <span className="kinetic-char" key={i}>
              {ch}
            </span>
          ))}
          {w < words.length - 1 && <span className="kinetic-space"> </span>}
        </span>
      ))}
    </span>
  );
}
