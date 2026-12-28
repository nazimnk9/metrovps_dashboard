import { Icon, ICONS } from "@/components/ui/icon";
import { LogoOnDark } from "@/components/ui/logo";

const NODES = [
  { name: "Dhaka", ms: "12 ms", x: 86, y: 78 },
  { name: "Singapore", ms: "34 ms", x: 374, y: 66 },
  { name: "Edge CDN", ms: "9 ms", x: 96, y: 194 },
  { name: "Backup", ms: "41 ms", x: 366, y: 196 },
];
const WIRES = [
  { d: "M230 130 Q 160 94 86 78", dur: "3.1s", delay: "0s" },
  { d: "M230 130 Q 318 86 374 66", dur: "3.6s", delay: ".6s" },
  { d: "M230 130 Q 160 176 96 194", dur: "3.9s", delay: "1.1s" },
  { d: "M230 130 Q 316 178 366 196", dur: "3.3s", delay: "1.7s" },
];

/** Animated map of regions wired to the core. Decoration: the SMIL dots are hidden for reduced motion. */
function Network() {
  return (
    <svg viewBox="0 0 460 260" className="mx-auto w-full max-h-[290px]" role="img" aria-label="Live map of MetroVPS regions connected to the core network">
      <defs>
        <pattern id="auth-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="rgb(255 255 255 / .06)" strokeWidth="1" />
        </pattern>
        <radialGradient id="auth-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8fe3ff" />
          <stop offset="55%" stopColor="#2b8cff" />
          <stop offset="100%" stopColor="#0052e0" />
        </radialGradient>
      </defs>
      <rect width="460" height="260" fill="url(#auth-grid)" />
      {WIRES.map((w) => (
        <g key={w.d}>
          <path d={w.d} fill="none" stroke="rgb(140 190 255 / .3)" strokeWidth="1.3" strokeDasharray="2 6" strokeLinecap="round" />
          <circle r="6" fill="#38c6ff" opacity=".25" className="packet">
            <animateMotion dur={w.dur} begin={w.delay} repeatCount="indefinite" path={w.d} />
          </circle>
          <circle r="2.6" fill="#8fe3ff" className="packet">
            <animateMotion dur={w.dur} begin={w.delay} repeatCount="indefinite" path={w.d} />
          </circle>
        </g>
      ))}
      {NODES.map((n) => (
        <g key={n.name}>
          <circle cx={n.x} cy={n.y} r="22" fill="rgb(75 147 255 / .18)" className="origin-center [transform-box:fill-box] animate-halo" />
          <circle cx={n.x} cy={n.y} r="15" fill="#0a1c3f" stroke="rgb(130 185 255 / .55)" strokeWidth="1.2" />
          <circle cx={n.x} cy={n.y} r="4.5" fill="#3ecbff" />
          <text x={n.x} y={n.y + 32} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="rgb(233 241 255 / .9)">{n.name}</text>
          <text x={n.x} y={n.y + 45} textAnchor="middle" fontSize="9" fill="rgb(150 175 220 / .85)" fontFamily="var(--font-code)">{n.ms}</text>
        </g>
      ))}
      <circle cx="230" cy="130" r="34" fill="none" stroke="rgb(120 180 255 / .22)" strokeWidth="1" />
      <circle cx="230" cy="130" r="24" fill="rgb(0 97 255 / .3)" />
      <circle cx="230" cy="130" r="15" fill="url(#auth-core)" stroke="rgb(255 255 255 / .35)" strokeWidth="1" />
      <circle cx="230" cy="130" r="4.5" fill="#ffffff" />
    </svg>
  );
}

/** Dark brand panel beside the auth forms. */
export function AuthDeck() {
  return (
      <aside className="relative hidden overflow-hidden bg-ink p-8 text-white lg:flex lg:flex-col xl:p-12">
        <div aria-hidden className="absolute inset-0 hero-grid [mask-image:radial-gradient(ellipse_at_20%_0%,#000,transparent_72%)]" />
        <div aria-hidden className="absolute -left-24 top-1/4 size-[26rem] rounded-full bg-brand/30 blur-[130px]" />
        <div aria-hidden className="absolute -bottom-40 right-0 size-[30rem] rounded-full bg-brand-sky/20 blur-[140px]" />

        <div className="relative flex items-center justify-between gap-4">
          <LogoOnDark className="w-44" />
          <span className="hud rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-semibold text-white/60">Cloud console · v2</span>
        </div>

        <div className="relative my-auto max-w-xl py-6">
          <p className="hud flex items-center gap-2 text-[11px] font-semibold text-brand-sky">
            <Icon d={ICONS.bolt} className="size-3.5" /> Deploy in seconds
          </p>
          <h2 className="mt-3 text-balance text-4xl font-extrabold leading-[1.06] tracking-tight xl:text-5xl">
            Your cloud, <span className="text-gradient">ready to fly.</span>
          </h2>
          <p className="mt-3 max-w-lg text-pretty text-[15px] leading-relaxed text-white/65">
            High-performance VPS in Dhaka and Singapore with instant provisioning, live metrics, and one console for servers, domains, DNS and billing.
          </p>

          <div className="relative mt-6 animate-rise [animation-delay:.15s]">
            <div className="relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.04] p-4 shadow-[inset_0_1px_0_rgb(255_255_255/.08),0_30px_60px_-30px_rgb(0_0_0/.7)] backdrop-blur">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="hud flex items-center gap-2 text-[10px] font-semibold text-white/55">
                  <span className="relative flex size-1.5" aria-hidden>
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-70" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-signal" />
                  </span>
                  Network pulse
                </p>
                <span className="rounded-full border border-signal/25 bg-signal/10 px-2.5 py-0.5 text-[11px] font-bold text-signal">All systems operational</span>
              </div>
              <Network />
              <dl className="mt-2 grid grid-cols-3 gap-2">
                {[["Uptime", "99.99%"], ["Deploys today", "128"], ["Avg. latency", "24 ms"]].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                    <dt className="hud text-[9px] font-semibold text-white/50">{k}</dt>
                    <dd className="mt-0.5 font-mono text-base font-bold text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-black/30 px-4 py-2.5 font-mono text-[11px] leading-5 text-white/70 [@media(max-height:880px)]:hidden">
            <p><span className="text-brand-sky">$</span> metrovps deploy --plan server-swift --region dhaka</p>
            <p className="text-signal">✓ Server ready in 42s <span className="text-white/40">· 203.0.113.71 · 4 vCPU / 8 GB</span></p>
            <p className="text-white/55">metrovps login <span className="animate-blink">▍</span></p>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-white/55">
          <span className="flex items-center gap-2"><Icon d={ICONS.shieldCheck} className="size-4 text-brand-sky" /> Hardened by default</span>
          <span className="flex items-center gap-2"><Icon d={ICONS.activity} className="size-4 text-brand-sky" /> Realtime metrics</span>
          <span className="flex items-center gap-2"><Icon d={ICONS.clock} className="size-4 text-brand-sky" /> 24/7 local support</span>
        </div>
      </aside>
  );
}

/** Compact brand hero shown above the forms on phones and tablets. */
export function AuthBanner() {
  return (
    <div className="relative overflow-hidden rounded-[1.7rem] bg-ink px-6 py-6 text-white lg:hidden">
      <div aria-hidden className="absolute inset-0 hero-grid opacity-70" />
      <div aria-hidden className="absolute -right-16 -top-20 size-64 rounded-full bg-brand/35 blur-[90px]" />
      <div className="relative">
        <p className="hud flex items-center gap-2 text-[10px] font-semibold text-brand-sky"><Icon d={ICONS.bolt} className="size-3.5" /> MetroVPS cloud console</p>
        <p className="mt-2 text-balance text-[1.6rem] font-extrabold leading-[1.1] tracking-tight">Your cloud, <span className="text-gradient">ready to fly.</span></p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-white/60">
          <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-signal" /> All systems operational</span>
          <span className="font-mono text-white/50">99.99% uptime</span>
        </p>
      </div>
    </div>
  );
}
