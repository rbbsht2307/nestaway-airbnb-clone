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
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Nestaway Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#FF385C] font-bold text-2xl tracking-tight group"
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="w-9 h-9 transition-transform duration-200 group-hover:scale-105"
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
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            href="/"
            className={`pb-1 transition ${
              pathname === "/"
                ? "text-gray-900 font-semibold border-b-2 border-gray-900"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Stays
          </Link>
          <Link
            href="/trips"
            className={`pb-1 transition ${
              pathname === "/trips"
                ? "text-gray-900 font-semibold border-b-2 border-gray-900"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            My Trips
          </Link>
          <Link
            href="/wishlists"
            className={`pb-1 transition ${
              pathname === "/wishlists"
                ? "text-gray-900 font-semibold border-b-2 border-gray-900"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Wishlists
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={handleToggleRole}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-gray-800 hover:bg-gray-100 transition cursor-pointer"
          >
            {isHostMode ? "Switch to traveling" : "Switch to hosting"}
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            aria-label="Toggle dark mode"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            onClick={toggleDarkMode}
            className="p-2.5 rounded-full hover:bg-gray-100 text-gray-700 transition cursor-pointer"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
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
              className="flex items-center gap-1.5 px-3 py-2 rounded-full hover:bg-gray-100 text-gray-700 text-xs font-semibold transition cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              <span>{CURRENCIES[currency].symbol} {currency}</span>
            </button>

            {currencyOpen && (
              <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-xl border border-gray-200 py-2 text-sm z-50 animate-modal">
                <p className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wide text-gray-400">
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
                      className={`w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 cursor-pointer ${
                        active ? "font-semibold text-[#FF385C]" : "text-gray-800"
                      }`}
                    >
                      <span className="text-left">
                        <span className="block text-sm">
                          {cfg.symbol} {cfg.code}
                        </span>
                        <span className="block text-xs text-gray-400 font-normal">
                          {cfg.label}
                        </span>
                      </span>
                      {active && <Check className="w-4 h-4 text-[#FF385C]" />}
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
            className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full border border-gray-300 hover:shadow-md transition cursor-pointer bg-white"
          >
            <Menu className="w-4 h-4 text-gray-700" />
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                isHostMode ? "bg-[#FF385C]" : "bg-gray-700"
              }`}
            >
              {isHostMode ? "MK" : "AS"}
            </div>
          </button>

          {/* Profile Dropdown */}
          {menuOpen && (
            <div className="absolute right-0 top-14 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 py-2 text-sm z-50 animate-modal">
              <div className="px-4 py-2.5 border-b border-gray-100">
                <p className="font-semibold text-gray-900">
                  {isHostMode ? "Maya Kapoor" : "Aarav Sharma"}
                </p>
                <p className="text-xs text-gray-500">
                  Active role:{" "}
                  <span className="font-semibold text-[#FF385C]">
                    {isHostMode ? "Host" : "Guest"}
                  </span>
                </p>
              </div>

              <div className="py-1">
                <Link
                  href="/trips"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-gray-50 text-gray-800"
                >
                  <Briefcase className="w-4 h-4 text-gray-500" /> My Trips
                </Link>
                <Link
                  href="/wishlists"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-gray-50 text-gray-800"
                >
                  <Heart className="w-4 h-4 text-gray-500" /> Wishlists
                </Link>
                <Link
                  href="/host"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-gray-50 text-gray-800"
                >
                  <LayoutDashboard className="w-4 h-4 text-gray-500" /> Host Dashboard
                </Link>
              </div>

              <div className="border-t border-gray-100 py-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Guest–Host Messaging is coming soon!", "info");
                  }}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 text-gray-700 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageSquare className="w-4 h-4 text-gray-500" /> Messages
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                    Soon
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Identity Verification is coming soon!", "info");
                  }}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 text-gray-700 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-gray-500" /> Verify Identity
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                    Soon
                  </span>
                </button>
              </div>

              <div className="border-t border-gray-100 pt-1">
                <button
                  type="button"
                  onClick={handleToggleRole}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-gray-50 font-semibold text-[#FF385C] cursor-pointer"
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
