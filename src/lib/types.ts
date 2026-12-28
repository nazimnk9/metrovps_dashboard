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
  trafficUsed?: number; note?: string; iso?: string; cancelAtEnd?: boolean;
  locked?: boolean; rescue?: boolean; firewallId?: string; tags?: string[];
}
export type ActivityKind = "server" | "billing" | "domain" | "dns" | "security" | "support" | "account";
export interface ActivityEntry { id: string; at: string; kind: ActivityKind; action: string; detail: string; href?: string }
export interface Invoice {
  id: string; service: string; date: string; due: string; amount: number;
  status: "paid" | "unpaid" | "cancelled"; b2b?: boolean;
}
export interface Ticket {
  id: string; subject: string; department: string; priority: string; service: string;
  status: TicketStatus; updated: string; rating?: number; messages: { from: "you" | "support"; body: string; at: string }[];
}
export interface LedgerEntry { id: string; at: string; type: "credit" | "debit"; amount: number; balance: number; reference: string; description: string }
export interface Domain { name: string; registered: string; nextDue: string; status: "active" | "pending"; autoRenew?: boolean; nameservers?: string[]; locked?: boolean; privacy?: boolean }
export interface DnsRecord { id: string; type: string; name: string; value: string; ttl: number; priority?: number }
export interface Zone { domain: string; records: DnsRecord[] }
export interface IpAddress { address: string; location: Region; ptr: string; extra?: boolean }
export interface Volume { id: string; name: string; sizeGb: number; region: Region; serviceId?: string; created: string }
export interface FirewallRule { id: string; direction: "in" | "out"; protocol: "tcp" | "udp" | "icmp"; port: string; source: string; action: "allow" | "deny" }
export interface Firewall { id: string; name: string; rules: FirewallRule[] }
export interface AlertRule { id: string; serviceId: string; metric: "cpu" | "ram" | "disk"; threshold: number }
export interface Member { id: string; email: string; role: string; status: "active" | "invited"; added: string }
export interface AccessToken { id: string; name: string; scope: string; preview: string; created: string }
export interface Webhook { id: string; url: string; event: string; created: string }
export interface PaymentMethod { id: string; kind: string; label: string; last4: string; isDefault: boolean }
export interface Resource { id: string; kind: string; name: string; status: "active" | "paused"; props: Record<string, string>; created: string }
export interface Session { id: string; device: string; ip: string; location: string; seen: string; current?: boolean }
export interface SshKey { id: string; name: string; publicKey: string; added: string }
export interface Passkey { id: string; name: string; added: string }

export interface Account {
  profile: { name: string; company: string; billingEmail: string; abuseEmail: string; referredBy: string; mobile: string; address: string; city: string; country: string };
  preferences: { invoices: boolean; renewals: boolean; tickets: boolean; offers: boolean };
  verification: { email: boolean; mobile: boolean; kyc?: { name: string; last4: string; at: string } };
  chat: { id: string; from: "you" | "support"; body: string; at: string }[];
  balance: number; b2bBalance: number; autoApplyCredit: boolean;
  services: Service[]; invoices: Invoice[]; tickets: Ticket[]; ledger: LedgerEntry[];
  domains: Domain[]; zones: Zone[]; ips: IpAddress[]; sshKeys: SshKey[]; passkeys: Passkey[];
  activity: ActivityEntry[];
  volumes: Volume[]; firewalls: Firewall[]; alertRules: AlertRule[]; members: Member[]; tokens: AccessToken[]; webhooks: Webhook[];
  paymentMethods: PaymentMethod[]; sessions: Session[]; readAlerts: string[];
  resources: Resource[]; redeemed: string[]; pins: string[];
  autoTopUp: { enabled: boolean; threshold: number; amount: number }; budget: number;
  api: { active: boolean; key: string; created: string; lastUsed: string; whitelist: string[] };
  twoFactor: { enabled: boolean; secret: string };
}

export interface FormState {
  ok?: boolean; message?: string; errors?: Record<string, string[] | undefined>; secret?: string; needCode?: boolean;
  /** Demo only: the reset code the real backend would email. */
  resetEmail?: string; resetCode?: string;
}
