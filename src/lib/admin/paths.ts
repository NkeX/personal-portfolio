import "server-only";
import { notFound } from "next/navigation";
import { getAdminConfig } from "./config";

export function adminPath(path = "") {
  const config = getAdminConfig();
  if (!config) notFound();
  return `${config.base}${path}`;
}
