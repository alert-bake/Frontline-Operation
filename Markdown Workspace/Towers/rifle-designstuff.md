# Rifle legacy SVG design

The legacy canvas skin is the source of truth. This is a modular SVG study of the existing rectangle-based Rifle, not a replacement weapon illustration.

- Body: exact legacy proportions, 100 × 68.
- Fill: `#0d2a40`.
- Outline and X: `currentColor`, supplied by the tower's runtime `UC[u.t]` color.
- Barrel: legacy white aim line, `#e8fbff`.
- Cooling modules: cyan, inside the body, with their bottom edges aligned to the body's bottom wall.
- Mini Refrigerator replaces Actual Coolant; it does not stack with it.
- Bullet Ricochet adds two yellow triangular markers on the body, pointing inward (`>   <`). The barrel is rendered after the markers, so it overlays them.

The previews show the base, Double Barrel, Actual Coolant, Mini Refrigerator, and Bullet Ricochet.

## Modular SVG preview

```svg
<svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 794 112"
     role="img"
     aria-labelledby="title desc">
  <title id="title">Legacy Rifle modular upgrade study</title>
  <desc id="desc">Five versions of the original rectangular tower: base, double barrel, coolant module, mini refrigerator module, and Bullet Ricochet markers.</desc>

  <defs>
    <!-- Exact legacy body geometry. currentColor is the runtime UC[t] color. -->
    <g id="legacy-body">
      <rect x="0" y="0" width="100" height="68"
            fill="#0d2a40"
            stroke="currentColor"
            stroke-width="2"/>
    </g>

    <!-- The legacy Rifle's X symbol. -->
    <g id="legacy-rifle-symbol"
       fill="none"
       stroke="currentColor"
       stroke-width="2">
      <path d="M0 0 L100 68 M100 0 L0 68"/>
    </g>

    <!-- Original single aim line, independently transformable. -->
    <g id="barrel"
       fill="none"
       stroke="#e8fbff"
       stroke-width="2.5"
       stroke-linecap="round">
      <path d="M50 34 L95 34"/>
    </g>

    <!-- Double Barrel: two parallel lines, centered on the original aim axis. -->
    <g id="barrel-double"
       fill="none"
       stroke="#e8fbff"
       stroke-width="2.5"
       stroke-linecap="round">
      <path d="M50 30.5 L95 30.5 M50 37.5 L95 37.5"/>
    </g>

    <!-- C1 Actual Coolant: compact cyan module, bottom-aligned inside the body. -->
    <g id="actual-coolant">
      <rect x="43" y="54" width="14" height="14"
            fill="#0d2a40" stroke="#4fe8ff" stroke-width="1.8"/>
      <g fill="none" stroke="#4fe8ff" stroke-width="1.35"
         stroke-linecap="round">
        <path d="M45 58.5 C47 56.5 49 60.5 51 58.5 S55 56.5 55 58.5"/>
        <path d="M45 63 C47 61 49 65 51 63 S55 61 55 63"/>
      </g>
    </g>

    <!-- C2 Mini Refrigerator replaces C1 at the same bottom alignment. -->
    <g id="mini-refrigerator">
      <rect x="39" y="54" width="22" height="14"
            fill="#0d2a40" stroke="#4fe8ff" stroke-width="1.8"/>
      <g fill="none" stroke="#4fe8ff" stroke-width="1.35"
         stroke-linecap="round">
        <path d="M50 56 V66 M45.7 58.5 L54.3 63.5 M54.3 58.5 L45.7 63.5"/>
        <path d="M48.2 56.8 L50 56 L51.8 56.8 M48.2 65.2 L50 66 L51.8 65.2"/>
        <path d="M44.8 58.8 L45.7 57.2 L47.5 57.2 M55.2 63.2 L54.3 64.8 L52.5 64.8"/>
        <path d="M55.2 58.8 L54.3 57.2 L52.5 57.2 M44.8 63.2 L45.7 64.8 L47.5 64.8"/>
      </g>
    </g>

    <!-- C3 Bullet Ricochet: inward-facing yellow triangles on either side of the barrel.
         The barrel must be drawn AFTER this marker group to appear over it. -->
    <g id="ricochet-markers" fill="#ffd43b">
      <path d="M33 30 L46 41 L33 52 Z"/>
      <path d="M67 30 L54 41 L67 52 Z"/>
    </g>
  </defs>

  <!-- Base Rifle -->
  <g id="preview-base" transform="translate(12 20)" color="#4fe8ff">
    <use href="#legacy-body"/>
    <use href="#legacy-rifle-symbol"/>
    <use href="#barrel"/>
  </g>

  <!-- Double Barrel -->
  <g id="preview-double-barrel" transform="translate(166 20)" color="#4fe8ff">
    <use href="#legacy-body"/>
    <use href="#legacy-rifle-symbol"/>
    <use href="#barrel-double"/>
  </g>

  <!-- C1 Actual Coolant -->
  <g id="preview-actual-coolant" transform="translate(320 20)" color="#4fe8ff">
    <use href="#legacy-body"/>
    <use href="#legacy-rifle-symbol"/>
    <use href="#actual-coolant"/>
    <use href="#barrel"/>
  </g>

  <!-- C2 Mini Refrigerator (replaces Actual Coolant) -->
  <g id="preview-mini-refrigerator" transform="translate(474 20)" color="#4fe8ff">
    <use href="#legacy-body"/>
    <use href="#legacy-rifle-symbol"/>
    <use href="#mini-refrigerator"/>
    <use href="#barrel"/>
  </g>

  <!-- C3 Bullet Ricochet: markers first, barrel last/on top. -->
  <g id="preview-bullet-ricochet" transform="translate(628 20)" color="#4fe8ff">
    <use href="#legacy-body"/>
    <use href="#legacy-rifle-symbol"/>
    <use href="#ricochet-markers"/>
    <use href="#barrel"/>
  </g>
</svg>
```

## Component IDs

- `legacy-body`
- `legacy-rifle-symbol`
- `barrel`
- `barrel-double`
- `actual-coolant`
- `mini-refrigerator`
- `ricochet-markers`

The SVG uses `currentColor` for the legacy outline and X so the game can supply the real `UC[u.t]` color. The preview sets it to cyan for illustration. The barrel is separate from the body and can be rotated using the runtime aim angle. For Bullet Ricochet, render `ricochet-markers` before `barrel` to preserve the approved overlap.
