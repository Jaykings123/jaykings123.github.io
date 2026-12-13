import { useCallback, useEffect, useState } from 'react';
import About from './components/About';
import Contact from './components/Contact';
import Experience from './components/Experience';
import Header from './components/Header';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Research from './components/Research';
import Shortcuts from './components/Shortcuts';
import { projects } from './data/portfolio';
import { followSystem } from './lib/theme';

function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setReduced(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export default function App() {
  const reduced = useReducedMotion();
  const [openId, setOpenId] = useState(() => {
    const fromHash = window.location.hash.match(/^#project-(.+)$/)?.[1];
    return projects.some((p) => p.id === fromHash) ? fromHash : projects[0].id;
  });

  // The page renders after load, so the browser's own jump to a #fragment misses.
  // Shared links such as /#research land in the right place this way.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const node = document.getElementById(id);
    if (node) requestAnimationFrame(() => node.scrollIntoView({ block: 'start' }));
  }, []);

  useEffect(() => followSystem(), []);

  // Search results and map points land here: a project opens its row, anything else scrolls to its section.
  const openTarget = useCallback(
    (target) => {
      const id = target.type === 'project' ? `project-${target.id}` : target.id;
      if (target.type === 'project') setOpenId(target.id);
      requestAnimationFrame(() => {
        const node = document.getElementById(id);
        if (!node) return;
        node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        const focusable = target.type === 'project' ? node.querySelector('button') : node.querySelector('h2');
        if (focusable) {
          if (focusable.tagName === 'H2') focusable.setAttribute('tabindex', '-1');
          focusable.focus({ preventScroll: true });
        }
      });
    },
    [reduced],
  );

  return (
    <>
      <a className="skip-link" href="#projects">
        Skip to projects
      </a>
      <Header reduced={reduced} onOpen={openTarget} />
      <main>
        <Hero onOpen={openTarget} reduced={reduced} />
        <Projects openId={openId} setOpenId={setOpenId} reduced={reduced} />
        <Research />
        <Experience />
        <About reduced={reduced} />
        <Contact reduced={reduced} />
      </main>
      <Shortcuts onJump={openTarget} />
    </>
  );
}
