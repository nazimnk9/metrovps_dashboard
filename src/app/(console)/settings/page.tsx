import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Tabs } from "@/components/ui/tabs";
import { AvatarUpload } from "@/features/account/avatar-upload";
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
      <div className="max-w-4xl">
      <Tabs tabs={[
        { label: "General", content: (
          <Card>
            <AvatarUpload name={user.name} />
            <ActionForm action={saveGeneral} submit="Save Changes" fields={[
              { name: "name", label: "Name", value: p.name, readOnly: true, wide: true }, { name: "email", label: "E-mail", value: user.email, readOnly: true }, { name: "referred", label: "Referred By", value: p.referredBy, readOnly: true },
              { name: "company", label: "Company Name", value: p.company }, { name: "billingEmail", label: "Billing E-mail", value: p.billingEmail, placeholder: "Billing email address", hint: "Separate multiple addresses with commas" },
              { name: "abuseEmail", label: "Abuse E-mail", value: p.abuseEmail, placeholder: "Abuse contact email address", hint: "Optional. Abuse reports are sent here once verified.", wide: true },
            ]} />
          </Card>
        ) },
        { label: "Information", content: (
          <Card><ActionForm action={saveInformation} submit="Save Changes" fields={[
            { name: "mobile", label: "Mobile", value: p.mobile }, { name: "city", label: "City", value: p.city }, { name: "address", label: "Address", value: p.address, wide: true }, { name: "country", label: "Country", value: p.country },
          ]} /></Card>
        ) },
        { label: "Email Preferences", content: (
          <Card><ActionForm action={savePreferences} submit="Save Preferences" fields={[
            { name: "invoices", type: "toggle", label: "Invoices and payments", checked: e.invoices }, { name: "renewals", type: "toggle", label: "Renewal reminders", checked: e.renewals },
            { name: "tickets", type: "toggle", label: "Ticket replies", checked: e.tickets }, { name: "offers", type: "toggle", label: "Offers and news", checked: e.offers },
          ]} /></Card>
        ) },
      ]} />
      </div>
    </>
  );
}
