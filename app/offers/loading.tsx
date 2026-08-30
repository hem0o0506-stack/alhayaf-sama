export default function Loading() {
  return (
    <div className="section-padding mx-auto max-w-6xl">
      <div className="mb-10 flex justify-center">
        <div className="h-8 w-48 animate-pulse rounded-full bg-white/10" />
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-base overflow-hidden">
            <div className="aspect-video animate-pulse bg-white/10" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-brand-gold/20" />
              <div className="h-4 w-full animate-pulse rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
