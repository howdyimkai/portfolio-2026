# Raked rest state — generator at /proto/raked-rest (2026-12-17, promoted)

Problem (landing review, 2026-12-17): the sand is blank whenever nobody is raking. Grooves fade to
nothing in 13s, so a visitor who never touches the page sees plain beige with objects pasted on top.
A dry garden is defined by its raked pattern (samon): lines across the field, rings around each stone.

## The lab

`/proto/raked-rest`: the real homepage with a raked pattern drawn under the grooves.
- Click bare sand (no tool held) for a new seed; knobs to tune; Save keeps it.
- Save writes the config to `src/lib/rest-pattern.json` (what the homepage would import) and appends
  it to `saved.json` here. The chips under Save re-apply any earlier save.
- Rake through it: the rake carves the pattern away, and as your groove fades the pattern heals back
  in underneath (the carve fades with the chunk). The eraser removes a groove at once, so it restores
  the pattern on the spot.

Files: `src/app/proto/raked-rest/` (lab), `src/lib/restPattern.ts` (`renderRest(ctx, scene, config, theme)`,
pure, seeded mulberry32), and an optional `restLayer` prop on `SandboxHome` / `SandGarden` (unused on
the live homepage, which behaves exactly as before).

## Rules (fixed)

- Lines one rake tine apart (`TINE_PITCH`), drawn with the live groove's halo, core and light lip, so
  the pattern and a fresh rake mark read as the same sand.
- Every stone and the title get evenly spaced rings; field lines stop at the outer ring. Where two
  stones' rings meet, each point belongs to the nearer stone.
- Nothing under the title block (sub line, title, tagline) or under any stone.
- One light: the lip falls top left, like the live grooves.

## Modes

- Rings (default since Kai, 2026-12-17): only the rings around the stones and the title; the open
  sand stays smooth. Kai: the lines around the objects work, lines over the whole background are too much.
- Lines: straight field lines, with swell, drift and hand wobble.
- Flow: the field lines bow out around each stone, like water around rocks.
- Checker (ichimatsu): squares raked across and along, alternating.

## Also on the panel

Contact shadows under the rocks, moss and bonsai (CSS drop shadow, `--rr-shadow`) and a switch for the
grid paper printed over the sand.

## Measured

- Redraw 124ms on the dev server at 1440 (one full-window render per knob change, not per frame).
- Checked at 1440, 1992×1176, 375 and in dark. Carve and heal checked with scripted pointer events.
- Footprints come from the art's alpha: bonsai trunk base at 53% across, 95% down; rocks sit on their
  lower 60%; the moss is seen from above.

## Promoted (2026-12-17, branch feat/raked-rest)

Kai's keeper (seed 1, saved 2026-12-17): Rings mode, 7 rings per stone at 1.7 pitches apart, 11px
margin, tilt 0.76, hand wobble 0.65, depth 0.55, lip 0.95, no title rings, contact shadow 0.55, grid kept.

- `src/lib/rest-pattern.json` is the keeper. `SandboxHome` imports it and passes it to `SandGarden`
  (`rest`), which renders it offscreen on resize, theme change and font load, and draws it under the
  grooves every frame. Stones are its `[data-stone]` wrappers (`measureScene`).
- Shadows: `--rest-shadow` on `.bleed-shelf`, styles in `sandbox-home.css`, dark in `dark.css`.
- The groove anatomy moved to `src/lib/grooves.ts`, shared by the rake and the pattern.
- The lab stays at /proto/raked-rest for the next pattern change: Save there rewrites the keeper.

Checked at 1440, 1992×1176, 375 and in dark; production build passes. Not checked in Safari or on a
real phone. At 1992 the rings read fainter (the stones stay the same size while the window grows).

## Notes

- The proto page logs a hydration warning from HomeFog (it renders on the server, not on a client off `/`).
  Same on /proto/garden-full. Doesn't happen on `/`.
