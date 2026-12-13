import { useEffect, useState } from 'react';
import { person } from '../data/portfolio';
import Mark from './Mark';
import Search from './Search';
import ThemeSwitch from './ThemeSwitch';

const sections = [
  ['projects', 'Projects'],
  ['research', 'Research'],
  ['experience', 'Experience'],
  ['about', 'About'],
  ['contact', 'Contact'],
];

export default function Header({ reduced, onOpen }) {
  const [active, setActive] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Clear at the top of the page, solid with a rule once the page moves.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id === 'top' ? null : entry.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    ['top', ...sections.map(([id]) => id)].forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    if (!menuOpen) return undefined;
    const onKey = (event) => event.key === 'Escape' && setMenuOpen(false);
    const onResize = () => window.innerWidth > 900 && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const tone = menuOpen || scrolled ? 'solid' : 'clear';

  return (
    <header className="site-header" data-tone={tone}>
      <div className="wrap header-inner">
        <a className="wordmark" href="#top" aria-label={`${person.name}, back to top`} onClick={() => setMenuOpen(false)}>
          <Mark />
          <span>{person.name}</span>
        </a>
        <nav className="nav" aria-label="Sections">
          <ul>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-tools">
          <Search reduced={reduced} onOpen={(target) => {
            setMenuOpen(false);
            onOpen(target);
          }} />
          <ThemeSwitch />
          <a className="header-resume" href={person.resume} target="_blank" rel="noreferrer">
            Résumé<span className="visually-hidden"> (PDF, opens in a new tab)</span>
          </a>
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      <div id="mobile-menu" className={`mobile-menu${menuOpen ? ' is-open' : ''}`} inert={!menuOpen}>
        <nav aria-label="Sections">
          <ul>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setMenuOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mobile-menu-foot">
          <a href={`mailto:${person.email}`}>{person.email}</a>
          <a href={person.resume} target="_blank" rel="noreferrer">
            Résumé (PDF)
          </a>
        </div>
      </div>
    </header>
  );
}
