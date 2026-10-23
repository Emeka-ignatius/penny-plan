import { Skeleton } from "@/components/ui/skeleton";

export default function BudgetsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-28 rounded-pp-lg" />
      <Skeleton className="h-28 rounded-pp-lg" />
    </div>
  );
}
