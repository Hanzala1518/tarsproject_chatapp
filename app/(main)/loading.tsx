export default function Loading() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar skeleton */}
      <div className="hidden md:flex w-80 flex-col border-r bg-background">
        {/* Header skeleton */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="space-y-1.5">
            <div className="h-5 w-24 rounded bg-muted animate-pulse" />
            <div className="h-3 w-16 rounded bg-muted animate-pulse" />
          </div>
          <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
        </div>

        {/* Action buttons skeleton */}
        <div className="flex gap-2 px-4 py-2">
          <div className="h-8 flex-1 rounded bg-muted animate-pulse" />
          <div className="h-8 flex-1 rounded bg-muted animate-pulse" />
        </div>

        {/* Search skeleton */}
        <div className="px-4 py-2">
          <div className="h-8 rounded bg-muted animate-pulse" />
        </div>

        {/* Conversation list skeletons */}
        <div className="flex-1 space-y-2 px-4 py-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-lg p-2"
            >
              <div className="h-10 w-10 rounded-full bg-muted animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-28 rounded bg-muted animate-pulse" />
                <div className="h-3 w-40 rounded bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat area skeleton */}
      <div className="flex flex-1 flex-col">
        {/* Chat header skeleton */}
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
          <div className="space-y-1.5">
            <div className="h-4 w-32 rounded bg-muted animate-pulse" />
            <div className="h-3 w-16 rounded bg-muted animate-pulse" />
          </div>
        </div>

        {/* Messages skeleton */}
        <div className="flex-1 space-y-4 px-4 py-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`flex gap-2 ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
            >
              {i % 2 === 0 && (
                <div className="h-8 w-8 rounded-full bg-muted animate-pulse flex-shrink-0" />
              )}
              <div className="space-y-1">
                {i % 2 === 0 && (
                  <div className="h-2.5 w-16 rounded bg-muted animate-pulse" />
                )}
                <div className="h-10 w-48 rounded-2xl bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        {/* Input skeleton */}
        <div className="border-t px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="h-10 flex-1 rounded-lg bg-muted animate-pulse" />
            <div className="h-10 w-10 rounded-lg bg-muted animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
