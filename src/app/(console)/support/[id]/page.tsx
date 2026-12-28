import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { button, Card, cx, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
import { rateTicket, reopenTicket } from "@/features/platform/actions";
import { closeTicket, replyTicket } from "@/features/support/actions";
import { dateTime } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";
import { readSession } from "@/server/session";

export async function generateMetadata({ params }: PageProps<"/support/[id]">): Promise<Metadata> {
  const { id } = await params;
  const userId = await readSession();
  const user = userId ? await backend().getUser(userId) : null;
  const ticket = user ? (await backend().getAccount(user.id)).tickets.find((t) => t.id === id) : undefined;
  return { title: ticket ? `${ticket.id} · ${ticket.subject}` : "Ticket" };
}

export default async function Page({ params }: PageProps<"/support/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const ticket = (await backend().getAccount(user.id)).tickets.find((t) => t.id === id);
  if (!ticket) notFound();
  return (
    <>
      <PageHeader eyebrow={`Ticket ${ticket.id}`} title={ticket.subject} note={`${ticket.department} · ${ticket.priority} priority · ${ticket.service}`}>
        <Status value={ticket.status} />
        <Link href="/support" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> <T>My Tickets</T></Link>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card title="Conversation">
          <ul className="space-y-4">
            {ticket.messages.map((m, i) => {
              const mine = m.from === "you";
              return (
                <li key={i} className={cx("rounded-2xl p-4 text-sm", mine ? "ml-6 bg-accent/10" : "mr-6 bg-raise")}>
                  <p className="mb-2 flex flex-wrap justify-between gap-2 text-xs"><b><T>{mine ? "You" : "MetroVPS Support"}</T></b><span className="text-mut">{dateTime(m.at)}</span></p>
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                </li>
              );
            })}
          </ul>
          {ticket.status !== "closed" && <div className="mt-6"><ActionForm action={replyTicket} hidden={{ id: ticket.id }} submit="Send reply" reset fields={[{ name: "body", type: "textarea", label: "Your reply", rows: 4 }]} /></div>}
        </Card>
        <Card title="Ticket details">
          <dl className="rows mb-5 text-sm"><div><dt><T>Status</T></dt><dd><Status value={ticket.status} /></dd></div><div><dt><T>Department</T></dt><dd>{ticket.department}</dd></div><div><dt><T>Priority</T></dt><dd>{ticket.priority}</dd></div><div><dt><T>Server</T></dt><dd>{ticket.service}</dd></div><div><dt><T>Updated</T></dt><dd>{dateTime(ticket.updated)}</dd></div></dl>
          {ticket.status === "closed" ? (
            <div className="space-y-5">
              {ticket.rating ? <p className="text-sm font-bold"><T>Your rating:</T> {ticket.rating} / 5</p> : (
                <ActionForm action={rateTicket} hidden={{ id: ticket.id }} submit="Send rating" fields={[{ name: "rating", type: "select", label: "Rate our help", wide: true, value: "5", options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} — ${["Poor", "Fair", "Okay", "Good", "Excellent"][n - 1]}` })) }]} />
              )}
              <ActionForm action={reopenTicket} hidden={{ id: ticket.id }} submit="Reopen ticket" variant="ghost" />
            </div>
          ) : <ActionForm action={closeTicket} hidden={{ id: ticket.id }} submit="Close ticket" variant="ghost" confirm="Close this ticket?" />}
        </Card>
      </div>
    </>
  );
}
