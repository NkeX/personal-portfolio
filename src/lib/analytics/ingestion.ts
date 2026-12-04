import "server-only";
import { Pool } from "pg";

let pool: Pool | undefined;

export function securityDatabase() {
  const connectionString = process.env.SECURITY_DATABASE_URL;
  if (!connectionString || new URL(connectionString).username !== "nkex_runtime") {
    throw new Error("Restricted database connection unavailable");
  }
  if (!pool) {
    pool = new Pool({ connectionString, max: 4, connectionTimeoutMillis: 2500, statement_timeout: 3000 });
    pool.on("error", () => console.warn("Restricted database connection interrupted"));
  }
  return pool;
}
