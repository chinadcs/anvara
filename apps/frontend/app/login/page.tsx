'use client';

import { useAuth } from '@/app/components/auth-context';
import { useToast } from '@/app/components/toast';
import { authClient } from '@/auth-client';
import { AnalyticsEvents, trackEvent } from '@/lib/analytics';
import { getUserRole } from '@/lib/auth-helpers';
import { logger } from '@/lib/utils';
import { ArrowRight, LayoutGrid, Megaphone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setRole } = useAuth();
  const { success, error: toastError } = useToast();
  const [userRole, setUserRole] = useState<'sponsor' | 'publisher'>('sponsor');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const email = userRole === 'sponsor' ? 'sponsor@example.com' : 'publisher@example.com';
  const password = 'password';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error: signInError } = await authClient.signIn.email({ email, password });

    if (signInError) {
      const msg = signInError.message || 'Login failed';
      setError(msg);
      toastError(msg, 'Sign in failed');
      setLoading(false);
      return;
    }

    try {
      const userId = data?.user?.id;
      let destination = '/';

      if (userId) {
        const res = await getUserRole(userId);

        logger.log('Login role response:', res);

        setUser(data.user);
        setRole(res.role);
        trackEvent(AnalyticsEvents.LOGIN, { role: res.role ?? '' });

      }

      // Bust the Next.js router cache so server components (Nav, layout)
      // re-run with the fresh session cookie before navigating.
      success(`Signed in as ${userRole}.`, 'Welcome back!');
      router.refresh();
      router.push(destination);
    } catch {
      router.refresh();
      router.push('/');
    }
  };

  const isSponsor = userRole === 'sponsor';

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-105 flex flex-col gap-6 animate-scale-in">
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 bg-primary-light border border-primary-muted rounded-full px-3.5 py-1 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-[0.7rem] font-semibold tracking-wider uppercase text-primary">
              Welcome back
            </span>
          </div>
          <h1 className="font-display text-[1.75rem] font-extrabold tracking-tight text-text-primary mb-2">
            Sign in to Anvara
          </h1>
          <p className="text-sm text-text-secondary">
            Select your role to continue
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-8 shadow-md">
          {error && (
            <div
              role="alert"
              className="bg-error-bg border border-red-300 rounded-md p-3 text-sm text-error mb-5"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-text-primary">Sign in as</span>
              <div className="grid grid-cols-2 gap-1 bg-bg border border-border rounded-md p-1">
                {(['sponsor', 'publisher'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setUserRole(r)}
                    className={`
                      py-3 cursor-pointer rounded-[calc(var(--radius-md)-2px)] font-semibold text-sm
                      transition-all duration-150
                      flex items-center justify-center gap-1.5
                      ${userRole === r
                        ? 'bg-white text-primary shadow-lg'
                        : 'bg-transparent text-text-tertiary hover:bg-white/50'
                      }
                    `}
                  >
                    {r === 'sponsor'
                      ? <Megaphone size={14} strokeWidth={2} />
                      : <LayoutGrid size={14} strokeWidth={2} />
                    }
                    {r === 'sponsor' ? 'Sponsor' : 'Publisher'}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-bg border border-border rounded-md p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-tertiary">Email</span>
                <span className="text-sm font-medium text-text-secondary font-mono">
                  {email}
                </span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-tertiary">Password</span>
                <span className="text-sm font-medium text-text-secondary font-mono tracking-wider">
                  ••••••••
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex cursor-pointer items-center gap-1.5 bg-primary text-white w-full px-4 py-4 text-sm font-semibold rounded-md justify-center transition-colors duration-150 hover:bg-primary-hover hover:shadow-orange hover:translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Continue as {isSponsor ? 'Sponsor' : 'Publisher'}
                  <ArrowRight size={15} strokeWidth={2} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-text-tertiary">
          Demo credentials are pre-filled — no registration needed.
        </p>
      </div>
    </div>
  );
}