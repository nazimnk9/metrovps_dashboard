"use client";
import { button, Card } from "@/components/ui";
import { Icon } from "@/components/ui/icon";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card className="mx-auto max-w-lg animate-pop text-center">
      <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-bad/10 text-bad"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v6M12 16.5v.5" /></span>
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="mb-5 mt-1.5 text-sm text-mut">The details were logged on the server. Try again, or open a support ticket if it keeps happening.</p>
      <button onClick={reset} className={button()}>Try again</button>
    </Card>
  );
}
