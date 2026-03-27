'use client';

import { useAuth } from '@/app/components/auth-context';
import { useToast } from '@/app/components/toast';
import { AnalyticsEvents, trackEvent } from '@/lib/analytics';
import { requestQuote } from '@/lib/data/quote-actions';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquarePlus,
  Phone,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';


const BUDGET_OPTIONS = [
  { value: 'under-1k', label: 'Under $1,000' },
  { value: '1k-5k', label: '$1,000 – $5,000' },
  { value: '5k-20k', label: '$5,000 – $20,000' },
  { value: '20k-50k', label: '$20,000 – $50,000' },
  { value: '50k-plus', label: '$50,000+' },
  { value: 'custom', label: 'Custom / Flexible' },
] as const;

const TIMELINE_OPTIONS = [
  { value: 'asap', label: 'As soon as possible' },
  { value: '1-3-months', label: '1 – 3 months' },
  { value: '3-6-months', label: '3 – 6 months' },
  { value: '6-plus-months', label: '6+ months out' },
  { value: 'flexible', label: 'Flexible / Not sure yet' },
] as const;

interface FormState {
  companyName: string;
  email: string;
  phone: string;
  budget: string;
  timeline: string;
  goals: string;
  requirements: string;
}

interface FieldErrors {
  companyName?: string;
  email?: string;
  budget?: string;
  timeline?: string;
  goals?: string;
}

const EMPTY_FORM: FormState = {
  companyName: '',
  email: '',
  phone: '',
  budget: '',
  timeline: '',
  goals: '',
  requirements: '',
};


interface QuoteRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  adSlotId: string;
  listingName: string;
  price: number;
}

export function QuoteRequestModal({
  isOpen,
  onClose,
  adSlotId,
  listingName,
  price,
}: QuoteRequestModalProps) {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successState, setSuccessState] = useState<{ quoteId: string } | null>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setForm((prev) => ({
        ...EMPTY_FORM,
        email: prev.email || user?.email || '',
        companyName: prev.companyName,
      }));
      setErrors({});
      setServerError(null);
      setSuccessState(null);
      trackEvent(AnalyticsEvents.QUOTE_REQUEST_OPENED, { listing_id: adSlotId });
      setTimeout(() => firstFieldRef.current?.focus(), 50);
    }
  }, [isOpen, adSlotId, user?.email]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const set = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field as keyof FieldErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const e: FieldErrors = {};
    if (!form.companyName.trim()) e.companyName = 'Required';
    if (!form.email.trim()) {
      e.email = 'Required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email';
    }
    if (!form.budget) e.budget = 'Required';
    if (!form.timeline) e.timeline = 'Required';
    if (!form.goals.trim()) {
      e.goals = 'Required';
    } else if (form.goals.trim().length < 20) {
      e.goals = 'Please add a bit more detail';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setIsPending(true);
    try {
      const result = await requestQuote({
        adSlotId,
        email: form.email,
        companyName: form.companyName,
        phone: form.phone || undefined,
        budget: form.budget,
        goals: form.goals,
        timeline: form.timeline,
        requirements: form.requirements || undefined,
      });
      if (result.success && result.quoteId) {
        setSuccessState({ quoteId: result.quoteId });
        trackEvent(AnalyticsEvents.QUOTE_REQUESTED, {
          listing_id: adSlotId,
          budget: form.budget,
          timeline: form.timeline,
        });
        success('We\'ll be in touch within 24–48 hours.', 'Quote request sent!');
      } else {
        const msg = result.error ?? 'Something went wrong. Please try again.';
        setServerError(msg);
        toastError(msg, 'Submission failed');
      }
    } finally {
      setIsPending(false);
    }
  };

  if (!isOpen) return null;

  const inputClass = (error?: string) =>
    `w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-3 text-sm outline-none transition-all ${error
      ? 'border-red-400 dark:border-red-600 focus:border-red-500 focus:ring-1 focus:ring-red-500'
      : 'border-zinc-200 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500'
    }`;

  const labelClass = 'block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-up"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">

        <div className="flex items-start justify-between px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MessageSquarePlus size={16} strokeWidth={2} className="text-orange-500" />
              <h2 className="font-display text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Request a Quote
              </h2>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              for{' '}
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">{listingName}</span>
              {price > 0 && (
                <span className="ml-2 text-xs text-zinc-400 dark:text-zinc-500">
                  · listed at ${price.toLocaleString()}/mo
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 shrink-0 flex items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={16} strokeWidth={2.5} className="text-zinc-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {successState ? (
            <SuccessState quoteId={successState.quoteId} listingName={listingName} onClose={onClose} />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="p-8 flex flex-col gap-6">
              {serverError && (
                <div
                  role="alert"
                  className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3 text-sm text-red-700 dark:text-red-400"
                >
                  <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
                  {serverError}
                </div>
              )}

              {/* Contact section */}
              <fieldset className="flex flex-col gap-4">
                <legend className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">
                  Contact Details
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="qr-company" className={labelClass}>
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={firstFieldRef}
                      id="qr-company"
                      type="text"
                      autoComplete="organization"
                      placeholder="Acme Corp"
                      value={form.companyName}
                      onChange={set('companyName')}
                      className={inputClass(errors.companyName)}
                    />
                    {errors.companyName && (
                      <p className="mt-1 text-xs text-red-500">{errors.companyName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="qr-email" className={labelClass}>
                      Contact Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail size={14} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                      <input
                        id="qr-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={set('email')}
                        className={`${inputClass(errors.email)} pl-9`}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="sm:max-w-[calc(50%-8px)]">
                  <label htmlFor="qr-phone" className={labelClass}>
                    Phone{' '}
                    <span className="font-normal text-zinc-400 dark:text-zinc-500">(optional)</span>
                  </label>
                  <div className="relative">
                    <Phone size={14} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <input
                      id="qr-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+1 (555) 000-0000"
                      value={form.phone}
                      onChange={set('phone')}
                      className={`${inputClass()} pl-9`}
                    />
                  </div>
                </div>
              </fieldset>

              <fieldset className="flex flex-col gap-4">
                <legend className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">
                  Campaign Details
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="qr-budget" className={labelClass}>
                      Estimated Budget <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="qr-budget"
                      value={form.budget}
                      onChange={set('budget')}
                      className={`${inputClass(errors.budget)} cursor-pointer`}
                    >
                      <option value="">Select a range…</option>
                      {BUDGET_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    {errors.budget && (
                      <p className="mt-1 text-xs text-red-500">{errors.budget}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="qr-timeline" className={labelClass}>
                      Desired Start <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="qr-timeline"
                      value={form.timeline}
                      onChange={set('timeline')}
                      className={`${inputClass(errors.timeline)} cursor-pointer`}
                    >
                      <option value="">Select a timeline…</option>
                      {TIMELINE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    {errors.timeline && (
                      <p className="mt-1 text-xs text-red-500">{errors.timeline}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="qr-goals" className={labelClass}>
                    Campaign Goals <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="qr-goals"
                    rows={3}
                    placeholder="Tell us about your campaign objectives, target audience, and what success looks like for you…"
                    value={form.goals}
                    onChange={set('goals')}
                    className={`${inputClass(errors.goals)} resize-y min-h-[80px]`}
                  />
                  {errors.goals && (
                    <p className="mt-1 text-xs text-red-500">{errors.goals}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="qr-requirements" className={labelClass}>
                    Special Requirements{' '}
                    <span className="font-normal text-zinc-400 dark:text-zinc-500">(optional)</span>
                  </label>
                  <textarea
                    id="qr-requirements"
                    rows={2}
                    placeholder="Custom formats, exclusivity, creative specs, volume discounts, or anything else…"
                    value={form.requirements}
                    onChange={set('requirements')}
                    className={`${inputClass()} resize-y min-h-[64px]`}
                  />
                </div>
              </fieldset>

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500">
                  <Clock size={13} strokeWidth={2} />
                  We respond within 24–48 business hours
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-semibold px-6 py-2.5 rounded-xl transition-all active:scale-[0.97] disabled:cursor-not-allowed text-sm"
                  >
                    {isPending ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send Quote Request
                        <ArrowRight size={14} strokeWidth={2.5} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}


function SuccessState({
  quoteId,
  listingName,
  onClose,
}: {
  quoteId: string;
  listingName: string;
  onClose: () => void;
}) {
  return (
    <div className="p-8 flex flex-col items-center text-center gap-6">
      <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
        <CheckCircle2 size={32} strokeWidth={1.75} className="text-emerald-600 dark:text-emerald-400" />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Quote Request Sent!
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Your inquiry for{' '}
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{listingName}</span>{' '}
          has been received.
        </p>
        <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500 mt-1">
          Reference: {quoteId}
        </p>
      </div>

      <div className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-700 rounded-2xl p-5 text-left flex flex-col gap-3">
        <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          What happens next
        </p>
        {[
          'Our team reviews your goals and requirements',
          'You\'ll receive a custom proposal by email within 24–48 business hours',
          'We\'ll schedule a call to discuss pricing and details',
        ].map((step, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
              {i + 1}
            </span>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{step}</p>
          </div>
        ))}
      </div>

      <button
        onClick={onClose}
        className="w-full bg-zinc-900 dark:bg-white hover:bg-zinc-700 dark:hover:bg-zinc-100 text-white dark:text-zinc-900 font-semibold py-3 px-6 rounded-2xl transition-all text-sm"
      >
        Done
      </button>
    </div>
  );
}


interface QuoteRequestSectionProps {
  adSlotId: string;
  listingName: string;
  price: number;
  variant: 'primary' | 'secondary' | 'booked';
}

export function QuoteRequestSection({
  adSlotId,
  listingName,
  price,
  variant,
}: QuoteRequestSectionProps) {
  const [open, setOpen] = useState(false);

  if (variant === 'secondary') {
    return (
      <>
        <div className="pt-4 text-center">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Want to negotiate pricing or discuss a custom package?{' '}
            <button
              onClick={() => setOpen(true)}
              className="text-orange-600 dark:text-orange-500 font-semibold hover:underline underline-offset-2 cursor-pointer transition-colors"
            >
              Request a quote instead
            </button>
          </p>
        </div>
        <QuoteRequestModal
          isOpen={open}
          onClose={() => setOpen(false)}
          adSlotId={adSlotId}
          listingName={listingName}
          price={price}
        />
      </>
    );
  }

  if (variant === 'booked') {
    return (
      <>
        <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Interested in This Slot?
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              This placement is currently booked. Request a quote and we&apos;ll reach out when it becomes
              available — or discuss a custom arrangement.
            </p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 bg-zinc-900 dark:bg-white hover:bg-zinc-700 dark:hover:bg-zinc-100 text-white dark:text-zinc-900 font-semibold py-4 px-6 rounded-2xl transition-all active:scale-[0.985] text-sm cursor-pointer"
          >
            <MessageSquarePlus size={16} strokeWidth={2} />
            Request a Quote
          </button>
        </div>
        <QuoteRequestModal
          isOpen={open}
          onClose={() => setOpen(false)}
          adSlotId={adSlotId}
          listingName={listingName}
          price={price}
        />
      </>
    );
  }

  return (
    <>
      <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-3">
        <div className="w-px h-0" aria-hidden />
        <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
          — or skip the account and talk directly —
        </p>
        <button
          onClick={() => setOpen(true)}
          className="w-full inline-flex items-center justify-center gap-2 border-2 border-zinc-200 dark:border-zinc-700 hover:border-orange-400 dark:hover:border-orange-600 text-zinc-700 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 font-semibold py-3.5 px-6 rounded-2xl transition-all active:scale-[0.985] text-sm cursor-pointer group"
        >
          <MessageSquarePlus size={16} strokeWidth={2} className="group-hover:text-orange-500 transition-colors" />
          Request a Custom Quote
        </button>
      </div>
      <QuoteRequestModal
        isOpen={open}
        onClose={() => setOpen(false)}
        adSlotId={adSlotId}
        listingName={listingName}
        price={price}
      />
    </>
  );
}
