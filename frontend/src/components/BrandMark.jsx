export function BrandMark() {
  // Chhota inline SVG brand icon, bina extra image request ke.
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 36 36" focusable="false">
        <circle className="brand-mark-orbit" cx="18" cy="18" r="15" />
        <path className="brand-mark-i" d="M8 11h5v19H8zm0-6h5v4H8z" />
        <path className="brand-mark-v" d="M16 11h4l3.5 12 3.5-12h4l-5.5 19h-4z" />
        <circle className="brand-mark-orbit-dot" cx="18" cy="3" r="1.5" />
      </svg>
    </span>
  );
}
