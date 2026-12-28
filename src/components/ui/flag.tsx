import type { Region } from "@/lib/types";

export function Flag({ region, className = "h-5 w-8" }: { region: Region; className?: string }) {
  return (
    <svg viewBox="0 0 30 18" className={`shrink-0 rounded-[3px] ${className}`} role="img" aria-label={region}>
      {region === "Bangladesh" ? (
        <><rect width="30" height="18" fill="#006a4e" /><circle cx="13.5" cy="9" r="5.5" fill="#f42a41" /></>
      ) : (
        <><rect width="30" height="9" fill="#ed2939" /><rect y="9" width="30" height="9" fill="#fff" /><circle cx="7" cy="4.5" r="3" fill="#fff" /><circle cx="8.3" cy="4.5" r="3" fill="#ed2939" /></>
      )}
    </svg>
  );
}
