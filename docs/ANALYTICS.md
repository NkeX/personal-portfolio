# Visitor analytics

## Event lifecycle

The tracker mounts on a valid public page, after React commits it. Each opening generates an event UUID. A same-component rerender does not emit again; a new committed route, reload or persisted back-forward-cache restore can emit a new event. Router prefetch does not mount a tracker. A prerender waits for activation. The client sends a beacon or falls back to keepalive fetch with the same payload. It skips opted-out browsers and ignores administrative routes, APIs and assets.

```mermaid
flowchart LR
    Page["Committed public page"] --> Hit["POST /api/hit"]
    Hit --> Checks["Origin, privacy, bot and trusted IP checks"]
    Checks --> RPC["record_page_view"]
    RPC --> ID["Unique event UUID"]
    ID --> Window["Find visit start within two hours"]
    Window --> Reports["Owner report RPCs"]
```

`/api/hit` accepts JSON with `eventId`, `path` and optional `referrer` in a body up to 1 KiB. It returns 204 whether it writes, rejects a request, or cannot reach Supabase. It checks the origin allowlist, Host, optional Fetch Metadata, DNT/GPC, the Vercel preview exclusion, accepted routes and bot-like user agents. Trusted ingress supplies the IP and optional country. The in-memory limiter and database enforce up to 60 events per minute in their respective scopes.

IP parsing normalizes IPv6 notation and IPv4-mapped IPv6. HMAC-SHA256 derives a 16-hex-character value for the IP and UTC day, rotating at midnight. The write RPC considers today’s and yesterday’s hashes under transaction locks. The first accepted view starts a two-hour window. Subsequent views within it leave the start unchanged; the first accepted event at or after two hours starts another visit. Event UUID uniqueness eliminates retries while allowing a new event on the same path.

## Reports and attribution

| Report element | Unit and source |
| --- | --- |
| Visits | Starts within the UTC period, plus distinct legacy hashes for historical rows |
| Views | Accepted page events within the period |
| Pages per visit | Views divided by visits in the selected reporting period |
| Mobile share | Mobile visit starts divided by measured starts; tablets are a separate device class |
| Popular pages and languages | Views |
| Sources, devices, browsers, countries | Values on visit starts; unknown country is omitted |
| Daily graph | Visits assigned to the UTC start day; legacy rows grouped by UTC date |

The first accepted view attributes a visit. Internal transitions never revise it. Incoming referrers are reduced to a hostname, same-site hosts are excluded, and known social variants are grouped under Instagram, Facebook or Telegram. Missing referrer is direct traffic, which also includes clients that suppress referrers. Browser classification uses explicit Chrome, Safari, Firefox, Edge, Opera, Samsung Internet and social app markers; generic or ambiguous webviews depend on the markers they reveal. Device and OS use coarse UA categories. No raw UA or fingerprint is stored.

The original daily-hash rows lack a reliable visit start. Their historical counts and views remain in headline totals, but visit dimensions and the mobile percentage cover only recorded starts. Visits spanning the boundary of a selected date can contribute views without a new visit that day. Devices on the same IP can share one window; IP changes, VPNs and privacy preferences affect coverage. Storage retention is described in [database operations](DATABASE.md).

## Cloudflare and troubleshooting

Use `cf-connecting-ip` and `cf-ipcountry` only behind Cloudflare when Next.js is inaccessible directly from untrusted clients. Configure the exact canonical origin, or the exact temporary test origin while testing. A successful 204 is only transport confirmation.

| Symptom | Check |
| --- | --- |
| No visits | Secret length, migrated RPC signature, browser opt-out under the current origin, DNT/GPC, actual forwarded Host, exact Origin and trusted IP header |
| Views rise while visits stay flat | Verify activity is within the two-hour window or shares the same public IP |
| No countries or missing sources | Verify proxy country header and browser Referrer Policy. Local and privacy-restricted navigation can legitimately omit either. |
| Historical totals differ from breakdowns | Compare recorded visit starts with legacy rows before interpreting the report. |

The opt-out checkbox stores `nkex-ignore` in localStorage for the current browser and origin. An opt-out on the canonical domain does not transfer to a temporary tunnel host. Use the [test matrix](TESTING.md) to verify collection before launch.
The Next.js handler invokes the ingestion function over a restricted PostgreSQL connection. Direct public RPC calls lack execute privileges.
