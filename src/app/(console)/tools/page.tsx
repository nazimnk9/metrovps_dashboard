import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { Toolbox } from "@/features/tools/toolbox";

export const metadata: Metadata = { title: "Toolbox" };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Compute" title="Toolbox" note="Everyday helpers for running servers." />
      <Toolbox />
    </>
  );
}
