import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Tabs } from "@/components/ui/tabs";
import { AvatarUpload } from "@/features/account/avatar-upload";
import { createTicket } from "@/features/support/actions";
import { saveGeneral, saveInformation, savePreferences } from "@/features/account/actions";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "My Profile" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { user, data } = await account();
  const { profile: p, preferences: e } = data;
  return (
    <>
      <PageHeader eyebrow="Account" title="My Profile" note="Your details, billing contacts and notification preferences." />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <Card className="text-center">
          <AvatarUpload name={user.name} />
          <h2 className="text-lg font-extrabold">{user.name}</h2>
          <p className="break-all text-sm text-mut">{user.email}</p>
          <dl className="rows mt-4 text-left text-sm"><div><dt><T>Company</T></dt><dd>{p.company || "—"}</dd></div><div><dt><T>City</T></dt><dd>{p.city || "—"}</dd></div><div><dt><T>Referred by</T></dt><dd>{p.referredBy}</dd></div></dl>
        </Card>
        <div className="min-w-0">
          <Tabs tabs={[
            { label: "General", content: (
              <Card title="General"><ActionForm action={saveGeneral} submit="Save changes" fields={[
                { name: "company", label: "Company name", value: p.company, wide: true }, { name: "billingEmail", label: "Billing e-mail", value: p.billingEmail, hint: "Separate several addresses with commas" },
                { name: "abuseEmail", label: "Abuse e-mail", value: p.abuseEmail, hint: "Optional" },
              ]} /></Card>
            ) },
            { label: "Contact", content: (
              <Card title="Contact"><ActionForm action={saveInformation} submit="Save changes" fields={[
                { name: "mobile", label: "Mobile", value: p.mobile }, { name: "city", label: "City", value: p.city }, { name: "address", label: "Address", value: p.address, wide: true }, { name: "country", label: "Country", value: p.country },
              ]} /></Card>
            ) },
            { label: "Close account", content: (
              <Card title="Close account" note="This opens a ticket. Nothing is deleted until our team confirms with you.">
                <ActionForm action={createTicket} hidden={{ department: "Billing", priority: "Medium", service: "None", subject: "Account closure request" }} submit="Request closure" variant="danger" confirm="Send an account closure request?"
                  fields={[{ name: "body", type: "textarea", label: "Why are you leaving?", rows: 4 }]} />
              </Card>
            ) },
            { label: "Email preferences", content: (
              <Card title="Email preferences"><ActionForm action={savePreferences} submit="Save preferences" fields={[
                { name: "invoices", type: "toggle", label: "Invoices and payments", checked: e.invoices }, { name: "renewals", type: "toggle", label: "Renewal reminders", checked: e.renewals },
                { name: "tickets", type: "toggle", label: "Ticket replies", checked: e.tickets }, { name: "offers", type: "toggle", label: "Offers and news", checked: e.offers },
              ]} /></Card>
            ) },
          ]} />
        </div>
      </div>
    </>
  );
}
