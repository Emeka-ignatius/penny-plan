"use client";
import { HeroParallax } from "@/components/ui/header-parallex";
import React from "react";

export function HeroParallaxDemo() {
  return <HeroParallax products={products} />;
}
export const products = [
  {
    title: "Moonbeam",
    link: "https://gomoonbeam.com",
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
    link: "https://userogue.com",
    thumbnail:
      "/expense.jpg",
  },

  {
    title: "Goal",
    link: "https://editorially.org",
    thumbnail:
      "/goal.jpg",
  },
  {
    title: "Editrix AI",
    link: "https://editrix.ai",
    thumbnail:
      "/insight.jpg",
  },
  {
    title: "Pixel Perfect",
    link: "https://app.pixelperfect.quest",
    thumbnail:
      "/progress.jpg",
  },

  {
    title: "Algochurn",
    link: "https://algochurn.com",
    thumbnail:
      "/trend.jpg",
  },
  // {
  //   title: "Aceternity UI",
  //   link: "https://ui.aceternity.com",
  //   thumbnail:
  //     "/dashboard.png",
  // },
  // {
  //   title: "Tailwind Master Kit",
  //   link: "https://tailwindmasterkit.com",
  //   thumbnail:
  //     "/dashboard.png",
  // },
  // {
  //   title: "SmartBridge",
  //   link: "https://smartbridgetech.com",
  //   thumbnail:
  //     "/dashboard.png",
  // },
  // {
  //   title: "Renderwork Studio",
  //   link: "https://renderwork.studio",
  //   thumbnail:
  //     "/dashboard.png",
  // },

  // {
  //   title: "Creme Digital",
  //   link: "https://cremedigital.com",
  //   thumbnail:
  //     "/dashboard.png",
  // },
  // {
  //   title: "Golden Bells Academy",
  //   link: "https://goldenbellsacademy.com",
  //   thumbnail:
  //     "/dashboard.png",
  // },
  // {
  //   title: "Invoker Labs",
  //   link: "https://invoker.lol",
  //   thumbnail:
  //     "/dashboard.png",
  // },
  // {
  //   title: "E Free Invoice",
  //   link: "https://efreeinvoice.com",
  //   thumbnail:
  //     "/dashboard.png",
  // },
];
