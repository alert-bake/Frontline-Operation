# Frontline Operation

*A small battlefield. A suspicious number of towers. An alarming amount of JavaScript.*

Frontline Operation is a standalone, browser-based tower-defense game. Build your defenses, manage supplies, hold the frontier, and try not to discover what happens when you leave a lane unattended.

**[Play Frontline Operation](https://alert-bake.github.io/Frontline-Operation/)**

No Nanogram host runtime is required. Open the game in a modern browser; it is designed to work on desktop and mobile browsers.

> **Status:** Standalone browser release. The game is playable; the modding system is not complete. The renderer has an asset-loading foundation, not a finished mod API.

## What is in the game?

- **Three modes:** Base Game, Compact, and Darkness Overtaken.
- **A tower roster:** Rifle, Machine Gun, Minefield, Supply Depot, Cannon, Sniper, Flamethrower, Tesla Coil, Ion Cannon, Artillery, Mortar, and Airstrike.
- **Upgrade paths:** tower-specific upgrades with costs and effects.
- **A field wiki:** tower and enemy information, strategy guides, wave modifiers, mode details, and an update log.
- **Sandbox tools:** experiment with game conditions without pretending it is a balanced match.
- **Settings:** graphics quality, particle limits, audio, screen shake, combat popups, hit flashes, enemy health bars, scanlines, vignette, and other interface/gameplay preferences.
- **Browser-local progress:** settings and run data are stored locally by the browser.

## Controls

### Touch and mouse

- Tap a tower button, then tap a valid battlefield tile to place it.
- Tap the selected tower button again to deselect it.
- Select a placed tower to inspect and upgrade it.
- Use the HUD for speed, wiki, and menu controls.

### Keyboard

| Key | Action |
| --- | --- |
| `1` | Rifle |
| `2` | Wall |
| `3` | Artillery |
| `4` | Airstrike |
| `5` | Machine Gun |
| `6` | Mine |
| `7` | Supply Depot |
| `8` | Sniper |
| `9` | Flamethrower |
| `0` | Tesla Coil |
| `Z` | Cannon |
| `X` | Ion Cannon |
| `C` | Mortar |
| `Q / E` | Navigate upgrades |
| `H` | Open the field wiki |
| `F` | Change game speed |
| `Escape` | Close the wiki, or open the menu |

The game also supports battlefield placement with the keyboard's arrow keys and Space.

## Project layout

The project separates game data, runtime behavior, rendering, and presentation. The JavaScript files are loaded as ordered classic scripts and currently share a global lexical scope. That is intentional for the current architecture; do not reorder them casually.

### Runtime

| Path | Responsibility |
| --- | --- |
| `index.html` | Browser page shell and script entry point |
| `css/style.css` | Visual styling, layout, and safe-area handling |
| `js/loader.mjs` | Loads the data tree, then injects game scripts in order |
| `js/data.js` | Runtime data derivations and shared constants |
| `js/engine.js` | Canvas setup, shared state, audio, and responsive layout |
| `js/actions.js` | Tower placement, airstrikes, upgrades, and related UI |
| `js/waves.js` | Wave composition, enemy spawning, and wave-clear rewards |
| `js/combat.js` | Damage resolution, enemy defenses, HQ breaches, and game-over handling |
| `js/wiki-icons.js` | Procedural tower and enemy icons used by wiki entries |
| `js/wiki.js` | Field wiki pages and interface |
| `js/sandbox.js` | Sandbox controls and testing tools |
| `js/menu.js` | Main menu, mode selection, settings, and menu input |
| `js/simulation.js` | Main simulation update loop, enemy movement, and tower behavior |
| `js/simulation-ui.js` | Simulation HUD updates and tower selection UI |
| `js/render-assets.js` | SVG/raster asset registry, loading, and drawing helpers |
| `js/render.js` | Canvas frame rendering, effects, and procedural fallbacks |
| `js/runtime.js` | Browser input, animation loop, and page lifecycle |

### Data

The data tree is rooted at `data/manifest.json`, which maps runtime sections to their files.

- `data/balance/` — world, waves, combat, economy, enemies, modifiers, modes, and simulation behavior.
- `data/towers/` — tower definitions, names, unlocks, descriptions, and upgrade data.
- `data/enemies/` — enemy types and descriptions.
- `data/modes/` — game mode definitions.
- `data/waves/` — wave modifier definitions.
- `data/progression/` — ranks and progression data.
- `data/ui/` — palette and interface text.
- `data/wiki/` — guides, strategies, mode information, and update history.
- `data/assets/manifest.json` — built-in visual asset registry.
- `assets/` — SVG and raster artwork used by the renderer.

Balance and descriptive content should live in data files where practical. JavaScript should own behavior, not become a second badly organized database.

## Rendering and asset support

The game uses **Canvas 2D** as its display surface. SVG and raster files are loaded by the browser as image assets and then drawn onto the Canvas. Supported formats are SVG, PNG, JPEG, WebP, and GIF.

Built-in assets are registered in `data/assets/manifest.json`. The renderer currently supports namespaced asset IDs such as `towers:rifle` and `enemies:scout`.

The public asset surface is exposed as `window.FO_RENDER_ASSETS`:

- `register(id, definition)` — register an asset with a relative path, optional `fit` (`contain` or `cover`), and optional `scale`.
- `unregister(id)` — remove an asset registration.
- `status(id)` — returns `missing`, `loading`, `ready`, or `error`.
- `has(id)` — check whether an ID is registered.
- `draw(id, x, y, width, height)` — draw a loaded asset.

Asset paths must remain inside `assets/`. If custom artwork is unavailable, the game can fall back to its procedural Canvas drawing.

### Modding status

This is **not a complete mod loader**. The asset registry is groundwork for custom artwork. A real modding system still needs package manifests, content definitions, namespacing, validation, compatibility rules, and safe registration/unloading of mod content.

In other words: the renderer has learned to look at pictures. It has not learned how to install an entire civilization.

## Development

You can serve the repository with any local static web server. The game loads JSON data and JavaScript files at runtime, so opening `index.html` directly through a `file://` URL may be blocked by browser fetch restrictions.

The GitHub Pages workflow validates the data tree and JavaScript syntax before deployment. It runs automatically when changes reach `main`, and can also be started manually from the Actions tab.

Useful checks:

```sh
node scripts/validate-game-data.mjs
node --check js/loader.mjs
```

The Pages workflow also checks the ordered game scripts and guards against accidental reintroduction of the old Nanogram runtime integration.

## Standalone history

**V1.0.0** is the first version of Frontline Operation as an independent browser game. It starts a separate version line from the older Nanogram-hosted builds.

The in-game update log preserves the older Nanogram version history for historical reference. Those version numbers are not releases of this standalone repository.

## Why this exists

Frontline Operation started as a small remix of an existing lane-defense game played on Nanogram. The original version had five towers and a bare-bones loop of sneaking, waves, and enemies. The project grew through experimentation: a wiki, more towers, more systems, custom rendering, and eventually a standalone browser game.

The genre itself is part of the appeal. Lane defense, the PvZ-style branch of tower defense, is less mainstream than the usual maze-and-path TD format. FO leans into that identity while leaving room for gaming, modding, and the occasional encounter with a tower that needs to be nerfed into the floor.

## Design philosophy

> "Everything will have purpose, but they will still not be sidegrades."

Towers should have distinct jobs and meaningful differences. The goal is not to flatten every option into the same statistics with a different coat of paint.

Balance is still an ongoing process. Ion Cannon is a known suspect:

> "I'm still murdering Ion, though. It solos 70 infantries alone with only 2-2-4."

## Where it is going

The long-term direction is broad: more customization, a real modding system, and a community around the game. The asset registry is only groundwork; the full modding system is still unfinished.

> "All of it. It will be moddable. It will be customizable. It will be community."

## Credits and field notes

Built and maintained by **Nitrous**.

Programming and co-maintenance: **ChatGPT by OpenAI**. AI-assisted code changes are made under Nitrous's direction and reviewed as part of the project workflow.

The project is still evolving. Documentation should describe what the current code does, not what we hope it does after three refactors and a suspicious amount of caffeine.

