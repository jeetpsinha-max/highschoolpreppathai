import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Same shape as <SchoolCard />, so the list doesn't jump when the schools arrive. */
export function SchoolCardSkeleton() {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-start gap-3">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-4/5" />
          <Skeleton className="h-4 w-2/5" />
        </div>
        <Skeleton className="h-12 w-12" />
      </div>
      <Skeleton className="h-4 w-3/5" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-[106px] w-full" />
      <Skeleton className="h-11 w-full" />
    </Card>
  );
}
