import { CallToAction } from "@/components/pages/trends/call-to-action"
import { DataVisualization } from "@/components/pages/trends/data-visualization"
import { KeyMetrics } from "@/components/pages/trends/key-metrics"
import { TrendInsightsTable } from "@/components/pages/trends/trend-insights-table"
import { TrendsHeader } from "@/components/pages/trends/trends-header"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Metadata } from "next"


export const metadata: Metadata = {
  title: "Trends Overview | Penny Plan",
  description: "Visualize and analyze your trends over time.",
}

export default function TrendsOverviewPage() {
  return (
    <div className=" bg-muted/50 mx-auto py-10">
        <MaxWidthWrapper className="px-6">
      <TrendsHeader />
      <KeyMetrics />
      <DataVisualization />
      <TrendInsightsTable />
      <CallToAction />
      </MaxWidthWrapper>
    </div>
  )
}

