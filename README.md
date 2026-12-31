# I.Bukar's Treats And Catering Service — Restaurant Website

A responsive, static restaurant catalogue, cart and WhatsApp ordering website for I.Bukar's Treats And Catering Service in Dutse, Jigawa State, Nigeria. Revised design uses the logo's red, orange, black and white palette with green used mainly for WhatsApp and location accents.

## Launch on your computer

### Option 1 — Open it directly
1. Extract the ZIP into a new folder. Do not run the HTML while it is still inside the ZIP.
2. Open the extracted `IBukars-Restaurant-Website` folder.
3. Double-click `index.html` to open it in a recent version of Chrome, Edge, Firefox or Safari.

### Option 2 — VS Code Live Server (recommended)
1. Open the extracted project folder in Visual Studio Code.
2. If you use the **Live Server** extension, install it from the VS Code Extensions marketplace.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Keep the browser tab open as you edit files. Save your edits to refresh the website.

### Option 3 — Python local web server (no VS Code extension)
Open a terminal in the project folder and run:
```bash
python -m http.server 8000
```
Visit http://localhost:8000/ in your browser. On Windows, `py -m http.server 8000` can be used if `python` is not found.

No npm installation, framework, compilation, account or database is required. All website assets are local. Internet access is required only when opening WhatsApp.

## Project layout

```
IBukars-Restaurant-Website/
├── index.html           # All website sections, dialogs, forms and semantic markup
├── css/
│   └── style.css         # Design tokens, component styles and responsive breakpoints
├── js/
│   ├── menu.js           # Menu items, categories, prices, descriptions and image paths
│   └── script.js         # Filters, cart, checkout, mobile navigation and WhatsApp
├── assets/
│   ├── images/           # Original catalogue crops, enhanced references and illustrations
│   ├── fonts/            # Locally bundled Manrope fonts and OFL license
│   └── icons/            # Local chat icon
├── tests/
│   └── qa.cjs            # Optional dependency-free JavaScript smoke test
└── README.md
```

## Ordering and checkout

- Customers can search dishes, choose a category, add items, adjust quantities, remove items, and proceed to checkout.
- The cart uses browser localStorage under the key `ibukars-cart-v1`. Each device/browser keeps its own cart; a local HTTP server is recommended because browser handling of file URLs can vary.
- Checkout validates the name, phone number and delivery address. It opens a prepared message addressed to **2349013583494** via WhatsApp. The customer must review the message and press Send themselves.
- Known menu prices are included in the subtotal. If any line has an unconfirmed price, a known-item subtotal is provided and the complete food total is marked for confirmation. Delivery charges are not invented; the business confirms the final payable amount.
- No payment gateway, automatic message sending, user account or server-side processing is included.
- The contact form also opens a prepared WhatsApp message. Customer contact information is not stored in localStorage.

## Restaurant information and source notes

- Ordering and contact number: **09013583494** (the number in your project brief).
- Location: Bypass near Gidan Yarima, Dutse, Jigawa State, Nigeria, as shown on the supplied logo.
- The logo is cropped from your supplied restaurant branding image. Its printed phone number was excluded because it differs from the project instructions. The site uses the specified ordering number throughout.
- 57 catalogue entries: 46 have prices visible in your supplied catalogue screenshots, and 11 need a price confirmation. 47 entries use higher-resolution AI-enhanced references of your restaurant catalogue photos (the half/full grilled chicken uses the same menu photo); 10 use explicitly labelled illustrative food images. The new hero is an illustrative serving suggestion.
- The original catalogue thumbnails are small (128 × 128 source crops) and are retained in assets/images/. The displayed -enhanced.webp files are AI-generated reconstructions guided by those crops (typically 412 × 412 pixels, with several larger ones). The menu photos no longer have an AI-enhanced badge overlaid; AI-enhanced references remain identified in their alt text and in the footer disclosure. Recipe presentation and lettering may differ from the actual product. Authentic high-resolution photographs from the restaurant are recommended for a final public launch.
- Repetitions of the same dish at the same price (e.g., Shinkafa da Wake and Dambun Shinkafa) were consolidated; alternate photos are included in the assets folder. Distinct cake designs and prices and half/full chicken are separate entries.
- The tiny birthday-cake price-list screenshot thumbnail and an unnamed partly clipped event item were not transcribed because their details are not reliably readable. The two Tres Leches milk cake prices shown in the screenshots are listed separately from the requested milkshake, whose price is not shown.
- No customer testimonials or social profile URLs were supplied. The feedback section invites real reviews on WhatsApp rather than inventing endorsements; WhatsApp and phone contact links are provided.

### Prices awaiting confirmation
Jollof Rice (regular serving), Fried Rice, White Rice, Basmati Rice, Spaghetti, Tuwo, Coleslaw, Tres Leches Milkshake, Catering and Event Meals, Wedding and Event Cakes, Food Trays and Bulk Orders.

## Updating the menu

Open `js/menu.js`. Each row uses:
```js
[id, name, categoryIndex, price, description, illustration, optionalImageId]
```
- Keep IDs unique. The category index follows the order in `MENU_CATEGORIES`, starting from 0.
- Set the price to a number of naira, without quotes or a currency symbol. Leave it `null` until a price is verified.
- Add the matching WebP image to `assets/images/` using the product ID as its filename. Use the optional image ID only to share a particular existing photo.
- With the revised catalogue, unillustrated items display the `-enhanced.webp` filename. Preserve the original image separately and update the image mapping and disclosure if you replace an enhanced reference with a real high-resolution restaurant photograph.
- Confirm price, serving sizes, delivery arrangements, opening hours, and availability with the restaurant before advertising the live site.

## Testing

The optional automated test uses only Node.js built-in modules, with a simulated DOM and a mocked WhatsApp opener:
```bash
node tests/qa.cjs
```

Validated during preparation: JavaScript syntax, catalogue entries and prices, all local image references, WebP decoding, internal anchor targets, filter/search logic, cart quantities/amounts/removal, localStorage reload, checkout/contact form validation, WhatsApp destination and decoded order message, mobile menu toggle logic. No test orders were sent.

The revised site was visually checked in the managed desktop browser: homepage, menu cards, search, adding a dish, increasing quantity, opening checkout, and clearing the test cart. The WhatsApp message logic was tested offline; no message was sent. Mobile layouts were retained and updated with responsive breakpoints, but a phone-size live-browser visual check was not available. Use the following manual checklist before public launch:
1. Open the project with Live Server and inspect at mobile, tablet and desktop sizes.
2. Select a menu category, search for a dish, and add it to the cart. Search for a nonexistent dish and use the reset button.
3. Add Mandi Rice (₦4,500) and Traditional Homemade Drinks (₦500); the total should be ₦5,000. Increase, decrease, remove and reload to verify persistence.
4. Add an unpriced dish and verify the total says "To be confirmed."
5. Confirm checkout rejects blank fields and an invalid phone number, then use test customer details to open the prepared WhatsApp message without sending it.
6. Test menu links, mobile navigation, catering enquiry, contact form, and phone link.
7. Verify any desired real customer reviews, social links and unconfirmed menu prices with the business before publication.
