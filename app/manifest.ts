import type { MetadataRoute } from "next";

/**
 * What a phone learns about PennyPlan when it is added to the home screen: its name, where it opens, its icon and its colours.
 * It opens at the diary (/app), not the landing page, and long-pressing the icon offers the three things people do most.
 *
 * The colours are the "stage" colour (--pp-stage in app/globals.css): a manifest cannot use CSS variables, so the value is
 * repeated here and manifest.test.ts fails if the two ever differ.
 */
const STAGE = "#111C2E";

export default function manifest(): MetadataRoute.Manifest {
  return {
    // A stable identity: the install stays the same app even if the start address changes later.
    id: "/app",
    name: "PennyPlan: your money diary",
    short_name: "PennyPlan", // what sits under the icon: short enough not to be cut off
    description: "A simple money diary. Log what you spend by typing, speaking or forwarding a bank alert, and see what's safe to spend today.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "en-NG",
    dir: "ltr",
    categories: ["finance", "productivity"],
    background_color: STAGE,
    theme_color: STAGE,
    icons: [
      { src: "/icons/android-chrome-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Full-bleed with the logo well inside the safe area, so Android can crop it to a circle, squircle or square.
      { src: "/icons/maskable-192x192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Log a spend", short_name: "Log a spend", description: "Open PennyPlan ready to log what you spent", url: "/app?sheet=add", icons: [{ src: "/icons/maskable-192x192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Activity", short_name: "Activity", description: "See everything you have logged", url: "/app/activity", icons: [{ src: "/icons/maskable-192x192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Budgets", short_name: "Budgets", description: "See your limits", url: "/app/budgets", icons: [{ src: "/icons/maskable-192x192.png", sizes: "192x192", type: "image/png" }] },
    ],
  };
}
