import { auth } from "@/auth";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from "@/components/ui/theme-provider";
import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {

  const session = await auth();

  return (
    <SessionProvider session={session}>
      <html lang="en">
        <body
          className={`${inter.className} ${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <div className="relative  flex min-h-screen flex-col">
              <NextTopLoader color="#C2410C" showSpinner={false} />
              <Analytics />
              <InstallPrompt />
              <Navbar />
              <div className="flex-1 max-w-full">{children}</div>
              <Toaster richColors />
              <Footer />
            </div>
          </ThemeProvider>
        </body>
      </html>
    </SessionProvider>
  );
}

