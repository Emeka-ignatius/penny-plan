import { Card } from "@/components/ui/card";
import type { BusinessMathCategory } from "@/lib/business/business-math";
import { formatNaira } from "@/lib/money";
import type { businessCopy } from "@/lib/messages/business-copy";
import { categoryName } from "../../_lib/business-category-name";

/** Where a business's money went: one plain bar for each cost category, biggest first. Used by the Business home and the Report. */
export function CostBars({ costs, b }: { costs: { category: BusinessMathCategory; amountKobo: number }[]; b: Parameters<typeof categoryName>[0] & Partial<typeof businessCopy> }) {
  const biggest = Math.max(1, ...costs.map((c) => c.amountKobo));
  return (
    <Card className="rounded-pp-lg p-4 shadow-none">
      <ul className="space-y-3">
        {costs.map((c) => (
          <li key={c.category} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3 text-body-md">
              <span>{categoryName(b, c.category)}</span>
              <span className="pp-num font-semibold">{formatNaira(c.amountKobo)}</span>
            </div>
            <div aria-hidden className="h-2 rounded-full bg-pp-sunken">
              <div className="h-2 rounded-full bg-pp-navy dark:bg-pp-chart-bar" style={{ width: `${Math.max(2, Math.round((c.amountKobo / biggest) * 100))}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
