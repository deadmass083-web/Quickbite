# QuickBite

A mobile-friendly food ordering website hosted on GitHub Pages.

## Free reliability features
- A Progressive Web App manifest and service worker cache the website shell after the first successful visit.
- Cached pages can open offline, but sending an order still requires an internet connection.
- Road distance uses the public OSRM demo routing service with a timeout and a manual-contact fallback. This free public service has no commercial uptime guarantee.
- WhatsApp orders open as pre-filled messages; the customer must press Send. The stall must confirm availability, distance, delivery charges and payment.

## Owner setup required
1. Set the official restaurant WhatsApp Business number in `app.js` as country code + number, digits only. The current number has intentionally been left blank because the previously configured number was not confirmed as the restaurant's business number.
2. Confirm the menu and prices in the `menu` array in `app.js`.
3. Test a complete order on a phone before public promotion.

## Delivery policy currently implemented
- Minimum food subtotal: ₹100.
- Up to 1 km: free delivery.
- ₹400 or more and up to 7 km: free delivery.
- Otherwise: ₹10 per road km; above 7 km, add ₹30.
- Final delivery details must be confirmed by the stall.

## Publish
GitHub Pages: Settings → Pages → Deploy from a branch → main → /(root).
