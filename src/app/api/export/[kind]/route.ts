import { csv } from "@/lib/csv";
import { backend } from "@/server/backend";
import { readSession } from "@/server/session";

export const dynamic = "force-dynamic";

const KINDS = ["invoices", "ledger", "services", "domains", "activity"] as const;
type Kind = (typeof KINDS)[number];

const isKind = (value: string): value is Kind => (KINDS as readonly string[]).includes(value);

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isKind(kind)) return new Response("Not found", { status: 404 });

  const userId = await readSession();
  const user = userId ? await backend().getUser(userId) : null;
  if (!user) return new Response("Unauthorized", { status: 401 });

  const account = await backend().getAccount(user.id);
  let rows: (string | number | undefined)[][];
  switch (kind) {
    case "invoices":
      rows = [
        ["Invoice ID", "Service", "Invoice date", "Due date", "Amount (BDT)", "Status", "Wallet"],
        ...account.invoices.map((i) => [i.id, i.service, i.date, i.due, i.amount, i.status, i.b2b ? "B2B" : "Personal"]),
      ];
      break;
    case "ledger":
      rows = [
        ["Date", "Type", "Amount (BDT)", "Balance after (BDT)", "Reference", "Description"],
        ...account.ledger.map((l) => [l.at, l.type, l.amount, l.balance, l.reference, l.description]),
      ];
      break;
    case "services":
      rows = [
        ["Hostname", "IP address", "Region", "Plan", "Processor", "Operating system", "Cycle", "Price (BDT)", "Next due", "Status", "Snapshots", "Auto-backup"],
        ...account.services.map((s) => [s.hostname, s.ip, s.region, s.plan, s.processor, s.os, s.cycle, s.price, s.nextDue, s.status, s.snapshots.length, s.autoBackup ? "on" : "off"]),
      ];
      break;
    case "domains":
      rows = [
        ["Domain", "Registered", "Next due", "Status"],
        ...account.domains.map((d) => [d.name, d.registered, d.nextDue, d.status]),
      ];
      break;
    case "activity":
      rows = [
        ["Date", "Kind", "Action", "Detail", "Link"],
        ...account.activity.map((e) => [e.at, e.kind, e.action, e.detail, e.href]),
      ];
      break;
  }

  const filename = `metrovps-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(csv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
