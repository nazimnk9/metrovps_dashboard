import type { Metadata } from "next";
import { Icon, ICONS } from "@/components/ui/icon";
import { ForgotForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return (
    <>
      <div className="mb-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs font-bold text-mut shadow-soft">
          <Icon d={ICONS.key} className="size-3.5 text-accent" /> Account recovery
        </span>
        <h1 className="mt-4 text-balance text-[2rem] font-extrabold leading-tight tracking-tight">Reset password</h1>
        <p className="mt-1.5 text-sm text-mut">Enter your account email and we&apos;ll generate a 6-digit reset code.</p>
      </div>
      <ForgotForm />
    </>
  );
}
