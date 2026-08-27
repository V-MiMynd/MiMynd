export default function PullToRefreshIndicator({ isPulling, pullDistance, threshold }) {
  if (!isPulling) return null;
  const pct = Math.min(pullDistance / threshold, 1);
  return (
    <div className="fixed top-12 left-0 right-0 z-40 flex justify-center pointer-events-none">
      <div
        className="bg-white rounded-full shadow-lg px-4 py-2 flex items-center gap-2 text-sm text-slate-500"
        style={{ transform: `scale(${pct})`, opacity: pct }}
      >
        <div className={`w-4 h-4 border-2 border-slate-300 border-t-indigo-500 rounded-full ${pullDistance >= threshold ? 'animate-spin' : ''}`} />
        {pullDistance >= threshold ? 'Release to refresh' : 'Pull to refresh'}
      </div>
    </div>
  );
}