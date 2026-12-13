import { useEffect, useRef } from 'react';
import { cycleTheme } from '../lib/theme';

const JUMPS = [
  ['p', 'projects', 'Projects'],
  ['r', 'research', 'Research'],
  ['e', 'experience', 'Experience'],
  ['a', 'about', 'About'],
  ['c', 'contact', 'Contact'],
];

const typing = (target) => target.isContentEditable || target.matches('input:not([type="radio"]), textarea, select');

// Single-key shortcuts, for people who would rather not reach for the mouse.
export default function Shortcuts({ onJump }) {
  const dialog = useRef(null);

  useEffect(() => {
    const open = () => {
      if (!dialog.current.open) dialog.current.showModal();
    };
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target) || document.querySelector('dialog[open]:not(.shortcuts)')) return;
      if (event.key === '?') {
        event.preventDefault();
        if (dialog.current.open) dialog.current.close();
        else open();
        return;
      }
      if (dialog.current.open) return;
      const key = event.key.toLowerCase();
      if (key === 't') {
        cycleTheme(document.querySelector('.swatch:has(input:checked)'));
        return;
      }
      if (key === 'h') {
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return;
      }
      const jump = JUMPS.find(([k]) => k === key);
      if (jump) onJump({ type: 'anchor', id: jump[1] });
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('shortcuts:open', open);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('shortcuts:open', open);
    };
  }, [onJump]);

  return (
    <dialog
      ref={dialog}
      className="shortcuts"
      aria-labelledby="shortcuts-title"
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="shortcuts-inner">
        <div className="shortcuts-head">
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          <button type="button" className="shortcuts-close" onClick={() => dialog.current.close()}>
            Close
          </button>
        </div>
        <dl>
          <div>
            <dt>
              <kbd>/</kbd>
            </dt>
            <dd>Search the site</dd>
          </div>
          <div>
            <dt>
              <kbd>t</kbd>
            </dt>
            <dd>Next colour theme</dd>
          </div>
          {JUMPS.map(([key, , label]) => (
            <div key={key}>
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>Go to {label.toLowerCase()}</dd>
            </div>
          ))}
          <div>
            <dt>
              <kbd>h</kbd>
            </dt>
            <dd>Back to the top</dd>
          </div>
          <div>
            <dt>
              <kbd>?</kbd>
            </dt>
            <dd>Show or hide this list</dd>
          </div>
        </dl>
      </div>
    </dialog>
  );
}
