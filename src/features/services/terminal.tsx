"use client";
import { T } from "@/components/i18n";
import { useEffect, useRef, useState } from "react";

/** A canned shell so the console tab can be tried without a real machine. */
export function Terminal({ hostname, ip, os, running }: { hostname: string; ip: string; os: string; running: boolean }) {
  const [lines, setLines] = useState<string[]>([`Connected to ${hostname}. Type "help".`]);
  const [input, setInput] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight); }, [lines]);

  const commands: Record<string, string> = {
    help: "help  hostname  ip  os  uptime  df  free  whoami  date  clear",
    hostname, ip: `eth0  inet ${ip}/24`, os, whoami: "root", uptime: "up 12 days, load average: 0.21, 0.18, 0.15",
    df: "Filesystem   Size  Used  Avail\n/dev/vda1     50G   20G    30G", free: "        total   used   free\nMem:     4.0G   2.3G   1.7G", date: new Date().toString(),
  };
  function send(e: React.FormEvent) {
    e.preventDefault();
    const c = input.trim();
    setInput("");
    if (c === "clear") return setLines([]);
    setLines((l) => [...l, `root@${hostname}:~# ${c}`, ...(c ? [commands[c] ?? `${c}: command not available in the demo console`] : [])].slice(-200));
  }

  if (!running) return <p className="rounded-2xl bg-ink p-6 font-mono text-sm text-ink-fg/70"><T>The server is stopped. Start it to open the console.</T></p>;
  return (
    <div className="rounded-2xl bg-ink p-4 font-mono text-[13px] text-ink-fg">
      <div ref={box} role="log" className="h-64 overflow-y-auto whitespace-pre-wrap break-words">{lines.map((l, i) => <p key={i}>{l}</p>)}</div>
      <form onSubmit={send} className="mt-2 flex items-center gap-2 border-t border-white/10 pt-3">
        <span className="text-[#6ee7b7]">$</span>
        <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Console command" autoComplete="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent outline-none" />
      </form>
    </div>
  );
}
