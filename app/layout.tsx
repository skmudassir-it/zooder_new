import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zooder",
  description: "Zooder — Share what's happening",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-black text-white flex justify-center">
        <div className="flex w-full max-w-[1265px]">
          <Sidebar />
          <main className="flex-1 min-w-0 border-x border-zinc-800 max-w-[600px]">
            {children}
          </main>
          {/* Right sidebar — placeholder for trends/who to follow (later) */}
          <aside className="hidden xl:block w-[350px] ml-8" />
        </div>
      </body>
    </html>
  );
}
