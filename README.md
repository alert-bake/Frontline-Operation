# Frontline Operation

A browser-based tower defense game with an integrated field wiki.

## Play

GitHub Actions deploys the site to GitHub Pages whenever changes reach `main`.

Expected URL: https://alert-bake.github.io/Frontline-Operation/

Enable GitHub Pages with **GitHub Actions** as the build and deployment source in Settings → Pages.

## Project structure

- `index.html` — page shell and UI markup.
- `css/style.css` — game styling and safe-area layout.
- `js/game.js` — game logic, canvas rendering, menus, towers, enemies, upgrades, waves, and integrated wiki.

## Standalone migration

The game no longer loads Nanogram's GRP bridge or NG runtime. Host callbacks, session messaging, telemetry, and host save integration have been removed. Game progress and settings use browser-local storage; browser visibility events manage audio suspension.

The game creates its own interactive canvas in JavaScript. The unused empty canvas from the original page shell has been removed so it cannot sit above the gameplay canvas and intercept pointer input.
