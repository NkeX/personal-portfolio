import "server-only";
import { isSameOriginAction, requireAdmin } from "./auth";

export async function mutationClient() {
  if (!await isSameOriginAction()) return null;
  return requireAdmin(true);
}
