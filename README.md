# QuickBite

A simple, mobile-friendly food ordering website. Customers can browse the menu, add items to a cart, enter their details, and send the order to the restaurant through WhatsApp.

## Files
- `index.html` — page structure and order form
- `style.css` — responsive design
- `app.js` — menu, cart, and WhatsApp order message

## Important setup before accepting orders
1. Open `app.js` on GitHub and edit the `WHATSAPP_NUMBER` value.
2. Enter the restaurant's WhatsApp number with country code and digits only. For an Indian number, use `91` followed by the ten-digit mobile number. Do not include `+`, spaces, or dashes.
3. Check the menu array in `app.js`. The starter menu includes only Veg Burger (₹40) and Chowmein (₹30); update or add items and prices only after confirming them with the restaurant owner.
4. Save the changes.

## Publish with GitHub Pages
1. Open the repository's **Settings**.
2. Find **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then save.
5. GitHub Pages will provide the website address after deployment finishes.

## Order flow
The website does not collect online payments. It opens WhatsApp with a pre-filled order message so the restaurant can confirm availability, delivery, and payment directly with the customer.