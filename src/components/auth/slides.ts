/** Auto-advance interval; keep in sync with the .auth-timer duration in globals.css. */
export const AUTH_SLIDE_MS = 6500;

export type AuthSlide = {
  id: string;
  image: string;
  tag: string;
  title: string;
  body: string;
  stats?: readonly (readonly [label: string, value: string])[];
  regions?: readonly { name: string; note: string; ms: string }[];
  features?: readonly string[];
};

export const AUTH_SLIDES: readonly AuthSlide[] = [
  {
    id: "console",
    image: "/auth/slide-console.webp",
    tag: "Customer console",
    title: "Cloud infrastructure, under control.",
    body: "Deploy VPS in Dhaka and Singapore and manage servers, domains, DNS and billing from one console.",
    stats: [
      ["Uptime", "99.99%"],
      ["Deploys today", "128"],
      ["Avg. latency", "24 ms"],
    ],
  },
  {
    id: "network",
    image: "/auth/slide-network.webp",
    tag: "Two regions, one network",
    title: "12\u00a0ms in Dhaka. 34\u00a0ms in Singapore.",
    body: "Local peering in Dhaka and an APAC edge in Singapore keep your workloads close to the people who use them.",
    regions: [
      { name: "Dhaka, Bangladesh", note: "Local peering", ms: "12 ms" },
      { name: "Singapore", note: "APAC edge", ms: "34 ms" },
      { name: "Off-site backup", note: "Daily snapshots", ms: "41 ms" },
    ],
  },
  {
    id: "ops",
    image: "/auth/slide-ops.webp",
    tag: "Always watching",
    title: "Monitored around the clock.",
    body: "Realtime metrics, daily off-site snapshots and local engineers on call — issues are caught before you notice them.",
    features: ["Hardened by default", "Realtime metrics", "24/7 local support"],
  },
];
