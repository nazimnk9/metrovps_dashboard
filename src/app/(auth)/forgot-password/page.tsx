import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Icon, ICONS } from "@/components/ui/icon";
import { ForgotForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return (
    <>
      <div className="mb-7">
        <p className="flex items-center gap-2 text-xs font-medium text-mut">
          <Icon d={ICONS.key} className="size-4 text-accent" /> <T>Account recovery</T>
        </p>
        <h1 className="mt-2 text-balance text-[1.75rem] font-semibold leading-tight tracking-tight"><T>Reset password</T></h1>
        <p className="mt-1.5 text-sm text-mut">Enter your account email and we&apos;ll generate a 6-digit reset code.</p>
      </div>
      <ForgotForm />
    </>
  );
}
