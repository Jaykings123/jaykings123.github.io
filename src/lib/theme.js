import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

// Three themes. Light and dark follow the system until someone picks;
// blue is only ever chosen by hand. index.html sets the first one before paint.

export const THEMES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'blue', label: 'Blue' },
];

const CHROME = { light: '#F4F4EE', dark: '#161718', blue: '#1F2BFF' };
const EVENT = 'themechange';
const root = document.documentElement;

export const currentTheme = () => root.dataset.theme || 'light';

function subscribe(callback) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export function useTheme() {
  return useSyncExternalStore(subscribe, currentTheme);
}

// Canvases read their colours from CSS, as "r g b" triplets.
export function themeColor(name) {
  return getComputedStyle(root).getPropertyValue(name).trim();
}

function apply(next) {
  root.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CHROME[next]);
  document.querySelector('link[rel="icon"]')?.setAttribute('href', `/favicon-${next}.svg`);
  // Listeners redraw synchronously, so the new snapshot already has the new colours.
  flushSync(() => window.dispatchEvent(new CustomEvent(EVENT, { detail: next })));
}

// Switch theme. With View Transitions the new theme grows as a circle from `origin`.
export function setTheme(next, origin) {
  if (next === currentTheme()) return;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced) {
    root.classList.add('theme-instant');
    apply(next);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-instant')));
    return;
  }
  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 80;
  const y = rect ? rect.top + rect.height / 2 : 32;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(() => apply(next));
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
}

export function cycleTheme(origin) {
  const ids = THEMES.map((t) => t.id);
  setTheme(ids[(ids.indexOf(currentTheme()) + 1) % ids.length], origin);
}

// Follow the system's light or dark setting until a theme has been picked.
export function followSystem() {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    let stored = null;
    try {
      stored = localStorage.getItem('theme');
    } catch {
      stored = null;
    }
    if (!stored) apply(media.matches ? 'dark' : 'light');
  };
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

// The shortcuts dialog listens for this, so a button anywhere can open it.
export const openShortcuts = () => window.dispatchEvent(new Event('shortcuts:open'));
