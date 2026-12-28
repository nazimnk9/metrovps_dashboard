import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { button, Card, cx, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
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
        <Link href="/support" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> My Tickets</Link>
      </PageHeader>
      <Card className="max-w-4xl animate-rise">
        <ul className="stagger space-y-4">
          {ticket.messages.map((m, i) => {
            const mine = m.from === "you";
            return (
              <li key={i} className={cx("flex items-end gap-3", mine && "flex-row-reverse")}>
                <span className={cx("grid size-8 shrink-0 place-items-center rounded-full text-[10px] font-semibold uppercase", mine ? "bg-ink text-ink-fg" : "border border-line bg-raise text-mut")}>{mine ? "You" : "MV"}</span>
                <div className={cx("max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed", mine ? "rounded-br-sm bg-accent text-accent-fg" : "rounded-bl-sm border border-line bg-raise text-fg")}>
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                  <span className={cx("mt-1.5 block text-[11px]", mine ? "text-accent-fg/70" : "text-mut")}>{mine ? "You" : "MetroVPS Support"} · {dateTime(m.at)}</span>
                </div>
              </li>
            );
          })}
        </ul>
        {ticket.status === "closed" ? (
          <p className="mt-6 flex items-center gap-2.5 rounded-lg border border-line bg-raise p-4 text-sm text-mut"><Icon d={ICONS.lock} className="size-4" /> This ticket is closed. Open a new ticket if you need more help.</p>
        ) : (
          <div className="mt-6 space-y-4 border-t border-line pt-5">
            <ActionForm action={replyTicket} hidden={{ id: ticket.id }} submit="Send reply" reset fields={[{ name: "body", type: "textarea", label: "Your reply", rows: 4 }]} />
            <div className="border-t border-line/70 pt-4">
              <ActionForm action={closeTicket} hidden={{ id: ticket.id }} submit="Close ticket" variant="ghost" confirm="Close this ticket? You will not be able to reply to it." />
            </div>
          </div>
        )}
      </Card>
    </>
  );
}
