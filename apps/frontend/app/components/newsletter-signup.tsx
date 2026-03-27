'use client';

import { useToast } from '@/app/components/toast';
import { AnalyticsEvents, trackEvent } from '@/lib/analytics';
import { requestNewsletter } from '@/lib/data/newsletter-action';
import { ArrowRight, CheckCircle2, Mail, Sparkles } from 'lucide-react';
import React, { useRef, useState } from 'react';

type State = 'idle' | 'loading' | 'success' | 'error';

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { success } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      setState('error');
      inputRef.current?.focus();
      return;
    }
    setState('loading');
    setErrorMsg('');

    //TODO: replace with real endpoint later
    await requestNewsletter({ email: email.trim() });
    setState('success');
    trackEvent(AnalyticsEvents.NEWSLETTER_SUBSCRIBED, { source: 'marketplace_inline' });
    success('Your first issue lands in your inbox this Thursday.', 'You\'re subscribed!');
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setEmail(e.target.value);
    if (state === 'error') {
      setState('idle');
      setErrorMsg('');
    }
  }

  return (
    <section
      aria-label="Newsletter signup"
      className="relative rounded-2xl overflow-hidden bg-[#0f0e0c] px-6 py-8 text-center isolate"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_110%,rgba(241,90,36,0.20)_0%,transparent_60%)] pointer-events-none"
      />

      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div
        aria-hidden
        className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px bg-linear-to-r from-transparent via-[#F15A24] to-transparent opacity-60"
      />

      <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-4">
        {state === 'success' ? (
          <SuccessState />
        ) : (
          <>
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-1.5 bg-[rgba(241,90,36,0.12)] border border-[rgba(241,90,36,0.25)] rounded-full px-3 py-1 animate-fade-in">
              <Sparkles size={11} strokeWidth={2.5} className="text-primary" aria-hidden />
              <span className="text-[0.7rem] font-bold tracking-widest uppercase text-primary">
                Stay in the loop
              </span>
            </div>

            {/* Headline */}
            <h2 className="font-display text-[clamp(1.25rem,3vw,1.75rem)] font-extrabold tracking-[-0.04em] leading-[1.1] text-white m-0 animate-fade-up">
              Insights that move{' '}
              <span className="text-primary">the needle.</span>
            </h2>

            {/* Sub-copy */}
            <p className="text-sm text-zinc-400 leading-relaxed max-w-xs m-0 animate-fade-up" style={{ animationDelay: '60ms' }}>
              Sponsorship trends &amp; growth tactics — delivered twice a month.
            </p>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="w-full max-w-md animate-fade-up"
              style={{ animationDelay: '120ms' }}
              aria-label="Email subscription form"
            >
              <div
                className={`
                  relative flex items-center gap-0 rounded-xl overflow-hidden
                  border transition-all duration-200
                  ${state === 'error'
                    ? 'border-[rgba(239,68,68,0.6)] shadow-[0_0_0_3px_rgba(239,68,68,0.12)]'
                    : 'border-[rgba(255,255,255,0.10)] focus-within:border-[rgba(241,90,36,0.5)] focus-within:shadow-[0_0_0_3px_rgba(241,90,36,0.10)]'
                  }
                  bg-[rgba(255,255,255,0.05)]
                `}
              >
                <span className="pl-4 text-zinc-500 shrink-0" aria-hidden>
                  <Mail size={16} strokeWidth={1.75} />
                </span>
                <input
                  ref={inputRef}
                  type="email"
                  id="newsletter-email"
                  name="email"
                  value={email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={state === 'loading'}
                  required
                  aria-required="true"
                  aria-invalid={state === 'error'}
                  aria-describedby={state === 'error' ? 'newsletter-error' : undefined}
                  className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none disabled:opacity-50 min-w-0"
                />
                <button
                  type="submit"
                  disabled={state === 'loading' || !email.trim()}
                  aria-label="Subscribe to newsletter"
                  className="
                    flex items-center gap-1.5 shrink-0 m-1 px-3 py-2 rounded-lg
                    bg-primary text-white text-sm font-bold
                    transition-all duration-150
                    hover:bg-[#d94e1a] hover:-translate-y-px
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0
                    focus-visible:outline focus-visible:outline-primary focus-visible:outline-offset-2
                    shadow-[0_4px_16px_rgba(241,90,36,0.35)]
                    whitespace-nowrap
                  "
                >
                  {state === 'loading' ? (
                    <>
                      <span
                        aria-hidden
                        className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"
                      />
                      Subscribing…
                    </>
                  ) : (
                    <>
                      Subscribe
                      <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
                    </>
                  )}
                </button>
              </div>

              {state === 'error' && errorMsg && (
                <p
                  id="newsletter-error"
                  role="alert"
                  className="mt-2 text-xs text-red-400 text-left pl-1 animate-fade-in"
                >
                  {errorMsg}
                </p>
              )}
            </form>

            {/* Trust line */}
            <p className="text-[0.75rem] text-zinc-600 m-0 animate-fade-up" style={{ animationDelay: '180ms' }}>
              No spam, ever. Unsubscribe in one click.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function SuccessState() {
  return (
    <div className="flex flex-col items-center gap-3 py-2 animate-scale-in" role="status" aria-live="polite">
      {/* Animated check ring */}
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full bg-[rgba(241,90,36,0.12)] animate-ping opacity-40" aria-hidden />
        <div className="relative w-12 h-12 rounded-full bg-[rgba(241,90,36,0.15)] border border-[rgba(241,90,36,0.3)] flex items-center justify-center">
          <CheckCircle2 size={22} strokeWidth={1.75} className="text-primary" aria-hidden />
        </div>
      </div>

      <div className="flex flex-col items-center gap-1">
        <h3 className="font-display text-xl font-extrabold tracking-[-0.04em] text-white m-0">
          You&apos;re in.
        </h3>
        <p className="text-sm text-zinc-400 leading-relaxed m-0 max-w-60">
          Your first issue lands in your inbox this Thursday.
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-[0.72rem] text-zinc-600">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary opacity-60" aria-hidden />
        Confirmation sent to your inbox
      </div>
    </div>
  );
}
