export default function Loading() {
  return (
    <div className="section-padding mx-auto max-w-6xl">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="aspect-video animate-pulse rounded-2xl bg-white/10" />
          <div className="mt-3 flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 w-24 animate-pulse rounded-lg bg-white/10" />
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-2">
          <div className="h-6 w-24 animate-pulse rounded-full bg-white/10" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-white/10" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-white/10" />
          <div className="h-10 w-1/3 animate-pulse rounded bg-brand-gold/20" />
          <div className="h-24 animate-pulse rounded-xl bg-white/5" />
          <div className="space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-white/10" />
            <div className="h-4 w-full animate-pulse rounded bg-white/10" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
}
