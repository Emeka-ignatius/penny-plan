import { Skeleton } from "@/components/ui/skeleton";

export default function InsightsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-11 w-80 max-w-full rounded-lg" />
      <Skeleton className="h-52 rounded-pp-lg" />
      <Skeleton className="h-56 rounded-pp-lg" />
    </div>
  );
}
