import { RESOURCE_IDS } from "./resources";
import type { Account } from "./types";

/** How many things the account holds per page, for the dashboard hub. */
export function countsFor(a: Account): Record<string, number> {
  return {
    "/servers": a.services.length, "/volumes": a.volumes.length, "/backups": a.services.reduce((n, s) => n + s.snapshots.length, 0), "/firewalls": a.firewalls.length,
    "/ips": a.ips.length, "/monitoring": a.alertRules.length, "/domains": a.domains.length, "/dns": a.zones.length, "/billing": a.invoices.length,
    "/billing/payment-methods": a.paymentMethods.length, "/security/ssh-keys": a.sshKeys.length, "/security/passkeys": a.passkeys.length, "/security/sessions": a.sessions.length,
    "/developers": a.tokens.length + a.webhooks.length, "/support": a.tickets.filter((t) => t.status !== "closed").length, "/team": a.members.length,
    ...Object.fromEntries(RESOURCE_IDS.map((k) => [`/cloud/${k}`, a.resources.filter((r) => r.kind === k).length])),
  };
}
