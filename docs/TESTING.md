# Verification checklist

Run the [source checks](../README.md#checks) and use an isolated development database for the following checks.

| Scenario | Expected result |
| --- | --- |
| Home | The wordmark and navigation remain usable with reduced motion and keyboard navigation. |
| Gallery | Filtering by category narrows the list. Clearing the filter restores all published projects. |
| Draft | The owner can preview a draft. Its public URL and image are unavailable to a signed-out visitor. |
| Publication | A newly published project opens by slug. Cover and gallery follow the saved order. |
| Media | After replacing a cover, the new image loads and an unreferenced old key is no longer served publicly. |
| About | Hidden skills and draft roles are absent. Visible entries follow the saved order. |
| Session | After sign-out, refreshing the dashboard requires authentication. |

Check the public pages at phone and desktop widths. Confirm that long titles wrap, focus remains visible and the gallery can be navigated without a pointer.
