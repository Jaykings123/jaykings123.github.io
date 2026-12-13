import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { themeColor, useTheme } from '../lib/theme';
import { draw, invertedPortrait, portrait, saveDrawing } from '../lib/thread/drawing';
import { SIZE } from '../lib/thread/fit';
import ThreadTail from './ThreadTail';
import './thread.css';

const count = new Intl.NumberFormat('en-US');
const accent = () => 'rgb(' + themeColor('--c-accent') + ')';

function Drawing({ drawing, step, label }) {
  const canvas = useRef(null);
  const last = useRef({});
  const lens = useRef(null);
  const theme = useTheme();
  useLayoutEffect(() => {
    const prev = last.current;
    const advance = prev.theme === theme && prev.drawing === drawing && prev.step <= step;
    draw(canvas.current, drawing.route, advance ? prev.step : 0, step, accent());
    last.current = { theme, drawing, step };
  }, [drawing, step, theme]);
  useEffect(() => {
    const paper = canvas.current;
    const zoom = lens.current;
    let frame;
    function hide() {
      cancelAnimationFrame(frame);
      zoom.hidden = true;
    }
    function magnify(e) {
      if (e.pointerType === 'touch' && !paper.closest('.studio-print')) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = paper.getBoundingClientRect();
        const left = e.clientX - box.left, top = e.clientY - box.top;
        const side = 25;
        const x = left / box.width * SIZE - side / 2;
        const y = top / box.height * SIZE - side / 2;
        draw(zoom, drawing.route, 0, last.current.step, accent(), { x, y, side });
        zoom.style.transform = 'translate(' + left + 'px, ' + top + 'px) translate(-50%, -50%)';
        zoom.hidden = false;
      });
    }
    paper.addEventListener('pointermove', magnify);
    paper.addEventListener('pointerdown', magnify);
    paper.addEventListener('pointerleave', hide);
    paper.addEventListener('pointercancel', hide);
    return () => {
      hide();
      paper.removeEventListener('pointermove', magnify);
      paper.removeEventListener('pointerdown', magnify);
      paper.removeEventListener('pointerleave', hide);
      paper.removeEventListener('pointercancel', hide);
    };
  }, [drawing, theme]);

  return (
    <>
      <canvas width="1024" height="1024" ref={canvas} role="img" aria-label={label} />
      <canvas width="420" height="420" ref={lens} className="thread-lens" aria-hidden="true" hidden />
    </>
  );
}

function usePlayback(total, auto, duration) {
  const [step, setStep] = useState(auto ? 0 : total);
  const [playing, setPlaying] = useState(auto);
  const start = useRef(0);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finish = () => {
      if (media.matches) {
        setPlaying(false);
        setStep(total);
      }
    };
    media.addEventListener('change', finish);
    return () => media.removeEventListener('change', finish);
  }, [total]);

  useEffect(() => {
    if (!playing) return;
    let frame;
    const began = performance.now();
    const tick = (now) => {
      const next = start.current + Math.round(total * Math.max(0, now - began) / duration);
      setStep(Math.min(total, next));
      if (next < total) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, playing, total]);

  function toggle() {
    start.current = step === total ? 0 : step;
    setPlaying(!playing);
  }
  function seek(next) {
    setPlaying(false);
    setStep(next);
  }
  return { step, playing, toggle, seek, total };
}

function Transport({ player: { step, playing, toggle, total } }) {
  const label = playing ? 'Pause drawing' : step === total ? 'Replay drawing' : 'Play drawing';
  return (
    <button className="thread-play" type="button" title={label} aria-label={label} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        {playing ? <path d="M6 5h4v14H6zm8 0h4v14h-4z" /> : step < total ? <path d="M7 4 20 12 7 20Z" /> :
          <path d="M4 10a8.2 8.2 0 1 1 .7 6M4 4v6h6" fill="none" stroke="currentColor" strokeWidth="1.8" />}
      </svg>
    </button>
  );
}

function LossCurve({ errors, player, loss }) {
  const { step, seek, total } = player;
  const ratio = step / total;
  const points = Array.from({ length: 101 }, (_, i) => {
    const loss = errors[Math.round(i / 100 * (errors.length - 1))];
    return [i * 4, 5 + 49 * (1 - loss / errors[0])].join(',');
  }).join(' ');
  return (
    <div className="thread-timeline">
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>
      <input type="range" min="0" max={total} step="1" value={step} aria-label="Strokes drawn"
        aria-valuetext={count.format(step) + ' of ' + count.format(total) + ' strokes'}
        onChange={(e) => seek(e.target.valueAsNumber)} />
      <span className="thread-marker" style={{ left: ratio * 100 + '%', '--loss-point': ((5 + 49 * (1 - loss)) / 60 * 100) + '%' }} />
    </div>
  );
}

function StudioDrawing({ drawing, custom, reduced, busy }) {
  const player = usePlayback(drawing.route.length - 1, custom && !reduced, 4400);
  const { step, total } = player;
  const { errors } = drawing;
  const sample = step / total * (errors.length - 1);
  const i = Math.floor(sample);
  const loss = (errors[i] + (sample - i) * ((errors[i + 1] ?? errors[i]) - errors[i])) / errors[0];
  return (
    <>
      <div className="studio-print">
        <Drawing step={step} drawing={drawing} label={custom ? 'Your drawing' : 'Jay Viramgami drawn in one line'} />
      </div>
      <div className="studio-scrub">
        <div className="studio-values">
          <span>{count.format(step)} strokes</span>
          <span>Error left {(loss * 100).toFixed(1)}%</span>
        </div>
        <div className="studio-track">
          <Transport player={player} />
          <LossCurve player={player} errors={drawing.errors} loss={loss} />
        </div>
      </div>
      <button className="button button-line studio-download" type="button" disabled={!step || busy}
        onClick={() => saveDrawing(drawing.route, step, accent(), 'rgb(' + themeColor('--c-bg') + ')')}>
        Save SVG <span aria-hidden="true">↓</span>
      </button>
    </>
  );
}

async function photoPixels(file) {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, SIZE, SIZE);
    return ctx.getImageData(0, 0, SIZE, SIZE).data;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

function Studio({ drawing, reduced, close }) {
  const input = useRef(null);
  const job = useRef(null);
  const workerId = useRef(0);
  const [custom, setCustom] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inverted = useTheme() !== 'light';

  useEffect(() => () => job.current?.terminate(), []);

  async function choose(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
      setError('Choose a JPEG, PNG or WebP up to 20 MB.');
      return;
    }
    setBusy(true);
    setError('');
    const fail = () => {
      job.current?.terminate();
      setBusy(false);
      setError('Couldn’t draw this image. Try a different photo with more contrast.');
    };
    try {
      const pixels = await photoPixels(file);
      if (!input.current) return;
      const worker = new Worker(new URL('../lib/thread/worker.js', import.meta.url), { type: 'module' });
      job.current = worker;
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        worker.terminate();
        if (!data.errors[0] || data.errors.at(-1) >= data.errors[0]) return fail();
        setCustom({ ...data, key: workerId.current++ });
        setBusy(false);
      };
      worker.postMessage({ pixels, inverted }, [pixels.buffer]);
    } catch {
      fail();
    }
  }

  return (
    <div className="studio-content">
      <button className="search-close studio-close" type="button" aria-label="Close drawing studio" onClick={close}>×</button>
      <div className="studio-story">
        <h2 id="studio-title">One line.</h2>
        <p>How do you draw a face without lifting the pen?</p>
        <p>At every turn, my algorithm tries dozens of strokes to match the shading in a photo. Drag the curve to rewind and see the error change.</p>
      </div>
      <StudioDrawing key={custom?.key ?? 'jay'} drawing={custom || drawing} custom={!!custom} reduced={reduced} busy={busy} />
      <input type="file" ref={input} accept="image/jpeg,image/webp,image/png" hidden onChange={choose} />
      <button type="button" className="button button-accent studio-choose" onClick={() => input.current.click()} disabled={busy}>
        {busy ? 'Drawing…' : custom ? 'Change photo' : 'Choose photo'}
      </button>
      <div className="studio-note">
        <p role="status">{busy ? 'Finding strokes on this device…' : error || 'Use a centred photo. It stays on this device.'}</p>
        {custom && !busy && <button type="button" onClick={() => { setCustom(null); setError(''); }}>Restore Jay’s portrait</button>}
      </div>
    </div>
  );
}

export default function ThreadPortrait({ reduced }) {
  const drawing = useTheme() === 'light' ? portrait : invertedPortrait;
  const player = usePlayback(drawing.route.length - 1, !reduced, 2350);
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);

  function show() {
    player.seek(player.total);
    setOpen(true);
  }

  useLayoutEffect(() => {
    if (open) dialog.current.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className="art-canvas thread-canvas" onClick={show} aria-haspopup="dialog" aria-label="Explore the one-line portrait">
        <Drawing step={player.step} drawing={drawing} label="Jay Viramgami drawn in one continuous line" />
        <ThreadTail reduced={reduced} />
      </button>
      <div className="thread-caption">
        <Transport player={player} />
        <span><span className="thread-prefix">One line, </span><span className="thread-count">{count.format(player.step)}</span> strokes</span>
        <button className="thread-try" type="button" aria-haspopup="dialog" onClick={show}>Make yours <span aria-hidden="true">↗</span></button>
      </div>
      <dialog ref={dialog} className="thread-studio" aria-labelledby="studio-title" onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
        {open && <Studio drawing={drawing} reduced={reduced} close={() => dialog.current.close()} />}
      </dialog>
    </>
  );
}
