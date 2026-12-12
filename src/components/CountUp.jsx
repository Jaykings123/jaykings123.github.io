import { useEffect, useRef } from 'react';

// Counts a stat up from zero when its project opens, keeping its format
// ("1,168.9", "215K", "405 GiB"). Values that are not numbers are shown as they are.
const NUMBER = /^([\d,]+(?:\.\d+)?)(.*)$/;

export default function CountUp({ value, active, reduced }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    const match = value.match(NUMBER);
    if (!match || !active || reduced) {
      node.textContent = value;
      return undefined;
    }
    const [, digits, suffix] = match;
    const target = Number.parseFloat(digits.replace(/,/g, ''));
    const decimals = digits.split('.')[1]?.length ?? 0;
    const format = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: digits.includes(','),
    });
    let raf = 0;
    const start = performance.now() + 250;
    node.textContent = format.format(0) + suffix;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1000));
      node.textContent = format.format(target * (1 - (1 - t) ** 3)) + suffix;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, value]);

  return (
    <span className="count">
      <span className="visually-hidden">{value}</span>
      <span className="count-size" aria-hidden="true">
        {value}
      </span>
      <span className="count-live" aria-hidden="true" ref={ref} />
    </span>
  );
}
