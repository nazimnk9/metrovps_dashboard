import { randomBytes } from "node:crypto";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { OrderForm } from "@/features/services/order-form";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Order New Service" };

export default async function Page() {
  const user = await requireUser();
  const { sshKeys } = await backend().getAccount(user.id);
  return <><PageHeader title="Deploy your VPS" /><OrderForm sshKeys={sshKeys} hostname={`server-${randomBytes(3).toString("hex")}.example.com`} /></>;
}
