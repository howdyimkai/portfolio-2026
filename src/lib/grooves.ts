// The rake's groove anatomy and colors, shared by the live grooves (SandGarden) and the raked rest
// pattern under them (restPattern.ts), so a fresh rake mark and the resting sand read the same.

// Groove anatomy: a soft valley down each tine's center plus a faint light lip offset
// 1px toward the top-left. The valley is a faint wide halo under a darker core, so it
// reads as a shallow dip pressed into the sand rather than the old crisp dark pinstripe
// (Kai picked it from /proto/groove, 2026-10-24, after studying
// design-intent/zenvideorake-example.mp4; notes in design-intent/groove-exploration/).
// Still well short of the heavy trench+ridge stack reverted on 2026-07-13.
//
// TINES/TINE_PITCH/CARVE_WIDTH stay from that carve-over iteration: the mark must look
// like it was made by the ~40px 4-prong cursor asset (design-intent/Teethrake4prongs-2x.png,
// 198x348 @2x). That asset has 4 prongs; at the cursor's 40x40 object-contain box
// (scale ≈ 40/348 ≈ 0.115) the outer prong centers land ≈13.4px apart, hence 4 tines at
// a 4.4px pitch (3 * 4.4 ≈ 13.2px outer span). Values are fixed CSS px at every
// breakpoint because the cursor is too. Rake and eraser were scaled up 20% (Kai,
// 2026-10-24): the cursor box is 48px for them (blossom stays 40px), so the pitch and
// erase radius carry the same 1.2x.
export const TINES = 4
export const RAKE_SCALE = 1.2
export const TINE_PITCH = 4.4 * RAKE_SCALE // outer tine centers ≈ 3 * 5.28 ≈ 15.8px apart, matching the 48px asset
export const GROOVE_OFFSET = 1 // the light lip shifts -x/-y off the tine center
// Valley: core width, peak darkness and halo spread (px either side of the core). The
// halo and core overlap to about VALLEY_DEPTH at the center. Two plain strokes, not a
// canvas blur filter: blur redrawn for every live chunk every frame made the rake lag.
export const VALLEY_WIDTH = 1.6
export const VALLEY_DEPTH = 0.24
export const VALLEY_SOFTNESS = 0.8
// Groove colors per theme. A canvas can't read CSS variables, and every chunk is redrawn each frame,
// so reading the theme at draw time also recolors live grooves the moment it changes. On the umber
// sand the brown valley vanishes, so it goes near black and the ridge light softens (2026-11-28).
const groove = (valley: string, light: string) => ({
  halo: `rgba(${valley},${VALLEY_DEPTH * 0.45})`,
  core: `rgba(${valley},${VALLEY_DEPTH * 0.6})`,
  light,
})
export const GROOVES = {
  light: groove('70,55,38', 'rgba(255,248,232,0.21)'),
  dark: { ...groove('0,0,0', 'rgba(255,248,232,0.12)'), halo: `rgba(0,0,0,${VALLEY_DEPTH * 0.9})`, core: `rgba(0,0,0,${VALLEY_DEPTH * 1.3})` },
}
export const LIGHT_WIDTH = 1.2
