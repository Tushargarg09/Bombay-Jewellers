# Bombay Jewellers

Open `index.html` directly or run `npm ci` and `npm run dev` to use the local development server. The site uses local images and fonts. Hosting the site only requires the contents of `dist` after `npm run build`.

## Charm Atelier

Open **Charm Atelier** from the home page or the Jewellery menu. Choose a position, then pick one of six charms. Drag two charms to exchange places. Each gold medallion can carry a different letter from A to Z. **Surprise me** tries three different designs. **Reset** restores the original bracelet. The last design and its initials stay in this browser when local storage is available.

**Make a gift note** opens a preview of the bracelet with a message. Visitors can download the 1080 × 1350 PNG or use the device’s share sheet where supported. The site keeps names and messages in the current page only. The note has no cash value. **Enquire** prepares a bespoke bracelet request with the charms and initials in the selected order.

The source images and generation prompts are listed in [Atelier photography](ATELIER-PHOTOGRAPHY.md). After changing the WebP files under `artwork/atelier`, run `node scripts/pack-atelier.mjs` or `npm run build` to update the offline artwork in `assets/atelier-art.js`. The bracelet and gift note share the attachment positions in `atelier.js`.

## The Necklace Edit

Open **Necklaces** from the header or scroll past the opening campaign. Scroll, swipe the model sideways, select a thumbnail or use the arrow keys to try six designs on the same portrait. **Compare** holds one necklace on the left while you try another on the right. Drag the divider to compare the fit. **Done** returns to a single necklace.

The magnifying glass opens a 2.2× loupe. Drag over the jewellery or use the arrow keys while the magnifier button has focus. Escape closes it.

**Style a set** starts with matching earrings and a bangle. Change either accessory, restore the original pairing or add all three pieces to an enquiry. The catalogue has 24 sample pieces, including bracelets, rings and six styles of bangles. Each necklace has a **See on model** button in its details.

The gallery uses a fixed photograph and six matching neckline images. The order follows `edits` in `app.js`. Each edit needs a necklace, earrings and a bangle, plus a matching `assets/gallery/worn-<edit id>.webp` on the same crop as `assets/gallery/portrait.webp`. See [the gallery photography notes](GALLERY-PHOTOGRAPHY.md) for image prompts and asset paths. The interaction and layout are in `gallery.js` and `gallery.css`.

## Motion and Ring Studio

The lotus intro plays on opening the home page. A click, a key press or scrolling skips it. The footer lets you replay it. Each collection stays on screen for nine seconds. The slideshow pauses when you open a panel or leave the hero. Visitors can pause it manually. Device settings for reduced motion disable the intro and automatic changes.

Open **Ring Studio** to drag the halo ring or turn it with the buttons and arrow keys. Try any combination of emerald, ruby or diamond with yellow, rose or white gold. **Enquire about this ring** fills in the bespoke form with your selection. The model is an illustrative design.

`studio.js` draws the ring using WebGL 2. Browsers without WebGL display the nine matching still views in `assets/rings` and retain the colour choices and enquiry flow. The animation and studio layout are in `motion.css`.

## Before launch

- Replace the illustrative catalogue, brand story and photographs with approved shop material. See `PHOTOGRAPHY.md` for the original image prompts and filenames.
- Set `shopWhatsApp` at the top of `app.js` to the verified shop number with its country code, using digits only. A blank value opens the WhatsApp contact picker. Messages can also be copied. The visitor reviews and sends the message.
- The enquiry bag requests a quote. Prices, payments, inventory and order processing are not connected. No personal details are submitted to a server by this site. Wishlist and bag identifiers are stored in the visitor’s browser when available.

## Editing and checking

The `collections` entries in `app.js` hold the slide copy and product marker positions as percentages of the original artwork. Each piece refers to an image in `assets` by collection and type. The first slide is also present in `index.html` so it can render immediately. Mobile marker overrides live in `styles.css`.

Run `npm run build` and then `npm test` for a browser check of the packaged site. The check uses Microsoft Edge by default. Set the environment variable `BROWSER_CHANNEL` to `chrome` to use Google Chrome, or set `SITE_URL` to check a running preview. No WhatsApp message is sent by these tests.
