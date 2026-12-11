export default function LoadingState({ rows = 4, label = 'Loading workspace...' }) {
  return (
    <div className="space-y-4" role="status" aria-label={label}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((card) => (
          <div
            key={card}
            className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="h-3.5 w-24 rounded bg-slate-200" />
            <div className="mt-4 h-7 w-16 rounded bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
