import Link from "next/link";
import { notFound } from "next/navigation";
import { button, Card, cx, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { closeTicket, replyTicket } from "@/features/support/actions";
import { dateTime } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export default async function Page({ params }: PageProps<"/support/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const ticket = (await backend().getAccount(user.id)).tickets.find((t) => t.id === id);
  if (!ticket) notFound();
  return (
    <>
      <PageHeader title={ticket.subject} note={`${ticket.id} · ${ticket.department} · ${ticket.priority} priority · ${ticket.service}`}>
        <div className="flex items-center gap-3"><Status value={ticket.status} /><Link href="/support" className={button("ghost")}>← My Tickets</Link></div>
      </PageHeader>
      <Card>
        <ul className="stagger space-y-3">
          {ticket.messages.map((m, i) => (
            <li key={i} className={cx("w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm", m.from === "you" ? "ml-auto bg-linear-to-br from-brand to-brand-sky text-white" : "bg-panel")}>
              {m.body}<span className="mt-1 block text-xs opacity-70">{m.from === "you" ? "You" : "Support"} · {dateTime(m.at)}</span>
            </li>
          ))}
        </ul>
        {ticket.status === "closed" ? <p className="mt-4 text-sm text-mut">This ticket is closed.</p> : (
          <div className="mt-5 space-y-3 border-t border-line pt-4">
            <ActionForm action={replyTicket} hidden={{ id: ticket.id }} submit="Send reply" reset fields={[{ name: "body", type: "textarea", label: "Your reply", rows: 4 }]} />
            <ActionForm action={closeTicket} hidden={{ id: ticket.id }} submit="Close ticket" variant="ghost" confirm="Close this ticket? You will not be able to reply to it." />
          </div>
        )}
      </Card>
    </>
  );
}
