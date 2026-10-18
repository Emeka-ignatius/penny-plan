import { ThemeProvider } from "@/components/ui/theme-provider";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Analytics } from "@vercel/analytics/react"
import "./globals.css";
import { InstallPrompt } from "@/components/shared/install-prompt";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


const inter = Inter({ subsets: ["latin"] })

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
      <html lang="en">
        <body
          className={`${inter.className} ${geistSans.variable} ${geistMono.variable} antialiased`}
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
              <InstallPrompt />
              {children}
            </div>
          </ThemeProvider>
        </body>
      </html>
  );
}

