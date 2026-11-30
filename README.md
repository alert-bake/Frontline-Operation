# Frontline Operation

A browser-based tower defense game with an integrated field wiki.

## Play

The entry point is `index.html`. To publish it, enable GitHub Pages in **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.

## Project structure

- `index.html` — page shell and UI markup.
- `css/style.css` — original game styling.
- `js/ng-runtime.js` — Nanogram runtime compatibility layer (audio, input, saves, HUD, timing, and lifecycle helpers).
- `js/grp-bridge.js` — Nanogram GRP host integration and standalone-browser bridge.
- `js/game.js` — game logic, canvas rendering, menus, towers, enemies, upgrades, waves, and integrated wiki.

## Assets and dependencies

The supplied build does not reference external scripts, stylesheets, or image/audio files. Tower and enemy wiki illustrations are generated at runtime using canvas data URLs. No asset directory or third-party package installation is needed for this version.

## Migration notes

The original inline source was split into separate files without intentionally changing its game logic or styling. The Nanogram GRP bridge and runtime were retained for compatibility; the game also contains standalone-browser fallbacks.

The next step is to test the GitHub Pages build in a normal browser, then isolate or remove host-specific behavior only where testing proves it is safe.
