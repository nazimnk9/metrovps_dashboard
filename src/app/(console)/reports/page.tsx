import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { button, Card, PageHeader } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Reports & Export" };

export default async function Page() {
  const { data } = await loadAccount();
  const reports = [
    ["services", "Servers", `${data.services.length} rows`, "CSV"], ["resources", "Products", `${data.resources.length} rows`, "CSV"],
    ["invoices", "Invoices", `${data.invoices.length} rows`, "CSV"], ["ledger", "B2B ledger", `${data.ledger.length} rows`, "CSV"],
    ["domains", "Domains", `${data.domains.length} rows`, "CSV"], ["activity", "Activity log", `${data.activity.length} rows`, "CSV"],
    ["account", "Full account copy", "Everything except passwords and keys", "JSON"],
  ] as const;
  return (
    <>
      <PageHeader eyebrow="Home" title="Reports and export" note="Download your data at any time." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {reports.map(([kind, title, note, format]) => (
          <Card key={kind} title={title} note={note}>
            <a href={`/api/export/${kind}`} className={button("ghost")}><Icon d={ICONS.download} className="size-4" /> <T>Download</T> {format}</a>
          </Card>
        ))}
      </div>
    </>
  );
}
