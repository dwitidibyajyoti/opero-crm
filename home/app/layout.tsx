import type { Metadata } from "next";
import { Geist } from "next/font/google";

import { ThemeScript } from "@/components/theme/ThemeScript";

import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

export const metadata: Metadata = {
  title: "ClientLane",
  description: "A premium CRM for freelancers to manage clients, invoices, tasks, and communication.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} font-sans`}>
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
