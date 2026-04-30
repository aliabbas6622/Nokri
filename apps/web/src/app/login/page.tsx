'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type AuthMode = 'sign-in' | 'sign-up';

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginShell />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const nextPath = searchParams.get('next') || '/dashboard';

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    const result =
      mode === 'sign-in'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo:
                typeof window !== 'undefined'
                  ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
                  : undefined,
            },
          });

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    if (mode === 'sign-up' && !result.data.session) {
      setMessage('Check your email to confirm your account.');
      return;
    }

    router.replace(nextPath);
    router.refresh();
  }

  const isDev = process.env.NODE_ENV === 'development';

  function handleDevBypass() {
    // Set a cookie that the middleware will read
    document.cookie = '__nokri_dev_bypass=true; path=/; max-age=86400';
    router.replace(nextPath);
  }

  return (
    <LoginShell>
        <div className="flex flex-col gap-2 mb-8">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#6b6860] font-bold">Nokri Access</p>
          <h1 className="font-serif text-[42px] leading-[1.05] tracking-tight">
            {mode === 'sign-in' ? 'Welcome back.' : 'Create account.'}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="text-[10px] uppercase tracking-widest text-[#6b6860] font-bold">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="border border-[#e8e6e0] bg-[#fafaf8] px-4 py-3 text-[14px] outline-none focus:border-[#1a1916]"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[10px] uppercase tracking-widest text-[#6b6860] font-bold">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              className="border border-[#e8e6e0] bg-[#fafaf8] px-4 py-3 text-[14px] outline-none focus:border-[#1a1916]"
            />
          </label>

          {error && <div className="bg-[#ffdad6] text-[#ba1a1a] p-4 text-[13px] font-medium">{error}</div>}
          {message && <div className="bg-[#ddf8df] text-[#146c2e] p-4 text-[13px] font-medium">{message}</div>}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#1a1916] text-white py-4 font-bold uppercase tracking-widest text-[12px] disabled:opacity-50"
          >
            {loading ? 'Working...' : mode === 'sign-in' ? 'Sign In' : 'Sign Up'}
          </button>

          {isDev && (
            <button
              type="button"
              onClick={handleDevBypass}
              className="border border-dashed border-[#ff6b35] text-[#ff6b35] py-3 font-bold uppercase tracking-widest text-[11px] hover:bg-[#fff8f5]"
            >
              Dev Bypass
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
            setError(null);
            setMessage(null);
          }}
          className="mt-6 text-[13px] text-[#494740] hover:text-[#1a1916]"
        >
          {mode === 'sign-in' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
        </button>
    </LoginShell>
  );
}

function LoginShell({ children }: { children?: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#fafaf8] text-[#1a1916] flex items-center justify-center px-6 py-12">
      <section className="w-full max-w-[420px] bg-white border border-[#e8e6e0] p-8 shadow-sm">
        {children || (
          <div className="flex flex-col gap-4">
            <div className="h-4 w-24 bg-[#f0ede6] animate-pulse" />
            <div className="h-10 w-56 bg-[#f0ede6] animate-pulse" />
            <div className="h-40 w-full bg-[#f0ede6] animate-pulse" />
          </div>
        )}
      </section>
    </main>
  );
}
