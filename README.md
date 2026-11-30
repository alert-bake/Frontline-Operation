# Frontline Operation

A browser-based tower defense game with an integrated field wiki.

## Play

GitHub Actions deploys the site to GitHub Pages whenever changes reach `main`.

Expected URL: https://alert-bake.github.io/Frontline-Operation/

Enable GitHub Pages with **GitHub Actions** as the build and deployment source in Settings → Pages.

## Project structure

- `index.html` — page shell and ordered script loading.
- `css/style.css` — game styling and safe-area layout.
- `data/manifest.json` — data-tree entry point mapping runtime sections to individual files.
- `data/balance/` — world, waves, combat, economy, enemy, modifier, mode and simulation-behaviour tuning.
- `data/towers/` — tower definitions, names, unlocks, descriptions and individual upgrade tables.
- `data/enemies/` — enemy types and descriptions.
- `data/modes/` — mode definitions.
- `data/waves/` — wave modifier definitions.
- `data/progression/` — rank/progression data.
- `data/ui/` — shared UI palette and interface text, including menu, sandbox and upgrade descriptions.
- `data/wiki/` — individual strategy, mode, guide and update content files.
- `js/data.js` — runtime derivations and shared game state constants.
- `js/engine.js` — canvas setup, shared state, audio and responsive layout.
- `js/actions.js` — tower placement, combat actions, upgrades and related UI.
- `js/wiki.js` — integrated field wiki and generated unit icons.
- `js/sandbox.js` — sandbox controls and testing tools.
- `js/menu.js` — main menu, mode selection, settings and menu input.
- `js/simulation.js` — wave simulation, enemy movement and tower behaviour.
- `js/render.js` — canvas rendering.
- `js/runtime.js` — browser input, animation loop and page lifecycle.

## Data-driven balance

Tower/enemy definitions, upgrade data, mode rules, balance values, simulation behaviour and wiki prose are stored in the focused files mapped by `data/manifest.json`. JavaScript retains executable behavior and derives runtime values from that data.

## Script architecture

The files are loaded as ordered classic scripts. They intentionally share the existing global lexical scope, so this is a structural split rather than a rewrite of the game's state model. Keep the order in `index.html` intact until the code is deliberately migrated to modules.

## Standalone migration

The game no longer loads Nanogram's GRP bridge or NG runtime. Host callbacks, session messaging, telemetry, and host save integration have been removed. Game progress and settings use browser-local storage; browser visibility events manage audio suspension.

The game creates its own interactive canvas in JavaScript. The unused empty canvas from the original page shell has been removed so it cannot sit above the gameplay canvas and intercept pointer input.
