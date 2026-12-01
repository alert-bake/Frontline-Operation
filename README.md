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
- `data/assets/manifest.json` — built-in visual asset registry.
- `assets/` — SVG and raster artwork loaded by the Canvas renderer.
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
- `js/render.js` — Canvas rendering, SVG/raster asset loading, caching, status reporting and procedural fallbacks.
- `js/runtime.js` — browser input, animation loop and page lifecycle.

## Data-driven balance

Tower/enemy definitions, upgrade data, mode rules, balance values, simulation behaviour and wiki prose are stored in the focused files mapped by `data/manifest.json`. JavaScript retains executable behavior and derives runtime values from that data.

## Script architecture

The files are loaded as ordered classic scripts. They intentionally share the existing global lexical scope, so this is a structural split rather than a rewrite of the game's state model. Keep the order in `index.html` intact until the code is deliberately migrated to modules.

## Standalone migration

The game no longer loads Nanogram's GRP bridge or NG runtime. Host callbacks, session messaging, telemetry, and host save integration have been removed. Game progress and settings use browser-local storage; browser visibility events manage audio suspension.

The game creates its own interactive canvas in JavaScript. The unused empty canvas from the original page shell has been removed so it cannot sit above the gameplay canvas and intercept pointer input.

## Render assets and modding foundation

The game still renders through Canvas 2D. Visual assets are decoded as browser images and composited into the game canvas; SVG files are supported alongside PNG, JPEG, WebP and GIF. Built-in assets are registered in `data/assets/manifest.json`, with paths relative to the repository's `assets/` directory.

The renderer exposes `window.FO_RENDER_ASSETS` for future extensions. Register namespaced IDs such as `towers:rifle` or `enemies:scout` with `register(id, definition)`; definitions accept a relative asset path and optional `fit` (`contain` or `cover`) and `scale`. Use `status(id)` to check whether an asset is `missing`, `loading`, `ready` or in `error`, and `unregister(id)` to remove it. `draw(id, x, y, width, height)` draws a loaded asset; `has(id)` checks whether it is registered. Tower and enemy artwork can override the procedural renderer, while missing or loading assets retain the procedural fallback. Asset paths must stay inside `assets/`.

This is an asset-loading foundation, not a complete mod loader yet. A future mod system still needs package manifests, namespaced content registration, validation, compatibility rules and lifecycle management.
