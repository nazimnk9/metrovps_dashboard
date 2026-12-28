"use client";
import { T } from "@/components/i18n";
import { useState } from "react";
import { button } from ".";

export function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={button("ghost")} onClick={async () => { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); }}>
      <T>{done ? "Copied ✓" : "Copy"}</T>
    </button>
  );
}
