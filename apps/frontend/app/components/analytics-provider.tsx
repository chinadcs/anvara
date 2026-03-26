'use client';

import { usePageViewTracking } from '@/lib/analytics';
import React, { Suspense } from 'react';

function PageViewTracker() {
  usePageViewTracking();
  return null;
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
      {children}
    </>
  );
}
