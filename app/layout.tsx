import { ThemeProvider } from "@/components/ui/theme-provider";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Inter } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Analytics } from "@vercel/analytics/react"
import "./globals.css";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


const inter = Inter({ subsets: ["latin"] })

/** Headlines, big numbers and the logo. Everything else stays in Inter. */
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" })

export const metadata: Metadata = {
  title: "Penny Plan",
  description: "Track and manage your expenses easily",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {

  return (
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${inter.className} ${display.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div className="relative  flex min-h-screen flex-col">
              <NextTopLoader color="var(--pp-brand)" showSpinner={false} />
              <Analytics />
              {children}
            </div>
          </ThemeProvider>
        </body>
      </html>
  );
}

