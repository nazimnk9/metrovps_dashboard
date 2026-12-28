"use client";
import { T } from "@/components/i18n";
import { useState } from "react";
import { button, Card } from "@/components/ui";
import { CopyButton } from "@/components/ui/copy-button";
import { chmod, password, subnet } from "./calc";

export function Toolbox() {
  const [length, setLength] = useState(20);
  const [secret, setSecret] = useState("");
  const [cidr, setCidr] = useState("192.168.1.10/24");
  const [mode, setMode] = useState("755");
  const net = subnet(cidr);
  const perms = chmod(mode);

  return (
    <div className="grid items-start gap-5 xl:grid-cols-3">
      <Card title="Password generator" note="Made in your browser and never sent anywhere">
        <label className="block text-sm font-medium"><T>Length</T>
          <input type="number" min={12} max={64} value={length} onChange={(e) => setLength(Number(e.target.value))} className="field mt-1.5" />
        </label>
        <button type="button" className={`${button()} mt-4 w-full`} onClick={() => setSecret(password(length))}><T>Generate</T></button>
        {secret && <div className="mt-4 flex items-center gap-2"><input readOnly value={secret} aria-label="Generated password" className="field font-mono" /><CopyButton value={secret} /></div>}
      </Card>
      <Card title="Subnet calculator" note="IPv4 address with a prefix length">
        <label className="block text-sm font-medium"><T>CIDR</T>
          <input value={cidr} onChange={(e) => setCidr(e.target.value)} className="field mt-1.5 font-mono" />
        </label>
        {net ? <dl className="rows mt-4 text-sm">{net.map(([k, v]) => <div key={k}><dt><T>{k}</T></dt><dd className="font-mono">{v}</dd></div>)}</dl> : <p role="alert" className="mt-4 text-sm text-bad"><T>Enter something like 10.0.0.0/24</T></p>}
      </Card>
      <Card title="File permissions" note="What a chmod number means">
        <label className="block text-sm font-medium"><T>Mode</T>
          <input value={mode} maxLength={3} inputMode="numeric" onChange={(e) => setMode(e.target.value)} className="field mt-1.5 font-mono" />
        </label>
        {perms ? <dl className="rows mt-4 text-sm">{perms.map(([k, v]) => <div key={k}><dt><T>{k}</T></dt><dd>{v}</dd></div>)}</dl> : <p role="alert" className="mt-4 text-sm text-bad"><T>Use three digits from 0 to 7</T></p>}
      </Card>
    </div>
  );
}
