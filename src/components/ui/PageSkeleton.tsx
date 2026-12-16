export function PageSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-lg w-1/3" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-16 bg-slate-100 rounded-xl" />
      ))}
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-zinc-900 rounded-xl border border-zinc-800" />
        ))}
      </div>
      <div className="h-64 bg-zinc-900/60 rounded-xl border border-zinc-800" />
    </div>
  );
}