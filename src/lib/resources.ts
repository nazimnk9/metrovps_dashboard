// Catalogue of the add-on products. One entry gives a product its page, form, validation and price.
// Prices are sample monthly figures; the real backend should own them.
export type Props = Record<string, string>;
export type ResourceFieldType = "text" | "number" | "select" | "server" | "domain" | "url" | "cidr" | "time" | "contact" | "textarea";
export interface ResourceField { name: string; label: string; type: ResourceFieldType; options?: string[]; value?: string; min?: number; max?: number; fixed?: boolean; hint?: string }
export interface ResourceKind {
  group: "Cloud" | "Web" | "Automation";
  title: string; one: string; note: string; icon: string;
  fields: ResourceField[];
  price?: (p: Props) => number;
  /** Label of the "issue a new secret" action, for products that have credentials. */
  secret?: string;
}

const region: ResourceField = { name: "region", label: "Region", type: "select", options: ["Bangladesh", "Singapore"], fixed: true };
const label: ResourceField = { name: "name", label: "Name", type: "text", fixed: true, hint: "Letters, numbers, dots and hyphens" };
const server: ResourceField = { name: "server", label: "Server", type: "server" };

export const RESOURCES = {
  "load-balancers": { group: "Cloud", title: "Load Balancers", one: "load balancer", icon: "M12 3v6M12 9l-7 6M12 9l7 6M12 9v6M3 15h4v5H3zM10 15h4v5h-4zM17 15h4v5h-4z", note: "Spread traffic across several servers.", price: () => 1200,
    fields: [label, region, { name: "algorithm", label: "Algorithm", type: "select", options: ["Round robin", "Least connections", "IP hash"] }, { name: "port", label: "Listen port", type: "number", value: "443", min: 1, max: 65535 }, server, { ...server, name: "server2", label: "Second server" }] },
  networks: { group: "Cloud", title: "Private Networks", one: "private network", icon: "M9 4h6v5H9zM3 15h6v5H3zM15 15h6v5h-6zM12 9v3M6 15v-3h12v3", note: "Isolated traffic between your servers.",
    fields: [label, region, { name: "cidr", label: "IP range", type: "cidr", value: "10.0.0.0/24", fixed: true }, server] },
  storage: { group: "Cloud", title: "Object Storage", one: "bucket", icon: "M4 7h16l-2 13H6zM3 4h18v3H3z", note: "S3-style buckets for files and backups.", price: () => 500, secret: "New access key",
    fields: [label, region, { name: "access", label: "Visibility", type: "select", options: ["Private", "Public read"] }, { name: "quota", label: "Quota (GB)", type: "number", value: "250", min: 10, max: 5000 }] },
  databases: { group: "Cloud", title: "Managed Databases", one: "database", icon: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0", note: "PostgreSQL, MySQL and Redis with managed backups.", secret: "Reset password",
    price: (p) => (p.size === "8 GB" ? 6000 : p.size === "4 GB" ? 3200 : 1700),
    fields: [label, region, { name: "engine", label: "Engine", type: "select", options: ["PostgreSQL 16", "MySQL 8", "Redis 7"], fixed: true }, { name: "size", label: "Memory", type: "select", options: ["2 GB", "4 GB", "8 GB"] }] },
  kubernetes: { group: "Cloud", title: "Kubernetes", one: "cluster", icon: "M12 3l8 5v8l-8 5-8-5V8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", note: "Managed clusters with a node pool you can scale.", price: (p) => Number(p.nodes) * 2000, secret: "New kubeconfig token",
    fields: [label, region, { name: "version", label: "Version", type: "select", options: ["1.33", "1.32"] }, { name: "nodes", label: "Worker nodes", type: "number", value: "2", min: 1, max: 20 }] },
  apps: { group: "Cloud", title: "App Marketplace", one: "app", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM17 13v8M13 17h8", note: "One-click applications installed on your servers.",
    fields: [label, { name: "app", label: "Application", type: "select", options: ["WordPress", "Docker", "Node.js", "LAMP Stack", "GitLab", "Nextcloud", "n8n", "WireGuard VPN"], fixed: true }, { ...server, fixed: true }] },
  images: { group: "Cloud", title: "Custom Images", one: "image", icon: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01", note: "Bring your own ISO or disk image.",
    fields: [label, { name: "url", label: "Download URL", type: "url", fixed: true }, { name: "family", label: "OS family", type: "select", options: ["Linux", "BSD", "Windows"] }] },
  dedicated: { group: "Cloud", title: "Dedicated Servers", one: "dedicated server", icon: "M4 3h16v18H4zM4 9h16M4 15h16M8 6h.01M8 12h.01M8 18h.01", note: "Request a physical server.", price: (p) => (p.config === "2 x Xeon, 256 GB" ? 45000 : p.config === "EPYC, 128 GB" ? 28000 : 16000),
    fields: [label, region, { name: "config", label: "Configuration", type: "select", options: ["Xeon, 64 GB", "EPYC, 128 GB", "2 x Xeon, 256 GB"], fixed: true }, { name: "os", label: "Operating system", type: "select", options: ["Ubuntu 24.04", "Debian 12", "AlmaLinux 9", "Windows Server 2022"] }] },
  autoscaling: { group: "Cloud", title: "Auto Scaling", one: "scaling group", icon: "M4 20h16M6 20v-5M12 20V9M18 20V4M4 10l6-6h-4M10 4v4", note: "Add or remove servers as load changes.",
    fields: [label, server, { name: "min", label: "Minimum servers", type: "number", value: "1", min: 1, max: 20 }, { name: "max", label: "Maximum servers", type: "number", value: "4", min: 1, max: 50 }, { name: "target", label: "Target CPU (%)", type: "number", value: "70", min: 10, max: 95 }] },
  registry: { group: "Cloud", title: "Container Registry", one: "registry", icon: "M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8", note: "Private storage for container images.", price: () => 400, secret: "New push token",
    fields: [label, region] },
  functions: { group: "Cloud", title: "Serverless Functions", one: "function", icon: "M9 4c-3 0-2 8-5 8 3 0 2 8 5 8M15 4c3 0 2 8 5 8-3 0-2 8-5 8", note: "Run code without managing a server.",
    fields: [label, region, { name: "runtime", label: "Runtime", type: "select", options: ["Node.js 22", "Python 3.13", "PHP 8.4", "Go 1.24"] }, { name: "memory", label: "Memory", type: "select", options: ["128 MB", "256 MB", "512 MB", "1 GB"] }] },
  vpn: { group: "Cloud", title: "VPN Gateways", one: "gateway", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 9v4M12 16h.01", note: "Encrypted access to your private network.", price: () => 900, secret: "New client profile key",
    fields: [label, region, { name: "protocol", label: "Protocol", type: "select", options: ["WireGuard", "OpenVPN", "IPsec"] }] },
  ddos: { group: "Cloud", title: "DDoS Protection", one: "protection plan", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4", note: "Filtering in front of a server.", price: (p) => (p.level === "Advanced" ? 3000 : 800),
    fields: [label, server, { name: "level", label: "Level", type: "select", options: ["Standard", "Advanced"] }] },
  licenses: { group: "Web", title: "Software Licences", one: "licence", icon: "M5 3h14v18l-7-4-7 4zM9 8h6M9 12h4", note: "Control panel and server software licences.", secret: "Show new activation key",
    price: (p) => (p.product?.startsWith("cPanel") ? 2200 : p.product?.startsWith("Plesk") ? 1500 : p.product?.startsWith("Windows") ? 2800 : 1100),
    fields: [label, { name: "product", label: "Product", type: "select", options: ["cPanel / WHM", "Plesk Web Pro", "LiteSpeed", "Windows Server", "CloudLinux", "Imunify360"], fixed: true }, server] },
  managed: { group: "Web", title: "Managed Support", one: "support plan", icon: "M4 14v-3a8 8 0 0 1 16 0v3M4 14h4v5H4zM16 14h4v5h-4z", note: "Our engineers run the server for you.", price: (p) => (p.level === "Full management" ? 5000 : p.level === "Monitoring and patching" ? 2000 : 800),
    fields: [label, server, { name: "level", label: "Level", type: "select", options: ["Basic", "Monitoring and patching", "Full management"] }] },
  migrations: { group: "Web", title: "Migration Requests", one: "migration", icon: "M3 7h11l-3-3M21 17H10l3 3M3 12v5h4M21 12V7h-4", note: "Ask us to move a site or server to MetroVPS.",
    fields: [label, { name: "source", label: "Current host or IP", type: "contact", fixed: true }, { name: "what", label: "What to move", type: "select", options: ["Website", "Full server", "Database", "Email"] }] },
  ftp: { group: "Web", title: "FTP & SFTP Users", one: "FTP user", icon: "M4 6h6l2 2h8v11H4zM12 11v5M9.5 13.5L12 11l2.5 2.5", note: "File access accounts.", secret: "Reset password",
    fields: [label, server, { name: "access", label: "Access", type: "select", options: ["Read and write", "Read only"] }] },
  forwarders: { group: "Web", title: "Mail Forwarders", one: "forwarder", icon: "M3 6h12v10H3zM3 7l6 5 6-5M17 9l4 3-4 3", note: "Forward an address to another inbox.",
    fields: [{ name: "name", label: "Address", type: "contact", fixed: true }, { name: "to", label: "Forward to", type: "contact" }] },
  channels: { group: "Automation", title: "Alert Channels", one: "channel", icon: "M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4", note: "Where alerts should be sent.",
    fields: [label, { name: "type", label: "Type", type: "select", options: ["Email", "SMS", "Slack", "Telegram"] }, { name: "target", label: "Address, number or handle", type: "contact" }] },
  "backup-policies": { group: "Automation", title: "Backup Policies", one: "policy", icon: "M12 3a9 9 0 1 0 9 9M21 4v5h-5M9 12l2 2 4-4", note: "Retention rules for off-site backups.", price: (p) => (p.keep === "30 days" ? 600 : p.keep === "14 days" ? 350 : 200),
    fields: [label, server, { name: "every", label: "Back up", type: "select", options: ["Every 6 hours", "Daily", "Weekly"] }, { name: "keep", label: "Keep for", type: "select", options: ["7 days", "14 days", "30 days"] }] },
  colocation: { group: "Cloud", title: "Colocation", one: "colocation request", icon: "M5 3h14v18H5zM8 7h8M8 11h8M8 15h8", note: "House your own hardware in our racks.", price: (p) => Number(p.units) * 6000,
    fields: [label, region, { name: "units", label: "Rack units", type: "number", value: "1", min: 1, max: 42 }, { name: "power", label: "Power", type: "select", options: ["1 A", "2 A", "4 A"] }] },
  "game-servers": { group: "Cloud", title: "Game Servers", one: "game server", icon: "M6 8h12a4 4 0 0 1 4 4v3a2 2 0 0 1-4 0H6a2 2 0 0 1-4 0v-3a4 4 0 0 1 4-4zM8 10v4M6 12h4M16 11h.01M18 13h.01", note: "Ready-made servers for popular games.", price: (p) => Number(p.slots) * 40, secret: "Reset console password",
    fields: [label, region, { name: "game", label: "Game", type: "select", options: ["Minecraft", "Counter-Strike 2", "Valheim", "Rust"], fixed: true }, { name: "slots", label: "Player slots", type: "number", value: "20", min: 4, max: 200 }] },
  rdp: { group: "Cloud", title: "Windows RDP", one: "RDP desktop", icon: "M3 4h18v12H3zM8 20h8M12 16v4M7 8h4v4H7z", note: "Remote Windows desktops.", price: (p) => (p.size === "8 GB" ? 4500 : p.size === "4 GB" ? 2600 : 1500), secret: "Reset login password",
    fields: [label, region, { name: "size", label: "Memory", type: "select", options: ["2 GB", "4 GB", "8 GB"] }] },
  forwarding: { group: "Web", title: "Domain Forwarding", one: "forwarding rule", icon: "M4 12h13M13 7l5 5-5 5M4 5v14", note: "Redirect a domain to another address.",
    fields: [{ name: "name", label: "Domain", type: "domain", fixed: true }, { name: "url", label: "Destination URL", type: "url" }, { name: "code", label: "Redirect type", type: "select", options: ["301 permanent", "302 temporary"] }] },
  nameservers: { group: "Web", title: "Private Nameservers", one: "nameserver", icon: "M4 4h16v6H4zM4 14h16v6H4zM8 7h4M8 17h4", note: "Register ns1.yourdomain.com with a glue record.",
    fields: [{ name: "name", label: "Nameserver hostname", type: "domain", fixed: true }, { name: "ip", label: "IP address", type: "contact" }] },
  "secondary-dns": { group: "Web", title: "Secondary DNS", one: "secondary zone", icon: "M7 4h10v7H7zM7 13h10v7H7zM3 8h4M3 16h4", note: "Mirror a zone from your primary nameserver.",
    fields: [{ name: "name", label: "Domain", type: "domain", fixed: true }, { name: "primary", label: "Primary server IP", type: "contact" }] },
  "status-pages": { group: "Automation", title: "Status Pages", one: "status page", icon: "M4 4h16v16H4zM4 9h16M8 14l2 2 5-4", note: "A public page showing your own service health.", price: () => 300,
    fields: [label, { name: "domain", label: "Page domain", type: "domain" }, { name: "visibility", label: "Visibility", type: "select", options: ["Public", "Private"] }] },
  "log-drains": { group: "Automation", title: "Log Drains", one: "log drain", icon: "M5 4h14M7 9h10M9 14h6M12 14v6M9 17l3 3 3-3", note: "Send server logs to your own collector.",
    fields: [label, server, { name: "url", label: "Collector URL", type: "url" }] },
  scripts: { group: "Automation", title: "Startup Scripts", one: "script", icon: "M4 4h16v16H4zM8 9l3 3-3 3M13 15h4", note: "Saved shell scripts you can run on a server.",
    fields: [label, { name: "body", label: "Script", type: "textarea", hint: "Up to 4000 characters" }] },
  hosting: { group: "Web", title: "Web Hosting", one: "hosting account", icon: "M3 5h18v14H3zM3 9h18M7 7h.01", note: "Managed website hosting.", secret: "Reset panel password",
    price: (p) => (p.plan === "Agency" ? 2500 : p.plan === "Business" ? 900 : 350),
    fields: [{ name: "name", label: "Domain", type: "domain", fixed: true }, { name: "plan", label: "Plan", type: "select", options: ["Starter", "Business", "Agency"] }, { name: "php", label: "PHP version", type: "select", options: ["8.4", "8.3", "8.2"] }] },
  email: { group: "Web", title: "Email Hosting", one: "mail domain", icon: "M3 6h18v12H3zM3 7l9 7 9-7", note: "Mailboxes on your own domain.", price: (p) => Number(p.mailboxes) * 150, secret: "Reset admin password",
    fields: [{ name: "name", label: "Domain", type: "domain", fixed: true }, { name: "mailboxes", label: "Mailboxes", type: "number", value: "5", min: 1, max: 500 }] },
  ssl: { group: "Web", title: "SSL Certificates", one: "certificate", icon: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2", note: "Certificates for your domains.", price: (p) => (p.type === "Wildcard" ? 800 : 0),
    fields: [{ name: "name", label: "Domain", type: "domain", fixed: true }, { name: "type", label: "Type", type: "select", options: ["Single domain (free)", "Wildcard"], fixed: true }, { name: "renew", label: "Auto-renew", type: "select", options: ["On", "Off"] }] },
  cdn: { group: "Web", title: "CDN", one: "distribution", icon: "M13 2L4 14h6l-1 8 9-12h-6z", note: "Cache your content close to visitors.", price: () => 600,
    fields: [label, { name: "origin", label: "Origin hostname", type: "domain" }, { name: "ttl", label: "Cache TTL (seconds)", type: "number", value: "3600", min: 60, max: 86400 }] },
  transfers: { group: "Web", title: "Domain Transfers", one: "transfer", icon: "M4 8h14l-4-4M20 16H6l4 4", note: "Move a domain to MetroVPS.",
    fields: [{ name: "name", label: "Domain", type: "domain", fixed: true }, { name: "registrar", label: "Current registrar", type: "text", fixed: true }] },
  uptime: { group: "Automation", title: "Uptime Monitors", one: "monitor", icon: "M3 12h4l3-8 4 16 3-8h4", note: "Watch a URL and be told when it stops answering.",
    fields: [label, { name: "url", label: "URL", type: "url" }, { name: "interval", label: "Check every", type: "select", options: ["1 minute", "5 minutes", "15 minutes"] }] },
  schedules: { group: "Automation", title: "Scheduled Tasks", one: "task", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2", note: "Run power and backup actions on a timetable.",
    fields: [label, server, { name: "action", label: "Action", type: "select", options: ["Snapshot", "Reboot", "Start", "Stop"] }, { name: "every", label: "Repeat", type: "select", options: ["Daily", "Weekly", "Monthly"] }, { name: "at", label: "Time (Dhaka, 24h)", type: "time", value: "02:00" }] },
  projects: { group: "Automation", title: "Projects", one: "project", icon: "M3 6h6l2 2h10v11H3z", note: "Group servers by client or environment.",
    fields: [label, { name: "environment", label: "Environment", type: "select", options: ["Production", "Staging", "Development"] }, server] },
} satisfies Record<string, ResourceKind>;

export type ResourceKindId = keyof typeof RESOURCES;
export const RESOURCE_IDS = Object.keys(RESOURCES) as ResourceKindId[];
export const resourceKind = (id: string): ResourceKind | undefined => (Object.hasOwn(RESOURCES, id) ? RESOURCES[id as ResourceKindId] : undefined);
