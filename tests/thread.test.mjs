import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fit, SIZE, STEPS, targetFromImage } from '../src/lib/thread/fit.js';

test('the fitted path is reproducible and its error matches an independent rasterization', () => {
  const photo = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let i = 0; i < photo.length; i += 4) {
    const value = i / 4 % SIZE;
    photo.set([value, value, value, 255], i);
  }
  const target = targetFromImage(photo, false);
  const options = { steps: 500, ink: 0.04 };
  const { route, errors } = fit(target, options);
  assert.deepEqual(route, fit(target, options).route);
  assert.equal(route.length, options.steps + 1);
  assert.ok(errors.at(-1) < errors[0]);

  const residual = Float64Array.from(target);
  for (let i = 1; i < route.length; i++) {
    const x = route[i - 1] % SIZE, y = route[i - 1] >> 8;
    const dx = route[i] % SIZE - x, dy = (route[i] >> 8) - y;
    const n = Math.max(Math.abs(dx), Math.abs(dy));
    assert.ok(n >= 3);
    for (let k = 0; k < n; k++) {
      const px = Math.round(x + k * (dx / n)), py = Math.round(y + k * (dy / n));
      residual[px + SIZE * py] -= options.ink * Math.hypot(dx, dy) / n;
    }
  }
  const loss = residual.reduce((sum, value) => sum + value * value, 0);
  assert.ok(Math.abs(loss - errors.at(-1)) / loss < 1e-6);
});

test('both saved portraits have complete paths, a matching tail and a falling loss curve', async () => {
  const bytes = await readFile(new URL('../src/lib/thread/jay.bin', import.meta.url));
  const vertexBytes = (STEPS + 1) * 2;
  const length = vertexBytes + (STEPS / 64 + 1) * 4;
  assert.equal(bytes.length, 2 * length);
  for (const offset of [0, length]) {
    assert.equal(bytes[offset], 7);
    assert.equal(bytes[offset + 1], 88);
    for (let i = 2; i < vertexBytes; i += 2) {
      const pos = offset + i;
      assert.notEqual(bytes.readUInt16LE(pos), bytes.readUInt16LE(pos - 2));
      assert.ok(Math.hypot(bytes[pos] - 127.5, bytes[pos + 1] - 127.5) <= 127.5);
    }
    const start = bytes.readFloatLE(offset + vertexBytes);
    const end = bytes.readFloatLE(offset + length - 4);
    assert.ok(end > 0 && end < start * 0.1);
  }
});
