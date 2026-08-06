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
  title: "Screenshot Indexer",
  description: "Screenshot Indexer app",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50">
        {user && (
          <nav className="bg-white border-b sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16 items-center">
                <Link href="/" className="text-xl font-bold">
                  Screenshot Indexer
                </Link>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">{user.email}</span>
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
