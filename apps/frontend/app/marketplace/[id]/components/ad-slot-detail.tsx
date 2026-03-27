import { User } from '@/auth';
import { RoleData } from '@/lib/auth-helpers';
import { AdSlot } from '@/lib/types';
import { ArrowLeft, CircleCheck, Clock, LockKeyhole, Mail, Mic, Monitor, Video } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { BookingPanel } from './booking-panel';
import { ListingViewTracker } from './listing-view-tracker';
import { QuoteRequestSection } from './quote-request-modal';
import { ResetButton } from './reset-button';

const typeConfig: Record<string, {
  bg: string;
  color: string;
  label: string;
  icon: React.ReactNode
}> = {
  DISPLAY: { bg: 'bg-blue-100 dark:bg-blue-950', color: 'text-blue-700 dark:text-blue-400', label: 'Display', icon: <Monitor size={12} strokeWidth={2.5} /> },
  VIDEO: { bg: 'bg-red-100 dark:bg-red-950', color: 'text-red-700 dark:text-red-400', label: 'Video', icon: <Video size={12} strokeWidth={2.5} /> },
  NEWSLETTER: { bg: 'bg-purple-100 dark:bg-purple-950', color: 'text-purple-700 dark:text-purple-400', label: 'Newsletter', icon: <Mail size={12} strokeWidth={2.5} /> },
  PODCAST: { bg: 'bg-orange-100 dark:bg-orange-950', color: 'text-orange-700 dark:text-orange-400', label: 'Podcast', icon: <Mic size={12} strokeWidth={2.5} /> },
};

interface Props {
  adSlot: AdSlot;
  isSponsor: boolean;
  roleInfo: RoleData | null;
  user?: User;
}

export async function AdSlotDetail({ adSlot, isSponsor, roleInfo, user }: Props) {
  const type = typeConfig[adSlot.type] ?? {
    bg: 'bg-zinc-100 dark:bg-zinc-800',
    color: 'text-zinc-700 dark:text-zinc-300',
    label: adSlot.type,
    icon: <Monitor size={12} strokeWidth={2.5} />
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      <ListingViewTracker
        listingId={adSlot.id}
        listingName={adSlot.name}
        listingType={adSlot.type}
        price={Number(adSlot.basePrice)}
        isAvailable={adSlot.isAvailable}
        publisherName={adSlot.publisher?.name}
      />

      <Link
        href="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors w-fit"
      >
        <ArrowLeft size={15} strokeWidth={2} />
        Back to Marketplace
      </Link>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 shadow-sm flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-[1.75rem] font-extrabold tracking-[-0.03em] text-zinc-900 dark:text-white">
              {adSlot.name}
            </h1>
            {adSlot.publisher && (
              <p className="text-base text-zinc-600 dark:text-zinc-400">
                by{' '}
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {adSlot.publisher.name}
                </span>
                {adSlot.publisher.website && (
                  <>
                    {' · '}
                    <a
                      href={adSlot.publisher.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-600 hover:underline font-medium"
                    >
                      {adSlot.publisher.website}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>

          <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest hrink-0 ${type.bg} ${type.color}`}>
            {type.icon}
            {type.label}
          </span>
        </div>

        {adSlot.description && (
          <p className="text-[0.9375rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {adSlot.description}
          </p>
        )}

        <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center gap-2 text-sm font-semibold ${adSlot.isAvailable ? 'text-emerald-600 dark:text-emerald-500' : 'text-zinc-500'}`}>
              {adSlot.isAvailable ? (
                <CircleCheck size={17} strokeWidth={2} />
              ) : (
                <Clock size={17} strokeWidth={2} />
              )}
              {adSlot.isAvailable ? 'Available' : 'Currently Booked'}
            </span>
            {!adSlot.isAvailable && <ResetButton adSlotId={adSlot.id} />}
          </div>

          <div className="text-right">
            <p className="font-display text-4xl font-extrabold tracking-[-0.04em] text-zinc-900 dark:text-white leading-none">
              ${Number(adSlot.basePrice).toLocaleString()}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">per month</p>
          </div>
        </div>

        {adSlot.isAvailable ? (
          isSponsor ? (
            <>
              <BookingPanel
                adSlotId={adSlot.id}
                sponsorId={roleInfo!.sponsorId!}
                sponsorName={(roleInfo!.name ?? user?.name) || '-'}
                price={Number(adSlot.basePrice)}
              />
              <QuoteRequestSection
                adSlotId={adSlot.id}
                listingName={adSlot.name}
                price={Number(adSlot.basePrice)}
                variant="secondary"
              />
            </>
          ) : (
            <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col gap-4">
              <h2 className="font-display text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Request This Placement
              </h2>
              <div className="flex flex-col gap-3">
                <button
                  disabled
                  className="w-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 cursor-not-allowed"
                >
                  <LockKeyhole size={16} strokeWidth={2} />
                  Book This Placement
                </button>
                <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
                  {user ? 'Only sponsors can request placements' : 'Log in as a sponsor to request this placement'}
                </p>
                <QuoteRequestSection
                  adSlotId={adSlot.id}
                  listingName={adSlot.name}
                  price={Number(adSlot.basePrice)}
                  variant="primary"
                />
              </div>
            </div>
          )
        ) : (
          <QuoteRequestSection
            adSlotId={adSlot.id}
            listingName={adSlot.name}
            price={Number(adSlot.basePrice)}
            variant="booked"
          />
        )}
      </div>
    </div>
  );
}
