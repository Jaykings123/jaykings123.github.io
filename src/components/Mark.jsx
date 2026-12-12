// A J at the narrowest width and a V at the widest: the same width axis the
// hero name plays with. Hovering the wordmark makes them trade widths.
// public/favicon-*.svg are this mark outlined from the same font instances.
export default function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <span className="mark-j">J</span>
      <span className="mark-v">V</span>
    </span>
  );
}
