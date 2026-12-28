import { Aurora } from "@/components/layout/aurora";
import { ThemeButton } from "@/components/layout/theme-button";
import { Logo } from "@/components/ui/logo";

const features = ["Quick deploy", "Live server status", "Easy billing", "Support tickets"];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative mx-auto grid min-h-dvh max-w-6xl content-center items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
      <Aurora />
      <ThemeButton className="fixed right-4 top-4" />
      <section className="max-lg:mx-auto max-lg:w-full max-lg:max-w-md">
        <Logo className="w-48 sm:w-56" />
        <h2 className="mt-12 animate-rise text-5xl font-extrabold leading-[1.08] tracking-tight max-lg:hidden xl:text-6xl">
          Your cloud,<br />ready to <span className="animate-shine bg-linear-to-r from-brand via-brand-sky to-brand bg-[length:200%] bg-clip-text text-transparent">fly.</span>
        </h2>
        <ul className="stagger mt-8 flex flex-wrap gap-2 max-lg:hidden">
          {features.map((f) => <li key={f} className="glass rounded-2xl px-4 py-2.5 text-sm font-bold">{f}</li>)}
        </ul>
      </section>
      <div className="glass mx-auto w-full max-w-md animate-rise rounded-3xl p-6 sm:p-8">{children}</div>
    </main>
  );
}
