# Design system

The public site uses a black background and monochrome surfaces. The owner console uses denser graphite surfaces and a warm accent. Production token definitions live in [globals.css](../src/app/globals.css) and the [dashboard module](../src/components/admin/dashboard.module.css).

| Area | Actual values |
| --- | --- |
| Public | Background `#000`, foreground `#fff`, muted `#a3a3a3`, frame `#55555d`, logo particles `#efefef` |
| Shared tokens | Base `#09090a`, surface `#151518`, foreground `#f3f3f4`, muted `#a4a4ab`, border `#34343a`, focus/accent `#ff886e` |
| Console | Background `#0d0d0f`, surface `#151517`, border `#29292d`, main text `#ededee`, accent `#e77c69` |
| Typography | Public uses the system sans-serif stack; console specifies Inter, Arial and system fallbacks at 0.875 rem / 1.5, without loading a remote font |
| Layout | Public navigation height 57 px; central container max 72 rem with adaptive 1–2 rem inline padding; footer notice min 36 px |
| Console geometry | Desktop sidebar 244 px; panels use a 1 px border, 8 px radius, 22 px padding and 20 px bottom spacing |

## Components and states

Home centers the bracketed particle mark over the network. The outlined Works/About group has a 58 px minimum height, a 1.125–1.375 rem type range and a fluid 52–80 px offset from the mark. Social links below follow Discord, Telegram, GitHub and Instagram order. Active URLs use HTTPS, open in a separate tab and have accessible names. Disabled items are muted text without a tab stop. The social row becomes a two-column grid below 23 rem. The optional rail restores the top header on Home.

Other public routes retain the brand return link and route-aware nav. Works uses filtered project cards and adaptive image grids. Project detail separates the title, technology metadata, descriptions and gallery. About uses a profile panel and timeline with 12 px profile/card corners and smaller pill and marker geometry. The console groups forms and tables into shared panels, with a compact navigation control on small screens. Preserve existing pending, empty, error, disabled, confirmation and stale-write states.

The background Canvas targets 30 FPS. The logo samples the wordmark into particles, caps rendering DPR at 2 and reacts to a nearby pointer. Both respect reduced motion and tab visibility. Use static or server-rendered text/navigation as the accessible presentation. Public keyboard focus uses a white 2 px outline with 2 px offset. Keep decoration out of the accessibility tree and interactions available by keyboard. Check narrow layouts before changing a shared panel or nav rule.

Visual references remain independent from runtime code. See the [reference index](reference/README.md) for what to use, and [testing](TESTING.md) for viewport and interaction checks.
