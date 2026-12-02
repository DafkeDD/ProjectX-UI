import type { Metadata } from "next";

import { SiteHeader } from "@/components/site/site-header";
import { ThemeProvider } from "@/components/site/theme-provider";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CustomUI", template: "%s · CustomUI" },
  description: "Eigen componentenbibliotheek voor ProjectX: React en HTML, Tailwind of plain CSS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" suppressHydrationWarning>
      <body className="min-h-dvh font-sans">
        <ThemeProvider>
          <SiteHeader />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
