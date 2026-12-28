"use client";
import { createContext, useCallback, useContext } from "react";
import { BN } from "@/lib/bn";

export type Lang = "en" | "bn";
const LangContext = createContext<Lang>("en");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

const bn = (text: string): string => (Object.hasOwn(BN, text) ? BN[text]! : text);
/** Phrases built from a fixed part and a changing part. */
const PATTERNS: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^New (.+)$/, (m) => (bn(m[1]!) === m[1] ? m[0] : `নতুন ${bn(m[1]!)}`)],
  [/^(Good (?:morning|afternoon|evening)), (.+)$/, (m) => `${bn(m[1]!)}, ${m[2]}`],
];
function translate(text: string) {
  if (Object.hasOwn(BN, text)) return BN[text]!;
  for (const [pattern, build] of PATTERNS) {
    const match = pattern.exec(text);
    if (match) return build(match);
  }
  return text;
}

/** Translates an English interface string. Unknown strings, and anything the user typed, stay as they are. */
export function useT() {
  const lang = useContext(LangContext);
  return useCallback((text: string) => (lang === "bn" ? translate(text) : text), [lang]);
}

/** Same, for use inside server components. Anything that is not a string is passed through. */
export function T({ children }: { children: React.ReactNode }) {
  const t = useT();
  return typeof children === "string" ? t(children) : children;
}
