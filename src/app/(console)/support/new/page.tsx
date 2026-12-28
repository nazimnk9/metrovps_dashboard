import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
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
      <PageHeader eyebrow="Support" title="Open a Support Ticket" note="Tell us what you need help with and our team will get back to you soon." />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]"><Card title="New request">
        <ActionForm action={createTicket} submit="Create Ticket" cancel={{ href: "/support", label: "Cancel" }} fields={[
          { name: "department", type: "select", label: "Department *", options: [{ value: "", label: "Select Department" }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))] },
          { name: "priority", type: "select", label: "Priority", options: PRIORITIES, value: "Medium" },
          { name: "service", type: "select", label: "Related Service", options: ["None", ...services.map((s) => s.hostname)], wide: true },
          { name: "subject", label: "Subject *", wide: true },
          { name: "body", type: "textarea", label: "Message *", rows: 7, hint: "Include what happened, any error you see, and what you already tried." },
          { name: "attachment", type: "file", label: "Attachment", accept: ".jpg,.jpeg,.png,.gif", hint: "Images only (jpg, png, gif). Max 8 MB.", wide: true },
        ]} />
      </Card>
      <Card title="Before you send"><ul className="space-y-2 text-sm text-mut"><li><T>Include the exact error message.</T></li><li><T>Pick the related server.</T></li><li><T>Never send passwords or private keys.</T></li></ul></Card></div>
    </>
  );
}
