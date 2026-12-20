# goiskandar.co.uk

Website for Iskandar Travel & Tours UK (UMI Travel and Tours UK Ltd), hosted on GitHub Pages.

- `index.html`: homepage (stays and cars)
- `liverpool/`: booking page; embeds the Google Apps Script booking app
- `assets/config.js`: **contact details in one place**. Put the WhatsApp number there and every WhatsApp button appears.
- `assets/`: logo files (SVG and PNG), favicon, WhatsApp/social profile picture (`profile-square.png`), email logo (`logo-email.png`)

## Adding a stay or a car

The homepage builds its listings from two places. GitHub Pages rebuilds the site with Jekyll on every push to `main`.

**A new stay:** copy `_stays/kings-dock-mill.html` to `_stays/<short-name>.html` and edit the details between the `---` lines (title, city, area, summary, chips, price, booking calendar link, page title and description). The stay gets its own booking page at `/stays/<short-name>/`, a card on the homepage, and an entry in the sitemap. Add `photo: /assets/stays/<short-name>/cover.jpg` once there's a photo; until then the card says "Photos coming soon".

**A new car:** add a block to `_data/cars.yml`. Put the car's Turo listing in `turo_url` and the card's button becomes "Book on Turo"; leave it empty and the button is "Ask about dates" by email.

City filter buttons appear by themselves once listings span more than one city. `/liverpool/` redirects to `/stays/kings-dock-mill/` so old links keep working.
