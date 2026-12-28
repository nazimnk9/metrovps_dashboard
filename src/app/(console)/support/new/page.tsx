import type { Metadata } from "next";
import Link from "next/link";
import { button, Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, ICONS } from "@/components/ui/icon";
import { createTicket } from "@/features/support/actions";
import { DEPARTMENTS, PRIORITIES } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Open Ticket" };

export default async function Page() {
  const user = await requireUser();
  const { services } = await backend().getAccount(user.id);
  return (
    <>
      <PageHeader eyebrow="Support" title="Open a Support Ticket" note="Tell us what you need help with and our team will get back to you soon.">
        <Link href="/support" className={button("ghost")}><Icon d={ICONS.arrowLeft} className="size-4" /> Cancel</Link>
      </PageHeader>
      <Card className="max-w-4xl animate-rise">
        <ActionForm action={createTicket} submit="Create Ticket" fields={[
          { name: "department", type: "select", label: "Department *", options: [{ value: "", label: "Select Department" }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))] },
          { name: "priority", type: "select", label: "Priority", options: PRIORITIES, value: "Medium" },
          { name: "service", type: "select", label: "Related Service", options: ["None", ...services.map((s) => s.hostname)], wide: true },
          { name: "subject", label: "Subject *", wide: true },
          { name: "body", type: "textarea", label: "Message *", rows: 7, hint: "Include what happened, any error you see, and what you already tried." },
          { name: "attachment", type: "file", label: "Attachment", accept: ".jpg,.jpeg,.png,.gif", hint: "Images only (jpg, png, gif). Max 8 MB.", wide: true },
        ]} />
      </Card>
    </>
  );
}
