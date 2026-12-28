import { T } from "@/components/i18n";
import Link from "next/link";
import { AuthBanner, AuthDeck } from "@/components/auth/auth-deck";
import { ThemeButton } from "@/components/layout/theme-button";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh md:grid md:grid-cols-[minmax(0,11fr)_minmax(0,13fr)]">
      <AuthDeck />
      <section className="order-first flex min-h-dvh flex-col px-4 pb-8 sm:px-6 md:px-8 xl:px-12">
        <div className="flex items-center justify-between gap-3 py-4">
          <Link href="/login" className="md:hidden" aria-label="MetroVPS sign in"><Logo className="w-36 sm:w-40" /></Link>
          <ThemeButton className="ml-auto" />
        </div>
        <div className="mx-auto mt-2 w-full max-w-[26rem] md:hidden"><AuthBanner /></div>
        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          <div className="glass w-full max-w-[27rem] animate-rise rounded-3xl p-6 sm:p-8">{children}</div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-mut">
          <span>© {new Date().getFullYear()} <T>MetroVPS</T></span>
          <a className="transition-colors hover:text-fg" href="https://metrovps.com/legal/privacy-policy" target="_blank" rel="noreferrer"><T>Privacy</T></a>
          <a className="transition-colors hover:text-fg" href="https://metrovps.com/legal/terms-of-service" target="_blank" rel="noreferrer"><T>Terms</T></a>
        </div>
      </section>
    </main>
  );
}
