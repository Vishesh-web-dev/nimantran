export function Brand({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#e3920b" />
        <path d="M16 6c3 4 7 6 7 11a7 7 0 0 1-14 0c0-5 4-7 7-11z" fill="#1d1c1a" />
      </svg>
      <span className="font-display text-xl">Nimantran <span className="text-muted">Studio</span></span>
    </span>
  );
}
