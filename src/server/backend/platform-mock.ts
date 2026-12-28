import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { DNS_TEMPLATES, FIREWALL_PRESETS } from "@/lib/presets";
import { resourceKind } from "@/lib/resources";
import { DOMAIN_PRICE, EXTRA_IP_PRICE, LIMITS, money, PLANS, priceFor, QUOTAS, SNAPSHOT_LIMIT, VOLUME_PRICE_PER_GB } from "@/lib/catalog";
import type { Account, ActivityKind, FormState, Service } from "@/lib/types";
import { ago, ahead, token } from "./seed";
import type { PlatformBackend } from "./platform-types";

interface Core {
  acct: (userId: string) => Account;
  log: (a: Account, kind: ActivityKind, action: string, detail: string, href?: string) => void;
  invoice: (a: Account, service: string, amount: number, pay: boolean) => boolean;
}

const ok = (message: string): FormState => ({ ok: true, message });
const fail = (message: string): FormState => ({ message });
const id = (prefix: string) => `${prefix}-${randomUUID().slice(0, 6)}`;

// Pending codes are kept apart from the account, so they never appear in exports.
const codes = new Map<string, { code: string; expires: number; tries: number }>();

const REPLIES: [RegExp, string][] = [
  [/bill|invoice|pay|টাকা|বিল/i, "You can see and pay invoices under Billing."],
  [/server|vps|reboot|down|সার্ভার/i, "Open the server from Compute to restart it or use the console."],
  [/domain|dns|ডোমেইন/i, "Domains and DNS records are under the Domains menu."],
];

export function platformMock({ acct, log, invoice }: Core): PlatformBackend {
  /** Looks up one of the user's own servers, then applies the change. */
  const onServer = (userId: string, serviceId: string, change: (a: Account, s: Service) => FormState) => {
    const a = acct(userId);
    const s = a.services.find((x) => x.id === serviceId);
    return s ? change(a, s) : fail("Server not found.");
  };
  const href = (s: Service) => `/servers/${s.id}`;
  /** Removes one entry by id from a list on the account. */
  function drop<K extends "volumes" | "firewalls" | "alertRules" | "members" | "tokens" | "webhooks" | "paymentMethods" | "sessions">(userId: string, key: K, entry: string, message: string) {
    const a = acct(userId);
    const list = a[key] as { id: string }[];
    const index = list.findIndex((x) => x.id === entry);
    if (index < 0) return fail("Not found.");
    list.splice(index, 1);
    log(a, "account", message, entry);
    return ok(`${message}.`);
  }

  /** Server references in a product must point at the user's own servers. */
  const foreignServer = (a: Account, kind: string, props: Record<string, string>) =>
    resourceKind(kind)?.fields.some((f) => f.type === "server" && props[f.name] !== undefined && !a.services.some((s) => s.id === props[f.name]));
  const resource = (userId: string, rid: string) => {
    const a = acct(userId);
    return { a, r: a.resources.find((x) => x.id === rid) };
  };

  return {
    async createResource(u, kind, name, props) {
      const a = acct(u);
      const spec = resourceKind(kind);
      if (!spec) return fail("Unknown product.");
      if (a.resources.filter((r) => r.kind === kind).length >= QUOTAS.perProduct) return fail("Product limit reached.");
      if (a.resources.some((r) => r.kind === kind && r.name === name)) return { errors: { name: ["That name is already used"] } };
      if (foreignServer(a, kind, props)) return fail("Server not found.");
      a.resources.push({ id: id("res"), kind, name, props, status: "active", created: ago(0) });
      const price = spec.price?.(props) ?? 0;
      if (price) invoice(a, `${spec.title} - ${name}`, price, a.autoApplyCredit);
      log(a, "server", `New ${spec.one}`, name, `/cloud/${kind}`);
      return ok(`${name} created${price ? ". An invoice was raised" : ""}.`);
    },
    async updateResource(u, rid, props) {
      const { a, r } = resource(u, rid);
      if (!r) return fail("Not found.");
      if (foreignServer(a, r.kind, props)) return fail("Server not found.");
      Object.assign(r.props, props);
      log(a, "server", "Settings changed", r.name, `/cloud/${r.kind}`);
      return ok("Saved.");
    },
    async toggleResource(u, rid) {
      const { a, r } = resource(u, rid);
      if (!r) return fail("Not found.");
      r.status = r.status === "active" ? "paused" : "active";
      log(a, "server", r.status === "active" ? "Resumed" : "Paused", r.name, `/cloud/${r.kind}`);
      return ok(`${r.name} ${r.status === "active" ? "resumed" : "paused"}.`);
    },
    async resetResourceSecret(u, rid) {
      const { a, r } = resource(u, rid);
      if (!r || !resourceKind(r.kind)?.secret) return fail("Not found.");
      log(a, "security", "New credential issued", r.name, `/cloud/${r.kind}`);
      return { ...ok("New credential created. Copy it now, it is shown only once."), secret: token("demo") };
    },
    async deleteResource(u, rid) {
      const { a, r } = resource(u, rid);
      if (!r) return fail("Not found.");
      a.resources = a.resources.filter((x) => x !== r);
      log(a, "server", "Deleted", r.name, `/cloud/${r.kind}`);
      return ok(`${r.name} deleted.`);
    },
    async runScript(u, sid, scriptId) {
      return onServer(u, sid, (a, s) => {
        const script = a.resources.find((r) => r.id === scriptId && r.kind === "scripts");
        if (!script) return fail("Script not found.");
        if (script.status !== "active") return fail("That script is paused.");
        if (s.status !== "running") return fail("Start the server first.");
        log(a, "server", "Script run requested", `${script.name} on ${s.hostname}`, href(s));
        return ok(`${script.name} queued. Demo: nothing is executed.`);
      });
    },
    async sendCode(u, channel) {
      if (channel === "mobile" && !acct(u).profile.mobile) return fail("Add a mobile number in My Profile first.");
      const code = String(randomInt(100000, 1000000));
      codes.set(`${u}:${channel}`, { code, expires: Date.now() + 600_000, tries: 0 });
      return { ...ok("Code created."), secret: `Demo: nothing is sent. Your code is ${code}` };
    },
    async confirmCode(u, channel, code) {
      const key = `${u}:${channel}`;
      const entry = codes.get(key);
      if (!entry || entry.expires < Date.now() || entry.tries >= 5) return fail("Request a new code.");
      entry.tries++;
      if (entry.code !== code) return { errors: { code: ["That code is not right"] } };
      codes.delete(key);
      const a = acct(u);
      a.verification[channel] = true;
      log(a, "security", "Contact verified", channel, "/verification");
      return ok("Verified.");
    },
    async submitKyc(u, name, last4) {
      const a = acct(u);
      if (a.verification.kyc) return fail("Your identity check is already under review.");
      a.verification.kyc = { name, last4, at: ago(0) };
      log(a, "security", "Identity submitted", name, "/verification");
      return ok("Submitted for review.");
    },
    async sendChat(u, body) {
      const a = acct(u);
      const reply = REPLIES.find(([match]) => match.test(body))?.[1] ?? "Thanks. For anything urgent, please open a support ticket.";
      a.chat.push({ id: id("msg"), from: "you", body, at: ago(0) }, { id: id("msg"), from: "support", body: reply, at: ago(0) });
      a.chat.splice(0, a.chat.length - 40);
      return { ok: true };
    },
    async cloneResource(u, rid) {
      const { a, r } = resource(u, rid);
      if (!r) return fail("Not found.");
      if (a.resources.filter((x) => x.kind === r.kind).length >= QUOTAS.perProduct) return fail("Product limit reached.");
      let n = 2;
      while (a.resources.some((x) => x.kind === r.kind && x.name === `copy${n}-${r.name}`)) n++;
      const name = `copy${n}-${r.name}`;
      a.resources.push({ ...r, id: id("res"), name, props: { ...r.props }, status: "active", created: ago(0) });
      const spec = resourceKind(r.kind)!;
      const price = spec.price?.(r.props) ?? 0;
      if (price) invoice(a, `${spec.title} - ${name}`, price, a.autoApplyCredit);
      log(a, "server", "Cloned", `${r.name} → ${name}`, `/cloud/${r.kind}`);
      return ok(`Copied as ${name}.`);
    },
    async bulkResources(u, ids, action) {
      const a = acct(u);
      const list = a.resources.filter((r) => ids.includes(r.id));
      if (action === "delete") a.resources = a.resources.filter((r) => !list.includes(r));
      else for (const r of list) r.status = action === "pause" ? "paused" : "active";
      log(a, "server", `Bulk ${action}`, `${list.length} item(s)`);
      return ok(`${list.length} item(s) ${action === "delete" ? "deleted" : action === "pause" ? "paused" : "resumed"}.`);
    },
    async setBillingCycle(u, sid, cycle) {
      return onServer(u, sid, (a, s) => {
        const plan = PLANS.find((p) => p.name === s.plan && p.processor === s.processor);
        if (!plan) return fail("Plan not found.");
        s.cycle = cycle; s.price = priceFor(plan, cycle);
        log(a, "billing", "Billing cycle changed", `${s.hostname} → ${cycle}`, href(s));
        return ok(`Billing is now ${cycle}. It applies from the next invoice.`);
      });
    },
    async cloneServer(u, sid, hostname) {
      return onServer(u, sid, (a, s) => {
        if (a.services.length >= QUOTAS.servers) return fail("Server limit reached.");
        if (a.services.some((x) => x.hostname === hostname)) return { errors: { hostname: ["That hostname is already used"] } };
        let address = "";
        do address = `203.0.113.${randomInt(100, 250)}`; while (a.ips.some((i) => i.address === address));
        const copy: Service = { ...s, trafficUsed: 0, id: id("srv"), hostname, ip: address, cpu: [...s.cpu], tags: [...(s.tags ?? [])], snapshots: [], locked: false, rescue: false, status: "running", nextDue: ahead(s.cycle === "yearly" ? 365 : s.cycle === "monthly" ? 30 : 1) };
        a.services.push(copy);
        a.ips.push({ address, location: s.region, ptr: `${hostname}.` });
        invoice(a, `VPS - ${address}`, s.price, a.autoApplyCredit);
        log(a, "server", "Server cloned", `${s.hostname} → ${hostname}`, href(copy));
        return ok(`${hostname} created from ${s.hostname}. An invoice was raised.`);
      });
    },
    async togglePin(u, target) {
      const a = acct(u);
      const on = a.pins.includes(target);
      if (!on && a.pins.length >= QUOTAS.pins) return fail("You can pin up to 12 pages.");
      a.pins = on ? a.pins.filter((p) => p !== target) : [...a.pins, target];
      return ok(on ? "Removed from your dashboard." : "Pinned to your dashboard.");
    },
    async setServerNote(u, sid, note) { return onServer(u, sid, (_a, s) => { s.note = note; return ok("Note saved."); }); },
    async mountImage(u, sid, imageId) {
      return onServer(u, sid, (a, s) => {
        const image = a.resources.find((r) => r.id === imageId && r.kind === "images");
        if (imageId && !image) return fail("Image not found.");
        s.iso = image?.id;
        log(a, "server", image ? "Image mounted" : "Image unmounted", s.hostname, href(s));
        return ok(image ? `${image.name} mounted.` : "Image unmounted.");
      });
    },
    async setCancellation(u, sid, cancel) {
      return onServer(u, sid, (a, s) => {
        if (cancel && s.locked) return fail("This server is locked. Unlock it first.");
        s.cancelAtEnd = cancel;
        log(a, "billing", cancel ? "Cancellation scheduled" : "Cancellation withdrawn", s.hostname, href(s));
        return ok(cancel ? "The server will be cancelled at the end of the billing period." : "Cancellation withdrawn.");
      });
    },
    async runResource(u, rid) {
      const { a, r } = resource(u, rid);
      if (!r || (r.kind !== "schedules" && r.kind !== "backup-policies")) return fail("This cannot be run.");
      if (r.status !== "active") return fail("Resume it first.");
      const s = a.services.find((x) => x.id === r.props.server);
      if (!s) return fail("The server no longer exists.");
      const action = r.kind === "schedules" ? r.props.action : "Snapshot";
      if (action === "Snapshot") {
        if (s.snapshots.length >= SNAPSHOT_LIMIT) return fail("Snapshot limit reached on that server.");
        s.snapshots.unshift({ id: id("snap"), label: r.name, createdAt: new Date().toISOString(), sizeMb: 420 + randomInt(0, 480), trigger: "manual" });
      } else {
        if (action === "Stop" && s.locked) return fail("That server is locked.");
        s.status = action === "Stop" ? "stopped" : "running";
      }
      log(a, "server", `Task run: ${action}`, `${r.name} · ${s.hostname}`, href(s));
      return ok(`${action} completed on ${s.hostname}.`);
    },
    async applyFirewallPreset(u, fid, preset) {
      const fw = acct(u).firewalls.find((x) => x.id === fid);
      if (!fw) return fail("Firewall not found.");
      const fresh = FIREWALL_PRESETS[preset].filter((n) => !fw.rules.some((r) => r.port === n.port && r.source === n.source && r.direction === n.direction));
      if (!fresh.length) return fail("Those rules are already there.");
      if (fw.rules.length + fresh.length > 50) return fail("Rule limit reached.");
      fw.rules.push(...fresh.map((r) => ({ id: id("r"), ...r })));
      return ok(`${preset} rules added.`);
    },
    async cloneFirewall(u, fid) {
      const a = acct(u);
      const fw = a.firewalls.find((x) => x.id === fid);
      if (!fw) return fail("Firewall not found.");
      if (a.firewalls.length >= QUOTAS.firewalls) return fail("Firewall limit reached.");
      a.firewalls.push({ id: id("fw"), name: `${fw.name}-copy`, rules: fw.rules.map((r) => ({ ...r, id: id("r") })) });
      return ok("Firewall duplicated.");
    },
    async applyDnsTemplate(u, domain, template) {
      const a = acct(u);
      const zone = a.zones.find((z) => z.domain === domain);
      if (!zone) return fail("Domain not found.");
      const fresh = DNS_TEMPLATES[template](domain).filter((n) => !zone.records.some((r) => r.type === n.type && r.name === n.name && r.value === n.value));
      if (!fresh.length) return fail("Those records are already there.");
      if (zone.records.length + fresh.length > 200) return fail("A zone can hold up to 200 records.");
      zone.records.push(...fresh.map((r) => ({ id: id("rec"), ...r })));
      log(a, "dns", "DNS template applied", `${domain} · ${template}`, "/dns");
      return ok(`${template} records added. Check the values before relying on them.`);
    },
    async setDomainFlag(u, name, flag, on) {
      const d = acct(u).domains.find((x) => x.name === name);
      if (!d) return fail("Domain not found.");
      d[flag] = on;
      return ok(`${flag === "locked" ? "Transfer lock" : "WHOIS privacy"} ${on ? "enabled" : "disabled"}.`);
    },
    async requestEppCode(u, name) {
      const a = acct(u);
      const d = a.domains.find((x) => x.name === name);
      if (!d) return fail("Domain not found.");
      if (d.locked) return fail("Turn off the transfer lock first.");
      log(a, "security", "Transfer code requested", name, "/domains");
      return { ...ok("Demo transfer code. Copy it now."), secret: token("epp").slice(0, 20) };
    },
    async redeemVoucher(u, code) {
      const a = acct(u);
      if (code !== "DEMO500") return fail("That voucher is not valid.");
      if (a.redeemed.includes(code)) return fail("That voucher was already used.");
      if (a.balance + 500 > LIMITS.maxBalance) return fail(`Balance cannot exceed ${money(LIMITS.maxBalance)}.`);
      a.redeemed.push(code);
      a.balance += 500;
      log(a, "billing", "Funds added", `${money(500)} voucher ${code}`, "/billing/add-funds");
      return ok(`${money(500)} added to your wallet.`);
    },
    async renameServer(u, sid, hostname, tags) {
      return onServer(u, sid, (a, s) => { log(a, "server", "Server updated", `${s.hostname} → ${hostname}`, href(s)); s.hostname = hostname; s.tags = tags; return ok("Server details saved."); });
    },
    async resizeServer(u, sid, planId) {
      return onServer(u, sid, (a, s) => {
        const plan = PLANS.find((p) => p.id === planId && p.processor === s.processor);
        if (!plan) return fail("Choose a plan with the same processor.");
        if (plan.name === s.plan) return fail("The server is already on that plan.");
        s.plan = plan.name; s.price = priceFor(plan, s.cycle);
        log(a, "server", "Server resized", `${s.hostname} → ${plan.name}`, href(s));
        return ok(`Resized to ${plan.name}. The new price applies from the next invoice.`);
      });
    },
    async rebuildServer(u, sid, os) {
      return onServer(u, sid, (a, s) => {
        if (s.locked) return fail("This server is locked. Unlock it first.");
        s.os = os; s.status = "running"; s.diskUsed = 6; s.ramUsed = 12;
        log(a, "server", "Server rebuilt", `${s.hostname} · ${os}`, href(s));
        return ok(`${s.hostname} rebuilt with ${os}.`);
      });
    },
    async resetRootPassword(u, sid) {
      return onServer(u, sid, (a, s) => { log(a, "security", "Root password reset", s.hostname, href(s)); return { ...ok("New password created. Copy it now, it is shown only once."), secret: token("root").slice(0, 24) }; });
    },
    async setServerFlag(u, sid, flag, on) {
      return onServer(u, sid, (a, s) => {
        s[flag] = on;
        if (flag === "rescue" && on) s.status = "running";
        const name = flag === "locked" ? "Delete protection" : "Rescue mode";
        log(a, "server", `${name} ${on ? "enabled" : "disabled"}`, s.hostname, href(s));
        return ok(`${name} ${on ? "enabled" : "disabled"}.`);
      });
    },
    async destroyServer(u, sid, confirmName) {
      return onServer(u, sid, (a, s) => {
        if (s.locked) return fail("This server is locked. Unlock it first.");
        if (confirmName !== s.hostname) return { errors: { confirmName: ["Type the hostname exactly"] } };
        a.services = a.services.filter((x) => x.id !== sid);
        a.ips = a.ips.filter((x) => x.address !== s.ip);
        a.alertRules = a.alertRules.filter((r) => r.serviceId !== sid);
        for (const v of a.volumes) if (v.serviceId === sid) delete v.serviceId;
        log(a, "server", "Server destroyed", s.hostname);
        return ok(`${s.hostname} was destroyed.`);
      });
    },
    async bulkPower(u, ids, action) {
      const a = acct(u);
      const list = a.services.filter((s) => ids.includes(s.id) && !(s.locked && action === "stop"));
      for (const s of list) s.status = action === "stop" ? "stopped" : "running";
      log(a, "server", `Bulk ${action}`, `${list.length} server(s)`, "/servers");
      return ok(`${action} sent to ${list.length} of ${ids.length} server(s).`);
    },

    async createVolume(u, name, sizeGb, region) {
      const a = acct(u);
      if (a.volumes.length >= QUOTAS.volumes) return fail("Volume limit reached.");
      a.volumes.push({ id: id("vol"), name, sizeGb, region, created: ago(0) });
      const paid = invoice(a, `Volume - ${name}`, sizeGb * VOLUME_PRICE_PER_GB, a.autoApplyCredit);
      log(a, "server", "Volume created", `${name} · ${sizeGb} GB`, "/volumes");
      return ok(paid ? "Volume created and paid from balance." : "Volume created. An invoice is waiting.");
    },
    async attachVolume(u, vid, serviceId) {
      const a = acct(u);
      const v = a.volumes.find((x) => x.id === vid);
      if (!v) return fail("Volume not found.");
      if (!serviceId) { delete v.serviceId; log(a, "server", "Volume detached", v.name, "/volumes"); return ok("Volume detached."); }
      const s = a.services.find((x) => x.id === serviceId);
      if (!s) return fail("Server not found.");
      if (s.region !== v.region) return fail(`This volume can only attach to servers in ${v.region}.`);
      v.serviceId = serviceId;
      log(a, "server", "Volume attached", `${v.name} → ${s.hostname}`, "/volumes");
      return ok("Volume attached.");
    },
    async growVolume(u, vid, sizeGb) {
      const a = acct(u);
      const v = a.volumes.find((x) => x.id === vid);
      if (!v) return fail("Volume not found.");
      if (sizeGb <= v.sizeGb) return fail("A volume can only grow.");
      v.sizeGb = sizeGb;
      log(a, "server", "Volume resized", `${v.name} → ${sizeGb} GB`, "/volumes");
      return ok("Volume resized.");
    },
    async deleteVolume(u, vid) {
      if (acct(u).volumes.find((v) => v.id === vid)?.serviceId) return fail("Detach the volume first.");
      return drop(u, "volumes", vid, "Volume deleted");
    },

    async createFirewall(u, name) {
      const a = acct(u);
      if (a.firewalls.length >= QUOTAS.firewalls) return fail("Firewall limit reached.");
      a.firewalls.push({ id: id("fw"), name, rules: [] });
      log(a, "security", "Firewall created", name, "/firewalls");
      return ok("Firewall created.");
    },
    async deleteFirewall(u, fid) {
      const a = acct(u);
      for (const s of a.services) if (s.firewallId === fid) delete s.firewallId;
      return drop(u, "firewalls", fid, "Firewall deleted");
    },
    async addFirewallRule(u, fid, rule) {
      const a = acct(u);
      const fw = a.firewalls.find((x) => x.id === fid);
      if (!fw) return fail("Firewall not found.");
      if (fw.rules.length >= 50) return fail("Rule limit reached.");
      fw.rules.push({ id: id("r"), ...rule });
      log(a, "security", "Firewall rule added", `${fw.name} · ${rule.action} ${rule.protocol} ${rule.port}`, "/firewalls");
      return ok("Rule added.");
    },
    async removeFirewallRule(u, fid, ruleId) {
      const fw = acct(u).firewalls.find((x) => x.id === fid);
      if (!fw) return fail("Firewall not found.");
      fw.rules = fw.rules.filter((r) => r.id !== ruleId);
      return ok("Rule removed.");
    },
    async assignFirewall(u, serviceId, firewallId) {
      return onServer(u, serviceId, (a, s) => {
        if (firewallId && !a.firewalls.some((f) => f.id === firewallId)) return fail("Firewall not found.");
        s.firewallId = firewallId || undefined;
        log(a, "security", "Firewall assignment changed", s.hostname, href(s));
        return ok(firewallId ? "Firewall applied." : "Firewall removed from server.");
      });
    },

    async orderIp(u, region) {
      const a = acct(u);
      if (a.ips.filter((i) => i.extra).length >= QUOTAS.extraIps) return fail("You can hold up to 5 extra addresses.");
      let address = "";
      do address = `198.51.100.${randomInt(30, 250)}`; while (a.ips.some((i) => i.address === address));
      a.ips.push({ address, location: region, ptr: `${address.split(".").reverse().join(".")}.in-addr.arpa.`, extra: true });
      invoice(a, `Extra IP - ${address}`, EXTRA_IP_PRICE, a.autoApplyCredit);
      log(a, "server", "IP address ordered", address, "/ips");
      return ok(`${address} assigned to your account.`);
    },
    async releaseIp(u, address) {
      const a = acct(u);
      if (!a.ips.find((i) => i.address === address)?.extra) return fail("Only extra addresses can be released.");
      a.ips = a.ips.filter((i) => i.address !== address);
      log(a, "server", "IP address released", address, "/ips");
      return ok("Address released.");
    },

    async addAlertRule(u, rule) {
      const a = acct(u);
      if (!a.services.some((s) => s.id === rule.serviceId)) return fail("Server not found.");
      if (a.alertRules.length >= QUOTAS.alertRules) return fail("Rule limit reached.");
      a.alertRules.push({ id: id("al"), ...rule });
      return ok("Alert rule added.");
    },
    async removeAlertRule(u, rid) { return drop(u, "alertRules", rid, "Alert rule removed"); },
    async markAlerts(u, ids) {
      const a = acct(u);
      a.readAlerts = [...new Set([...a.readAlerts, ...ids])].slice(-200);
      return ok("Marked as read.");
    },

    async setDomainAutoRenew(u, name, on) {
      const d = acct(u).domains.find((x) => x.name === name);
      if (!d) return fail("Domain not found.");
      d.autoRenew = on;
      return ok(`Auto-renew ${on ? "enabled" : "disabled"} for ${name}.`);
    },
    async renewDomain(u, name) {
      const a = acct(u);
      const d = a.domains.find((x) => x.name === name);
      if (!d) return fail("Domain not found.");
      if (a.balance < DOMAIN_PRICE) return fail(`You need ${money(DOMAIN_PRICE)} in your wallet.`);
      invoice(a, `Domain renewal - ${name}`, DOMAIN_PRICE, true);
      d.nextDue = new Date(new Date(d.nextDue).getTime() + 365 * 86_400_000).toISOString();
      log(a, "domain", "Domain renewed", name, "/domains");
      return ok(`${name} renewed for one year.`);
    },
    async setNameservers(u, name, nameservers) {
      const a = acct(u);
      const d = a.domains.find((x) => x.name === name);
      if (!d) return fail("Domain not found.");
      d.nameservers = nameservers;
      log(a, "domain", "Nameservers updated", name, "/domains");
      return ok("Nameservers saved.");
    },
    async updateRecord(u, domain, rid, data) {
      const a = acct(u);
      const record = a.zones.find((z) => z.domain === domain)?.records.find((r) => r.id === rid);
      if (!record) return fail("Record not found.");
      Object.assign(record, data);
      log(a, "dns", "DNS record updated", `${domain} · ${record.type} ${record.name}`, "/dns");
      return ok("Record updated.");
    },
    async importRecords(u, domain, records) {
      const a = acct(u);
      const zone = a.zones.find((z) => z.domain === domain);
      if (!zone) return fail("Domain not found.");
      if (zone.records.length + records.length > 200) return fail("A zone can hold up to 200 records.");
      zone.records.push(...records.map((r) => ({ id: id("rec"), ...r })));
      log(a, "dns", "DNS records imported", `${domain} · ${records.length}`, "/dns");
      return ok(`${records.length} record(s) imported.`);
    },

    async payAllInvoices(u) {
      const a = acct(u);
      let paid = 0;
      for (const inv of [...a.invoices].reverse()) if (inv.status === "unpaid" && a.balance >= inv.amount) { a.balance -= inv.amount; inv.status = "paid"; paid++; }
      if (!paid) return fail("Your balance cannot cover any unpaid invoice.");
      log(a, "billing", "Invoices paid", `${paid} invoice(s)`, "/billing");
      return ok(`${paid} invoice(s) paid.`);
    },
    async addPaymentMethod(u, kind, label, last4) {
      const a = acct(u);
      if (a.paymentMethods.length >= QUOTAS.paymentMethods) return fail("Payment method limit reached.");
      a.paymentMethods.push({ id: id("pm"), kind, label, last4, isDefault: !a.paymentMethods.length });
      log(a, "billing", "Payment method added", `${kind} ••${last4}`, "/billing/payment-methods");
      return ok("Payment method saved.");
    },
    async setDefaultPayment(u, pid) {
      const a = acct(u);
      if (!a.paymentMethods.some((p) => p.id === pid)) return fail("Not found.");
      for (const p of a.paymentMethods) p.isDefault = p.id === pid;
      return ok("Default payment method updated.");
    },
    async removePaymentMethod(u, pid) { return drop(u, "paymentMethods", pid, "Payment method removed"); },
    async setAutoTopUp(u, enabled, threshold, amount) {
      acct(u).autoTopUp = { enabled, threshold, amount };
      return ok("Auto top-up settings saved (demo: no charge is made).");
    },
    async setBudget(u, budget) { acct(u).budget = budget; return ok("Monthly budget saved."); },

    async inviteMember(u, email, role) {
      const a = acct(u);
      if (a.members.some((m) => m.email === email)) return fail("That person is already on the team.");
      if (a.members.length >= QUOTAS.members) return fail("Team limit reached.");
      a.members.push({ id: id("m"), email, role, status: "invited", added: ago(0) });
      log(a, "account", "Team member invited", `${email} · ${role}`, "/team");
      return ok("Invitation recorded (demo: no email is sent).");
    },
    async setMemberRole(u, mid, role) {
      const m = acct(u).members.find((x) => x.id === mid);
      if (!m) return fail("Not found.");
      m.role = role;
      return ok("Role updated.");
    },
    async removeMember(u, mid) { return drop(u, "members", mid, "Team member removed"); },

    async createToken(u, name, scope) {
      const a = acct(u);
      if (a.tokens.length >= QUOTAS.tokens) return fail("Token limit reached.");
      const secret = token("mvps");
      a.tokens.push({ id: id("tok"), name, scope, preview: `${secret.slice(0, 9)}…${secret.slice(-4)}`, created: ago(0) });
      log(a, "security", "Access token created", name, "/developers");
      return { ...ok("Token created. Copy it now, it is shown only once."), secret };
    },
    async revokeToken(u, tid) { return drop(u, "tokens", tid, "Token revoked"); },
    async addWebhook(u, url, event) {
      const a = acct(u);
      if (a.webhooks.length >= QUOTAS.webhooks) return fail("Webhook limit reached.");
      a.webhooks.push({ id: id("wh"), url, event, created: ahead(0) });
      return ok("Webhook saved (demo: events are not delivered).");
    },
    async removeWebhook(u, wid) { return drop(u, "webhooks", wid, "Webhook removed"); },
    async revokeSession(u, sid) {
      const a = acct(u);
      if (sid === "others") { a.sessions = a.sessions.filter((s) => s.current); return ok("Other sessions removed from the list."); }
      if (a.sessions.find((s) => s.id === sid)?.current) return fail("Use Sign out to end this session.");
      return drop(u, "sessions", sid, "Session removed");
    },

    async reopenTicket(u, tid) {
      const a = acct(u);
      const t = a.tickets.find((x) => x.id === tid && x.status === "closed");
      if (!t) return fail("Ticket cannot be reopened.");
      t.status = "customer reply"; t.updated = ago(0); delete t.rating;
      log(a, "support", "Ticket reopened", tid, `/support/${tid}`);
      return ok("Ticket reopened.");
    },
    async rateTicket(u, tid, rating) {
      const t = acct(u).tickets.find((x) => x.id === tid && x.status === "closed");
      if (!t) return fail("Only closed tickets can be rated.");
      t.rating = rating;
      return ok("Thanks for the feedback.");
    },
  };
}
