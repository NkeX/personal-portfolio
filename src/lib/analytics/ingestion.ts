import "server-only";
import { Pool } from "pg";
import { browserDetails, identifyNetwork, visitorLocation } from "./visitor";

let pool: Pool | undefined;

function securityDatabase() {
  const connectionString = process.env.SECURITY_DATABASE_URL;

  if (!connectionString) {
    throw new Error("Restricted database connection unavailable");
  }

  const url = new URL(connectionString);
  const projectRef = process.env.NEXT_PUBLIC_SUPABASE_URL
    ?.match(/^https:\/\/([a-z]{20})\.supabase\.co\/?$/)?.[1];

  const isLocal =
    url.username === "nkex_runtime" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);

  const isCloud =
    !!projectRef &&
    url.username === `nkex_runtime.${projectRef}` &&
    /^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(url.hostname) &&
    url.port === "5432" &&
    url.pathname === "/postgres" &&
    !url.search;

  if ((!isLocal && !isCloud) ||
      !["postgres:", "postgresql:"].includes(url.protocol)) {
    throw new Error("Restricted database connection unavailable");
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      ...(isCloud ? {
        ssl: {
          ca: "-----BEGIN CERTIFICATE-----\nMIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL\nBQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l\ndyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh\nc2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow\nazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD\nYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug\nUm9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW\nQyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q\nDmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2\nGtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi\ncvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4\nO4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt\nNaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX\nuXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt\naUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU\ntVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b\nVW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6\njB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx\nCea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2\nCMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P\no/bKiIz+Fq8=\n-----END CERTIFICATE-----\n",
          rejectUnauthorized: true
        }
      } : {}),
      max: 4,
      // The host may freeze the process between requests, and a kept connection would be dead afterwards.
      maxUses: 1,
      connectionTimeoutMillis: 5000,
      query_timeout: 5000,
      statement_timeout: 3000
    });

    pool.on("error", () =>
      console.warn("Restricted database connection interrupted")
    );
  }

  return pool;
}

export function analyticsSecret() {
  const secret = process.env.ANALYTICS_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

/** Tries twice. Both writes may be repeated safely: a view has its event id, a network is stored once. */
async function store(name: string, sql: string, values: (string | null)[]) {
  const query = () => securityDatabase().query(sql, values);
  try {
    await query().catch(query);
  } catch (error) {
    const { code, message } = error as { code?: string; message?: string };
    console.error(`${name} was not stored:`, code ?? message);
  }
}

export function recordPageView(values: (string | null)[]) {
  return store("A page view", "select public.record_page_view($1::uuid,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)", values);
}

/** Phones are left out: a mobile operator gives one address to many people. */
export async function rememberOwnerNetwork(headers: Pick<Headers, "get">) {
  const secret = analyticsSecret();
  const { ip } = visitorLocation(headers, false);
  if (!secret || !ip || browserDetails(headers.get("user-agent") ?? "")?.device !== "desktop") return;
  await store("The owner's network", "select public.remember_owner_network($1)", [identifyNetwork(secret, ip)]);
}
