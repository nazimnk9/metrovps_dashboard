import type { Metadata } from "next";
import { Icon, ICONS } from "@/components/ui/icon";
import { RegisterForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <>
      <div className="mb-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs font-bold text-mut shadow-soft">
          <Icon d={ICONS.sparkles} className="size-3.5 text-accent" /> Free to start
        </span>
        <h1 className="mt-4 text-balance text-[2rem] font-extrabold leading-tight tracking-tight">Create your account</h1>
        <p className="mt-1.5 text-sm text-mut">Launch servers, register domains and manage billing — it takes about a minute.</p>
      </div>
      <RegisterForm />
    </>
  );
}
