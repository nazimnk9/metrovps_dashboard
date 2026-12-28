import "server-only";
import type { PlatformBackend } from "./platform-types";
import type { Account, Cycle, DnsRecord, FormState, Region, User, Wallet } from "@/lib/types";

export interface Order { region: Region; planId: string; cycle: Cycle; os: string; hostname: string; coupon?: string; sshKeyId?: string }
export interface NewTicket { subject: string; department: string; priority: string; service: string; body: string }

/**
 * The only contract between the UI and your API. To go live, implement this
 * against the real backend. Every method takes the signed-in user's id and
 * MUST only touch records owned by that user. Money rules are enforced here.
 */
export interface NewAccount { name: string; email: string; mobile: string; password: string }

export interface Backend extends PlatformBackend {
  verifyCredentials(email: string, password: string): Promise<User | null>;
  /** Demo-only shortcut used by the "try the demo account" button. Omit for a real backend. */
  signInDemo?(): Promise<User | null>;
  registerAccount(account: NewAccount): Promise<{ user?: User; error?: string }>;
  /** Returns the code that a real backend would email. Omit `code` when reset is not possible. */
  requestPasswordReset(email: string): Promise<{ code?: string; error?: string }>;
  resetPassword(email: string, code: string, password: string): Promise<FormState>;
  getUser(userId: string): Promise<User | null>;
  getAccount(userId: string): Promise<Account>;
  checkPassword(userId: string, password: string): Promise<boolean>;
  changePassword(userId: string, current: string, next: string): Promise<FormState>;
  updateProfile(userId: string, data: Partial<Account["profile"]>): Promise<FormState>;
  updatePreferences(userId: string, data: Account["preferences"]): Promise<FormState>;

  deploy(userId: string, order: Order): Promise<FormState & { serviceId?: string }>;
  power(userId: string, serviceId: string, action: "start" | "stop" | "reboot"): Promise<FormState>;
  setPtr(userId: string, address: string, ptr: string): Promise<FormState>;
  createSnapshot(userId: string, serviceId: string, label: string): Promise<FormState>;
  restoreSnapshot(userId: string, serviceId: string, snapshotId: string): Promise<FormState>;
  deleteSnapshot(userId: string, serviceId: string, snapshotId: string): Promise<FormState>;
  setAutoBackup(userId: string, serviceId: string, enabled: boolean): Promise<FormState>;

  addFunds(userId: string, wallet: Wallet, amount: number): Promise<FormState>;
  setAutoApply(userId: string, enabled: boolean): Promise<FormState>;
  payInvoice(userId: string, id: string): Promise<FormState>;
  transfer(userId: string, from: Wallet, amount: number): Promise<FormState>;

  rotateApiKey(userId: string): Promise<FormState>;
  setApiActive(userId: string, active: boolean): Promise<FormState>;
  addApiIp(userId: string, ip: string): Promise<FormState>;
  removeApiIp(userId: string, ip: string): Promise<FormState>;

  registerDomain(userId: string, domain: string): Promise<FormState>;
  addZone(userId: string, domain: string): Promise<FormState>;
  removeZone(userId: string, domain: string): Promise<FormState>;
  addRecord(userId: string, domain: string, record: Omit<DnsRecord, "id">): Promise<FormState>;
  removeRecord(userId: string, domain: string, id: string): Promise<FormState>;

  setTwoFactor(userId: string, enabled: boolean, code: string): Promise<FormState>;
  addSshKey(userId: string, name: string, publicKey: string): Promise<FormState>;
  removeSshKey(userId: string, id: string): Promise<FormState>;
  addPasskey(userId: string, name: string): Promise<FormState>;
  removePasskey(userId: string, id: string): Promise<FormState>;

  createTicket(userId: string, ticket: NewTicket): Promise<FormState & { ticketId?: string }>;
  replyTicket(userId: string, id: string, body: string): Promise<FormState>;
  closeTicket(userId: string, id: string): Promise<FormState>;
}
