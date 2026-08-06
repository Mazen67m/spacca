export default function StorefrontLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      {/* Hero Skeleton */}
      <div
        className="h-[420px] w-full rounded-2xl mb-12 shimmer"
        style={{ background: '#161824', border: '1px solid rgba(168,85,247,0.1)' }}
      />

      {/* Category Nav Skeleton */}
      <div className="flex gap-2 mb-10 overflow-x-auto pb-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-9 w-24 flex-shrink-0 rounded-full shimmer"
            style={{ background: '#161824' }}
          />
        ))}
      </div>

      {/* Section heading skeleton */}
      <div className="mb-6">
        <div className="h-8 w-48 rounded shimmer" style={{ background: '#161824' }} />
        <div className="mt-2 h-0.5 w-24 rounded-full" style={{ background: 'rgba(168,85,247,0.15)' }} />
      </div>

      {/* Grid of Menu Card Skeletons */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="rounded-2xl overflow-hidden"
            style={{
              background: '#161824',
              border: '1px solid rgba(168,85,247,0.1)',
            }}
          >
            <div className="aspect-[4/3] w-full shimmer" style={{ background: 'rgba(168,85,247,0.06)' }} />
            <div className="p-4 space-y-3">
              <div className="h-5 w-2/3 rounded shimmer" style={{ background: 'rgba(168,85,247,0.08)' }} />
              <div className="h-4 w-5/6 rounded shimmer" style={{ background: 'rgba(168,85,247,0.06)' }} />
              <div className="flex justify-between items-center pt-1">
                <div className="h-5 w-1/3 rounded shimmer" style={{ background: 'rgba(250,204,21,0.08)' }} />
                <div className="h-9 w-20 rounded-full shimmer" style={{ background: 'rgba(168,85,247,0.1)' }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
