"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from ".";
import { Icon } from "./icon";

const PATHS = {
  mail: "M3 6h18v12H3zM3 7l9 7 9-7", lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3", search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-5 15-5 16 0",
  phone: "M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2", pin: "M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12zM12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
  building: "M5 21V4h10v17M15 9h4v12M8 8h4M8 12h4M8 16h4", network: "M9 4h6v5H9zM3 15h6v5H3zM15 15h6v5h-6zM12 9v3M6 15v-3h12v3", text: "M5 6h14M5 12h14M5 18h9",
  code: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 11l2 2 4-4",
};

function iconFor(name: string, type: string) {
  if (type === "email" || /email/i.test(name)) return PATHS.mail;
  if (type === "password" || /password|current|confirm/.test(name)) return PATHS.lock;
  if (name === "search") return PATHS.search;
  if (name === "code") return PATHS.code;
  if (/domain|ptr|host|value/.test(name)) return PATHS.globe;
  if (/^ip$/i.test(name)) return PATHS.network;
  if (name === "mobile") return PATHS.phone;
  if (name === "company") return PATHS.building;
  if (/address|city|country/.test(name)) return PATHS.pin;
  if (/name|referred/.test(name)) return PATHS.user;
  return PATHS.text;
}

/** Text input with a leading tile that fills with brand color on focus. Amount fields get the taka sign. */
export function Input({ taka, plain, className, ...props }: React.ComponentProps<"input"> & { taka?: boolean; plain?: boolean }) {
  if (plain) return <input {...props} className={cx("field", className)} />;
  return (
    <span className="group relative block">
      <span aria-hidden className="pointer-events-none absolute left-2 top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-[.7rem] bg-accent/10 text-accent transition duration-300 group-focus-within:bg-accent group-focus-within:text-accent-fg group-focus-within:shadow-[0_8px_18px_-8px_var(--accent)]">
        {taka ? <span className="font-taka text-2xl font-bold leading-none">৳</span> : <Icon d={iconFor(props.name ?? "", props.type ?? "text")} className="size-4" />}
      </span>
      <input {...props} className={cx("field pl-12!", taka && "text-xl font-extrabold tabular-nums", className)} />
    </span>
  );
}

/** Drop area around a real file input, so drag and drop and keyboard both work. */
export function FileDrop({ name, accept }: { name: string; accept?: string }) {
  const [file, setFile] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = input.current?.form;
    const reset = () => setFile("");
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, []);
  return (
    <span className={cx("relative flex items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition duration-300 hover:border-accent hover:bg-accent/5 has-focus-visible:ring-4 has-focus-visible:ring-accent/25", file ? "border-ok bg-ok/5" : "border-accent/30")}>
      <span className={cx("grid size-11 shrink-0 place-items-center rounded-2xl transition", file ? "bg-ok/15 text-ok" : "bg-accent/10 text-accent")}>
        <Icon d={file ? "M5 12l5 5L19 7" : "M12 16V4M7 9l5-5 5 5M4 20h16"} />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-bold">{file || "Drop a file here"}</span>
        <span className="block text-xs font-medium text-mut">{file ? "Click to choose another" : "or click to browse"}</span>
      </span>
      <input ref={input} type="file" name={name} accept={accept} onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} className="absolute inset-0 cursor-pointer opacity-0" />
    </span>
  );
}
