import { BilaoTray, LeafLiner } from '../fiesta/Bilao';

/** The logo: a tiny bilao with a banana leaf and a scoop of ube. */
export function BilaoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <BilaoTray>
        <LeafLiner rotate={-12} />
        <circle cx="100" cy="100" r="34" fill="#6B3FA0" />
        <ellipse cx="90" cy="88" rx="14" ry="6" fill="#fff" fillOpacity="0.4" />
      </BilaoTray>
    </svg>
  );
}
