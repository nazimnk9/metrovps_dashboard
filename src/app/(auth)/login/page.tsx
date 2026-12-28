import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <>
      <h1 className="text-3xl font-bold">Sign in</h1>
      <p className="mb-7 mt-1 text-sm text-mut">Welcome back to your console.</p>
      <LoginForm />
    </>
  );
}
