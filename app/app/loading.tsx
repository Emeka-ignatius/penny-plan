import { Skeleton } from "@/components/ui/skeleton";

/** Shown by Next while a signed-in screen is being prepared. Shapes, not a spinner, so nothing jumps when it arrives. */
export default function AppLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="mx-auto max-w-content space-y-5">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-[220px] rounded-pp-xl" />
      <Skeleton className="h-28 rounded-pp-lg" />
      <Skeleton className="h-48 rounded-pp-lg" />
    </div>
  );
}
