const SETS = ["abcdefghijkmnopqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", "!@#$%^&*-_=+"];

/** Unbiased random integer below `n`, from the browser's secure generator. */
function below(n: number) {
  const limit = Math.floor(2 ** 32 / n) * n;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer); while (buffer[0]! >= limit);
  return buffer[0]! % n;
}

/** At least one character from every set. */
export function password(length: number) {
  const size = Math.min(64, Math.max(12, Math.trunc(length) || 20));
  const all = SETS.join("");
  const chars = [...SETS, ...Array.from({ length: size - SETS.length }, () => all)].map((set) => set[below(set.length)]!);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = below(i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join("");
}

export function subnet(cidr: string): [string, string][] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(cidr.trim());
  if (!m) return null;
  const [a, b, c, d, bits] = m.slice(1).map(Number) as [number, number, number, number, number];
  if ([a, b, c, d].some((n) => n > 255) || bits > 32) return null;
  const ip = ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;
  const mask = bits ? (~0 << (32 - bits)) >>> 0 : 0;
  const network = (ip & mask) >>> 0;
  const last = (network | ~mask) >>> 0;
  const text = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
  // /31 and /32 have no separate network and broadcast addresses.
  const edge = bits >= 31 ? 0 : 1;
  return [["Network", `${text(network)}/${bits}`], ["Netmask", text(mask)], ["First host", text(network + edge)], ["Last host", text(last - edge)], ["Usable hosts", (last - network + 1 - edge * 2).toLocaleString("en-US")]];
}

export function chmod(mode: string): [string, string][] | null {
  if (!/^[0-7]{3}$/.test(mode)) return null;
  return ["Owner", "Group", "Others"].map((who, i) => {
    const n = Number(mode[i]);
    return [who, [n & 4 && "read", n & 2 && "write", n & 1 && "execute"].filter(Boolean).join(", ") || "none"];
  });
}
