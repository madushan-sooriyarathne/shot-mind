import { Button } from "@components/ui/button";
import { createClient } from "@lib/supabase/server";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { redirect } from "next/navigation";
import type * as React from "react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ShotMind — Smart Screenshot Indexer",
  description: "AI-powered screenshot collection and search engine",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-porcelain text-ink-black selection:bg-voltage-magenta selection:text-pure-white">
        {user && (
          <nav className="bg-pure-white/90 backdrop-blur-md border-b border-mist sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16 items-center">
                <Link href="/" className="flex items-center gap-3 group">
                  <div className="w-9 h-9 rounded-2xl plasma-gradient-bg flex items-center justify-center text-pure-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
                    S
                  </div>
                  <span className="text-xl font-bold tracking-tight text-ink-black">shotmind</span>
                </Link>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-stone font-medium">{user.email}</span>
                  <form
                    action={async () => {
                      "use server";
                      const supabase = await createClient();
                      await supabase.auth.signOut();
                      redirect("/login");
                    }}
                  >
                    <Button type="submit" size="sm" color="secondary">
                      Logout
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </nav>
        )}
        <main className={user ? "flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8" : "flex-1"}>
          {children}
        </main>
      </body>
    </html>
  );
}
