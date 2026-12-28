"use client";
import { T } from "@/components/i18n";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { LogoOnDark } from "@/components/ui/logo";
import { AUTH_SLIDE_MS, AUTH_SLIDES, type AuthSlide } from "./slides";

const pad = (n: number) => String(n).padStart(2, "0");

function SlideDetail({ slide }: { slide: AuthSlide }) {
  if (slide.stats) {
    return (
      <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 [@media(max-height:720px)]:mt-5">
        {slide.stats.map(([label, value]) => (
          <div key={label} className="bg-ink/85 px-4 py-3.5">
            <dt className="text-[11px] text-ink-fg/55"><T>{label}</T></dt>
            <dd className="mt-1 font-mono text-lg font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  if (slide.regions) {
    return (
      <ul className="mt-8 space-y-3 border-t border-white/10 pt-6 [@media(max-height:720px)]:mt-5 [@media(max-height:720px)]:pt-4">
        {slide.regions.map((r) => (
          <li key={r.name} className="flex items-center justify-between gap-4 text-sm">
            <span className="flex min-w-0 items-center gap-2.5">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-signal" />
              <span className="truncate">{r.name}</span>
              <span className="hidden truncate text-ink-fg/40 xl:inline"><T>{r.note}</T></span>
            </span>
            <span className="font-mono text-xs text-ink-fg/60">{r.ms}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (slide.features) {
    return (
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-xs font-medium text-ink-fg/70 [@media(max-height:720px)]:mt-5 [@media(max-height:720px)]:pt-4">
        {slide.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2">
            <Icon d={ICONS.check} className="size-3.5" />
            {feature}
          </li>
        ))}
      </ul>
    );
  }

  return null;
}

/** Dark brand panel beside the auth forms: an auto-advancing showcase of MetroVPS infrastructure. */
export function AuthShowcase() {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [intent, setIntent] = useState<boolean | null>(null);
  const [cycle, setCycle] = useState(0);

  const autoplay = intent ?? !reduced;
  const running = autoplay && !hovered;
  const active = AUTH_SLIDES[index]!;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Restart the timer bar whenever playback resumes so the bar and the timeout stay in step.
  const wasRunning = useRef(running);
  useEffect(() => {
    if (running && !wasRunning.current) setCycle((c) => c + 1);
    wasRunning.current = running;
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % AUTH_SLIDES.length), AUTH_SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [running, index, cycle]);

  return (
    <aside
      role="region"
      aria-roledescription="carousel"
      aria-label="MetroVPS highlights"
      data-running={running}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative hidden overflow-hidden bg-ink text-ink-fg md:sticky md:top-3 md:m-3 md:ml-0 md:flex md:h-[calc(100dvh-1.5rem)] md:flex-col md:self-start md:rounded-3xl"
    >
      <div aria-hidden className="absolute inset-0">
        {AUTH_SLIDES.map((slide, i) => (
          <div
            key={slide.id}
            data-active={i === index}
            className={cx(
              "absolute inset-0 transition-opacity duration-[1200ms] ease-out",
              i === index ? "opacity-100" : "opacity-0",
            )}
          >
            <img
              src={slide.image}
              alt=""
              width={756}
              height={1344}
              draggable={false}
              fetchPriority={i === 0 ? "high" : undefined}
              className="auth-photo size-full object-cover object-center select-none"
            />
          </div>
        ))}
      </div>

      <div aria-hidden className="hero-grid absolute inset-0 opacity-60" />
      <div aria-hidden className="absolute inset-0 bg-ink/20" />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-ink from-10% via-ink/70 via-50% to-ink/10"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-b from-ink/85 from-0% via-transparent via-35% to-transparent"
      />

      <div className="relative z-10 flex flex-1 flex-col p-8 lg:p-10 xl:p-14">
        <div className="flex items-center justify-between gap-4">
          <LogoOnDark className="w-40" />
          <span className="text-[11px] font-medium text-ink-fg/55"><T>Customer console</T></span>
        </div>

        <div className="flex flex-1 flex-col justify-end pt-16 [@media(max-height:720px)]:pt-8">
          <div aria-live={running ? "off" : "polite"} aria-atomic="true" className="max-w-lg">
            <div key={active.id} className="auth-caption">
              <p className="hud flex items-center gap-2 text-[11px] font-medium text-ink-fg/70">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-signal" />
                {active.tag}
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold leading-[1.12] tracking-tight xl:text-[2.5rem]">
                <T>{active.title}</T>
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-fg/70">{active.body}</p>
              <SlideDetail slide={active} />
            </div>
          </div>
        </div>

        <div className="mt-9 flex items-center gap-3 [@media(max-height:720px)]:mt-6">
          <span aria-hidden className="w-14 shrink-0 font-mono text-[11px] tabular-nums text-ink-fg/50">
            {pad(index + 1)} / {pad(AUTH_SLIDES.length)}
          </span>
          <div className="flex flex-1 items-center gap-2">
            {AUTH_SLIDES.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show slide ${i + 1} of ${AUTH_SLIDES.length}: ${slide.title}`}
                aria-current={i === index ? "true" : undefined}
                className="group h-8 flex-1"
              >
                <span
                  className={cx(
                    "block h-1 overflow-hidden rounded-full transition-colors duration-150 group-hover:bg-white/35",
                    i === index ? "bg-white/25" : "bg-white/15",
                  )}
                >
                  {i === index && (
                    <span key={`${index}-${cycle}`} className="auth-timer block h-full origin-left rounded-full bg-ink-fg" />
                  )}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIntent(!autoplay)}
            aria-label={autoplay ? "Pause slideshow" : "Play slideshow"}
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/15 text-ink-fg/70 transition-colors duration-150 hover:border-white/35 hover:text-ink-fg"
          >
            <Icon d={autoplay ? ICONS.pause : ICONS.play} className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
