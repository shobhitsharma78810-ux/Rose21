'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get('next') || '/';
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email'));
    const password = String(f.get('password'));
    const supabase = createClient();

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { data: { full_name: String(f.get('name')) } },
      });
      if (error) setError(error.message);
      else if (!data.session) setInfo('Check your email and click the confirmation link, then sign in.');
      else { router.push(next); router.refresh(); }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else { router.push(next); router.refresh(); }
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-sm py-12">
      <h1 className="text-3xl font-semibold">{mode === 'signin' ? 'Sign in' : 'Create your account'}</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {mode === 'signup' && (
          <div><label htmlFor="name">Your name</label><input id="name" name="name" required autoComplete="name" /></div>
        )}
        <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
        <div><label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={6} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} /></div>
        {error && <p className="note-error" role="alert">{error}</p>}
        {info && <p className="border-l-4 border-stem bg-petal px-3 py-2 text-sm">{info}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
      </form>
      <button className="mt-4 text-sm text-bloom underline" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setInfo(''); }}>
        {mode === 'signin' ? 'New here? Create an account' : 'Already have an account? Sign in'}
      </button>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
