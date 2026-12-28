import { T } from "@/components/i18n";
import type { Metadata } from "next";
import { Card, Empty, PageHeader, Status } from "@/components/ui";
import { ActionForm } from "@/components/ui/action-form";
import { Drawer } from "@/components/ui/drawer";
import { ICONS } from "@/components/ui/icon";
import { addPaymentMethod, removePaymentMethod, setAutoTopUp, setDefaultPayment } from "@/features/platform/actions";
import { PAYMENT_KINDS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Payment Methods" };

export default async function Page() {
  const { paymentMethods, autoTopUp } = (await loadAccount()).data;
  return (
    <>
      <PageHeader eyebrow="Billing" title="Payment methods" note="Saved methods and automatic wallet top-up.">
        <Drawer label="Add method" icon={ICONS.plus} note="Only a label and the last 4 digits are stored. Never enter a full card number or PIN.">
          <ActionForm action={addPaymentMethod} submit="Save method" reset fields={[{ name: "kind", type: "select", label: "Type", options: PAYMENT_KINDS }, { name: "label", label: "Label", placeholder: "Office card" }, { name: "last4", label: "Last 4 digits", wide: true }]} />
        </Drawer>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid gap-4 sm:grid-cols-2">
          {paymentMethods.map((p) => (
            <Card key={p.id} className="bg-accent! text-white">
              <p className="flex items-center justify-between text-sm font-bold">{p.kind}{p.isDefault && <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px]"><T>Default</T></span>}</p>
              <p className="mt-6 font-mono text-xl tracking-widest">•••• {p.last4}</p>
              <p className="mt-1 text-xs text-white/70"><T>{p.label}</T></p>
              <div className="mt-4 flex gap-2 rounded-xl bg-panel p-2">
                {!p.isDefault && <ActionForm action={setDefaultPayment} hidden={{ id: p.id }} submit="Make default" variant="ghost" small />}
                <ActionForm action={removePaymentMethod} hidden={{ id: p.id }} submit="Remove" variant="danger" small confirm={`Remove ${p.label}?`} />
              </div>
            </Card>
          ))}
          {!paymentMethods.length && <Empty><T>No saved methods.</T></Empty>}
        </div>
        <Card title="Auto top-up" note="Add funds when the balance runs low" actions={<Status value={autoTopUp.enabled ? "enabled" : "off"} />}>
          <ActionForm key={JSON.stringify(autoTopUp)} action={setAutoTopUp} submit="Save" fields={[
            { name: "enabled", type: "toggle", label: "Enable auto top-up", checked: autoTopUp.enabled },
            { name: "threshold", type: "number", label: "When below (BDT)", value: String(autoTopUp.threshold) }, { name: "amount", type: "number", label: "Add (BDT)", value: String(autoTopUp.amount) },
          ]} />
        </Card>
      </div>
    </>
  );
}
