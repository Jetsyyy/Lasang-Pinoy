export function BilaoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill="#E9D6B4" stroke="#A47148" strokeWidth="2" />
      <circle
        cx="18"
        cy="18"
        r="11"
        fill="none"
        stroke="#A47148"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <circle cx="18" cy="18" r="5" fill="#6B3FA0" />
    </svg>
  );
}
