import Link from "next/link";
import { AuthBanner, AuthDeck } from "@/components/auth/auth-deck";
import { Ambient } from "@/components/layout/ambient";
import { ThemeButton } from "@/components/layout/theme-button";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      <Ambient />
      <AuthDeck />
      <section className="relative flex flex-col px-4 pb-8 sm:px-8 lg:min-h-dvh lg:px-12 lg:pb-6 lg:pt-6">
        <div className="flex items-center justify-between gap-3 py-3 lg:justify-end lg:py-2">
          <Link href="/login" className="lg:hidden" aria-label="MetroVPS sign in"><Logo className="w-36 sm:w-40" /></Link>
          <ThemeButton />
        </div>
        <div className="mx-auto mt-2 w-full max-w-[27rem] lg:hidden"><AuthBanner /></div>
        <div className="flex flex-1 items-center justify-center py-6 sm:py-10">
          <div className="w-full max-w-[27rem] animate-rise">{children}</div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-mut">
          <span>© {new Date().getFullYear()} MetroVPS</span>
          <a className="transition hover:text-accent" href="https://metrovps.com/legal/privacy-policy" target="_blank" rel="noreferrer">Privacy</a>
          <a className="transition hover:text-accent" href="https://metrovps.com/legal/terms-of-service" target="_blank" rel="noreferrer">Terms</a>
        </div>
      </section>
    </main>
  );
}
