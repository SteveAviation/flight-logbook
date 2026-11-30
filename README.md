# Finnair Virtual Crew Center (static)

Plain HTML, CSS and JavaScript. No build step, no dependencies.

    index.html   page markup (top menu + dashboard card)
    style.css    all styling, light and dark themes
    config.js    rank ladder, licences, Finnair Plus tiers
    app.js       routes (#login, #dashboard, #ranks, #logbook, #file-pirep), clock, theme, glass menu, PIREP form, logbook, points
    db.js        data layer (saved in the browser for now; swap for a database later)
    assets/      logo

## Run locally
Open index.html in a browser, or run `python3 -m http.server` in this folder.

## Deploy for free
- Vercel: import the folder or GitHub repo, framework preset "Other", no build command, output directory ".".
- GitHub Pages: push to a repo, then Settings > Pages > deploy from the main branch root.
