import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Inter } from 'next/font/google'
import NextTopLoader from "nextjs-toploader";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { auth } from "@/auth";
import { getUserById } from "@/data/user";
import { SessionProvider } from "next-auth/react";
import {Toaster } from '@/components/ui/sonner';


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
  const activeUser = await getUserById(session?.user.id ?? '');

  return (
    <SessionProvider session={session}>
    <html lang="en">
      <body className={`${inter.className} ${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative flex min-h-screen flex-col">
            <NextTopLoader color="#ffffff"  showSpinner={false} /> 
            <Navbar  user={activeUser }/>
            <div className="flex-1">{children}</div>
            <Toaster richColors />
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
    </SessionProvider>
  )
}

