import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { TicketList } from "@/features/support/ticket-list";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Tickets" };

export default async function Page() {
  const user = await requireUser();
  const { tickets } = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="Support" title="Support Tickets" note="Track conversations with our team and open new requests." />
      <TicketList tickets={tickets} />
    </>
  );
}
