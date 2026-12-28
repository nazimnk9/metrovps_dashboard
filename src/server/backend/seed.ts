import "server-only";
import { randomBytes } from "node:crypto";
import type { Account, ActivityEntry, Invoice, LedgerEntry, Service } from "@/lib/types";
import { newSecret } from "../totp";

// Everything here is invented. IPs come from the documentation ranges (RFC 5737).
export const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
export const ahead = (days: number) => ago(-days);
export const token = (prefix: string) => `${prefix}_${randomBytes(24).toString("base64url")}`;

const service = (id: string, hostname: string, ip: string, plan: string, price: number, due: number, extra: Partial<Service> = {}): Service => ({
  id, hostname, ip, plan, price, nextDue: ahead(due), region: "Bangladesh", processor: "Intel", os: "Ubuntu Server 24.04 LTS",
  cycle: "monthly", status: "running", cpu: [22, 30, 28, 45, 40, 62, 55, 68, 59, 48], ramUsed: 58, diskUsed: 41, trafficUsed: 180,
  snapshots: [], autoBackup: true, ...extra,
});

export function seed(profile: Partial<Account["profile"]> = {}): Account {
  const invoices: Invoice[] = [
    { id: "MV100112", service: "VPS - 203.0.113.71", date: ago(1), due: ahead(6), amount: 2000, status: "unpaid" },
    { id: "MV100108", service: "VPS - 203.0.113.69", date: ago(3), due: ahead(4), amount: 800, status: "paid", b2b: true },
    { id: "MV100101", service: "VPS - 203.0.113.58", date: ago(12), due: ago(5), amount: 800, status: "paid", b2b: true },
    { id: "MV100090", service: "VPS - 203.0.113.71", date: ago(34), due: ago(27), amount: 2000, status: "paid" },
    { id: "MV100077", service: "VPS - 203.0.113.69", date: ago(63), due: ago(56), amount: 1000, status: "paid" },
    { id: "MV100064", service: "VPS - 203.0.113.58", date: ago(96), due: ago(89), amount: 1800, status: "paid" },
    { id: "MV100051", service: "VPS - old.example.com", date: ago(128), due: ago(121), amount: 1000, status: "cancelled" },
    { id: "MV100040", service: "VPS - 203.0.113.71", date: ago(150), due: ago(143), amount: 2000, status: "paid" },
  ];
  const moves: [number, LedgerEntry["type"], number, string, string][] = [
    [15, "credit", 5000, "Transfer", "Transfer from personal account credit"],
    [12, "debit", 800, "Order #5101", "VPS order (Cloud Mastery, monthly)"],
    [8, "debit", 1600, "Transfer", "Transfer to personal account credit"],
    [3, "debit", 800, "Order #5108", "VPS order (Cloud Mastery, monthly)"],
  ];
  let balance = 0;
  const ledger = moves.map(([days, type, amount, reference, description], i): LedgerEntry => {
    balance += type === "credit" ? amount : -amount;
    return { id: `L${i + 1}`, at: ago(days), type, amount, balance, reference, description };
  }).reverse();

  return {
    profile: { name: "Demo User", company: "Demo Company Ltd.", billingEmail: "", abuseEmail: "", referredBy: "Not referred", mobile: "+8801700000000", address: "House 1, Road 1", city: "Dhaka", country: "Bangladesh", ...profile },
    preferences: { invoices: true, renewals: true, tickets: true, offers: false },
    balance: 1500, b2bBalance: balance, autoApplyCredit: false,
    services: [
      service("srv-1", "ops.example.com", "203.0.113.71", "Infra Scale", 2000, 27, { ramUsed: 71, trafficUsed: 860, snapshots: [
        { id: "snap-102", label: "Nightly backup", createdAt: ago(1), sizeMb: 1912, trigger: "auto" },
        { id: "snap-101", label: "Before kernel upgrade", createdAt: ago(6), sizeMb: 1840, trigger: "manual" },
      ] }),
      service("srv-2", "deploy.example.bd", "203.0.113.69", "Cloud Mastery", 800, 24, { os: "Debian 12", cpu: [10, 14, 60, 81, 44, 20, 18, 25, 22, 19], snapshots: [
        { id: "snap-201", label: "Fresh install", createdAt: ago(21), sizeMb: 640, trigger: "manual" },
      ] }),
      service("srv-3", "host.example.net", "203.0.113.58", "Cloud Mastery", 800, 12, { os: "AlmaLinux 9 Minimal", snapshots: [
        { id: "snap-301", label: "Nightly backup", createdAt: ago(2), sizeMb: 512, trigger: "auto" },
      ] }),
    ],
    activity: [
      { id: "A8", at: ago(0.2), kind: "server", action: "Snapshot created", detail: "Nightly backup · ops.example.com", href: "/servers/srv-1" },
      { id: "A7", at: ago(1), kind: "billing", action: "Invoice paid", detail: "MV100108 · ৳ 800 from wallet balance", href: "/invoice/MV100108" },
      { id: "A6", at: ago(2), kind: "support", action: "Support replied", detail: "Reverse DNS setup (T-1004)", href: "/support/T-1004" },
      { id: "A5", at: ago(3), kind: "billing", action: "Funds added", detail: "৳ 1,000 to personal wallet", href: "/billing/add-funds" },
      { id: "A4", at: ago(6), kind: "server", action: "Snapshot created", detail: "Before kernel upgrade · ops.example.com", href: "/servers/srv-1" },
      { id: "A3", at: ago(12), kind: "server", action: "Server deployed", detail: "host.example.net · Cloud Mastery (Bangladesh)", href: "/servers/srv-3" },
      { id: "A2", at: ago(21), kind: "server", action: "Server deployed", detail: "deploy.example.bd · Cloud Mastery (Bangladesh)", href: "/servers/srv-2" },
      { id: "A1", at: ago(34), kind: "account", action: "Profile updated", detail: "Billing contact changed", href: "/settings" },
    ] as ActivityEntry[],
    invoices,
    tickets: [
      { id: "T-1004", subject: "Reverse DNS setup", department: "Technical Support", priority: "Medium", service: "ops.example.com", status: "answered", updated: ago(2), messages: [{ from: "you", body: "Please help me set rDNS.", at: ago(3) }, { from: "support", body: "You can set it from Manage IPs. Tell us if it does not resolve.", at: ago(2) }] },
      { id: "T-1001", subject: "Extra IP request", department: "Sales", priority: "Low", service: "None", status: "closed", updated: ago(20), messages: [{ from: "you", body: "I need one more IPv4 address.", at: ago(21) }] },
    ],
    ledger,
    volumes: [{ id: "vol-1", name: "db-data", sizeGb: 100, region: "Bangladesh", serviceId: "srv-1", created: ago(40) }],
    firewalls: [{ id: "fw-1", name: "web-servers", rules: [
      { id: "r1", direction: "in", protocol: "tcp", port: "22", source: "0.0.0.0/0", action: "allow" },
      { id: "r2", direction: "in", protocol: "tcp", port: "80,443", source: "0.0.0.0/0", action: "allow" },
    ] }],
    alertRules: [{ id: "al-1", serviceId: "srv-1", metric: "ram", threshold: 70 }],
    members: [{ id: "m-1", email: "devops@example.com", role: "Developer", status: "active", added: ago(30) }],
    tokens: [], webhooks: [],
    paymentMethods: [{ id: "pm-1", kind: "bKash", label: "Personal bKash", last4: "0000", isDefault: true }],
    sessions: [
      { id: "se-1", device: "Chrome on Windows", ip: "198.51.100.10", location: "Dhaka, BD", seen: ago(0), current: true },
      { id: "se-2", device: "Safari on iPhone", ip: "198.51.100.24", location: "Chattogram, BD", seen: ago(3) },
      { id: "se-3", device: "Firefox on Ubuntu", ip: "192.0.2.77", location: "Singapore", seen: ago(11) },
    ],
    verification: { email: false, mobile: false }, chat: [],
    redeemed: [], pins: ["/servers", "/billing", "/dns"],
    resources: [
      { id: "res-script1", kind: "scripts", name: "install-docker", status: "active", props: { body: "#!/bin/sh\ncurl -fsSL https://get.docker.com | sh" }, created: ago(9) },
      { id: "res-1", kind: "load-balancers", name: "web-lb", status: "active", created: ago(18), props: { region: "Bangladesh", algorithm: "Round robin", port: "443", server: "srv-1", server2: "srv-2" } },
      { id: "res-2", kind: "databases", name: "app-db", status: "active", created: ago(25), props: { region: "Bangladesh", engine: "PostgreSQL 16", size: "4 GB" } },
      { id: "res-3", kind: "storage", name: "media-assets", status: "active", created: ago(31), props: { region: "Singapore", access: "Private", quota: "250" } },
      { id: "res-4", kind: "ssl", name: "example.com.bd", status: "active", created: ago(60), props: { type: "Single domain (free)", renew: "On" } },
    ],
    readAlerts: [], autoTopUp: { enabled: false, threshold: 500, amount: 1000 }, budget: 5000,
    domains: [{ name: "example.com.bd", registered: ago(200), nextDue: ahead(165), status: "active" }],
    zones: [],
    ips: ["71", "69", "58", "80", "81"].map((n, i) => ({ address: `203.0.113.${n}`, location: "Bangladesh", ptr: i > 2 ? `mail-${i - 2}.example.com.` : `${n}.113.0.203.in-addr.arpa.` })),
    sshKeys: [], passkeys: [],
    api: { active: true, key: token("b2b_demo"), created: ago(58), lastUsed: ago(2), whitelist: [] },
    twoFactor: { enabled: false, secret: newSecret() },
  };
}
