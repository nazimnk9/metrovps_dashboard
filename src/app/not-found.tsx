import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-content-center gap-3 text-center">
      <h1 className="text-6xl font-bold text-accent">404</h1>
      <p className="text-mut">This page does not exist.</p>
      <Link href="/overview" className="underline">Back to overview</Link>
    </main>
  );
}
