'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

function getPageWindows(page: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages: (number | '…')[] = [1];
  if (page > 3) pages.push('…');

  const lo = Math.max(2, page - 1);
  const hi = Math.min(totalPages - 1, page + 1);
  for (let i = lo; i <= hi; i++) pages.push(i);

  if (page < totalPages - 2) pages.push('…');
  pages.push(totalPages);

  return pages;
}

export function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);
  const windows = getPageWindows(page, totalPages);

  return (
    <div className="flex flex-col items-center gap-3 pt-4">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Showing{' '}
        <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">
          {from}–{to}
        </strong>{' '}
        of{' '}
        <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">
          {totalItems}
        </strong>
      </p>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="inline-flex items-center cursor-pointer gap-1.5 px-4 py-2 text-sm font-medium rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97]"
        >
          <ChevronLeft size={14} strokeWidth={2.5} />
          Prev
        </button>

        {windows.map((p, i) =>
          p === '…' ? (
            <span
              key={`ellipsis-${i}`}
              className="px-1 text-zinc-400 dark:text-zinc-600 text-sm select-none"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p as number)}
              aria-current={p === page ? 'page' : undefined}
              className={`w-9 h-9 flex items-center cursor-pointer justify-center rounded-md text-sm font-medium transition-all shrink-0
                ${p === page
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'border border-zinc-400 dark:border-zinc-700 hover:bg-zinc-100 hover:border-primary-hover dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="inline-flex items-center cursor-pointer gap-1.5 px-4 py-2 text-sm font-medium rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97]"
        >
          Next
          <ChevronRight size={14} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}