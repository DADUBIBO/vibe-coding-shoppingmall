const Motif = () => (
  <svg viewBox="0 0 180 180" fill="none" aria-hidden="true">
    <rect x="22" y="22" width="136" height="136" stroke="currentColor" strokeWidth="5" />
    <rect x="31" y="31" width="118" height="118" stroke="#e7be6a" strokeWidth="2" />
    <path
      d="M45 40c14 8 28 4 36-9M40 45c9 13 5 26-8 35M135 40c-14 8-28 4-36-9M140 45c-9 13-5 26 8 35M45 140c14-8 28-4 36 9M40 135c9-13 5-26-8-35M135 140c-14-8 28-4-36 9M140 135c-9-13-5-26 8-35"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="3"
    />
    <path
      d="M90 90c-28-5-43-26-43-47 30 3 53 20 57 46M90 90c5-28 26-43 47-43-3 30-20 53-46 57M90 90c28 5 43 26 43 47-30-3-53-20-57-46M90 90c-5 28-26 43-47 43 3-30 20-53 46-57"
      fill="currentColor"
      opacity="0.82"
    />
    <circle cx="90" cy="90" r="18" stroke="#f2d084" strokeWidth="4" />
    <path d="M80 90c8-12 20-12 28 0-8 12-20 12-28 0Z" fill="#f2d084" opacity="0.72" />
  </svg>
);

function BrandMotifs() {
  return (
    <div className="brand-pattern-field" aria-hidden="true">
      <div className="photo-motif">
        <Motif />
      </div>
      <div className="photo-motif">
        <Motif />
      </div>
      <div className="photo-motif">
        <Motif />
      </div>
      <div className="photo-motif">
        <Motif />
      </div>
    </div>
  );
}

export default BrandMotifs;
