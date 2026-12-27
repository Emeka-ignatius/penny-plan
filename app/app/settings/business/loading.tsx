import { Skeleton } from "@/components/ui/skeleton";

export default function BusinessSettingsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-64 rounded-pp-lg" />
    </div>
  );
}
