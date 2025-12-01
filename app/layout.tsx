import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RARE-VISION 2026 - ICPR Competition",
  description:
    "Robust AI for Rare Events in Video Capsule Endoscopy (VCE). ICPR 2026 competition focusing on class imbalance and spatiotemporal modeling for automated detection of anatomical regions and rare pathological findings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white dark:bg-black text-black dark:text-white`}
      >
        <Navbar />
        <main className="min-h-screen pt-24 bg-white dark:bg-black">
          {children}
        </main>
      </body>
    </html>
  );
}
