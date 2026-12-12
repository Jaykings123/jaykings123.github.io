import { useEffect, useRef } from 'react';
import { themeColor } from '../lib/theme';

// Every sentence on the site is one square, placed by text similarity.
// A query lights its matches and draws retrieval lines from the query to the top results.

// Colours come from the theme as "r g b" triplets and are re-read when it changes.
const palette = { ink: '238 238 234', accent: '255 90 46', accentInk: '22 23 24', surface: '32 33 36' };
const readPalette = () => {
  palette.ink = themeColor('--c-ink') || palette.ink;
  palette.accent = themeColor('--c-accent') || palette.accent;
  palette.accentInk = themeColor('--c-accent-ink') || palette.accentInk;
  palette.surface = themeColor('--c-surface') || palette.surface;
};
const FONT = '"Departure Mono", ui-monospace, monospace';

const easeOut = (t) => 1 - (1 - t) ** 3;
const clamp01 = (t) => Math.min(1, Math.max(0, t));

export default function CorpusMap({ corpus, result, onOpen, reduced }) {
  const canvasRef = useRef(null);
  const live = useRef({ result, onOpen, queryAt: 0, hover: -1 });

  useEffect(() => {
    live.current.result = result;
    live.current.queryAt = performance.now();
  }, [result]);

  useEffect(() => {
    live.current.onOpen = onOpen;
  }, [onOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const points = corpus.points;
    const start = performance.now();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let screen = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      kick();
    };

    const padX = () => Math.min(90, w * 0.1);
    const padY = () => Math.min(56, h * 0.1);

    function label(x, y, lines, emphasis) {
      ctx.font = `11px ${FONT}`;
      const width = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 12;
      const height = lines.length * 14 + 8;
      let lx = x + 12;
      if (lx + width > w - 4) lx = x - 12 - width;
      lx = Math.max(4, Math.min(lx, w - width - 4));
      const ly = Math.min(Math.max(4, y - height / 2), h - height - 4);
      ctx.fillStyle = emphasis ? `rgb(${palette.accent})` : `rgb(${palette.surface} / 0.94)`;
      ctx.fillRect(lx, ly, width, height);
      lines.forEach((line, i) => {
        ctx.fillStyle = emphasis ? `rgb(${palette.accentInk})` : i === 0 ? `rgb(${palette.ink})` : `rgb(${palette.ink} / 0.7)`;
        ctx.fillText(line, lx + 6, ly + 15 + i * 14);
      });
    }

    function draw(now) {
      raf = 0;
      const { result: res, queryAt, hover } = live.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const px = padX();
      const py = padY();
      const cx = w / 2;
      const cy = h / 2;
      const max = res.results[0]?.score || 1;
      const q = reduced ? 1 : easeOut(clamp01((now - queryAt) / 750));
      const active = res.results.length > 0;
      let animating = !reduced;

      screen = points.map((p, i) => {
        let x = px + p.x * (w - px * 2);
        let y = py + p.y * (h - py * 2);
        if (!reduced) {
          const t = easeOut(clamp01((now - start - 200 - i * 9) / 1300));
          x = cx + (x - cx) * (0.08 + 0.92 * t);
          y = cy + (y - cy) * (0.08 + 0.92 * t);
          x += Math.sin(now / 1900 + i * 1.7) * 1.4;
          y += Math.cos(now / 2300 + i * 1.3) * 1.4;
        }
        return [x, y];
      });

      // Links between similar sentences, faint, and pink where both ends match.
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgb(${palette.ink} / ${active ? 0.1 : 0.16})`;
      ctx.beginPath();
      const reach = Math.max(w, h) * 0.22;
      const short = (i, j) => Math.hypot(screen[i][0] - screen[j][0], screen[i][1] - screen[j][1]) < reach;
      corpus.links.forEach(([i, j]) => {
        if (active && res.scores[i] > 0 && res.scores[j] > 0) return;
        if (!short(i, j)) return;
        ctx.moveTo(screen[i][0], screen[i][1]);
        ctx.lineTo(screen[j][0], screen[j][1]);
      });
      ctx.stroke();
      if (active) {
        ctx.strokeStyle = `rgb(${palette.accent} / ${0.45 * q})`;
        ctx.beginPath();
        corpus.links.forEach(([i, j]) => {
          if (!(res.scores[i] > 0 && res.scores[j] > 0) || !short(i, j)) return;
          ctx.moveTo(screen[i][0], screen[i][1]);
          ctx.lineTo(screen[j][0], screen[j][1]);
        });
        ctx.stroke();
      }

      // Unmatched points first, so matches sit on top.
      ctx.fillStyle = `rgb(${palette.ink} / ${active ? 0.42 : 0.6})`;
      points.forEach((p, i) => {
        if (res.scores[i] > 0) return;
        const size = p.kind === 'Project' ? 6 : 4;
        const [x, y] = screen[i];
        ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
      });

      // Query anchor: the score-weighted centre of the top results.
      const top = res.results.map((r) => r.point.id);
      let ax = 0;
      let ay = 0;
      if (active) {
        let total = 0;
        res.results.forEach((r) => {
          const [x, y] = screen[r.point.id];
          ax += x * r.score;
          ay += y * r.score;
          total += r.score;
        });
        ax /= total;
        ay /= total;
        ay = Math.max(28, ay - 34);
        ctx.strokeStyle = `rgb(${palette.accent} / 0.85)`;
        ctx.lineWidth = 1;
        top.forEach((id) => {
          const [x, y] = screen[id];
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + (x - ax) * q, ay + (y - ay) * q);
          ctx.stroke();
        });
      }

      points.forEach((p, i) => {
        const s = res.scores[i];
        if (s <= 0) return;
        const grow = 5 + 7 * Math.min(1, s / max) * q;
        const [x, y] = screen[i];
        ctx.fillStyle = `rgb(${palette.accent})`;
        ctx.fillRect(Math.round(x - grow / 2), Math.round(y - grow / 2), Math.round(grow), Math.round(grow));
      });

      if (active) {
        ctx.strokeStyle = `rgb(${palette.accent})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ax - 7, ay);
        ctx.lineTo(ax + 7, ay);
        ctx.moveTo(ax, ay - 7);
        ctx.lineTo(ax, ay + 7);
        ctx.stroke();
        if (q > 0.6) {
          res.results.forEach((r, rank) => {
            const [x, y] = screen[r.point.id];
            label(x, y, [`${rank + 1} ${r.point.source}`, `${r.point.kind.toLowerCase()}, ${r.score.toFixed(2)}`], rank === 0);
          });
        }
      }

      if (hover >= 0 && !top.includes(hover)) {
        const p = points[hover];
        const [x, y] = screen[hover];
        ctx.strokeStyle = `rgb(${palette.ink})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(x - 6) + 0.5, Math.round(y - 6) + 0.5, 12, 12);
        label(x, y, [p.source, p.kind.toLowerCase()], false);
      }

      if (reduced && now - start > 100) animating = false;
      if (visible && animating) raf = requestAnimationFrame(draw);
    }

    function kick() {
      if (!raf && visible) raf = requestAnimationFrame(draw);
    }
    live.current.kick = kick;

    const nearest = (event) => {
      const rect = canvas.getBoundingClientRect();
      const mx = event.clientX - rect.left;
      const my = event.clientY - rect.top;
      let best = -1;
      let bestD = 18 * 18;
      screen.forEach(([x, y], i) => {
        const d = (x - mx) ** 2 + (y - my) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      return best;
    };

    const onMove = (event) => {
      const i = nearest(event);
      if (i !== live.current.hover) {
        live.current.hover = i;
        canvas.style.cursor = i >= 0 ? 'pointer' : 'crosshair';
        kick();
      }
    };
    const onLeave = () => {
      live.current.hover = -1;
      kick();
    };
    const onClick = (event) => {
      const i = nearest(event);
      if (i >= 0) live.current.onOpen(points[i].target);
    };

    // Redraw at once on a theme change, so the view transition captures the new colours.
    const onTheme = () => {
      readPalette();
      cancelAnimationFrame(raf);
      draw(performance.now());
    };
    readPalette();
    window.addEventListener('themechange', onTheme);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(canvas);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('themechange', onTheme);
    };
  }, [corpus, reduced]);

  useEffect(() => {
    live.current.kick?.();
  }, [result]);

  return <canvas ref={canvasRef} className="corpus-map" aria-hidden="true" />;
}
