"use client";
import { HeroParallax } from "@/components/ui/header-parallex";
import React from "react";

export function HeroParallaxDemo() {
  return <HeroParallax products={products} />;
}
export const products = [
  {
    title: "Penny Plan",
    link: "https://pennyplan.com.ng/onboarding",
    thumbnail:
      "/dashboard.png",
  },
  {
    title: "Budget Set-up",
    link: "https://pennyplan.com.ng/goals",
    thumbnail:
      "/budget.jpg",
  },
  {
    title: "Set-up Expense",
    link: "https://pennyplan.com.ng/expenses",
    thumbnail:
      "/expense.jpg",
  },

  {
    title: "Goal",
    link: "https://pennyplan.com.ng/goals",
    thumbnail:
      "/budget.jpg",
  },
  {
    title: "Trends",
    link: "https://pennyplan.com.ng/trends",
    thumbnail:
      "/insight.jpg",
  },
  {
    title: "Track Progress",
    link: "https://pennyplan.com.ng/goals",
    thumbnail:
      "/progress.jpg",
  },

  {
    title: "Become your boss!",
    link: "https://pennyplan.com.ng/goals",
    thumbnail:
      "/trend.jpg",
  },
];
