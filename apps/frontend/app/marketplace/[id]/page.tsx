import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { getAdSlot } from '@/lib/data/ad-slot-actions';
import { headers } from 'next/dist/server/request/headers';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { AdSlotDetail } from './components/ad-slot-detail';
import AdSlotDetailSkeleton from './loading';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdSlotPage({ params }: Props) {
  const { id } = await params;

  let adSlotDetail;
  try {
    adSlotDetail = await getAdSlot(id);
  } catch {
    notFound();
  }

  const session = await auth.api.getSession({ headers: await headers() });
  const roleInfo = session?.user ? await getUserRole(session.user.id) : null;
  const isSponsor = roleInfo?.role === 'sponsor' && !!roleInfo.sponsorId;

  return (
    <Suspense fallback={<AdSlotDetailSkeleton />}>
      <AdSlotDetail adSlot={adSlotDetail!} isSponsor={isSponsor} roleInfo={roleInfo} user={session?.user} />
    </Suspense>
  );
}
