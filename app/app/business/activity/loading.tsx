import { Skeleton } from "@/components/ui/skeleton";

export default function BusinessActivityLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-32 rounded-pp-lg" />
      <Skeleton className="h-40 rounded-pp-lg" />
    </div>
  );
}
