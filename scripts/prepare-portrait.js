// Run (await import('/scripts/prepare-portrait.js')).download() in the Vite
// dev console to regenerate src/lib/thread/jay.bin when the photo changes.
import { outline, portraitUrl } from '../src/lib/pointShapes.js';
import { SIZE, fit, targetFromImage } from '../src/lib/thread/fit.js';

export async function download() {
  const img = new Image();
  img.src = portraitUrl;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const parts = [];
  for (const inverted of [false, true]) {
    ctx.save();
    ctx.fillStyle = inverted ? '#666' : '#979797';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.scale(SIZE / 772, SIZE / 772);
    ctx.translate(-63, -278);
    ctx.clip(new Path2D(outline));
    ctx.drawImage(img, 0, 0);
    ctx.restore();
    const pixels = ctx.getImageData(0, 0, SIZE, SIZE).data;
    const target = targetFromImage(pixels, inverted, inverted ? 1.12 : 1.18, inverted ? 1.1 : 1, 0.365);
    const { route, errors } = fit(target, { ink: 0.046, trials: 224 });
    // Two bytes per vertex (x, y), then one loss sample every 64 segments.
    const bytes = new Uint8Array(route.length * 2);
    route.forEach((pin, i) => {
      bytes[2 * i] = pin % SIZE;
      bytes[2 * i + 1] = pin >> 8;
    });
    parts.push(bytes, errors.filter((_, i) => i % 64 === 0));
  }
  const link = document.createElement('a');
  link.download = 'jay.bin';
  link.href = URL.createObjectURL(new Blob(parts));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
