import Link from "next/link";
import { Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-subtle">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-line pb-9 text-sm sm:grid-cols-3">
          <div className="space-y-3">
            <h4 className="font-semibold text-ink">Support</h4>
            <ul className="space-y-2.5 text-muted">
              <li>
                <Link href="/" className="underline-offset-4 transition hover:text-ink hover:underline">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/trips" className="underline-offset-4 transition hover:text-ink hover:underline">
                  Cancellation options
                </Link>
              </li>
              <li>
                <Link href="/" className="underline-offset-4 transition hover:text-ink hover:underline">
                  NestCover protection
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-ink">Hosting</h4>
            <ul className="space-y-2.5 text-muted">
              <li>
                <Link href="/host" className="underline-offset-4 transition hover:text-ink hover:underline">
                  Host on Nestaway
                </Link>
              </li>
              <li>
                <Link href="/host" className="underline-offset-4 transition hover:text-ink hover:underline">
                  Host Dashboard
                </Link>
              </li>
              <li>
                <Link href="/host" className="underline-offset-4 transition hover:text-ink hover:underline">
                  Superhost resources
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-ink">Explore</h4>
            <ul className="space-y-2.5 text-muted">
              <li>
                <Link href="/" className="underline-offset-4 transition hover:text-ink hover:underline">
                  Browse stays
                </Link>
              </li>
              <li>
                <Link href="/wishlists" className="underline-offset-4 transition hover:text-ink hover:underline">
                  Saved Wishlists
                </Link>
              </li>
              <li>
                <Link href="/trips" className="underline-offset-4 transition hover:text-ink hover:underline">
                  My Trips
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-xs text-muted sm:flex-row">
          <p>© 2026 Nestaway, Inc. · Built with Next.js &amp; FastAPI</p>
          <div className="flex items-center gap-4 font-medium text-body">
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
