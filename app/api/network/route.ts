import { getLanAddresses } from "@/lib/server/network";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ addresses: getLanAddresses() });
}
