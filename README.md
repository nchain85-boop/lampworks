# 宽檐 Wideshade: concept lamp factory

An invented pendant lamp maker, built by Tidewright to show a manufacturer's site from both sides, in Chinese and English. Not a real business. (The repo is called `lampworks`; the brand isn't, because real lighting companies use that name.) Prices are samples, nothing is ordered, and everything stays in the visitor's own browser.

**Buyers** choose a shade, finish, size, cable, light colour and quantity, and see the lamp lit on a wall they pick. A dimensioned drawing, price ladder, wiring, weight and container space update as they go. They print the spec sheet, collect several lamps in a quote list and send one enquiry.
**The sales desk** (`#desk`) gets each enquiry with specs, volume and market worked out, sets a discount and validity, and sends a quote the buyer can accept. Two enquiries are sample data.

Plain HTML, CSS and JavaScript with no build step. Put the folder on any static host.

- `data.js`: shades, finishes, prices, markets and all wording
- `app.js`: the configurator, drawing, sums, quote list and sales desk

Two tabs in the same browser stay in step. Separate computers don't, because there is no server.

## Check before real use
Prices, weights, production times and volumes are made up. Certification names are the ones usually asked for in each market, not advice, and the site doesn't claim any lamp holds them.

## Licences
Jost and Noto Sans SC are under the SIL Open Font License. `display-zh.woff2` holds only the characters used on the site, so rebuild it if you add Chinese text. The lamps are 3D renders made for this site.

## To turn it into a real one
Add a server for enquiries, email notifications, a staff login, real prices and checked specifications, photographs, and terms and privacy pages. Then remove the three `CONCEPT MARKER` items and the sample enquiries.
