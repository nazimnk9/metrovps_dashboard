import type { Metadata } from "next";
import { DomainSearch } from "@/features/domains/search";
import { backend } from "@/server/backend";
import { requireUser } from "@/server/dal";

export const metadata: Metadata = { title: "Domain Registration" };

async function account() {
  const user = await requireUser();
  return { user, data: await backend().getAccount(user.id) };
}

export default async function Page() {
  const { data } = await account();
  return <DomainSearch owned={data.domains.map((d) => d.name)} />;
}
