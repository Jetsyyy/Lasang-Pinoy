/** Eight-rayed sun mark, drawn as thin lines (a nod to the araw, not the flag). */
export function SunMark({ className }: { className?: string }) {
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <circle cx="20" cy="20" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      {rays.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 20 20)`}>
          <path d="M20 3.5v6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M17.6 5.2 20 10l2.4-4.8"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinejoin="round"
            opacity="0.55"
          />
        </g>
      ))}
    </svg>
  );
}
