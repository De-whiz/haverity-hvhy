import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonTable({ rows = 6, columns = 5 }) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="border-b bg-muted/40 p-4">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="divide-y">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="grid gap-4 p-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((__, colIndex) => (
              <Skeleton key={colIndex} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
