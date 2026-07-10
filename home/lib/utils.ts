import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─────────────────────────────────────────────────────────────────────────────
// Date utilities
// ─────────────────────────────────────────────────────────────────────────────

/** Returns a human-readable relative time string, e.g. "3 minutes ago". */
export function formatDistanceToNow(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();

  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;

  return `${Math.floor(months / 12)}yr ago`;
}

/** Formats a date as "DD MMM YYYY", e.g. "12 Jan 2025". */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Supported currencies
// ─────────────────────────────────────────────────────────────────────────────

export const SUPPORTED_CURRENCIES = [
  { code: "INR", label: "Indian Rupee",        symbol: "₹",  flag: "🇮🇳" },
  { code: "USD", label: "US Dollar",           symbol: "$",  flag: "🇺🇸" },
  { code: "EUR", label: "Euro",                symbol: "€",  flag: "🇪🇺" },
  { code: "GBP", label: "British Pound",       symbol: "£",  flag: "🇬🇧" },
  { code: "JPY", label: "Japanese Yen",        symbol: "¥",  flag: "🇯🇵" },
  { code: "CAD", label: "Canadian Dollar",     symbol: "C$", flag: "🇨🇦" },
  { code: "AUD", label: "Australian Dollar",   symbol: "A$", flag: "🇦🇺" },
  { code: "CHF", label: "Swiss Franc",         symbol: "Fr", flag: "🇨🇭" },
  { code: "CNY", label: "Chinese Yuan",        symbol: "¥",  flag: "🇨🇳" },
  { code: "SGD", label: "Singapore Dollar",    symbol: "S$", flag: "🇸🇬" },
  { code: "AED", label: "UAE Dirham",          symbol: "د.إ", flag: "🇦🇪" },
  { code: "SAR", label: "Saudi Riyal",         symbol: "﷼",  flag: "🇸🇦" },
  { code: "BRL", label: "Brazilian Real",      symbol: "R$", flag: "🇧🇷" },
  { code: "ZAR", label: "South African Rand",  symbol: "R",  flag: "🇿🇦" },
  { code: "KRW", label: "South Korean Won",    symbol: "₩",  flag: "🇰🇷" },
  { code: "MXN", label: "Mexican Peso",        symbol: "$",  flag: "🇲🇽" },
  { code: "SEK", label: "Swedish Krona",       symbol: "kr", flag: "🇸🇪" },
  { code: "NZD", label: "New Zealand Dollar",  symbol: "NZ$",flag: "🇳🇿" },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Currency formatting
// ─────────────────────────────────────────────────────────────────────────────


/** Formats a number as a compact currency string using the given ISO 4217 code. */
export function formatCurrency(value: number, currencyCode: string = "INR"): string {
  const entry = SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode);
  const symbol = entry?.symbol ?? currencyCode;

  if (value >= 1_000_000) return `${symbol}${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${symbol}${(value / 1_000).toFixed(1)}K`;
  return `${symbol}${value.toLocaleString("en-IN")}`;
}

