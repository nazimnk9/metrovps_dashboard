import type { Route } from "next";
import { RESOURCES, RESOURCE_IDS, type ResourceKind } from "@/lib/resources";

export interface NavItem { href: Route; label: string; icon: string }
export interface NavGroup { title: string; icon: string; items: NavItem[] }
const item = (href: Route, label: string, icon: string): NavItem => ({ href, label, icon });

const I = {
  home: "M4 11l8-7 8 7M6 10v10h12V10", briefcase: "M4 8h16v11H4zM9 8V5h6v3", key: "M15 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11.5 12.5L4 20M7 17l2 2",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01", swap: "M4 8h14l-4-4M20 16H6l4 4", globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  server: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01", plus: "M12 5v14M5 12h14", network: "M9 4h6v5H9zM3 15h6v5H3zM15 15h6v5h-6zM12 9v3M6 15v-3h12v3",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", finger: "M6 11a6 6 0 0 1 12 0v3M9 11a3 3 0 0 1 6 0v5M12 11v9M6 15v2M18 17v1",
  card: "M3 6h18v12H3zM3 10h18", file: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7", chat: "M4 5h16v11H9l-5 4z", ticket: "M6 4h12v16l-6-4-6 4z",
  history: "M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2", user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-5 15-5 16 0", lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  bell: "M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4", pulse: "M3 12h4l3-8 4 16 3-8h4", disk: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  wall: "M3 5h18v14H3zM3 10h18M3 15h18M9 5v5M15 10v5M9 15v4", book: "M4 5a3 3 0 0 1 3-2h13v15H7a3 3 0 0 0-3 3zM20 18v3H7", code: "M9 7l-5 5 5 5M15 7l5 5-5 5",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2", gift: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S10 3 8 4s0 3 4 3zm0 0s2-4 4-3 0 3-4 3z", team: "M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 21c1-6 13-6 14 0M17 5a3 3 0 0 1 0 6M18 15c3 1 4 3 4 6",
  monitor: "M3 4h18v12H3zM8 20h8M12 16v4",
};

const products = (group: ResourceKind["group"]) => RESOURCE_IDS.filter((k) => RESOURCES[k].group === group).map((k) => item(`/cloud/${k}` as Route, RESOURCES[k].title, RESOURCES[k].icon));

export const GROUPS: NavGroup[] = [
  { title: "Home", icon: I.home, items: [item("/overview", "Dashboard", I.home), item("/all", "All Services", I.list), item("/notifications", "Notifications", I.bell), item("/activity", "Activity Log", I.history), item("/status", "System Status", I.pulse), item("/reports", "Reports & Export", I.chart)] },
  {
    title: "Compute", icon: I.server,
    items: [item("/servers", "Servers", I.server), item("/deploy", "Order Server", I.plus), item("/volumes", "Volumes", I.disk), item("/backups", "Backups", I.history),
      item("/firewalls", "Firewalls", I.wall), item("/ips", "IP Addresses", I.network), item("/monitoring", "Monitoring", I.monitor), item("/tools", "Toolbox", I.code)],
  },
  { title: "Cloud", icon: I.disk, items: products("Cloud") },
  { title: "Web", icon: I.monitor, items: products("Web") },
  { title: "Automate", icon: I.history, items: products("Automation") },
  { title: "Domains", icon: I.globe, items: [item("/domains", "My Domains", I.globe), item("/domains/register", "Register Domain", I.plus), item("/dns", "DNS Zones", I.network)] },
  {
    title: "Billing", icon: I.card,
    items: [item("/billing", "Invoices", I.file), item("/billing/add-funds", "Add Funds", I.card), item("/billing/transactions", "Transactions", I.list),
      item("/billing/payment-methods", "Payment Methods", I.briefcase), item("/billing/usage", "Usage & Budget", I.chart), item("/billing/renewals", "Renewals", I.history), item("/referrals", "Refer & Earn", I.gift)],
  },
  { title: "Reseller", icon: I.briefcase, items: [item("/b2b", "B2B Dashboard", I.briefcase), item("/b2b/ledger", "B2B Ledger", I.list), item("/b2b/transfer", "Transfer Credit", I.swap), item("/b2b/api", "B2B API", I.key)] },
  {
    title: "Security", icon: I.shield,
    items: [item("/security/2fa", "Two-Factor Auth", I.shield), item("/security/ssh-keys", "SSH Keys", I.key), item("/security/passkeys", "Passkeys", I.finger),
      item("/security/sessions", "Sessions", I.monitor), item("/developers", "API & Webhooks", I.code)],
  },
  { title: "Support", icon: I.chat, items: [item("/support", "My Tickets", I.ticket), item("/support/new", "Open Ticket", I.chat), item("/support/knowledge", "Knowledge Base", I.book)] },
  { title: "Account", icon: I.user, items: [item("/settings", "My Profile", I.user), item("/settings/password", "Change Password", I.lock), item("/team", "Team Members", I.team), item("/limits", "Limits & Quotas", I.chart), item("/verification", "Verification", I.shield)] },
];
export const NAV = GROUPS.flatMap((g) => g.items);

/** The most specific menu entry that matches the current path. */
export const activeItem = (path: string) =>
  NAV.filter((n) => path === n.href || path.startsWith(`${n.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];

export const icon = (href: Route) => NAV.find((n) => n.href === href)!.icon;
