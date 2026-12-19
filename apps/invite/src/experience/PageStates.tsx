export function PageLoader({ label = 'Opening your invitation' }: { label?: string }) {
  return (
    <div className="page-loader" role="status" aria-label={label}>
      <svg viewBox="0 0 64 64" aria-hidden>
        <defs>
          <radialGradient id="pl-flame" cx=".5" cy=".75" r=".6">
            <stop offset="0" stopColor="#fffbe6" />
            <stop offset=".4" stopColor="#ffd34d" />
            <stop offset="1" stopColor="#ff7a00" />
          </radialGradient>
        </defs>
        <path className="flame" d="M32 6c5 8 7 12 7 17a7 7 0 0 1-14 0c0-5 2-9 7-17z" fill="url(#pl-flame)" />
        <path d="M6 38c4 12 14 17 26 17s22-5 26-17c-8 3-17 4-26 4S14 41 6 38z" fill="#b8501f" />
        <path d="M6 38c8 3 17 4 26 4s18-1 26-4c-6-3-15-4-26-4S12 35 6 38z" fill="#d9772f" />
      </svg>
    </div>
  );
}

export function PageMessage({ title, text, action }: { title: string; text: string; action?: { href: string; label: string } }) {
  return (
    <main className="page-msg">
      <div>
        <h1>{title}</h1>
        <p>{text}</p>
        {action && <a href={action.href}>{action.label}</a>}
      </div>
    </main>
  );
}
