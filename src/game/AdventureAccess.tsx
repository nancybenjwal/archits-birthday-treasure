import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

// A courtesy gate for this public static site, not server-side authentication.
const SECRET_DIGEST = 'c374e1d82f0d7511d94f0c0aca8ff2ce941296d907cd8e40f97e86f396638ca1';
const SESSION_KEY = 'pumba-access-v1';

export async function matchesAdventureSecret(secret: string): Promise<boolean> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  return digest === SECRET_DIGEST;
}

export function AdventureAccess({ publicEntry, children, onCancel }: { publicEntry: boolean; children: ReactNode; onCancel?: (() => void) | undefined }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try { setUnlocked(sessionStorage.getItem(SESSION_KEY) === SECRET_DIGEST); } catch { /* The current page can still unlock. */ }
    setReady(true);
  }, []);

  // Pages serves the same prerendered HTML for every query-string entry.
  if (!ready) return <div className="min-h-screen" />;
  if (publicEntry || unlocked) return children;

  return <main className="min-h-screen flex items-center justify-center p-6">
    <form className="w-full max-w-sm space-y-5" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      setBusy(true); setError('');
      try {
        if (await matchesAdventureSecret(secret)) {
          try { sessionStorage.setItem(SESSION_KEY, SECRET_DIGEST); } catch { /* Continue without saving access. */ }
          setSecret(''); setUnlocked(true);
        } else setError('That secret doesn’t match. Please try again.');
      } catch { setError('Unable to check the secret. Please reload and try again.'); }
      finally { setBusy(false); }
    }}>
      <h1 className="font-display text-gold text-3xl">A little secret 💙</h1>
      <label htmlFor="adventure-secret" className="block text-cream">Enter the secret to continue</label>
      <input id="adventure-secret" type="password" autoComplete="current-password" autoFocus
        className="w-full rounded-md border border-gold/50 bg-navy p-3 text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        value={secret} onChange={event => setSecret(event.target.value)} required
        aria-invalid={!!error} aria-describedby={error ? 'adventure-secret-error' : undefined} />
      {error && <p id="adventure-secret-error" role="alert" className="text-cream">{error}</p>}
      <Button type="submit" disabled={busy || !secret}>{busy ? 'Checking…' : 'Continue 💙'}</Button>
      {onCancel && <Button type="button" variant="secondary" className="ml-3" onClick={onCancel}>Back to Messages 💌</Button>}
    </form>
  </main>;
}
