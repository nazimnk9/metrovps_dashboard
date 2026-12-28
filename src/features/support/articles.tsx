"use client";
import { T } from "@/components/i18n";
import { useState } from "react";
import { Card, Empty } from "@/components/ui";
import { Input } from "@/components/ui/input";

const ARTICLES: [topic: string, question: string, answer: string][] = [
  ["Servers", "How do I connect with SSH?", "Open the server, go to the Console tab and copy the SSH command. Use your key or the root password."],
  ["Servers", "How do I change my plan?", "Server → Settings → Resize. The new price applies from the next invoice."],
  ["Servers", "I cannot stop or destroy a server", "The server is probably locked. Server → Settings → Unlock server."],
  ["Backups", "How do snapshots work?", "A snapshot is a copy of the disk. Create one before upgrades and restore it to roll back."],
  ["Network", "How do I open a port?", "Create a firewall, add an inbound allow rule, then apply it on the server's Networking tab."],
  ["Network", "How do I set reverse DNS?", "Compute → IP Addresses → Edit PTR."],
  ["Domains", "Which documents does a .bd domain need?", "Upload an identity document when ordering. BTCL verifies every .bd registrant."],
  ["Billing", "Are deposits refundable?", "No. All deposits are final and cannot be withdrawn or refunded."],
  ["Security", "How do I turn on two-factor sign-in?", "Security → Two-Factor Auth, scan the QR code and confirm the 6-digit code."],
];

export function Articles() {
  const [query, setQuery] = useState("");
  const found = ARTICLES.filter((a) => a.join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <div className="mb-5 max-w-xl"><Input name="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles…" aria-label="Search articles" /></div>
      {!found.length && <Empty><T>No article matches. Open a ticket and we will help.</T></Empty>}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {found.map(([topic, question, answer]) => (
          <Card key={question}>
            <details>
              <summary className="list-none">
                <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent">{topic}</span>
                <span className="mt-3 block font-bold">{question}</span>
              </summary>
              <p className="mt-2 text-sm text-mut">{answer}</p>
            </details>
          </Card>
        ))}
      </div>
    </>
  );
}
