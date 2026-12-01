# Finnair Virtual Crew Center

A static crew center for a Finnair-style virtual airline: sign-in, dashboard, rank ladder, logbook and PIREP filing.
Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Files

    index.html   every page (views switch with the URL hash)
    style.css    styling, light and dark themes
    config.js    ranks, licences, Finnair Plus tiers, points rules, fleet
    db.js        data layer: saved in the browser for now, built to be swapped for a database
    app.js       routing, clock, theme, menus, PIREP form, logbook, rewards
    assets/      logo

Pages: `#login`, `#dashboard`, `#career`, `#cargo`, `#routes`, `#ranks`, `#logbook`, `#file-pirep`.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder.

## Deploy for free

- **GitHub Pages:** Settings > Pages > Source: "GitHub Actions". The workflow in `.github/workflows/pages.yml` publishes on every push to `main`.
- **Vercel:** import this repository, framework preset "Other", no build command, output directory ".".

## Data and the database

Everything a pilot does is stored in the browser (localStorage). Every data function lives in `db.js` and is marked `TODO(db)`;
replace those bodies with calls to your database or API. Sign-in is a demo only: the first passcode entered becomes yours, and the
roster check, callsign, name and staff review are placeholders until the database exists.

## Points rules (in `config.js`)

Aurora Points are earned in Career mode only: Short (<2h) 300, Medium (2-6h) 900, Long (6-15h) 1,700, Ultra-long (15h+) 2,500.
On-time filing adds Medium +50, Long +100, Ultra +150. Spotlight sectors pay 2x. Cargo flights earn Logistic Coins after review.
Casual flights build rank hours only. Only approved reports count.
