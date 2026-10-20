import type { Metadata } from "next";
import { CategoriesScreen } from "../_components/categories-screen";

export const metadata: Metadata = { title: "Categories | PennyPlan", robots: { index: false } };

export default function CategoriesPage() {
  return <CategoriesScreen />;
}
