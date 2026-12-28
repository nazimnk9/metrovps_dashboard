import { T } from "@/components/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { button, PageHeader } from "@/components/ui";
import { Articles } from "@/features/support/articles";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Knowledge Base" };

export default async function Page() {
  await loadAccount();
  return (
    <>
      <PageHeader eyebrow="Support" title="Knowledge base" note="Quick answers for common tasks.">
        <Link href="/support/new" className={button()}><T>Ask support</T></Link>
      </PageHeader>
      <Articles />
    </>
  );
}
