import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const ownerTicketHeader = "x-nkex-owner-ticket";
const lifetime = 10 * 60_000;

function signature(secret: string, expires: string) {
  return createHmac("sha256", secret).update(`analytics-owner:${expires}`).digest();
}

/** Given to signed-in pages of the panel. It only allows the browser to name its own network as the owner's. */
export function signOwnerTicket(secret: string, now = Date.now()) {
  const expires = String(now + lifetime);
  return `${expires}.${signature(secret, expires).toString("hex")}`;
}

export function isOwnerTicket(secret: string, value: string | null, now = Date.now()) {
  const match = /^(\d{13})\.([0-9a-f]{64})$/.exec(value ?? "");
  if (!match) return false;
  const left = Number(match[1]) - now;
  return left > 0 && left <= lifetime && timingSafeEqual(Buffer.from(match[2], "hex"), signature(secret, match[1]));
}
