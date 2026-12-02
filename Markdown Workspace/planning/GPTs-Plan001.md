# GPT's Plan 001 — Portrait Tower-Selection UI

**Status:** Draft 1  
**Scope:** Replace the static tower-button rows with a swipeable two-row tower selector and add a selected-tower information strip.

## 1. Goals

- Keep the game in portrait orientation.
- Replace the current fixed tower-button arrangement with a horizontally swipeable selector.
- Display tower choices in exactly two rows, with as many columns as the available tower roster requires.
- Make tower selection and repeated placement easier on touch screens.
- Use SVG icons for interface symbols instead of Unicode glyphs.
- Keep icons visually small and consistent, approximately the apparent size of the current compact text symbols.

## 2. Tower selector

- The selector occupies the bottom control area.
- It contains two rows of tower buttons.
- The selector scrolls horizontally; vertical scrolling is not part of this control.
- Each tower button contains its tower icon and the tower's name beneath it.
- The number of columns is determined by the available tower choices.
- Existing tower selection behavior and affordability/unlock feedback must remain functional.
- The selector must support touch swipes without accidentally placing a tower on the game board.

## 3. Selected-tower information strip

Place a compact information strip immediately above the tower selector. It is visible when a tower is selected and contains:

- **Left:** a small button intended to open the selected tower's upgrade menu. The upgrade-menu action is WIP and should not be invented as part of this UI pass.
- **Center:** the selected tower's full name and price.
- **Right:** an Auto Select toggle.

The Auto Select control allows the player to keep the same tower selected after placing it, so multiple copies can be placed without selecting the tower again. Turning it off should restore the normal selection behavior.

The selected tower's name and price must come from the existing game data rather than a second hardcoded list.

## 4. SVG icon rules

- Use SVG for interface symbols and tower-button icons where suitable assets exist.
- Do not use Unicode characters as substitute icons in the redesigned selector or information strip.
- Keep SVGs compact: their rendered visual footprint should be close to a normal small text symbol, not oversized artwork.
- Preserve aspect ratio and use consistent icon boxes so one unusually shaped SVG does not distort the layout.
- Prefer existing registered tower assets when they are suitable; do not create AI-generated artwork.

## 5. Interaction and compatibility

- Preserve the existing portrait layout and board placement behavior.
- Preserve keyboard tower selection where it already exists.
- Keep the game usable on narrow mobile screens.
- Keep the selector's horizontal gesture separate from board input.
- Keep the selected tower state, price display, affordability feedback, and Auto Select state synchronized.
- Do not change tower balance, prices, unlock rules, or upgrade mechanics as part of this UI task.

## 6. Implementation approach

1. Replace the static tower-button markup in index.html with semantic selector and selected-tower information containers.
2. Update the existing input/selection code to render tower buttons from the game's tower data and to handle selector interaction.
3. Add the selected-tower information strip and Auto Select behavior without changing unrelated gameplay rules.
4. Update css/style.css for the two-row horizontal scroller, compact tower buttons, floating information strip, responsive sizing, and touch behavior.
5. Use existing SVG assets or existing asset registry entries where possible. Add only the small interface SVGs actually required.
6. Verify all tower choices remain reachable by horizontal swiping, selection still works, board taps still place towers, and keyboard selection remains intact.
7. Run the repository's existing data validation, JavaScript syntax checks, and static-analysis workflow checks.

## 7. Explicit non-goals

- No landscape-mode redesign.
- No gameplay or balance changes.
- No tower roster or unlock changes.
- No implementation of the full tower upgrade menu; only its button placeholder is in scope.
- No new art direction or AI-generated images.
- No unrelated HUD, wiki, settings, or main-menu redesign.

## 8. Acceptance criteria

- The game remains portrait.
- Tower buttons appear in two rows and can be browsed horizontally.
- Every available tower can be selected from the selector.
- Each button shows an icon and tower name.
- Selecting a tower displays its full name and price above the selector.
- The left-side upgrade button is present but does not pretend to open an unfinished menu.
- The right-side Auto Select toggle controls whether placement keeps the current tower selected.
- SVG icons are visually compact and consistently aligned.
- Tower placement, board interaction, keyboard selection, affordability, and unlock behavior continue to work.
- Existing validation and static-analysis checks pass.
