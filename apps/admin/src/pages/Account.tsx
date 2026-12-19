import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage, tokenStore } from '../lib/api';
import { AppHeader } from '../components/AppHeader';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Input';
import { PageHeader } from '../components/ui/Section';

export function AccountPage() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ['me'], queryFn: api.me });
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.changePassword(cur, next);
      toast.success('Password changed');
      setCur('');
      setNext('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const signOut = async () => {
    try {
      await api.logout();
    } catch {
      /* already signed out */
    }
    tokenStore.clear();
    qc.clear();
    nav('/login', { replace: true });
  };

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <PageHeader title="Your account" description={me.data ? `Signed in as ${me.data.email}` : undefined} />
        <form onSubmit={change} className="space-y-4">
          <h2 className="font-display text-2xl">Change password</h2>
          <TextField label="Current password" type="password" autoComplete="current-password" required value={cur} onChange={(e) => setCur(e.target.value)} />
          <TextField label="New password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters." value={next} onChange={(e) => setNext(e.target.value)} />
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
          <Button type="submit" variant="primary" loading={busy}>Update password</Button>
        </form>
        <div className="mt-10 border-t border-line pt-8">
          <h2 className="font-display text-2xl">Sign out</h2>
          <p className="mb-4 mt-1 text-sm text-muted">You’ll need your email and password to come back.</p>
          <Button variant="secondary" onClick={signOut}>Sign out</Button>
        </div>
      </main>
    </>
  );
}
