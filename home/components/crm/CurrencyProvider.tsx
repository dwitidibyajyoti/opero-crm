"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getProfileAction } from "@/lib/actions/profile";
import { formatCurrency as formatCurrencyUtil } from "@/lib/utils";

type CurrencyContextValue = {
  /** ISO 4217 currency code, e.g. "INR", "USD". */
  currency: string;
  /** Update the in-memory currency (call after saving to backend). */
  setCurrency: (code: string) => void;
  /** Format a numeric value using the user's selected currency. */
  formatCurrency: (value: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "INR",
  setCurrency: () => {},
  formatCurrency: (v) => formatCurrencyUtil(v, "INR"),
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState("INR");

  // Load user's currency preference on mount
  useEffect(() => {
    getProfileAction().then((res) => {
      if (res.profile?.currency) {
        setCurrency(res.profile.currency);
      }
    });
  }, []);

  const formatCurrency = useCallback(
    (value: number) => formatCurrencyUtil(value, currency),
    [currency],
  );

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

/** Hook to access the user's currency preference and formatter. */
export function useCurrency() {
  return useContext(CurrencyContext);
}
