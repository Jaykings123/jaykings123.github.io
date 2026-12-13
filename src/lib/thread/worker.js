import { fit, targetFromImage } from './fit';

self.onmessage = ({ data: { pixels, inverted } }) => {
  const target = targetFromImage(pixels, inverted);
  // Match thread weight to the density of this particular photograph.
  const mean = target.reduce((sum, v) => sum + v, 0) / target.length;
  const ink = Math.max(0.018, Math.min(0.105, 0.012 + 0.138 * mean));
  const { route, errors } = fit(target, { ink });
  self.postMessage({ route, errors }, [route.buffer, errors.buffer]);
};
