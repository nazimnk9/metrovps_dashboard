import type { Metadata } from "next";
import { Icon, ICONS } from "@/components/ui/icon";
import { LoginForm } from "@/features/auth/forms";
import { env } from "@/server/env";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { reset } = await searchParams;
  const demoAvailable = env().ALLOW_DEMO === "true" && !!env().DEMO_EMAIL;

  return (
    <>
      <div className="mb-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs font-bold text-mut shadow-soft">
          <Icon d={ICONS.shieldCheck} className="size-3.5 text-ok" /> Secure sign in
        </span>
        <h1 className="mt-4 text-balance text-[2rem] font-extrabold leading-tight tracking-tight">Welcome back</h1>
        <p className="mt-1.5 text-sm text-mut">Sign in to open your MetroVPS console.</p>
      </div>
      {reset === "1" && (
        <p role="status" className="mb-5 flex animate-pop items-start gap-2.5 rounded-xl border border-ok/30 bg-ok/10 px-3.5 py-2.5 text-sm font-semibold text-ok">
          <Icon d={ICONS.check} className="mt-0.5 size-4" /> Password updated. Sign in with your new password.
        </p>
      )}
      <LoginForm demoAvailable={demoAvailable} />
    </>
  );
}
