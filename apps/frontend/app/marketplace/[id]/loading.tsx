export default function AdSlotDetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Back link */}
      <div className="h-4 w-36 rounded bg-[--color-border]" />

      <div className="rounded-lg border border-[--color-border] p-6">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-7 w-64 rounded bg-[--color-border]" />
            <div className="h-4 w-48 rounded bg-[--color-border]" />
          </div>
          <div className="h-7 w-24 rounded bg-[--color-border]" />
        </div>

        {/* Description */}
        <div className="mb-6 space-y-2">
          <div className="h-4 w-full rounded bg-[--color-border]" />
          <div className="h-4 w-4/5 rounded bg-[--color-border]" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[--color-border] pt-4">
          <div className="h-4 w-28 rounded bg-[--color-border]" />
          <div className="space-y-1 text-right">
            <div className="h-8 w-24 rounded bg-[--color-border]" />
            <div className="h-3 w-16 rounded bg-[--color-border]" />
          </div>
        </div>
      </div>
    </div>
  );
}
