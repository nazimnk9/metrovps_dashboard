"use client";
import { T } from "@/components/i18n";
import { button, Card } from "@/components/ui";
import { Icon } from "@/components/ui/icon";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card className="mx-auto max-w-lg text-center">
      <span className="mx-auto mb-4 grid size-10 place-items-center rounded-lg bg-bad/10 text-bad"><Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v6M12 16.5v.5" className="size-[18px]" /></span>
      <h1 className="text-xl font-semibold tracking-tight"><T>Something went wrong</T></h1>
      <p className="mb-5 mt-1.5 text-sm text-mut"><T>The details were logged on the server. Try again, or open a support ticket if it keeps happening.</T></p>
      <button onClick={reset} className={button()}><T>Try again</T></button>
    </Card>
  );
}
