// Ready-made rule and record sets, applied in one click.
import type { DnsRecord, FirewallRule } from "./types";

const open = (port: string): Omit<FirewallRule, "id"> => ({ direction: "in", protocol: "tcp", port, source: "0.0.0.0/0", action: "allow" });
export const FIREWALL_PRESETS = { "SSH": [open("22")], "Web server": [open("80"), open("443")], "Mail server": [open("25,465,587"), open("993,995")], "Database (private)": [{ ...open("3306,5432"), source: "10.0.0.0/8" }] };
export type FirewallPreset = keyof typeof FIREWALL_PRESETS;

const rec = (type: string, name: string, value: string, priority?: number): Omit<DnsRecord, "id"> => ({ type, name, value, ttl: 3600, priority });
export const DNS_TEMPLATES = {
  "Website": (d: string) => [rec("A", "@", "203.0.113.10"), rec("CNAME", "www", d)],
  "Google Workspace": () => [rec("MX", "@", "smtp.google.com", 1), rec("TXT", "@", "v=spf1 include:_spf.google.com ~all")],
  "Email protection": (d: string) => [rec("TXT", "@", "v=spf1 mx -all"), rec("TXT", "_dmarc", `v=DMARC1; p=quarantine; rua=mailto:dmarc@${d}`)],
};
export type DnsTemplate = keyof typeof DNS_TEMPLATES;
