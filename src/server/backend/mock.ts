import "server-only";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { DOMAIN_PRICE, LIMITS, money, PLANS, priceFor } from "@/lib/catalog";
import type { Account, FormState, User, Wallet } from "@/lib/types";
import { env } from "../env";
import { verifyTotp } from "../totp";
import { ago, ahead, seed, token } from "./seed";
import type { Backend } from "./types";

const USER_ID = "demo-user";
interface Store { account: Account; passwordHash?: Buffer }

// Kept on globalThis so data survives hot reloads. It resets when the process restarts.
const g = globalThis as unknown as { __demo?: Store };
const store = () => (g.__demo ??= { account: seed() });
function acct(userId: string) {
  if (userId !== USER_ID) throw new Error("Unknown user");
  return store().account;
}

const digest = (s: string) => createHash("sha256").update(s).digest();
const ok = (message: string): FormState => ({ ok: true, message });
const fail = (message: string): FormState => ({ message });
const short = () => randomUUID().slice(0, 6);
const user = (): User => ({ id: USER_ID, name: store().account.profile.name, email: env().DEMO_EMAIL ?? "" });

function passwordMatches(password: string) {
  const expected = store().passwordHash ?? (env().DEMO_PASSWORD ? digest(env().DEMO_PASSWORD!) : null);
  return !!expected && timingSafeEqual(digest(password), expected);
}

const wallet = { personal: "balance", b2b: "b2bBalance" } as const satisfies Record<Wallet, keyof Account>;

function ledger(a: Account, type: "credit" | "debit", amount: number, reference: string, description: string) {
  a.ledger.unshift({ id: short(), at: ago(0), type, amount, balance: a.b2bBalance, reference, description });
}

function invoice(a: Account, service: string, amount: number, pay: boolean) {
  const paid = pay && a.balance >= amount;
  if (paid) a.balance -= amount;
  a.invoices.unshift({ id: `MV${100113 + a.invoices.length}`, service, date: ago(0), due: ahead(7), amount, status: paid ? "paid" : "unpaid" });
  return paid;
}

export const mockBackend: Backend = {
  async verifyCredentials(email, password) {
    const expected = env().DEMO_EMAIL;
    const emailOk = !!expected && timingSafeEqual(digest(email.toLowerCase()), digest(expected.toLowerCase()));
    return passwordMatches(password) && emailOk ? user() : null;
  },
  async getUser(userId) { return userId === USER_ID ? user() : null; },
  async getAccount(userId) { return acct(userId); },
  async checkPassword(userId, password) { acct(userId); return passwordMatches(password); },
  async changePassword(userId, current, next) {
    acct(userId);
    if (!passwordMatches(current)) return fail("The old password is incorrect.");
    store().passwordHash = digest(next);
    return ok("Password changed (demo: resets when the server restarts).");
  },
  async updateProfile(userId, data) { Object.assign(acct(userId).profile, data); return ok("Profile saved."); },
  async updatePreferences(userId, data) { acct(userId).preferences = data; return ok("Email preferences saved."); },

  async deploy(userId, order) {
    const a = acct(userId);
    const plan = PLANS.find((p) => p.id === order.planId);
    if (!plan) return fail("Unknown plan.");
    if (order.coupon && order.coupon !== "DEMO10") return fail("That coupon is not valid.");
    const price = priceFor(plan, order.cycle) * (order.coupon ? 0.9 : 1);
    const id = `srv-${short()}`;
    const address = `203.0.113.${100 + a.services.length}`;
    a.services.push({ id, hostname: order.hostname, ip: address, region: order.region, plan: plan.name, processor: plan.processor, os: order.os, cycle: order.cycle, price, nextDue: ahead(order.cycle === "yearly" ? 365 : 30), status: "running", cpu: [0, 0, 0, 0, 0, 0, 0, 0, 4, 9], ramUsed: 12, diskUsed: 6 });
    a.ips.push({ address, location: order.region, ptr: `${order.hostname}.` });
    const paid = invoice(a, `VPS - ${address}`, price, true);
    return { ...ok(paid ? "Server deployed and paid from balance." : "Server deployed. An invoice is waiting."), serviceId: id };
  },
  async power(userId, serviceId, action) {
    const s = acct(userId).services.find((x) => x.id === serviceId);
    if (!s) return fail("Service not found.");
    s.status = action === "stop" ? "stopped" : "running";
    return ok(`${action[0]!.toUpperCase()}${action.slice(1)} command completed.`);
  },
  async setPtr(userId, address, ptr) {
    const ip = acct(userId).ips.find((x) => x.address === address);
    if (!ip) return fail("IP address not found.");
    ip.ptr = ptr.endsWith(".") ? ptr : `${ptr}.`;
    return ok("Reverse DNS updated.");
  },

  async addFunds(userId, to, amount) {
    const a = acct(userId);
    if (a[wallet[to]] + amount > LIMITS.maxBalance) return fail(`Balance cannot exceed ${money(LIMITS.maxBalance)}.`);
    a[wallet[to]] += amount;
    if (to === "b2b") ledger(a, "credit", amount, "Deposit", "Funds added");
    return ok(`${money(amount)} added (demo: no real payment).`);
  },
  async setAutoApply(userId, enabled) { acct(userId).autoApplyCredit = enabled; return ok(`Auto apply ${enabled ? "enabled" : "disabled"}.`); },
  async payInvoice(userId, id) {
    const a = acct(userId);
    const inv = a.invoices.find((x) => x.id === id && x.status === "unpaid");
    if (!inv) return fail("Invoice cannot be paid.");
    if (a.balance < inv.amount) return fail("Not enough balance. Add funds first.");
    a.balance -= inv.amount;
    inv.status = "paid";
    return ok("Invoice paid from your balance.");
  },
  async transfer(userId, from, amount) {
    const a = acct(userId);
    const to: Wallet = from === "personal" ? "b2b" : "personal";
    if (amount > a[wallet[from]]) return fail("The amount is more than the available balance.");
    a[wallet[from]] -= amount;
    a[wallet[to]] += amount;
    ledger(a, to === "b2b" ? "credit" : "debit", amount, "Transfer", `Transfer ${to === "b2b" ? "from" : "to"} personal account credit`);
    return ok("Credit transferred.");
  },

  async rotateApiKey(userId) {
    const a = acct(userId);
    a.api.key = token("b2b_demo");
    a.api.created = ago(0);
    return { ...ok("New key created. Copy the secret now, it is shown only once."), secret: token("secret_demo") };
  },
  async setApiActive(userId, active) { acct(userId).api.active = active; return ok(`API key ${active ? "activated" : "deactivated"}.`); },
  async addApiIp(userId, ip) {
    const list = acct(userId).api.whitelist;
    if (list.includes(ip)) return fail("That IP is already listed.");
    if (list.length >= 20) return fail("The whitelist is full.");
    list.push(ip);
    return ok("IP added to the whitelist.");
  },
  async removeApiIp(userId, ip) { const api = acct(userId).api; api.whitelist = api.whitelist.filter((x) => x !== ip); return ok("IP removed."); },

  async registerDomain(userId, domain) {
    const a = acct(userId);
    if (a.domains.some((d) => d.name === domain)) return fail("You already have this domain.");
    a.domains.push({ name: domain, registered: ago(0), nextDue: ahead(365), status: "pending" });
    invoice(a, `Domain - ${domain}`, DOMAIN_PRICE, a.autoApplyCredit);
    return ok(`${domain} ordered. Verification is pending.`);
  },
  async addZone(userId, domain) {
    const a = acct(userId);
    if (a.zones.some((z) => z.domain === domain)) return fail("That domain is already added.");
    a.zones.push({ domain, records: [] });
    return ok(`${domain} added.`);
  },
  async removeZone(userId, domain) { const a = acct(userId); a.zones = a.zones.filter((z) => z.domain !== domain); return ok("Domain removed."); },
  async addRecord(userId, domain, record) {
    const zone = acct(userId).zones.find((z) => z.domain === domain);
    if (!zone) return fail("Domain not found.");
    zone.records.push({ id: short(), ...record });
    return ok("Record added.");
  },
  async removeRecord(userId, domain, id) {
    const zone = acct(userId).zones.find((z) => z.domain === domain);
    if (!zone) return fail("Domain not found.");
    zone.records = zone.records.filter((r) => r.id !== id);
    return ok("Record deleted.");
  },

  async setTwoFactor(userId, enabled, code) {
    const two = acct(userId).twoFactor;
    if (!verifyTotp(two.secret, code)) return fail("That code is not correct.");
    two.enabled = enabled;
    return ok(`Two-factor authentication ${enabled ? "enabled" : "disabled"}.`);
  },
  async addSshKey(userId, name, publicKey) { acct(userId).sshKeys.push({ id: short(), name, publicKey, added: ago(0) }); return ok("SSH key added."); },
  async removeSshKey(userId, id) { const a = acct(userId); a.sshKeys = a.sshKeys.filter((k) => k.id !== id); return ok("SSH key removed."); },
  async addPasskey(userId, name) { acct(userId).passkeys.push({ id: short(), name, added: ago(0) }); return ok("Passkey added (demo entry, no device was registered)."); },
  async removePasskey(userId, id) { const a = acct(userId); a.passkeys = a.passkeys.filter((k) => k.id !== id); return ok("Passkey removed."); },

  async createTicket(userId, t) {
    const a = acct(userId);
    const id = `T-${1005 + a.tickets.length}`;
    a.tickets.unshift({ id, subject: t.subject, department: t.department, priority: t.priority, service: t.service, status: "pending", updated: ago(0), messages: [{ from: "you", body: t.body, at: ago(0) }] });
    return { ...ok("Ticket created."), ticketId: id };
  },
  async replyTicket(userId, id, body) {
    const t = acct(userId).tickets.find((x) => x.id === id);
    if (!t || t.status === "closed") return fail("This ticket cannot take replies.");
    t.messages.push({ from: "you", body, at: ago(0) });
    t.status = "customer reply";
    t.updated = ago(0);
    return ok("Reply sent.");
  },
  async closeTicket(userId, id) {
    const t = acct(userId).tickets.find((x) => x.id === id);
    if (!t) return fail("Ticket not found.");
    t.status = "closed";
    t.updated = ago(0);
    return ok("Ticket closed.");
  },
};
