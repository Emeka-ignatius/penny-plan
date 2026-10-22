import { Skeleton } from "@/components/ui/skeleton";

export default function ActivityLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-[52px] rounded-lg" />
      <Skeleton className="h-9 w-2/3 rounded-full" />
      <Skeleton className="h-24 rounded-pp-lg" />
      <Skeleton className="h-64 rounded-pp-lg" />
    </div>
  );
}
