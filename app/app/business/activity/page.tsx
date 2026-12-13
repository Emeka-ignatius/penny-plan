import type { Metadata } from "next";
import { BusinessActivity } from "../_components/business-activity";

export const metadata: Metadata = { title: "Business activity", robots: { index: false } };

export default function BusinessActivityPage() {
  return <BusinessActivity />;
}
