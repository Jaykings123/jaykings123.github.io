// Every point is a pixel in a 256 × 256 field. Its address fits in a uint16.
export const SIZE = 256;
export const STEPS = 12288;
const centre = (SIZE - 1) / 2;
const inside = (x, y) => (x - centre) ** 2 + (y - centre) ** 2 <= centre ** 2;

// A summed-area table lets us sharpen at two scales without a GPU or a filter API.
function localMean(gray) {
  const stride = SIZE + 1;
  const sums = new Float64Array(stride * stride);
  for (let y = 0; y < SIZE; y++) {
    let row = 0;
    for (let x = 0; x < SIZE; x++) {
      row += gray[y * SIZE + x];
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + row;
    }
  }
  return (x, y, r) => {
    const l = Math.max(0, x - r), t = Math.max(0, y - r);
    const b = Math.min(SIZE, y + r + 1), right = Math.min(SIZE, x + r + 1);
    return (sums[b * stride + right] - sums[t * stride + right] - sums[b * stride + l] + sums[t * stride + l]) /
      ((right - l) * (b - t));
  };
}

export function targetFromImage(rgba, inverted, contrast = 1, detail = 1, midtone) {
  const gray = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < gray.length; i++) {
    const j = 4 * i;
    gray[i] = (rgba[j] * 0.299 + rgba[j + 1] * 0.587 + rgba[j + 2] * 0.114) / 255;
  }
  const mean = localMean(gray);
  const middle = midtone ?? Math.max(0.27, Math.min(0.7, mean(128, 128, 61)));
  return gray.map((v, i) => {
    const x = i % SIZE, y = Math.floor(i / SIZE);
    if (!inside(x, y)) return 0;
    const tone = (v - middle) * contrast + 0.5 + detail * ((v - mean(x, y, 5)) + 0.65 * (v - mean(x, y, 18)));
    return Math.max(0, Math.min(1, inverted ? tone : 1 - tone)) ** 1.4;
  });
}

// Walk along the major axis. Each pixel is sampled exactly once and the end
// belongs to the next segment. The score and the final update use the same walk.
function trace(residual, start, end, deposit) {
  const x = start % SIZE, y = start >> 8;
  const dx = end % SIZE - x, dy = (end >> 8) - y;
  const n = Math.max(Math.abs(dx), Math.abs(dy));
  const vx = dx / n, vy = dy / n;
  let sum = 0;
  for (let k = 0; k < n; k++) {
    const i = Math.round(x + k * vx) + SIZE * Math.round(y + k * vy);
    sum += residual[i];
    if (deposit) residual[i] -= deposit;
  }
  return sum;
}

// A reproducible, stochastic greedy search. Each step tries both long chords
// and nearby points. Short strokes can pick out details such as the spectacles.
export function fit(target, { ink = 0.04, steps = STEPS, trials = 144 } = {}) {
  const residual = new Float64Array(target);
  const route = new Uint16Array(steps + 1);
  const errors = new Float32Array(steps + 1);
  const visited = new Int32Array(residual.length).fill(-100);
  let seed = 312;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let loss = residual.reduce((s, v) => s + v * v, 0);
  route[0] = 88 * SIZE + 7;
  errors[0] = loss;
  for (let i = 0; i < steps; i++) {
    const pin = route[i], x = pin % SIZE, y = pin >> 8;
    visited[pin] = i;
    let best, score = -Infinity, gain = 0, weight = 0;
    for (let c = 0; c < trials; c++) {
      const nearby = c < trials / 3;
      const tx = nearby ? x + Math.floor(random() * 45) - 22 : Math.floor(random() * SIZE);
      const ty = nearby ? y + Math.floor(random() * 45) - 22 : Math.floor(random() * SIZE);
      if (!inside(tx, ty)) continue;
      const next = ty * SIZE + tx;
      const dx = Math.abs(tx - x), dy = Math.abs(ty - y), n = Math.max(dx, dy);
      if (n < 3 || visited[next] > i - 32) continue;
      // For residual r, adding a thread of weight w saves r² - (r - w)².
      // Account for diagonal strokes covering more area per sampled pixel.
      const w = ink * Math.sqrt(dx * dx + dy * dy) / n;
      const reduction = 2 * w * trace(residual, pin, next, 0) - n * w * w;
      const value = reduction > 0 ? reduction / (1 + (dx * dx + dy * dy) / 1400) : reduction;
      if (value > score) {
        best = next;
        gain = reduction;
        weight = w;
        score = value;
      }
    }
    if (best === undefined) return { route: route.slice(0, i + 1), errors: errors.slice(0, i + 1) };
    trace(residual, pin, best, weight);
    route[i + 1] = best;
    loss -= gain;
    errors[i + 1] = loss;
  }
  return { route, errors };
}
