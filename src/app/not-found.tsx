import { T } from "@/components/i18n";
import Link from "next/link";
import { button } from "@/components/ui";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center"><Logo className="w-36" /></div>
        <p className="mt-9 font-mono text-sm font-medium text-mut"><T>Error 404</T></p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight"><T>Page not found</T></h1>
        <p className="mt-2 text-sm text-mut"><T>The page you are looking for moved, or it never existed.</T></p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/overview" className={button()}><T>Back to dashboard</T></Link>
          <Link href="/support/new" className={button("ghost")}><T>Contact support</T></Link>
        </div>
      </div>
    </main>
  );
}
