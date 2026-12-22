export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-3 px-4 py-10" aria-label="Đang tải">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-white/5" />
      <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
      <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
      <div className="h-28 animate-pulse rounded-2xl bg-white/5" />
    </div>
  );
}
