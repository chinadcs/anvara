'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Pagination } from '@/app/components/pagination';

interface MarketplacePaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
}

export function MarketplacePagination({ page, totalPages, totalItems, pageSize }: MarketplacePaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <Pagination
      page={page}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageChange={(p) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', String(p));
        router.push(`${pathname}?${params.toString()}`, { scroll: true });
      }}
    />
  );
}
