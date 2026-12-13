"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CurrencyCode = "USD" | "INR" | "EUR";

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number; // Conversion rate from 1 USD
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", rate: 1, label: "United States Dollar" },
  INR: { code: "INR", symbol: "₹", rate: 84, label: "Indian Rupee" },
  EUR: { code: "EUR", symbol: "€", rate: 0.92, label: "Euro" },
};

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountInUsd: number, showDecimals?: boolean) => string;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "USD",
  setCurrency: () => {},
  formatPrice: (amount) => `$${amount}`,
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");

  useEffect(() => {
    const saved = localStorage.getItem("nestaway-currency") as CurrencyCode | null;
    if (saved && CURRENCIES[saved]) {
      setCurrencyState(saved);
    }
  }, []);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    localStorage.setItem("nestaway-currency", code);
  };

  const formatPrice = (amountInUsd: number, showDecimals = false) => {
    const cfg = CURRENCIES[currency];
    const converted = amountInUsd * cfg.rate;

    const locale = currency === "INR" ? "en-IN" : "en-US";
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: showDecimals && currency !== "INR" ? 2 : 0,
      maximumFractionDigits: showDecimals && currency !== "INR" ? 2 : 0,
    }).format(currency === "INR" ? Math.round(converted) : converted);

    return `${cfg.symbol}${formatted}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
