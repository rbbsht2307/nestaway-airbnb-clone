"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  User,
  Globe,
  ShieldCheck,
  MessageSquare,
  Heart,
  Briefcase,
  LayoutDashboard,
  Moon,
  Sun,
  Check,
} from "lucide-react";
import { useToast } from "./ToastProvider";
import { CURRENCIES, CurrencyCode, useCurrency } from "./CurrencyProvider";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const { currency, setCurrency } = useCurrency();

  const isHostMode = pathname.startsWith("/host");
  const [menuOpen, setMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("nestaway-theme");
    if (saved === "dark") {
      setDarkMode(true);
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("nestaway-theme", "dark");
      showToast("Dark mode enabled", "info");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("nestaway-theme", "light");
      showToast("Light mode enabled", "info");
    }
  };

  const handleSelectCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    setCurrencyOpen(false);
    showToast(`Currency switched to ${CURRENCIES[code].symbol} ${code}`, "info");
  };

  const handleToggleRole = () => {
    setMenuOpen(false);
    if (isHostMode) {
      showToast("Switched to Guest mode (Aarav Sharma)", "info");
      router.push("/");
    } else {
      showToast("Switched to Host mode (Maya Kapoor)", "info");
      router.push("/host");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Nestaway Brand Logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 rounded-xl text-xl font-bold tracking-tight text-brand sm:gap-2.5 sm:text-2xl"
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="h-8 w-8 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 sm:h-9 sm:w-9"
          >
            <defs>
              <linearGradient
                id="navNestawayGrad"
                x1="0"
                y1="0"
                x2="64"
                y2="64"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FF385C" />
                <stop offset="100%" stopColor="#D70466" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#navNestawayGrad)" />
            <path
              d="M15 31L32 16.5L49 31"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20 34C20 42.2843 25.3726 47 32 47C38.6274 47 44 42.2843 44 34"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M25.5 36.5C27.2 38.5 29.4 39.5 32 39.5C34.6 39.5 36.8 38.5 38.5 36.5"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
          <span>nestaway</span>
        </Link>

        {/* Center Quick Links */}
        <nav className="hidden items-center gap-1 rounded-full border border-line bg-subtle/70 p-1 text-sm font-medium md:flex">
          <Link
            href="/"
            className={`rounded-full px-4 py-1.5 transition ${
              pathname === "/"
                ? "bg-surface font-semibold text-ink shadow-card"
                : "text-muted hover:text-ink"
            }`}
          >
            Stays
          </Link>
          <Link
            href="/trips"
            className={`rounded-full px-4 py-1.5 transition ${
              pathname === "/trips"
                ? "bg-surface font-semibold text-ink shadow-card"
                : "text-muted hover:text-ink"
            }`}
          >
            My Trips
          </Link>
          <Link
            href="/wishlists"
            className={`rounded-full px-4 py-1.5 transition ${
              pathname === "/wishlists"
                ? "bg-surface font-semibold text-ink shadow-card"
                : "text-muted hover:text-ink"
            }`}
          >
            Wishlists
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="relative flex items-center gap-0.5 sm:gap-1.5">
          <button
            type="button"
            onClick={handleToggleRole}
            className="hidden cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-ink transition hover:bg-subtle lg:inline-flex"
          >
            {isHostMode ? "Switch to traveling" : "Switch to hosting"}
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            aria-label="Toggle dark mode"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            onClick={toggleDarkMode}
            className="icon-btn p-2.5"
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* Currency Selector Button */}
          <div className="relative">
            <button
              type="button"
              aria-label="Select currency"
              onClick={() => {
                setCurrencyOpen((o) => !o);
                setMenuOpen(false);
              }}
              className="icon-btn gap-1.5 whitespace-nowrap px-2.5 py-2 text-xs font-semibold sm:px-3"
            >
              <Globe className="w-4 h-4" />
              <span>{CURRENCIES[currency].symbol} <span className="max-[399px]:sr-only">{currency}</span></span>
            </button>

            {currencyOpen && (
              <div className="popover top-12 w-60">
                <p className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                  Choose Currency
                </p>
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                  const cfg = CURRENCIES[code];
                  const active = currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleSelectCurrency(code)}
                      className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 transition hover:bg-subtle ${
                        active ? "font-semibold text-brand" : "text-ink"
                      }`}
                    >
                      <span className="text-left">
                        <span className="block text-sm">
                          {cfg.symbol} {cfg.code}
                        </span>
                        <span className="block text-xs font-normal text-muted">
                          {cfg.label}
                        </span>
                      </span>
                      {active && <Check className="h-4 w-4 text-brand" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Profile Menu Pill */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen((o) => !o);
              setCurrencyOpen(false);
            }}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface py-1 pl-3 pr-1 transition hover:shadow-lift sm:gap-2.5 sm:py-1.5 sm:pr-2"
          >
            <Menu className="h-4 w-4 text-ink" />
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ${
                isHostMode ? "bg-linear-to-br from-brand to-brand-deep" : "bg-gray-700"
              }`}
            >
              {isHostMode ? "MK" : "AS"}
            </div>
          </button>

          {/* Profile Dropdown */}
          {menuOpen && (
            <div className="popover top-14 w-64">
              <div className="border-b border-line px-4 py-2.5">
                <p className="font-semibold text-ink">
                  {isHostMode ? "Maya Kapoor" : "Aarav Sharma"}
                </p>
                <p className="text-xs text-muted">
                  Active role:{" "}
                  <span className="font-semibold text-brand">
                    {isHostMode ? "Host" : "Guest"}
                  </span>
                </p>
              </div>

              <div className="py-1">
                <Link
                  href="/trips"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-ink transition hover:bg-subtle"
                >
                  <Briefcase className="h-4 w-4 text-muted" /> My Trips
                </Link>
                <Link
                  href="/wishlists"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-ink transition hover:bg-subtle"
                >
                  <Heart className="h-4 w-4 text-muted" /> Wishlists
                </Link>
                <Link
                  href="/host"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-ink transition hover:bg-subtle"
                >
                  <LayoutDashboard className="h-4 w-4 text-muted" /> Host Dashboard
                </Link>
              </div>

              <div className="border-t border-line py-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Guest–Host Messaging is coming soon!", "info");
                  }}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-body transition hover:bg-subtle"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageSquare className="h-4 w-4 text-muted" /> Messages
                  </span>
                  <span className="rounded-full bg-subtle px-2 py-0.5 text-[10px] font-semibold text-muted">
                    Soon
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Identity Verification is coming soon!", "info");
                  }}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-body transition hover:bg-subtle"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-muted" /> Verify Identity
                  </span>
                  <span className="rounded-full bg-subtle px-2 py-0.5 text-[10px] font-semibold text-muted">
                    Soon
                  </span>
                </button>
              </div>

              <div className="border-t border-line pt-1">
                <button
                  type="button"
                  onClick={handleToggleRole}
                  className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 font-semibold text-brand transition hover:bg-subtle"
                >
                  <User className="w-4 h-4" />
                  {isHostMode ? "Switch to Guest mode" : "Switch to Host mode"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
