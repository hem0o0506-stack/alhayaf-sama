export default function Loading() {
  return (
    <div className="section-padding mx-auto max-w-7xl">
      <div className="mb-8 flex justify-center">
        <div className="h-8 w-56 animate-pulse rounded-full bg-white/10" />
      </div>
      <div className="mb-8 h-16 animate-pulse rounded-2xl bg-white/5" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card-base overflow-hidden">
            <div className="aspect-[4/3] animate-pulse bg-white/10" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-white/10" />
              <div className="h-5 w-1/3 animate-pulse rounded bg-brand-gold/20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
