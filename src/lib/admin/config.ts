import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const adminGateHeader = "x-nkex-admin-gate";
const maxAge = 30_000;
let warned = false;

export function getAdminConfig() {
  const segment = process.env.ADMIN_PATH;
  const secret = process.env.ADMIN_GATE_SECRET;
  if (segment && /^[a-z0-9-]{16,64}$/.test(segment) && secret && secret.length >= 32) {
    return { base: `/${segment}`, secret };
  }
  if (!warned) {
    warned = true;
    console.warn("Admin routes disabled: configure ADMIN_PATH and ADMIN_GATE_SECRET.");
  }
  return null;
}

function signature(secret: string, timestamp: string) {
  return createHmac("sha256", secret).update(`nkex-admin:${timestamp}`).digest();
}

export function signAdminGate(secret: string) {
  const timestamp = String(Date.now());
  return `${timestamp}.${signature(secret, timestamp).toString("hex")}`;
}

export function isValidAdminGate(value: string | null) {
  const config = getAdminConfig();
  const match = /^(\d{13})\.([0-9a-f]{64})$/.exec(value ?? "");
  if (!config || !match) return false;
  const age = Date.now() - Number(match[1]);
  return age >= 0 && age <= maxAge && timingSafeEqual(Buffer.from(match[2], "hex"), signature(config.secret, match[1]));
}
