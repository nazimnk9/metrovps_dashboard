import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import { cookies, headers } from "next/headers";
import "./globals.css";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });
const bengali = Hind_Siliguri({ subsets: ["bengali"], weight: ["600", "700"], variable: "--font-bn" }); // for the taka sign

export const metadata: Metadata = {
  title: { default: "MetroVPS Console", template: "%s · MetroVPS" },
  robots: { index: false, follow: false },
  icons: { icon: "/logo-mark.png" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await headers(); // Forces dynamic rendering so each response gets its own CSP nonce.
  const dark = (await cookies()).get("theme")?.value === "dark";
  return (
    <html lang="en" className={`${body.variable} ${bengali.variable} ${dark ? "dark" : ""}`}>
      <body>{children}</body>
    </html>
  );
}
