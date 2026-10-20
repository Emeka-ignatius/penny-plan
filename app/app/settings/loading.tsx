import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-20 rounded-pp-lg" />
      <Skeleton className="h-40 rounded-pp-lg" />
      <Skeleton className="h-52 rounded-pp-lg" />
    </div>
  );
}
