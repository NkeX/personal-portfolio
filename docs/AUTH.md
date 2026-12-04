# Owner authentication

The console uses one existing Supabase Auth user. Two checks bind access to that account. The application compares the authenticated UUID with `ADMIN_USER_ID` and PostgreSQL compares `auth.uid()` with the sole binding in `portfolio_private.owner`. Configure both for the same person.

## Provision the owner

1. Apply the [migrations](DATABASE.md). Disable public and anonymous sign-up in the target Auth configuration. The local Supabase config already sets both.
2. In Supabase Studio or the project dashboard, create a confirmed email account manually if one does not exist. Keep the existing UUID during maintenance.
3. In the privileged SQL editor, inspect `select user_id from portfolio_private.owner`. If empty, insert the verified UUID with `insert into portfolio_private.owner (user_id) values ('<owner-uuid>')`. Investigate an existing mismatch before changing the binding.
4. Configure `ADMIN_EMAIL`, `ADMIN_USER_ID`, `ADMIN_PATH` and `ADMIN_GATE_SECRET` using the [environment guide](ENVIRONMENT.md). Restart Next.js and visit `/<ADMIN_PATH>/login`.
5. Check login, direct access, refresh, logout and denied access from a signed-in non-owner.

## Request and session lifecycle

The proxy removes the incoming internal gate header. For the configured path it generates a timestamped HMAC-SHA256 value and the rewrite maps the request to the internal `/admin` tree. Route checks validate age (30 seconds) and signature with a timing-safe comparison. Direct internal URLs return 404. Treat the configured segment as operationally private.

The login form asks for a password and the action uses the configured email with Supabase Auth. The action validates Origin and checks the returned UUID before persisting a session. The local limiter permits five attempts in one minute per server process, with additional Supabase limits independent of that counter. Supabase SSR uses token-only cookies named `nkex-admin-session`, potentially chunked. Cookies are HTTP-only, SameSite=Lax, scoped to the configured path and Secure in production. Proxy refresh can propagate updated cookies. Protected routes and actions independently verify the user through Supabase Auth. An expired or missing session redirects protected pages to login. The private asset handler denies access without a valid owner session. Logout is scoped to the current session; the login screen can indicate when revocation could not be confirmed.

## Recover access

For an unavailable console, check the UUID binding, API URL, publishable key, TLS, Host/Origin alignment and time synchronization. Check the existing user in Supabase before changing configuration. To rotate the password, use a trusted owner-authorized maintenance tool with Supabase Auth Admin `updateUserById` and preserve the UUID. The app has no recovery callback, signup, or owner password-reset screen. Keep the maintenance key and new password in the operator’s secure tooling. Verify sign-in and revoke outstanding sessions through the Auth platform if incident handling requires it.

To rotate the route, update `ADMIN_PATH` and restart. The old path returns 404 and the old path-scoped cookie no longer applies. Rotate the HMAC secret independently if compromised.
