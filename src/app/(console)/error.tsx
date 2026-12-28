"use client";
import { button, Card } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card className="text-center">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="mb-4 mt-1 text-sm text-mut">The details were logged on the server.</p>
      <button onClick={reset} className={button()}>Try again</button>
    </Card>
  );
}
