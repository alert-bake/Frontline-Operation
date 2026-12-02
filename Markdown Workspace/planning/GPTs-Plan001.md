# GPT's Plan 001 — Portrait Tower-Selection UI

**Status:** Revised Draft 2  
**Scope:** Replace the fixed tower-button rows with a horizontally swipeable, two-row selector and add a selected-item information strip.

## 1. Goals

- Keep the game portrait-only; do not introduce a landscape layout.
- Replace the fixed tower-button arrangement with a horizontally swipeable selector.
- Arrange choices in exactly two rows and as many columns as required.
- Make repeated tower placement convenient on touch screens.
- Use SVG icons rather than Unicode characters for the redesigned selector and its controls.
- Keep SVGs visually compact, approximately the visual size of the small symbols they replace.

## 2. Existing implementation constraints

- The current tower controls are hardcoded in index.html, and runtime.js attaches pointer handlers to the initial `.btn` elements. The new selector will render buttons dynamically, so selection handling must use delegation or an equivalent mechanism that also works for newly rendered buttons.
- `select(t)` currently toggles `S.sel`, clears `S.pick`, closes the existing board-tower upgrade panel, and refreshes the HUD. Preserve those semantics.
- `place(c, r)` currently deselects after placement when `sets.autoDeselect` is enabled. The new Auto Select toggle should be the inverse presentation of that existing setting, not a competing second setting: Auto Select ON means `autoDeselect` OFF.
- Tower costs are in `TYPES`; display names are in the existing tower-name data with a fallback for keys such as Rifle and Wall.
- The existing asset manifest already registers SVG artwork for the twelve buildable tower types. Reuse those assets rather than introducing replacement art.
- Airstrike is a special ability, not a normal priced tower. Preserve its current selection and charge behavior as a special selector item; its information area should show its ability/charge state rather than inventing a tower price.

## 3. Tower selector

- The selector occupies the bottom control area in portrait mode.
- It has exactly two visible rows and scrolls horizontally to reveal additional columns.
- Each item displays a compact SVG icon with its tower name directly underneath.
- Buildable towers are generated from the existing game data so the UI does not need a separate hardcoded tower roster or price list.
- Keep Airstrike available as a distinct special-action item, preserving its existing charge indicator and behavior.
- Preserve locked and insufficient-supply visual states.
- The selector must receive horizontal touch gestures without allowing them to trigger board placement. It must not block normal taps on the board outside its own area.

## 4. Selected-item information strip

Place a compact floating strip immediately above the selector. It is shown when a tower or special action is selected and contains:

- **Left:** a small SVG button reserved for opening the selected tower's upgrade menu. The upgrade-menu feature is WIP; this pass adds the button affordance but must not pretend an unfinished menu works. For Airstrike, this control should be unavailable.
- **Center:** the selected tower's full display name and its cost, sourced from game data. For Airstrike, show its special-action status/charge instead of a price.
- **Right:** an SVG Auto Select toggle.

Auto Select ON keeps the selected tower active after a successful placement, allowing multiple copies to be placed. Auto Select OFF restores the existing deselect-after-placement behavior. Keep this synchronized with the existing gameplay setting that controls `autoDeselect`.

The strip should update when selection changes, supply changes, unlock state changes, or Airstrike charge changes. It should hide when nothing is selected.

## 5. SVG rules

- Reuse the existing registered SVG tower assets.
- Use small inline or dedicated SVGs for the upgrade and Auto Select controls, plus the Airstrike special action if no suitable asset exists.
- Do not use Unicode characters as replacement icons in the redesigned selector or strip.
- Keep icons in consistent square boxes, preserve aspect ratio, and size their visible artwork to roughly a small text-symbol footprint.
- Do not create AI-generated artwork.

## 6. Interaction and compatibility

- Preserve existing keyboard shortcuts for tower selection and deployment.
- Preserve `select(t)`, `place(c, r)`, unlock checks, supply checks, and Airstrike charge behavior.
- Keep the selector's horizontal swipe gesture separate from board input.
- Keep the existing `autoDeselect` gameplay setting synchronized with the new Auto Select toggle.
- Keep all controls usable on narrow mobile screens and retain visible focus/pressed states.
- Do not change tower prices, unlock requirements, tower balance, or combat behavior.

## 7. Implementation sequence

1. Add semantic containers in index.html for the selected-item strip and the two-row selector; remove the old hardcoded button rows.
2. Generate selector items from the existing tower data and SVG asset manifest, while retaining Airstrike as a special item.
3. Replace static `.btn` event binding with delegated pointer handling so dynamically generated items remain selectable.
4. Add selected-item rendering to the existing simulation UI refresh path, including full name, cost/charge state, affordability, and unlock state.
5. Wire Auto Select to the existing `sets.autoDeselect` preference and refresh the current setting UI when either control changes.
6. Add the WIP upgrade-menu button as a clearly unavailable placeholder; do not alter the existing upgrade panel for towers already placed on the board.
7. Update css/style.css with a two-row horizontal grid, compact buttons/icons, selected-item strip, responsive sizing, and horizontal touch handling.
8. Verify all items remain reachable by swiping; verify selection, placement, keyboard controls, affordability, unlocks, Airstrike, and Auto Select.
9. Run the repository's data validator, JavaScript syntax checks, and static-analysis workflow checks.

## 8. Non-goals

- No landscape-mode redesign.
- No gameplay, economy, balance, or unlock changes.
- No redesign of the HUD, wiki, settings, or main menu.
- No full tower upgrade-menu implementation.
- No replacement of existing tower art and no AI-generated art.

## 9. Acceptance criteria

- The game remains portrait.
- The selector shows exactly two rows and scrolls horizontally through all tower choices.
- Every buildable tower has its existing SVG icon and display name; Airstrike remains available as a special action.
- Selecting a tower displays its full name and price above the selector.
- Selecting Airstrike displays its special-action/charge state instead of a fabricated price.
- The left upgrade control is visibly WIP and unavailable until the upgrade menu is implemented.
- Auto Select ON retains the selected tower after placement; OFF deselects after placement.
- The new Auto Select control and existing gameplay setting stay synchronized.
- SVGs remain compact and do not distort button sizing.
- Board taps, keyboard selection, affordability, unlocks, and Airstrike behavior continue to work.
- Existing validation and static-analysis checks pass.
