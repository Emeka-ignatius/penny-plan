import { Skeleton } from "@/components/ui/skeleton";

export default function BusinessLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-10 w-64 max-w-full rounded-lg" />
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-40 rounded-pp-xl" />
      <Skeleton className="h-24 rounded-pp-lg" />
    </div>
  );
}
