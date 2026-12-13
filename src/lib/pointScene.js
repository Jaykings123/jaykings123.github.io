import { portraitPoints, portraitUrl, projectPoints } from './pointShapes';
import { currentTheme, themeColor } from './theme';

const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => v * v * (3 - 2 * v);

// Animate only the entrance, a change of shape or a pointer interaction.
// Keep the last interpolated positions so rapid selections never jump.
export function createPointScene(canvas, reduced) {
  const ctx = canvas.getContext('2d');
  const image = new Image();
  const models = new Map();
  const pointer = { x: 0, y: 0, strength: 0, inside: false };
  let ink, size, start, selected;
  let frame = 0;
  let visible = false;
  let ready = false;
  let startOnView = false;
  let from = [];
  let to = [];
  let current = [];
  const scatter = [];
  let pitch = 0;
  let yaw = 0;

  function request() {
    if (visible && !frame && to.length) frame = requestAnimationFrame(draw);
  }

  function select(id, instant = false) {
    selected = id;
    if (!id && !ready) {
      if (!image.src) image.src = portraitUrl;
      return;
    }
    if (!models.has(id)) {
      models.set(id, id ? projectPoints(id) : portraitPoints(image, currentTheme() !== 'light'));
    }
    from = current;
    to = models.get(id);
    const count = Math.max(from.length, to.length);
    current = Array.from({ length: count }, (_, i) => from[i]?.slice() ?? [0, 0, 0, 0]);
    while (scatter.length < count) {
      scatter.push([Math.random() - 0.5, Math.random() - 0.5, Math.random()]);
    }
    startOnView = !instant && !reduced && !visible;
    start = instant || reduced ? -Infinity : performance.now();
    request();
  }

  function draw(now) {
    frame = 0;
    if (!size || !to.length) return;
    const portrait = !selected;
    const progress = (now - start) / (from.length ? 730 : 1250);
    const moving = progress < 1;
    const target = pointer.inside && !reduced ? 1 : 0;
    const tiltX = portrait ? 0 : pointer.x * target;
    const tiltY = portrait ? 0 : pointer.y * target;
    yaw += (tiltX - yaw) * 0.115;
    pitch += (tiltY - pitch) * 0.115;
    pointer.strength += (target - pointer.strength) * 0.16;
    const turn = moving ? Math.sin(clamp(progress) * Math.PI) * 0.47 : 0;
    const breeze = portrait && !reduced ? clamp(1 - (now - start - 800) / 2800) : 0;
    const cy = Math.cos(yaw + turn);
    const sy = Math.sin(yaw + turn);
    const cx = Math.cos(pitch);
    const sx = Math.sin(pitch);
    const unit = size / 220;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ink;
    if (!moving) current = to;
    for (let i = 0; i < current.length; i++) {
      let [x, y, z, diameter, drift] = to[i % to.length];
      const [dx, dy, delay] = scatter[i];
      if (moving) {
        const t = smooth(clamp((progress - delay * 0.24) / 0.76));
        const p = from[i] || (from.length ? from[i % from.length] : null);
        const arc = t * (1 - t) * 4;
        x += ((p ? p[0] : dx * 1.35) - x) * (1 - t) + dy * arc * 0.28;
        y += ((p ? p[1] : dy * 0.93) - y) * (1 - t) - dx * arc * 0.28;
        z += ((p ? p[2] : dx) - z) * (1 - t);
        diameter = (from[i]?.[3] || 0) * (1 - t) + (to[i] ? diameter : 0) * t;
        current[i][0] = x;
        current[i][1] = y;
        current[i][2] = z;
        current[i][3] = diameter;
      }
      if (breeze && drift > 0.002) {
        const wave = (now - start) * 0.0035 + y * 14 + delay;
        x += drift * breeze * 0.28 * Math.sin(wave);
        y += drift * breeze * 0.13 * Math.cos(wave);
      }

      // Perspective and distance shading for the three-dimensional surfaces.
      const depth = z * cy - x * sy;
      const distance = depth * cx + y * sx;
      const scale = 1 / (1 - distance * 0.41);
      x = (x * cy + z * sy) * scale;
      y = (y * cx - depth * sx) * scale;
      diameter *= scale * (1 + distance * 0.85);

      // Part the print around the pointer. Small variations in the displacement
      // break the regular screen into individual specks at the tip.
      if (pointer.strength > 0.001) {
        const u = x - pointer.x;
        const v = y - pointer.y;
        const falloff = 1 - (u * u + v * v) / 0.023;
        if (falloff > 0) {
          const push = falloff ** 3 * pointer.strength;
          x += (u * 0.76 + dx * 0.12) * push;
          y += (v * 0.76 + dy * 0.12) * push;
        }
      }
      const d = diameter * unit;
      if (d < 0.3) continue;
      ctx.fillRect(canvas.width / 2 + x * size - d / 2, canvas.height / 2 + y * size - d / 2, d, d);
    }
    if (moving || breeze || Math.abs(target - pointer.strength) + Math.abs(tiltX - yaw) + Math.abs(tiltY - pitch) > 0.001) request();
  }

  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    size = Math.min(canvas.width * 0.98, canvas.height * 1.05);
    request();
  }

  function theme() {
    ink = `rgb(${themeColor('--c-accent')})`;
    models.delete(null);
    if (!selected && ready) select(null, true);
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  function move(event) {
    if (reduced || event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left - rect.width / 2) * canvas.width / (size * rect.width);
    pointer.y = (event.clientY - rect.top - rect.height / 2) * canvas.height / (size * rect.height);
    pointer.inside = true;
    request();
  }
  function leave() {
    pointer.inside = false;
    request();
  }

  const resizeObserver = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && startOnView) {
      startOnView = false;
      start = performance.now();
    }
    request();
  });
  resizeObserver.observe(canvas);
  observer.observe(canvas);
  window.addEventListener('themechange', theme);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  theme();
  image.onload = () => {
    ready = true;
    if (!selected) select(null);
  };
  image.onerror = () => {
    if (!selected) select('agent-harness', true);
  };

  return {
    select,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      image.onload = image.onerror = null;
      window.removeEventListener('themechange', theme);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
    },
  };
}
