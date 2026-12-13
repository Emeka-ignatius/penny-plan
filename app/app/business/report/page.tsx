import type { Metadata } from "next";
import { BusinessReport } from "./_components/business-report";

export const metadata: Metadata = { title: "Business report", robots: { index: false } };

export default function BusinessReportPage() {
  return <BusinessReport />;
}
