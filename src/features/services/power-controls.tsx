import { ActionForm } from "@/components/ui/action-form";
import type { Service } from "@/lib/types";
import { power } from "./actions";

export function PowerControls({ service }: { service: Service }) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      {service.status === "stopped" ? (
        <ActionForm key="start" action={power} hidden={{ id: service.id, action: "start" }} submit="Start" />
      ) : (
        <>
          <ActionForm key="reboot" action={power} hidden={{ id: service.id, action: "reboot" }} submit="Reboot" variant="ghost" />
          <ActionForm key="stop" action={power} hidden={{ id: service.id, action: "stop" }} submit="Stop" variant="danger" confirm={`Stop ${service.hostname}? Sites on it go offline until you start it again.`} />
        </>
      )}
    </div>
  );
}
