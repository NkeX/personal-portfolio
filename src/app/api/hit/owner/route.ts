import type { NextRequest } from "next/server";
import { analyticsSecret, rememberOwnerNetwork } from "@/lib/analytics/ingestion";
import { isOwnerTicket, ownerTicketHeader } from "@/lib/analytics/owner-ticket";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const secret = analyticsSecret();
  if (secret && isOwnerTicket(secret, request.headers.get(ownerTicketHeader))) {
    await rememberOwnerNetwork(secret, request.headers);
  }
  return new Response(null, { status: 204, headers: { "X-Robots-Tag": "noindex" } });
}
