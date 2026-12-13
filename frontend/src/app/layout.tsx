import { Suspense } from "react";
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/ToastProvider";
import { CurrencyProvider } from "@/components/CurrencyProvider";

export const metadata: Metadata = {
  title: "Nestaway — Unique Stays & Vacation Rentals",
  description:
    "Discover and book cozy homes, villas, and unique getaways worldwide on Nestaway.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-canvas text-ink antialiased min-h-screen flex flex-col">
        <ToastProvider>
          <CurrencyProvider>
            {/* usePathname() is request-time data on dynamic routes (cacheComponents) */}
            <Suspense fallback={<div className="h-16 border-b border-line sm:h-20" />}>
              <Navbar />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Footer />
          </CurrencyProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
