"use client";

export function LoadingSkeleton() {
  return (
    <div className="w-full">
      <div className="grid grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div
              className="w-full aspect-square rounded-lg bg-muted animate-pulse"
              style={{ animationDelay: `${i * 100}ms` }}
            />
            <div className="h-4 w-16 rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
