import Link from "next/link";
import { Ambient } from "@/components/layout/ambient";
import { button } from "@/components/ui";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center px-4">
      <Ambient />
      <div className="glass relative w-full max-w-md animate-rise overflow-hidden rounded-[1.8rem] p-8 text-center">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand to-brand-sky" />
        <div className="flex justify-center"><Logo className="w-40" /></div>
        <p className="mt-7 text-gradient font-mono text-6xl font-extrabold tracking-tight">404</p>
        <h1 className="mt-2 text-xl font-bold">Page not found</h1>
        <p className="mt-1.5 text-sm text-mut">The page you are looking for moved, or it never existed.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/overview" className={button()}>Back to dashboard</Link>
          <Link href="/support/new" className={button("ghost")}>Contact support</Link>
        </div>
      </div>
    </main>
  );
}
