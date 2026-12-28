import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Icon, ICONS } from "@/components/ui/icon";
import { RegisterForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <>
      <div className="mb-7">
        <p className="flex items-center gap-2 text-xs font-medium text-mut">
          <Icon d={ICONS.sparkles} className="size-4 text-accent" /> <T>Free to start</T>
        </p>
        <h1 className="mt-2 text-balance text-[1.75rem] font-semibold leading-tight tracking-tight"><T>Create your account</T></h1>
        <p className="mt-1.5 text-sm text-mut"><T>Launch servers, register domains and manage billing — it takes about a minute.</T></p>
      </div>
      <RegisterForm />
    </>
  );
}
