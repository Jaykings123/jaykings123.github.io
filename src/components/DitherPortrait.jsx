import { useEffect, useRef, useState } from 'react';
import { themeColor } from '../lib/theme';

// The portrait is drawn as an 8×8 ordered (Bayer) dither in two colours.
// The print dissolves in little tiles, exposing the full-colour photograph.

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17,
  57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];
const triplet = (name, fallback) => {
  const parts = themeColor(name).split(/\s+/).map(Number);
  return parts.length === 3 && parts.every((n) => Number.isFinite(n)) ? parts : fallback;
};

function makePrint(canvas, img) {
  const cols = 168;
  const rows = Math.round(cols * 1.25);
  const DARK = triplet('--c-dither-dark', [22, 23, 24]);
  const LIGHT = triplet('--c-dither-light', [226, 226, 221]);
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // Cover-crop the photo into a 4:5 frame, biased towards the face.
  const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, (cols - dw) / 2, (rows - dh) * 0.3, dw, dh);
  const data = ctx.getImageData(0, 0, cols, rows);
  const px = data.data;
  const n = cols * rows;
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i += 1) lum[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;

  // Auto-levels: stretch the 3rd to 97th percentile to the full range.
  const sorted = Float32Array.from(lum).sort();
  const lo = sorted[Math.floor(n * 0.03)];
  const hi = sorted[Math.floor(n * 0.97)];
  const span = Math.max(0.05, hi - lo);

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const k = y * cols + x;
      // A light unsharp mask keeps eyes and glasses readable at low resolution.
      let sum = 0;
      let count = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const yy = y + dy;
          const xx = x + dx;
          if (yy >= 0 && yy < rows && xx >= 0 && xx < cols) {
            sum += lum[yy * cols + xx];
            count += 1;
          }
        }
      }
      let l = lum[k] + 0.8 * (lum[k] - sum / count);
      l = Math.min(1, Math.max(0, (l - lo) / span)) ** 0.8;
      const on = l > (BAYER[(y % 8) * 8 + (x % 8)] + 0.5) / 64;
      const c = on ? LIGHT : DARK;
      const i = k * 4;
      px[i] = c[0];
      px[i + 1] = c[1];
      px[i + 2] = c[2];
      px[i + 3] = 255;
    }
  }
  return data;
}

function paint(canvas, data, fraction) {
  if (!data) return;
  const ctx = canvas.getContext('2d');
  if (fraction === 1) {
    ctx.clearRect(0, 0, data.width, data.height);
    return;
  }
  ctx.putImageData(data, 0, 0);
  if (!fraction) return;
  for (let y = 0; y < data.height; y += 6) {
    for (let x = 0; x < data.width; x += 6) {
      const noise = Math.sin(x * 7 + y * 13) * 43758.5453;
      const distance = Math.hypot(x - data.width / 2, y - data.height / 2) / Math.hypot(data.width / 2, data.height / 2);
      if (0.65 * distance + 0.35 * (noise - Math.floor(noise)) < fraction) ctx.clearRect(x, y, 6, 6);
    }
  }
}

export default function DitherPortrait({ src, alt, reduced }) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const print = useRef(null);
  const progress = useRef(0);
  const [photo, setPhoto] = useState(reduced);

  useEffect(() => {
    const img = imageRef.current;
    const draw = () => {
      if (!img.naturalWidth) return;
      print.current = makePrint(canvasRef.current, img);
      paint(canvasRef.current, print.current, progress.current);
    };
    if (img.complete) draw();
    else img.addEventListener('load', draw, { once: true });
    window.addEventListener('themechange', draw);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setPhoto(true);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(img);
    return () => {
      img.removeEventListener('load', draw);
      window.removeEventListener('themechange', draw);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const start = performance.now();
    const initial = progress.current;
    const end = photo ? 1 : 0;
    let frame;
    const update = (now) => {
      const t = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / 850));
      progress.current = initial + (end - initial) * t;
      paint(canvasRef.current, print.current, progress.current);
      if (t < 1 && initial !== end) frame = requestAnimationFrame(update);
    };
    update(start);
    return () => cancelAnimationFrame(frame);
  }, [photo, reduced]);

  return (
    <figure className="portrait">
      <img ref={imageRef} src={src} alt={alt} width="900" height="1151" decoding="async" />
      <canvas ref={canvasRef} aria-hidden="true" />
      <button type="button" className="portrait-toggle" onClick={() => setPhoto((value) => !value)}>
        <span>{photo ? 'Show pixels' : 'Show photo'}</span>
      </button>
    </figure>
  );
}
