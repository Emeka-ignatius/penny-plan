import { Skeleton } from "@/components/ui/skeleton";

export default function PasskeysLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-20 rounded-pp-lg" />
      <Skeleton className="h-14 rounded-pp-md" />
    </div>
  );
}
