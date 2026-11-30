# Frontline Operation

A browser-based tower defense game with an integrated field wiki.

## Play

The site can be hosted with GitHub Pages from the `main` branch and repository root. The entry point is `index.html`.

## Source layout

- `index.html` — original standalone game build, preserved intact as the initial baseline.

## Notes

The source includes the canvas renderer, game logic, menus, upgrade system, wave and enemy definitions, save handling, and the in-game wiki. Tower and enemy illustrations are generated at runtime with canvas data URLs.

The HTML does not reference external scripts, stylesheets, or image/audio files, so no separate asset directory is needed for this baseline.

The source still contains Nanogram's GRP host-integration bridge. It also has standalone-browser fallbacks; that integration can be isolated or removed in a later compatibility pass after testing.

## Migration approach

Preserve the working game first. Refactor the original script into maintainable modules only after testing the browser baseline, so gameplay and wiki behavior are not accidentally changed during the move.
