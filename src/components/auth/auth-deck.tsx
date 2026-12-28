import { T } from "@/components/i18n";
import { AuthShowcase } from "./auth-showcase";
import { AUTH_SLIDES } from "./slides";

/** Dark brand panel beside the auth forms. */
export function AuthDeck() {
  return <AuthShowcase />;
}

/** Compact brand panel shown above the forms on phones and tablets. */
export function AuthBanner() {
  const slide = AUTH_SLIDES[0]!;

  return (
    <div className="relative overflow-hidden rounded-xl bg-ink px-5 py-5 text-ink-fg">
      <img
        src={slide.image}
        alt=""
        aria-hidden
        width={756}
        height={1344}
        className="absolute inset-0 size-full object-cover object-[center_60%]"
      />
      <div aria-hidden className="absolute inset-0 bg-linear-to-r from-ink via-ink/85 to-ink/20" />
      <div className="relative">
        <p className="text-xs font-medium text-ink-fg/60"><T>MetroVPS customer console</T></p>
        <p className="mt-1.5 text-xl font-semibold leading-snug tracking-tight"><T>{slide.title}</T></p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-fg/65">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-signal" /> <T>All systems operational</T>
          </span>
          <span className="font-mono"><T>99.99% uptime</T></span>
        </p>
      </div>
    </div>
  );
}
