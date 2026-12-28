"use client";
import { useEffect } from "react";

/** Feeds the pointer position to `.spot` cards. Uses CSSOM, so the strict CSP allows it. */
export function Spotlight() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>(".spot");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - box.left}px`);
      card.style.setProperty("--my", `${e.clientY - box.top}px`);
    };
    const fine = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    const tilt = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>("[data-tilt]");
      if (!card || !fine) return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    };
    const rest = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>("[data-tilt]");
      if (card && !card.contains(e.relatedTarget as Node | null)) card.style.transform = "";
    };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointermove", tilt, { passive: true });
    addEventListener("pointerout", rest);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointermove", tilt);
      removeEventListener("pointerout", rest);
    };
  }, []);
  return null;
}
