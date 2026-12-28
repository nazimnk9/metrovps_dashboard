import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { cookies, headers } from "next/headers";
import "./globals.css";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });
const bengali = Hind_Siliguri({ subsets: ["bengali"], weight: ["600", "700"], variable: "--font-bn", display: "swap" }); // for the taka sign

export const metadata: Metadata = {
  title: { default: "MetroVPS Console", template: "%s · MetroVPS" },
  description: "MetroVPS customer console — deploy cloud servers, manage domains, DNS, billing and support in one place.",
  robots: { index: false, follow: false },
  icons: { icon: "/logo-mark.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#edf2fb" },
    { media: "(prefers-color-scheme: dark)", color: "#050b18" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await headers(); // Forces dynamic rendering so each response gets its own CSP nonce.
  const dark = (await cookies()).get("theme")?.value === "dark";
  return (
    <html lang="en" className={`${body.variable} ${code.variable} ${bengali.variable} bg-bg ${dark ? "dark" : ""}`}>
      <body className="min-h-dvh bg-bg text-fg">{children}</body>
    </html>
  );
}
