// Three ranked bars: the shape of a search result list, which is also the site's mark.
export default function Mark({ size = 22 }) {
  return (
    <svg className="mark" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <rect width="32" height="32" rx="4" className="mark-ground" />
      <rect x="7" y="9" width="18" height="3" className="mark-top" />
      <rect x="7" y="15" width="13" height="3" className="mark-bar" />
      <rect x="7" y="21" width="8" height="3" className="mark-bar" opacity=".55" />
    </svg>
  );
}
