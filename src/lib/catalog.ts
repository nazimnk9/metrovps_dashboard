// Plan catalogue as shown on the current dashboard. The real backend should own these.
import type { Cycle, Processor, Region } from "./types";

export interface Plan { id: string; name: string; processor: Processor; cpu: number; ram: number; disk: number; bandwidth: number; monthly: number; popular?: boolean }
const plan = (name: string, processor: Processor, cpu: number, ram: number, disk: number, bandwidth: number, monthly: number, popular?: boolean): Plan =>
  ({ id: name.toLowerCase().replace(/\s+/g, "-"), name, processor, cpu, ram, disk, bandwidth, monthly, popular });

export const PLANS: Plan[] = [
  plan("Cloud Mastery", "Intel", 1, 2, 25, 500, 1000),
  plan("Infra Scale", "Intel", 2, 4, 50, 1000, 2000),
  plan("Server Swift", "Intel", 4, 8, 100, 2000, 3600, true),
  plan("Data Nex", "Intel", 8, 16, 200, 4000, 7000),
  plan("Flexi Cloud", "Intel", 16, 32, 400, 8000, 14000),
  plan("Essential", "AMD", 1, 2, 25, 500, 1500),
  plan("Business", "AMD", 2, 4, 50, 1000, 2850),
  plan("Growth", "AMD", 4, 8, 100, 2000, 5600, true),
  plan("Performance", "AMD", 6, 12, 150, 4000, 8500),
  plan("Enterprise", "AMD", 8, 16, 200, 8000, 11000),
];

export const REGIONS: Region[] = ["Bangladesh", "Singapore"];
export const COMMISSION: Record<Processor, number> = { Intel: 0.2, AMD: 0.15 };
export const isPreorder = (region: Region, processor: Processor) => region === "Bangladesh" && processor === "AMD";
export const priceFor = (p: Plan, cycle: Cycle) =>
  cycle === "monthly" ? p.monthly : cycle === "yearly" ? p.monthly * 10 : Math.round((p.monthly / 720) * 100) / 100;

// Version lists are samples.
export const SYSTEMS: { name: string; versions: string[] }[] = [
  { name: "AlmaLinux", versions: ["8 Minimal", "9 Minimal"] },
  { name: "Alpine Linux", versions: ["3.20", "3.19"] },
  { name: "Arch Linux", versions: ["Latest Minimal"] },
  { name: "CentOS", versions: ["7 Minimal"] },
  { name: "CentOS Stream", versions: ["9 Minimal"] },
  { name: "CloudLinux", versions: ["9 Latest"] },
  { name: "Debian", versions: ["12", "11"] },
  { name: "Fedora", versions: ["41", "40"] },
  { name: "FreeBSD", versions: ["14", "13"] },
  { name: "openSUSE", versions: ["Leap 15 Minimal"] },
  { name: "Oracle Linux", versions: ["9", "8"] },
  { name: "Rocky Linux", versions: ["9", "8"] },
  { name: "Ubuntu Server", versions: ["24.04 LTS", "22.04 LTS"] },
  { name: "Windows Server", versions: ["2022", "2019"] },
];
export const APPLICATIONS = ["Docker", "LAMP Stack", "WordPress", "Node.js", "cPanel Ready"]; // samples

export const DEPARTMENTS = ["Technical Support", "Billing", "Sales", "Abuse"];
export const PRIORITIES = ["Low", "Medium", "High"];
export const TICKET_STATUSES = ["pending", "answered", "customer reply", "in progress", "on hold", "closed"] as const;
export const EXTENSIONS = [".bd", ".com.bd", ".net.bd", ".org.bd", ".info.bd"];
export const DOMAIN_PRICE = 1200; // sample yearly price
export const RECORD_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "SRV"];
export const LIMITS = { minDeposit: 50, maxDeposit: 10000, maxBalance: 30000 };
export const SNAPSHOT_LIMIT = 6;
/** Per-account caps. The backend enforces them and /limits shows them. */
export const QUOTAS = { servers: 30, volumes: 20, firewalls: 10, extraIps: 5, alertRules: 30, paymentMethods: 8, members: 25, tokens: 10, webhooks: 10, pins: 12, perProduct: 20 };
export const VOLUME_PRICE_PER_GB = 10; // sample monthly price
export const EXTRA_IP_PRICE = 300; // sample monthly price
export const ROLES = ["Admin", "Developer", "Billing", "Viewer"];
export const PAYMENT_KINDS = ["bKash", "Nagad", "Rocket", "Card", "Bank transfer"];
export const WEBHOOK_EVENTS = ["server.created", "server.stopped", "invoice.created", "invoice.paid", "ticket.replied"];

export const money = (n: number) => `৳\u202F${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
export const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
export const dateTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });
