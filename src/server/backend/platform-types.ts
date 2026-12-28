import "server-only";
import type { DnsTemplate, FirewallPreset } from "@/lib/presets";
import type { AlertRule, Cycle, DnsRecord, FirewallRule, FormState, Region } from "@/lib/types";

/** Operations beyond the core console. Same rules as `Backend`: only touch records owned by the user. */
export interface PlatformBackend {
  renameServer(userId: string, id: string, hostname: string, tags: string[]): Promise<FormState>;
  resizeServer(userId: string, id: string, planId: string): Promise<FormState>;
  rebuildServer(userId: string, id: string, os: string): Promise<FormState>;
  resetRootPassword(userId: string, id: string): Promise<FormState>;
  setServerFlag(userId: string, id: string, flag: "locked" | "rescue", on: boolean): Promise<FormState>;
  destroyServer(userId: string, id: string, confirmName: string): Promise<FormState>;
  bulkPower(userId: string, ids: string[], action: "start" | "stop" | "reboot"): Promise<FormState>;

  createVolume(userId: string, name: string, sizeGb: number, region: Region): Promise<FormState>;
  attachVolume(userId: string, id: string, serviceId: string): Promise<FormState>;
  growVolume(userId: string, id: string, sizeGb: number): Promise<FormState>;
  deleteVolume(userId: string, id: string): Promise<FormState>;

  createFirewall(userId: string, name: string): Promise<FormState>;
  deleteFirewall(userId: string, id: string): Promise<FormState>;
  addFirewallRule(userId: string, id: string, rule: Omit<FirewallRule, "id">): Promise<FormState>;
  removeFirewallRule(userId: string, id: string, ruleId: string): Promise<FormState>;
  assignFirewall(userId: string, serviceId: string, firewallId: string): Promise<FormState>;

  orderIp(userId: string, region: Region): Promise<FormState>;
  releaseIp(userId: string, address: string): Promise<FormState>;

  addAlertRule(userId: string, rule: Omit<AlertRule, "id">): Promise<FormState>;
  removeAlertRule(userId: string, id: string): Promise<FormState>;
  markAlerts(userId: string, ids: string[]): Promise<FormState>;

  setDomainAutoRenew(userId: string, name: string, on: boolean): Promise<FormState>;
  renewDomain(userId: string, name: string): Promise<FormState>;
  setNameservers(userId: string, name: string, nameservers: string[]): Promise<FormState>;
  updateRecord(userId: string, domain: string, id: string, data: Pick<DnsRecord, "value" | "ttl">): Promise<FormState>;
  importRecords(userId: string, domain: string, records: Omit<DnsRecord, "id">[]): Promise<FormState>;

  payAllInvoices(userId: string): Promise<FormState>;
  addPaymentMethod(userId: string, kind: string, label: string, last4: string): Promise<FormState>;
  setDefaultPayment(userId: string, id: string): Promise<FormState>;
  removePaymentMethod(userId: string, id: string): Promise<FormState>;
  setAutoTopUp(userId: string, enabled: boolean, threshold: number, amount: number): Promise<FormState>;
  setBudget(userId: string, budget: number): Promise<FormState>;

  inviteMember(userId: string, email: string, role: string): Promise<FormState>;
  setMemberRole(userId: string, id: string, role: string): Promise<FormState>;
  removeMember(userId: string, id: string): Promise<FormState>;

  createToken(userId: string, name: string, scope: string): Promise<FormState>;
  revokeToken(userId: string, id: string): Promise<FormState>;
  addWebhook(userId: string, url: string, event: string): Promise<FormState>;
  removeWebhook(userId: string, id: string): Promise<FormState>;
  revokeSession(userId: string, id: string): Promise<FormState>;

  createResource(userId: string, kind: string, name: string, props: Record<string, string>): Promise<FormState>;
  updateResource(userId: string, id: string, props: Record<string, string>): Promise<FormState>;
  toggleResource(userId: string, id: string): Promise<FormState>;
  resetResourceSecret(userId: string, id: string): Promise<FormState>;
  deleteResource(userId: string, id: string): Promise<FormState>;
  runScript(userId: string, serverId: string, scriptId: string): Promise<FormState>;
  sendCode(userId: string, channel: "email" | "mobile"): Promise<FormState>;
  confirmCode(userId: string, channel: "email" | "mobile", code: string): Promise<FormState>;
  submitKyc(userId: string, name: string, nidLast4: string): Promise<FormState>;
  sendChat(userId: string, body: string): Promise<FormState>;
  cloneResource(userId: string, id: string): Promise<FormState>;
  bulkResources(userId: string, ids: string[], action: "pause" | "resume" | "delete"): Promise<FormState>;
  setBillingCycle(userId: string, serverId: string, cycle: Cycle): Promise<FormState>;
  cloneServer(userId: string, serverId: string, hostname: string): Promise<FormState>;
  togglePin(userId: string, href: string): Promise<FormState>;
  setServerNote(userId: string, serverId: string, note: string): Promise<FormState>;
  mountImage(userId: string, serverId: string, imageId: string): Promise<FormState>;
  setCancellation(userId: string, serverId: string, cancel: boolean): Promise<FormState>;
  runResource(userId: string, id: string): Promise<FormState>;
  applyFirewallPreset(userId: string, firewallId: string, preset: FirewallPreset): Promise<FormState>;
  cloneFirewall(userId: string, firewallId: string): Promise<FormState>;
  applyDnsTemplate(userId: string, domain: string, template: DnsTemplate): Promise<FormState>;
  setDomainFlag(userId: string, name: string, flag: "locked" | "privacy", on: boolean): Promise<FormState>;
  requestEppCode(userId: string, name: string): Promise<FormState>;
  redeemVoucher(userId: string, code: string): Promise<FormState>;

  reopenTicket(userId: string, id: string): Promise<FormState>;
  rateTicket(userId: string, id: string, rating: number): Promise<FormState>;
}
