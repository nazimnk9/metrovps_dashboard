import { T } from "@/components/i18n";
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
        <p className="flex items-center gap-2 text-xs font-medium text-mut">
          <Icon d={ICONS.shieldCheck} className="size-4 text-ok" /> <T>Secure sign in</T>
        </p>
        <h1 className="mt-2 text-balance text-[1.75rem] font-semibold leading-tight tracking-tight"><T>Welcome back</T></h1>
        <p className="mt-1.5 text-sm text-mut"><T>Sign in to open your MetroVPS console.</T></p>
      </div>
      {reset === "1" && (
        <p role="status" className="mb-5 flex animate-pop items-start gap-2.5 rounded-lg border border-ok/30 bg-ok/5 px-3.5 py-2.5 text-sm font-medium text-ok">
          <Icon d={ICONS.check} className="mt-0.5 size-4" /> <T>Password updated. Sign in with your new password.</T>
        </p>
      )}
      <LoginForm demoAvailable={demoAvailable} />
    </>
  );
}
