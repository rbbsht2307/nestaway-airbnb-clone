import Link from "next/link";
import { Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-8 border-b border-gray-200 text-sm">
          <div className="space-y-2.5">
            <h4 className="font-semibold text-gray-900">Support</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link href="/" className="hover:underline">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/trips" className="hover:underline">
                  Cancellation options
                </Link>
              </li>
              <li>
                <Link href="/" className="hover:underline">
                  NestCover protection
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-semibold text-gray-900">Hosting</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link href="/host" className="hover:underline">
                  Host on Nestaway
                </Link>
              </li>
              <li>
                <Link href="/host" className="hover:underline">
                  Host Dashboard
                </Link>
              </li>
              <li>
                <Link href="/host" className="hover:underline">
                  Superhost resources
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-semibold text-gray-900">Explore</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link href="/" className="hover:underline">
                  Browse stays
                </Link>
              </li>
              <li>
                <Link href="/wishlists" className="hover:underline">
                  Saved Wishlists
                </Link>
              </li>
              <li>
                <Link href="/trips" className="hover:underline">
                  My Trips
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2026 Nestaway, Inc. · Built with Next.js &amp; FastAPI</p>
          <div className="flex items-center gap-4 font-medium text-gray-700">
            <span className="flex items-center gap-1.5">
              <Globe className="w-4 h-4" /> English (US)
            </span>
            <span>$ USD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
