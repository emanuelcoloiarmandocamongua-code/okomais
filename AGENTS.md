<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Use the shared ProductCard for store collection grids so photo framing and shopping actions remain consistent across listings.
- Import the current shop logo asset for the storefront header and derive the favicon from it so branding stays synchronized.
- Keep manual payment settings in a browser-safe module and preserve pending order status until admin confirmation, because selecting a method is not evidence of payment.
- Fetch the header order notice only for signed-in administrators and refresh periodically, because customer order visibility must remain subject to existing access policies.
- Keep inventory movements and order notices as administrator-only database records; use ephemeral Realtime Presence for anonymous visitor counts so no visitor identity is retained.
- Keep stock controls, the order-notice inbox, and shipment editing in focused admin components so operational workflows remain independently maintainable.
- Capture sanitized social campaign sources on entry and preserve them through checkout on each order, so TikTok and other social referrals remain attributable.
- Keep the customer chat in the shared storefront layout and the administrator conversation inbox in a focused component, so messaging stays available across store pages and manageable separately.
