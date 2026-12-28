import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { cookies, headers } from "next/headers";
import { LangProvider } from "@/components/i18n";
import "./globals.css";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const code = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-code", display: "swap" });
const bengali = Hind_Siliguri({ subsets: ["bengali"], weight: ["400", "500", "600", "700"], variable: "--font-bn", display: "swap" }); // Bangla text and the taka sign

export const metadata: Metadata = {
  title: { default: "MetroVPS Console", template: "%s · MetroVPS" },
  description: "MetroVPS customer console — deploy cloud servers, manage domains, DNS, billing and support in one place.",
  robots: { index: false, follow: false },
  icons: { icon: "/logo-mark.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f5fb" },
    { media: "(prefers-color-scheme: dark)", color: "#061020" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await headers(); // Forces dynamic rendering so each response gets its own CSP nonce.
  const jar = await cookies();
  const dark = jar.get("theme")?.value === "dark";
  const lang = jar.get("lang")?.value === "bn" ? "bn" : "en";
  return (
    <html lang={lang} className={`${body.variable} ${code.variable} ${bengali.variable} bg-bg ${dark ? "dark" : ""}`}>
      <body className="min-h-dvh bg-bg text-fg"><LangProvider lang={lang}>{children}</LangProvider></body>
    </html>
  );
}
