import "server-only";
import { networkInterfaces } from "node:os";

// Adapters created by virtual machines and containers aren't reachable from phones.
const VIRTUAL_ADAPTER = /vethernet|wsl|hyper-v|virtualbox|vmware|vbox|docker|utun|tailscale|zerotier/i;

/**
 * IPv4 addresses other devices on the same network can reach, most likely
 * first: physical adapters, then home/office ranges (192.168.x, 10.x).
 */
export function getLanAddresses(): string[] {
  const candidates: { address: string; score: number }[] = [];

  for (const [name, entries] of Object.entries(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family !== "IPv4" || entry.internal) continue;

      let score = 0;
      if (!VIRTUAL_ADAPTER.test(name)) score += 10;
      if (entry.address.startsWith("192.168.")) score += 3;
      else if (entry.address.startsWith("10.")) score += 2;
      else if (/^172\.(1[6-9]|2\d|3[01])\./.test(entry.address)) score += 1;

      candidates.push({ address: entry.address, score });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).map((candidate) => candidate.address);
}
