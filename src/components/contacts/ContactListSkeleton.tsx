// Skeleton loader for the contact list.
// Renders 5 shimmer placeholder cards while data is loading.
export default function ContactListSkeleton() {
  return (
    <div
      className="flex flex-col gap-3"
      aria-label="Loading contacts…"
      aria-busy="true"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 p-4 rounded-2xl"
          style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)' }}
        >
          {/* Avatar skeleton */}
          <div className="skeleton w-12 h-12 rounded-full shrink-0" />

          {/* Text skeletons */}
          <div className="flex-1 flex flex-col gap-2">
            <div className="skeleton h-4 w-36 max-w-[60%]" />
            <div className="skeleton h-3 w-52 max-w-[80%]" />
            <div className="skeleton h-3 w-28 max-w-[50%]" />
          </div>
        </div>
      ))}
    </div>
  );
}
