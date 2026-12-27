import type { Metadata } from "next";
import { BusinessHome } from "./_components/business-home";

export const metadata: Metadata = { title: "My business", robots: { index: false } };

export default function BusinessPage() {
  return <BusinessHome />;
}
