// A point is [x, y, z, diameter]. The portrait and each project use the same
// coordinate system so a point can travel continuously between two surfaces.
const TAU = 2 * Math.PI;
const { cos, sin } = Math;
export const portraitUrl = '/images/jay-portrait-2026.jpg';

// Outline in the original 900 × 1151 photograph. Sampling only the silhouette
// leaves the surrounding paper entirely transparent in every theme.
export const outline = `M293 579 Q291 530 292 488 Q297 451 313 435
  C326 421 358 382 402 369 Q442 340 505 357
  C561 370 580 410 614 457 Q621 470 614 478 Q613 518 596 591
  C626 583 610 631 596 664 Q586 695 562 687
  Q539 759 545 801 Q547 831 607 854 C652 864 778 940 818 977
  Q856 1002 868 1151 H33 Q48 1008 92 975 C188 920 278 863 324 857
  Q339 835 328 740 L307 675 C290 684 260 596 277 577 Q280 571 293 579 Z`;

export function portraitPoints(image, lightOnDark) {
  const cols = 220;
  const rows = 196;
  const step = 4;
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1 / step, 0, 0, 1 / step, -10 / step, -320 / step);
  ctx.clip(new Path2D(outline));
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, cols, rows).data;
  const tone = new Float32Array(cols * rows);
  for (let i = 0; i < tone.length; i++) {
    const j = i * 4;
    tone[i] = (pixels[j] * 0.3 + pixels[j + 1] * 0.59 + pixels[j + 2] * 0.11) / 204;
  }

  const points = [];
  for (let row = 1; row < rows - 1; row++) {
    let right = cols - 1;
    while (right && pixels[(row * cols + right) * 4 + 3] < 140) right--;
    for (let col = 1; col < cols - 1; col++) {
      const i = row * cols + col;
      if (pixels[i * 4 + 3] < 140) continue;
      const local = (tone[i - 1] + tone[i + 1] + tone[i - cols] + tone[i + cols]) / 4;
      const value = Math.max(0, Math.min(1, tone[i] * 2.9 - local * 1.9));
      const x = (col + 0.5 * (row % 2) - cols / 2) / cols;
      const y = (row - rows / 2) / cols;
      const fade = Math.max(0, (y - 0.22) * 4.6, (Math.abs(x) - 0.31) * 5);
      const ink = lightOnDark ? 0.22 + 0.92 * value : 1.09 * (1 - value) ** 1.08;
      // Break up the right edge and shoulders into a trail of loose pixels.
      const edge = Math.max(0, 1 - (right - col) / 19) ** 2;
      const wind = edge * (0.137 + 0.042 * sin(row * 0.22)) + fade * fade * 0.055;
      const seed = sin(i * 17.13) * 43758.5453;
      const drift = wind * (seed - Math.floor(seed)) ** 3;
      const weight = Math.max(0, 1 - fade ** 2) * Math.min(1, (0.5 - x - drift) * 16);
      points.push([x + drift - 0.011, y + drift * sin(i) * 0.47, 0, (ink + 0.18 * edge) * weight, drift]);
    }
  }
  return points;
}

// Sweep a tube around a trefoil. The tangent and its perpendiculars give
// every cross-section the same radius, even where the path doubles back.
function agentLoop(add) {
  for (let i = 0; i < 320; i++) {
    const t = TAU * i / 320;
    const r = 0.254 + 0.098 * cos(3 * t);
    const dr = -0.294 * sin(3 * t);
    const x = r * sin(2 * t);
    const y = -r * cos(2 * t);
    const dx = dr * sin(2 * t) - 2 * y;
    const dy = -dr * cos(2 * t) + 2 * x;
    const dz = 0.39 * cos(3 * t);
    const flat = Math.hypot(dx, dy);
    const length = Math.hypot(flat, dz);
    for (let j = 0; j < 44; j++) {
      const a = TAU * j / 44;
      const u = 0.091 * cos(a) / flat;
      const v = 0.091 * sin(a) / length;
      add(x + u * dy - v * dz * dx / flat, y - u * dx - v * dz * dy / flat + 0.045,
        0.13 * sin(3 * t) + v * flat, 0.85 + 0.42 * sin(a));
    }
  }
}

function database(add) {
  for (let layer = -1; layer <= 1; layer++) {
    for (let i = 0; i < 180; i++) {
      const a = TAU * i / 180;
      for (let j = 0; j <= 19; j++) {
        add(0.322 * cos(a), layer * 0.213 + (j - 9.5) * 0.008, 0.322 * sin(a),
          j === 0 || j === 19 ? 1.65 : 0.88 + 0.36 * sin(a + 0.8));
      }
    }
  }
  for (let ring = 1; ring < 31; ring++) {
    for (let i = 0; i < 5 * ring; i++) {
      const a = TAU * i / (5 * ring);
      add(ring * cos(a) * 0.0104, -0.289, ring * sin(a) * 0.0104, 0.95);
    }
  }
}

// Four boards, one per H200 in the inference server.
function compute(add) {
  for (let layer = 0; layer < 4; layer++) {
    const y = (layer - 1.5) * 0.147;
    for (let i = -25; i <= 25; i++) {
      for (let j = -25; j <= 25; j++) {
        const edge = Math.max(Math.abs(i), Math.abs(j));
        const chip = edge < 13 && i % 6 !== 0 && j % 6 !== 0;
        if (edge > 16 && edge < 24 && (i + j) % 2) continue;
        add(i * 0.011, y - (chip ? 0.024 : 0), j * 0.011, edge >= 24 || chip ? 1.55 : 0.72);
      }
      for (let j = 1; j <= 4; j++) {
        const h = y + j * 0.008;
        add(i * 0.011, h, 0.275, 1.18);
        add(-0.275, h, i * 0.011, 1.18);
      }
    }
  }
}

function gemstone(add) {
  const vertex = (i, radius, y) => [radius * cos(i * TAU / 10), y, radius * sin(i * TAU / 10)];
  function facet(a, b, c, weight) {
    for (let i = 0; i <= 24; i++) {
      for (let j = 0; j <= 24 - i; j++) {
        const k = 24 - i - j;
        const xyz = a.map((n, axis) => (n * i + b[axis] * j + c[axis] * k) / 24);
        add(...xyz, i * j * k === 0 ? 1.55 : weight);
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = vertex(i, 0.417, -0.1);
    const b = vertex(i + 1, 0.417, -0.1);
    const c = vertex(i + 0.5, 0.26, -0.285);
    facet(a, b, [0, 0.41, 0], i % 2 ? 1.25 : 0.68);
    facet(a, b, c, 0.79);
    facet(b, c, vertex(i + 1.5, 0.26, -0.285), 1.26);
  }
}

function weave(add) {
  for (let i = -60; i <= 60; i++) {
    for (let j = -55; j <= 55; j++) {
      const x = i * 0.0056;
      const z = j * 0.006;
      const y = 0.14 * sin(11 * x + 4 * z) + 0.085 * cos(12 * z - 6 * x);
      add(x, y, z, i % 8 === 0 || j % 8 === 0 ? 1.42 : 0.81);
    }
  }
}

function documents(add) {
  for (let sheet = -1; sheet <= 1; sheet++) {
    for (let i = -26; i <= 26; i++) {
      for (let j = -36; j <= 36; j++) {
        const border = Math.abs(i) === 26 || Math.abs(j) === 36;
        const line = Math.abs(i) < 20 && Math.abs(j) < 28 && Math.abs(j) % 6 < 2;
        const highlight = sheet === 1 && j > -10 && j < 4 && Math.abs(i) < 21;
        add(i * 0.0088 + sheet * 0.083, j * 0.0088 + sheet * 0.026, sheet * 0.12,
          border || highlight ? 1.56 : line ? 1.06 : 0.42);
      }
    }
  }
}

function ticket(add) {
  for (let x = -78; x <= 78; x++) {
    for (let y = -39; y <= 39; y++) {
      const edge = Math.min(78 - Math.abs(x), 39 - Math.abs(y));
      const cut = Math.hypot(x - 34, 39 - Math.abs(y));
      if (cut < 9 || (x === 34 && y % 6 < 4)) continue;
      const barcode = x > 45 && x < 69 && Math.abs(y) < 27 && (x * x) % 11 < 6;
      const a = Math.atan2(x + 22, -y);
      const star = Math.hypot(x + 22, y) < 18 + 6 * cos(5 * a);
      add(x * 0.00545, y * 0.00545, 0.072 * sin(x / 25), edge < 2 || cut < 11 || barcode || star ? 1.28 : 0.46);
    }
  }
}

const models = {
  'agent-harness': [agentLoop, -0.18, 0.13, -0.18],
  tallyask: [database, -0.39, 0, 0.13],
  'glm-inference': [compute, -0.41, 0.65, 0],
  'catalog-search': [gemstone, -0.29, 0.1, -0.21],
  loomai: [weave, -0.46, 0.42, -0.13],
  'rag-eval': [documents, -0.21, 0.56, 0.12],
  buztle: [ticket, 0.25, -0.19, -0.38],
};

export function projectPoints(id) {
  const [generate, pitch, yaw, roll] = models[id];
  const points = [];
  generate((x, y, z, d) => {
    const a = x * cos(yaw) + z * sin(yaw);
    const b = z * cos(yaw) - x * sin(yaw);
    const c = y * cos(pitch) + b * sin(pitch);
    points.push([a * cos(roll) - c * sin(roll), c * cos(roll) + a * sin(roll), b * cos(pitch) - y * sin(pitch), d]);
  });
  return points;
}
