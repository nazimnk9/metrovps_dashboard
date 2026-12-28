import type { Metadata } from "next";
import { Icon, ICONS } from "@/components/ui/icon";
import { RegisterForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <>
      <div className="mb-7">
        <p className="flex items-center gap-2 text-xs font-medium text-mut">
          <Icon d={ICONS.sparkles} className="size-4 text-accent" /> Free to start
        </p>
        <h1 className="mt-2 text-balance text-[1.75rem] font-semibold leading-tight tracking-tight">Create your account</h1>
        <p className="mt-1.5 text-sm text-mut">Launch servers, register domains and manage billing — it takes about a minute.</p>
      </div>
      <RegisterForm />
    </>
  );
}
