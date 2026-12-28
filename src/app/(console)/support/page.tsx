import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { button, PageHeader } from "@/components/ui";
import { Icon, ICONS } from "@/components/ui/icon";
import { TicketList } from "@/features/support/ticket-list";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Tickets" };

export default async function Page() {
  const user = await requireUser();
  const { tickets } = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="Support" title="Support Tickets" note="Track conversations with our team and open new requests.">
        <Link href="/support/new" className={button()}><Icon d={ICONS.plus} className="size-4" /> <T>Open Ticket</T></Link>
      </PageHeader>
      <TicketList tickets={tickets} />
    </>
  );
}
