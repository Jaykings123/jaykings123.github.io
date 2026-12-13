import { SIZE, STEPS } from './fit';
import artwork from './jay.bin?url&inline';

// Precomputed with scripts/prepare-portrait.js. No image decoding or fitting
// on the critical path. The light and inverted drawings share a single file.
const packed = Uint8Array.from(atob(artwork.split(',')[1]), (char) => char.charCodeAt(0));
function readDrawing(offset) {
  const bytes = new DataView(packed.buffer, offset);
  const route = new Uint16Array(STEPS + 1);
  const errors = new Float32Array(STEPS / 64 + 1);
  for (let i = 0; i < route.length; i++) route[i] = bytes.getUint16(i * 2, true);
  for (let i = 0; i < errors.length; i++) errors[i] = bytes.getFloat32(route.byteLength + i * 4, true);
  return { route, errors };
}

export const portrait = readDrawing(0);
export const invertedPortrait = readDrawing(packed.byteLength / 2);

const width = 0.26;
const opacity = 0.32;

// Paint just the new section. Separate strokes accumulate ink at crossings,
// unlike a single translucent polyline, which paints each pixel only once.
export function draw(canvas, route, from, to, color, lens) {
  const ctx = canvas.getContext('2d');
  const { x = 0, y = 0, side = SIZE } = lens ?? {};
  const scale = canvas.width / side;
  ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  if (from === 0) ctx.clearRect(x, y, side, side);
  ctx.translate(0.5, 0.5);
  ctx.strokeStyle = color;
  ctx.globalAlpha = opacity;
  ctx.lineWidth = width;
  for (let i = from; i < to; i++) {
    const x0 = route[i] % SIZE, y0 = route[i] >> 8;
    const x1 = route[i + 1] % SIZE, y1 = route[i + 1] >> 8;
    // Only send strokes crossing the magnifier's field of view to the GPU.
    if (lens && (Math.max(x0, x1) < x - 1 || Math.min(x0, x1) > x + side ||
                 Math.max(y0, y1) < y - 1 || Math.min(y0, y1) > y + side)) continue;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
}

export function saveDrawing(route, count, color, paper) {
  const coords = (pin) => (pin % SIZE) + ' ' + (pin >> 8);
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1536" viewBox="0 0 256 256">',
    '<title>One continuous line, ' + count + ' strokes</title>',
    '<rect width="256" height="256" fill="' + paper + '"/>',
    '<g transform="translate(.5 .5)" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-opacity="' + opacity + '">',
  ];
  for (let i = 0; i < count; i++) {
    svg.push('<path d="M' + coords(route[i]) + 'L' + coords(route[i + 1]) + '"/>');
  }
  svg.push('</g></svg>');
  const link = document.createElement('a');
  link.download = 'one-line-' + count + '.svg';
  link.href = URL.createObjectURL(new Blob(svg, { type: 'image/svg+xml' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
