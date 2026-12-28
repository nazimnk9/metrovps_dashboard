import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <>
      <h1 className="text-3xl font-bold">Create account</h1>
      <p className="mb-7 mt-1 text-sm text-mut">It takes about a minute.</p>
      <RegisterForm />
    </>
  );
}
