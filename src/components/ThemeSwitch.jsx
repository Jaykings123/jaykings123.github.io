import { useId } from 'react';
import { setTheme, THEMES, useTheme } from '../lib/theme';

// Three swatches as a native radio group: one tab stop, arrow keys move between them.
export default function ThemeSwitch() {
  const theme = useTheme();
  const name = useId();
  return (
    <fieldset className="theme-switch">
      <legend className="visually-hidden">Colour theme</legend>
      {THEMES.map((t) => (
        <label key={t.id} className="swatch" data-swatch={t.id} title={`${t.label} theme`}>
          <input type="radio" name={name} value={t.id} checked={theme === t.id} onChange={(event) => setTheme(t.id, event.currentTarget.parentElement)} />
          <span className="visually-hidden">{t.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
