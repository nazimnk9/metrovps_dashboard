export type Wallet = "personal" | "b2b";
export type Processor = "Intel" | "AMD";
export type Region = "Bangladesh" | "Singapore";
export type Cycle = "hourly" | "monthly" | "yearly";
export type TicketStatus = "pending" | "answered" | "customer reply" | "in progress" | "on hold" | "closed";

export interface User { id: string; name: string; email: string }
export interface Snapshot { id: string; label: string; createdAt: string; sizeMb: number; trigger: "manual" | "auto" }
export interface Service {
  id: string; hostname: string; ip: string; region: Region; plan: string; processor: Processor; os: string;
  cycle: Cycle; price: number; nextDue: string; status: "running" | "stopped";
  cpu: number[]; ramUsed: number; diskUsed: number;
  snapshots: Snapshot[]; autoBackup: boolean;
}
export type ActivityKind = "server" | "billing" | "domain" | "dns" | "security" | "support" | "account";
export interface ActivityEntry { id: string; at: string; kind: ActivityKind; action: string; detail: string; href?: string }
export interface Invoice {
  id: string; service: string; date: string; due: string; amount: number;
  status: "paid" | "unpaid" | "cancelled"; b2b?: boolean;
}
export interface Ticket {
  id: string; subject: string; department: string; priority: string; service: string;
  status: TicketStatus; updated: string; messages: { from: "you" | "support"; body: string; at: string }[];
}
export interface LedgerEntry { id: string; at: string; type: "credit" | "debit"; amount: number; balance: number; reference: string; description: string }
export interface Domain { name: string; registered: string; nextDue: string; status: "active" | "pending" }
export interface DnsRecord { id: string; type: string; name: string; value: string; ttl: number; priority?: number }
export interface Zone { domain: string; records: DnsRecord[] }
export interface IpAddress { address: string; location: Region; ptr: string }
export interface SshKey { id: string; name: string; publicKey: string; added: string }
export interface Passkey { id: string; name: string; added: string }

export interface Account {
  profile: { name: string; company: string; billingEmail: string; abuseEmail: string; referredBy: string; mobile: string; address: string; city: string; country: string };
  preferences: { invoices: boolean; renewals: boolean; tickets: boolean; offers: boolean };
  balance: number; b2bBalance: number; autoApplyCredit: boolean;
  services: Service[]; invoices: Invoice[]; tickets: Ticket[]; ledger: LedgerEntry[];
  domains: Domain[]; zones: Zone[]; ips: IpAddress[]; sshKeys: SshKey[]; passkeys: Passkey[];
  activity: ActivityEntry[];
  api: { active: boolean; key: string; created: string; lastUsed: string; whitelist: string[] };
  twoFactor: { enabled: boolean; secret: string };
}

export interface FormState {
  ok?: boolean; message?: string; errors?: Record<string, string[] | undefined>; secret?: string; needCode?: boolean;
  /** Demo only: the reset code the real backend would email. */
  resetEmail?: string; resetCode?: string;
}
