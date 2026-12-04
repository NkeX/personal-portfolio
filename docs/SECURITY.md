# Security and deployment

The owner route is controlled by a server-only path segment. A signed internal request gate verifies routing, and the server independently checks the authenticated Supabase user's UUID against ADMIN_USER_ID. Database policies compare it to the owner row. Session cookies are HTTP-only and same-site, with Secure enabled in production. Review the content and media permissions in the migration files.

Set an independent random ADMIN_GATE_SECRET and ANALYTICS_SECRET of at least 32 characters. Keep .env.local and backup files out of source control. The application uses the publishable key with scoped access. Keep service-role or secret credentials out of the application environment. Use them only in isolated, authorized maintenance tools.

Run Next.js on loopback behind the configured HTTPS edge. Give the public application only one canonical origin, https://nkex.win. Keep Supabase Studio, mail capture, PostgreSQL, Docker and developer tooling inaccessible to external clients. The local Supabase CLI can publish service ports on all interfaces. Verify firewall and binding behavior from another device on the intended network before reopening public access. The tunnel should forward only the Next.js port and preserve the canonical Host when serving the canonical site.

Configure ANALYTICS_ORIGINS with exact permitted origins. Configure ANALYTICS_IP_HEADER and ANALYTICS_COUNTRY_HEADER only for a trusted proxy that overwrites them and when clients cannot reach Next.js directly. Keep ANALYTICS_ALLOW_LOCAL disabled outside local testing. To test through a temporary tunnel, allow its exact origin for the duration of the check and restore the canonical-only allowlist afterwards.

Use an HTTPS connection to the deployed site. Confirm redirects, owner session, draft and media denial, analytics and index controls through the actual proxy before acceptance. Keep the hidden route out of robots.txt and sitemap.xml. When public access is approved, verify the canonical domain in Google Search Console through the owner's existing account and submit the canonical sitemap. Domain verification may require a DNS change by the owner.
