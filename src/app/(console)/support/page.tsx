import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { TicketList } from "@/features/support/ticket-list";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Tickets" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { tickets } = (await account()).data;
  return <><PageHeader title="Support Tickets" /><TicketList tickets={tickets} /></>;
}
