import type { Route } from "next";

export interface NavItem { href: Route; label: string; icon: string }
const item = (href: Route, label: string, icon: string): NavItem => ({ href, label, icon });

const I = {
  home: "M4 11l8-7 8 7M6 10v10h12V10", briefcase: "M4 8h16v11H4zM9 8V5h6v3", key: "M15 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11.5 12.5L4 20M7 17l2 2",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01", swap: "M4 8h14l-4-4M20 16H6l4 4", globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  rocket: "M14 4c4 0 6 2 6 6l-8 8-6-6zM6 12l-3 1 3-5h4M12 18l-1 3 5-3v-4M5 19l2-2", server: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01", plus: "M12 5v14M5 12h14",
  network: "M9 4h6v5H9zM3 15h6v5H3zM15 15h6v5h-6zM12 9v3M6 15v-3h12v3", shield: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z", finger: "M6 11a6 6 0 0 1 12 0v3M9 11a3 3 0 0 1 6 0v5M12 11v9M6 15v2M18 17v1",
  card: "M3 6h18v12H3zM3 10h18", file: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7", chat: "M4 5h16v11H9l-5 4z", ticket: "M6 4h12v16l-6-4-6 4z",
  history: "M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-5 15-5 16 0", lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
};

export const GROUPS: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [item("/overview", "Dashboard", I.home), item("/activity", "Activity Log", I.history)] },
  {
    title: "Services",
    items: [item("/servers", "My Services", I.server), item("/deploy", "Order New Service", I.plus), item("/ips", "Manage IPs", I.network)],
  },
  {
    title: "Domains & DNS",
    items: [item("/domains", "My Domains", I.rocket), item("/domains/register", "Domain Registration", I.globe), item("/dns", "DNS Management", I.server)],
  },
  {
    title: "Billing",
    items: [
      item("/billing", "Invoices", I.file), item("/billing/add-funds", "Add Funds", I.card),
      item("/b2b", "B2B Dashboard", I.briefcase), item("/b2b/ledger", "B2B Ledger", I.list), item("/b2b/transfer", "Transfer Credit", I.swap), item("/b2b/api", "B2B API", I.key),
    ],
  },
  {
    title: "Security",
    items: [item("/security/2fa", "Two-Factor Auth", I.shield), item("/security/ssh-keys", "SSH Keys", I.key), item("/security/passkeys", "Passkeys", I.finger)],
  },
  { title: "Support", items: [item("/support", "My Tickets", I.ticket), item("/support/new", "Open Ticket", I.chat)] },
  { title: "Account", items: [item("/settings", "My Profile", I.user), item("/settings/password", "Change Password", I.lock)] },
];
export const NAV = GROUPS.flatMap((g) => g.items);

/** The most specific menu entry that matches the current path. */
export const activeItem = (path: string) =>
  NAV.filter((n) => path === n.href || path.startsWith(`${n.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];

export const icon = (href: Route) => NAV.find((n) => n.href === href)!.icon;
