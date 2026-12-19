import { Link } from 'react-router';
import { UserRound } from 'lucide-react';
import { Brand } from './Brand';

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="Nimantran Studio home">
          <Brand />
        </Link>
        <Link to="/account" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-ink/6 hover:text-ink">
          <UserRound className="size-4" aria-hidden /> Account
        </Link>
      </div>
    </header>
  );
}
