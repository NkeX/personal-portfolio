# Visitor analytics

## Event lifecycle

The tracker mounts on a valid public page, after React commits it. Each opening generates an event UUID. A same-component rerender does not emit again; a new committed route, reload or persisted back-forward-cache restore can emit a new event. Router prefetch does not mount a tracker. A prerender waits for activation. The client sends a beacon or falls back to keepalive fetch with the same payload. It skips automated browsers, including those that pose as an iPhone in Chromium, and ignores administrative routes, APIs and assets. Visitors get no cookie and nothing is stored in their browser.

```mermaid
flowchart LR
    Page["Committed public page"] --> Hit["POST /api/hit"]
    Hit --> Checks["Origin, privacy, bot and trusted IP checks"]
    Checks --> RPC["record_page_view"]
    RPC --> ID["Unique event UUID"]
    ID --> Window["Look for a view in the last 30 minutes"]
    Window --> Reports["Owner report RPCs"]
```

`/api/hit` accepts JSON with `eventId`, `path` and optional `referrer` in a body up to 1 KiB. It returns 204 whether it writes, rejects a request, or cannot reach Supabase. It checks the origin allowlist, Host, optional Fetch Metadata, DNT/GPC, the Vercel preview exclusion, the owner's device cookie and network, accepted routes and bot-like user agents. Trusted ingress supplies the IP and optional country; on Netlify the country comes from the function context. `/api/hit` is left out of the proxy matcher, because after the proxy Netlify passes on the address of its edge server. The in-memory limiter and database enforce up to 60 events per minute in their respective scopes.

A visitor is a browser on a network for one day. HMAC-SHA256 derives a 16-hex-character value from the day in Tallinn, the IP and the raw user agent; only this value is stored. IPv6 counts by its first 64 bits, because devices change the rest on their own. The write RPC considers today’s and yesterday’s hashes under transaction locks, so a visit goes on after midnight. A view starts a visit when the visitor has none in the last 30 minutes. A failed write is tried once more and then logged as `A page view was not stored`. Event UUID uniqueness keeps a repeated write from counting twice while allowing a new event on the same path.

## Reports and attribution

| Report element | Unit and source |
| --- | --- |
| Visitors | Distinct hashes in the period. A person who returns on another day counts again |
| Visits | Visits that began within the period |
| Views | Accepted page events within the period |
| Pages per visit | Views divided by visits in the selected reporting period |
| Time on site | Average time between the first and the last view of a visit; visits with one view have no time and are left out |
| Left at once | Share of visits with a single view |
| On the site now | Distinct hashes with a view in the last 5 minutes |
| Pages | Views |
| First pages, sources, countries, devices, systems, browsers, languages | Values on the view that began the visit; an unknown country is omitted |
| Chart | Visitors, visits or views by day, or by hour for today, in Tallinn time. Visits belong to the moment they began. A table for screen readers has the same numbers |
| Latest visits | The last 20 visits with their pages in order, source, country and device. They show no address and nothing that names a person |

The first accepted view attributes a visit. Internal transitions never revise it. Incoming referrers are reduced to a hostname, same-site hosts are excluded, and known social variants are grouped under Instagram, Facebook or Telegram. Missing referrer is direct traffic, which also includes clients that suppress referrers. Browser classification uses explicit Chrome, Safari, Firefox, Edge, Opera, Samsung Internet and social app markers; generic or ambiguous webviews depend on the markers they reveal. Device and OS use coarse UA categories. No raw UA or fingerprint is stored.

`page_views.visit_id` points at the view that began the visit and is null for that view itself. Rows older than visit starts are joined into one visit for each hash. Visits spanning the boundary of a selected date can contribute views without a new visit that day. Until 29 December 2026 the hash covered the IP only, days followed UTC and a visit lasted two hours from its first view; those rows are kept as they were. One person with two browsers is two visitors, and so is one whose IP changes during the day. Two people with identical browsers on one network are one visitor. Visitors who send DNT or GPC are not counted. Storage retention is described in [database operations](DATABASE.md).

## Cloudflare and troubleshooting

Use `cf-connecting-ip` and `cf-ipcountry` only behind Cloudflare when Next.js is inaccessible directly from untrusted clients. Configure the exact canonical origin, or the exact temporary test origin while testing. A successful 204 is only transport confirmation.

| Symptom | Check |
| --- | --- |
| No visits | `A page view was not stored` in the function log, secret length, migrated RPC signature, the owner's device cookie, DNT/GPC, actual forwarded Host, exact Origin and trusted IP header |
| Views rise while visits stay flat | Verify the pauses between views are under 30 minutes |
| No countries or missing sources | Verify the proxy country header, or the Netlify function context, and the browser Referrer Policy. Local and privacy-restricted navigation can legitimately omit either. |
| Country totals are lower than visits | Older rows and some networks have no country; the panel states how many visits have one. |

The owner's own visits are left out in two ways. Opening the owner panel on a computer stores a keyed hash of its network in `portfolio_private.owner_networks` for 90 days: the page gets a ticket signed for 10 minutes and the browser returns it to `/api/hit/owner`, which sees the same address as `/api/hit`, and views from that network are not recorded in any browser. Phones do not add networks, because a mobile operator gives one address to many people. The panel also sets the HttpOnly cookie `nkex-own-device=1`, which leaves the browser out on any network. The switch on the Visits page changes it to `0`: this browser is then counted even in the owner's network, which is meant for tests. It stays after signing out, for up to 400 days, and each browser needs its own sign-in. The cookie does not transfer to a temporary tunnel host. Use the [test matrix](TESTING.md) to verify collection before launch.
The Next.js handler invokes the ingestion function over a restricted PostgreSQL connection. Direct public RPC calls lack execute privileges.
