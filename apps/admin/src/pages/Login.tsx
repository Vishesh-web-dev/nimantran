import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { api, errorMessage, tokenStore } from '../lib/api';
import { Brand } from '../components/Brand';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Input';

export function LoginPage() {
  const nav = useNavigate();
  const loc = useLocation();
  const expired = Boolean((loc.state as { expired?: boolean } | null)?.expired);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (tokenStore.get() && !busy) return <Navigate to="/" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.login(email, password);
      tokenStore.set(res.token);
      nav('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-sm">
        <Brand className="mb-8" />
        <h1 className="font-display text-4xl leading-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-muted">Sign in to prepare invitations, send them and watch the replies arrive.</p>
        {expired ? (
          <p className="mt-4 rounded-control bg-accent-soft px-3 py-2 text-sm text-accent-deep" role="status">
            Your session ended. Please sign in again.
          </p>
        ) : null}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <TextField label="Email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}
          <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">
            Sign in
          </Button>
        </form>
      </div>
    </main>
  );
}
