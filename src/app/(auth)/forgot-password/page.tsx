import type { Metadata } from "next";
import { ForgotForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return (
    <>
      <h1 className="text-3xl font-bold">Reset password</h1>
      <p className="mb-7 mt-1 text-sm text-mut">We will send you a reset link.</p>
      <ForgotForm />
    </>
  );
}
