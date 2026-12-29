# Design system

The public site uses a near-black background, off-white type and one accent: a red thread. The owner console uses denser graphite surfaces and a warm accent. Production token definitions live in [globals.css](../src/app/globals.css) and the [dashboard module](../src/components/admin/dashboard.module.css).

| Area | Actual values |
| --- | --- |
| Public | Background `#050505`, text `#f6f5f0`, secondary `#aaa9a5`, lines `#2b2b2b`, thread `#e35039`, logo frame `#55555d`, logo particles `#efefef` |
| Shared tokens | Base `#09090a`, surface `#151518`, foreground `#f3f3f4`, muted `#a4a4ab`, border `#34343a`, focus/accent `#ff886e` |
| Console | Background `#0d0d0f`, surface `#151517`, border `#29292d`, main text `#ededee`, accent `#e77c69` |
| Typography | Public uses Manrope for text and Oswald in capitals for headings, both downloaded at build time and served from the site; console specifies Inter, Arial and system fallbacks at 0.875 rem / 1.5, without loading a remote font |
| Layout | Public navigation height 66–96 px; content up to 1512 px wide with fluid 20–76 px side margins, while the poster and the About wordmark run edge to edge; breakpoints at 850, 705, 585, 470 and 365 px |
| Console geometry | Desktop sidebar 244 px; panels use a 1 px border, 8 px radius, 22 px padding and 20 px bottom spacing |

## Components and states

Home centers the bracketed particle mark over the network. The outlined Works/About group has a 58 px minimum height, a 1.125–1.375 rem type range and a fluid 52–80 px offset from the mark. Social links below follow Discord, Telegram, GitHub and Instagram order. Active URLs use HTTPS, open in a separate tab and have accessible names. Disabled items are muted text without a tab stop. The social row becomes a two-column grid below 23 rem. The optional rail restores the top header on Home.

Other public routes share a header with the wordmark and a hand-drawn underline that draws itself under the active link. The bar is transparent over the poster and turns solid after scrolling. On iOS the solid colour belongs to the header element itself, because Safari extends that colour behind its floating address bar. Works opens with the pinned work as a poster, followed by filters (a native select on phones) and a three-column grid; a category with one work shows it in a wide layout. Card images are slightly desaturated until hover. The page of a game opens with its cover across the whole screen, faded to the left behind the title; any other work shows the whole cover next to the title. Illustrated sections alternate sides, the gallery fills complete rows, and every image, the cover included, opens in one viewer. Sizes on this page follow the width of the article through container units, so the owner preview matches it. `case.module.css` holds crops for the current game covers, keyed by slug; a new game uses the default crop, which keeps the right side of the cover visible. About and project detail put section titles in the left column and content on the right, separated by thin lines. The console groups forms and tables into shared panels, with a compact navigation control on small screens. Preserve existing pending, empty, error, disabled, confirmation and stale-write states.

The Home network Canvas targets 30 FPS, and its logo caps rendering DPR at 2 and reacts to a nearby pointer. The poster rain, the grain wordmark and the thread share one engine in `src/components/motion`. It draws only on arrival, near the pointer and, for rain, while scrolling, then stops until the next event; nothing runs off screen or in a hidden tab. Rain caps DPR at 1.5 and grains at 2.1. While the pointer moves, only the grains around it are redrawn. The thread is server-rendered in its resting shape. All effects respect reduced motion. Use static or server-rendered text/navigation as the accessible presentation. Public keyboard focus uses a white 2 px outline with 2 px offset. Keep decoration out of the accessibility tree and interactions available by keyboard. Check narrow layouts before changing a shared panel or nav rule.

See [testing](TESTING.md) for viewport and interaction checks.
