# Architecture

For a visual version with a full block diagram, open [architecture.html](architecture.html) in a browser.

## Overview

```
 keyboard / touch                      requestAnimationFrame
        │                                       │
        ▼                                       ▼
 ┌──────────────┐  InputIntent   ┌──────────────────────────┐   state    ┌──────────────────┐
 │ InputSource  │ ─────────────▶ │ GameController (runtime) │ ─────────▶ │ Renderer (canvas)│
 │ (input/)     │                │ owns state, runs loop    │            │ (render/)        │
 └──────────────┘                └──────────────────────────┘            └──────────────────┘
                                   │ dispatch(action)   ▲ subscribe / getSnapshot
                                   ▼                    │
                          ┌─────────────────┐   ┌───────────────────────────┐
                          │ engine/ (pure)  │   │ React HUD via              │
                          │ reduceGame()    │   │ useSyncExternalStore       │
                          └─────────────────┘   └───────────────────────────┘
```

- **engine/**: pure functions `(state, action) → state`. Deterministic: time is injected via `Tick { elapsedMilliseconds }`, randomness via a seeded generator. Emits typed `GameEvent`s (`WallKick`, `HardDrop`, `LinesCleared`, `PieceLocked`, `GameOver`) for effects and audio to consume later.
- **runtime/**: `GameController` runs the `requestAnimationFrame` loop, clamps frame time, pauses when the tab is hidden, and is an external store (`subscribe` / `getSnapshot`).
- **input/**: `KeyboardInputSource` and `TouchInputSource` both implement `InputSource` and emit the same `InputIntent`s. Both are always attached; device sniffing is unreliable (touchscreen laptops, tablets with keyboards). `matchMedia('(pointer: coarse)')` is used only to choose which controls hint to show.
- **graphics/**: the palette, every sprite and the line-clear effects as pure data (see [Pixel art](#pixel-art) and [Line-clear effects](#line-clear-effects)).
- **render/**: `PixelArtRenderer` implements `Renderer` and draws the board from sprites with Canvas 2D: about 250 `drawImage` calls a frame, well under a millisecond. It also plays the line-clear effects from `graphics/effects/`, putting their draw commands on the canvas. `installTheme` publishes the palette and the screen's sprites as CSS custom properties for the React layer.
- **React** renders only the HUD and overlays, re-rendering when a selected value (score, level, status) actually changes, not 60 times a second.
- **gallery/** (beside `src/`): one folder per page for reviewing the art, every sprite at `/gallery/sprites/` and every line-clear effect at `/gallery/effects/`, with a menu of them at `/gallery/`. They are separate HTML pages rather than routes, so the game's entry point knows nothing about them, and `vite build` bundles only the root `index.html`, which keeps them out of production. Vite runs with `appType: 'mpa'` so a mistyped address is a 404 instead of the game, and a small plugin in `vite.config.ts` adds a missing trailing slash.

## Decisions

### React + Vite single-page app, not Next.js

The game is entirely client-side: no routing, server data or SEO. Server rendering would add hydration guards around every `window`/canvas/keyboard access for no gain; static assets are content-hashed by Vite and CDN-cached by the host either way. Revisit if we add an SEO landing page or a server-backed leaderboard.

### TypeScript 6, not 7

TypeScript 7 (the native Go compiler) is faster, but `typescript-eslint` 8.x supports `typescript <6.1.0` because TS 7.0 has no programmatic API yet. Type-aware linting matters more here than compile speed, so TypeScript is pinned to `~6.0`. Revisit when `typescript-eslint` supports 7.x.

### Compiler flags

| Flag                         | Setting | Reason                                                                                                                                  |
| ---------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `strict`                     | on      | Null safety and no implicit `any`; the baseline.                                                                                        |
| `noUncheckedIndexedAccess`   | on      | Grid reads become `Cell \| undefined`, forcing off-board handling, which is Tetris's main bug class. Noise is contained in `getCell()`. |
| `exactOptionalPropertyTypes` | off     | Mostly helps API payloads; friction outweighs value in a self-contained game.                                                           |
| `verbatimModuleSyntax`       | on      | Explicit `import type`; per-file transpilers never guess.                                                                               |
| `erasableSyntaxOnly`         | on      | Bans `enum`/`namespace`; we use `as const` objects instead.                                                                             |

### Game loop outside React

Driving a 60 fps loop through `useState` causes stale closures and per-frame re-renders. The loop lives in a plain class; React reads it through `useSyncExternalStore`, the same primitive Zustand and Redux use internally, so no state library is needed. The one rule: snapshots and selectors must return stable references (see CLAUDE.md).

### Pixel art

The look is NES-era 8-bit art: chunky pixels, dark outlines and a single shine, with five-tone color ramps from a palette that isn't limited to the NES's colors.

- **Sprites are text, not image files.** Each sprite in `src/graphics/` is rows of characters plus a color legend (`K` outline, `S` shadow, `B` base, `L` light, `W` shine for the piece ramps). Diffs are readable, colors change in one place, tests validate every sprite, and an AI assistant can edit the art directly. Frames are generated from a few rings of color by `defineBeveledNineSlice`. Tetris-like games with skins usually ship PNG sprite sheets instead (Techmino, TETR.IO); moving to Aseprite exports later would only replace the source of each `Sprite`, since the renderer works from baked images either way.
- **Blocks are 16×16 art pixels** and each piece has its own emblem (shard, studs, triangle, emerald, ruby, diamond, cross), so pieces differ in shape as well as color for color-blind players.
- **The board is drawn at its native 176×336 art pixels** into an off-screen canvas, enlarged by the next whole number with smoothing off, then smoothly shrunk to fill the space ("sharp bilinear", as emulators do). Art pixels stay square and sharp at any size, the board always fills the available height, and the result is exact whenever the scale is a whole number. Scale is measured in device pixels, and the canvas re-sizes when the device pixel ratio changes (zoom, moving between monitors).
- **The page background is a daytime forest** in NES style: one flat NES-cyan sky, long slanted cloud banks with stair-stepped edges and a pale rim, faceted snowy mountains, a band of teal silhouette pines, and big near pines that are black inside with drooping green needle strokes, over lime grass and cobbled dirt. Colors come mostly from the NES palette. Writing a landscape out pixel by pixel would be unwieldy, so pines, mountains and clouds come from small generators in `src/graphics/generators.ts` (a pine is a width, height, tier count and seed); repeatable noise makes them look hand-placed while staying identical on every load. `src/render/landscape.ts` stacks the layers into one strip 128 art pixels wide that repeats along the bottom of the page at 4× on every screen size, with the sky color continuing above it on tall screens.
- **The HUD is DOM**, framed with the same sprites through CSS `border-image` and `image-rendering: pixelated`, in Press Start 2P (OFL-licensed, self-hosted through `@fontsource`). Font sizes stay multiples of 8px, the font's pixel grid.
- **Layout follows the Guideline**: Hold top-left of the board, Next on the right with the soonest piece first. Preview pieces sit centered in a fixed 4 × 2 cell slot, so every piece gets the same room. Wide screens show the five next pieces with the first at full size and the rest at half. Phones fold the same arrangement onto one side: a phone's board is limited by the screen's width, so bars above or below it end up as thin strips. Instead the board takes most of the width and a narrow column beside it holds Hold, Next, the scores (NES-sized 8px numbers) and a square pause button. The column runs exactly from the board's top edge to its bottom edge; its panels stretch and spread their contents out rather than scaling the art, which would blur it. Screens on their side below desktop width get the desktop arrangement without the title and controls, both columns starting level with the board's top. Panels come in two sizes, one or two screen pixels per art pixel: the desktop's large panels also appear on screens on their side that are at least 560px tall, where they fit.
- **The controls legend is drawn as key caps.** `KEY_CAP` in `src/graphics/sprites/keys.ts` is one small sprite cut with uneven slices (a deeper bottom for the key's front wall), published with its slice as `--key-cap-slice`, so `border-image` stretches it to any key width, from a letter to the space bar. Arrow keys use arrow sprites; the space bar's name is faint gray because real space bars carry no legend. A test checks the legend against the real key bindings.
- **The settings window** (the wrench beside the pause button) is a native `<dialog>` drawn with the same panel frame, heading, font and buttons as the HUD; its switches are sprites too (`TOGGLE_ON` / `TOGGLE_OFF`). Opening it pauses the game, and closing it leaves the game paused. Every input device is detached while it is open, wherever the focus is, so Esc closes the window without also resuming play and no key stays stuck afterwards.
- **PixiJS was not needed.** Canvas 2D draws a frame in well under a millisecond, so a WebGL renderer would add weight without a visible gain.

### Line-clear effects

Clears are meant to feel heavy, borrowing hit-stop from action games: on contact everything freezes for a moment while the board shakes, then the effect follows through. A freeze on every hit turns into stutter if it is long, so its length grows with the size of the clear and shrinks at higher levels (see [Rules](#rules)).

- **The pause is a game rule, the look is not.** The engine holds the full rows on the board for the line-clear pause (`GameState.lineClear`); the renderer decides what they look like meanwhile. Settings never change the timing.
- **Effects are pure functions returning draw commands** (`LineClearEffect` in `graphics/effects/`): given the moment of a clear (`LineClearScene`: the rows, the power, the progress through the pause, a seed), an effect returns sprites and rectangles in well coordinates, and `drawCommands` puts them on the canvas. Effects are unit-tested without a canvas, and fades use a 4×4 ordered dither instead of transparency, in keeping with the art.
- **Nothing outlasts the pause.** Every effect works in progress (0 to 1), not milliseconds, so it shortens with the pause, and it draws nothing from 90% on. Effects are built with `defineLineClearEffect`, which applies that cut-off and crops everything to the well, so each effect describes only its own look and motion; a shared test still holds every effect in the pool to the rule. Only one clear can exist at a time, so effects never overlap.
- **Three phases.** Impact (0–30%): the hit-stop, the contact frame held while the board shakes sideways with a dying amplitude. Follow-through (30–90%): the effect plays out and fades. Settle (90–100%): the rows above slide down into the gap, ending exactly where the engine puts them.
- **Power is the number of lines.** It scales each effect's size and particle count, the shake (none for singles and doubles, 1 then 2 art pixels) and adds a two-frame white flash of the whole well for a Tetris.
- **A random pool.** Each clear picks one of eight effects from its seed: katana slash, dust, light burst, center wipe, shatter, smoke puff, orb burst and flame burst. The Simple setting, the default for players who prefer reduced motion, always plays a quiet dither fade with no shake or flash. Turning only Flashes off keeps the other effects: those that light up on impact hold their blocks still until it is over, and light burst, which is all light, is left out. A test measures the brightness of every effect. The dev server shows every effect at every power and level at `/gallery/effects/`, with slow motion, and can freeze one frame for screenshots.

### Rules

- **7-bag randomizer**: each bag of seven contains every piece once, preventing long droughts and floods.
- **Super Rotation System (SRS)** with the standard JLSTZ and I wall-kick tables.
- **Lock delay** 500 ms with up to 15 move/rotate resets (the Guideline's "extended placement").
- **Hold**: one slot. Holding sets the falling piece aside and brings back the held one (or the next piece, the first time) at the top in spawn orientation. Allowed once per piece, until it locks; the Hold box grays out meanwhile. A held piece that cannot spawn is a block out.
- **Line-clear pause**: full rows stay on the board for (120 + 70 × lines) × max(0.6, 1 − 0.025 × (level − 1)) ms before they collapse and the next piece spawns: 190 ms for a single and 400 ms for a Tetris at level 1, down to 114 and 240 ms from level 17. Points, lines and level count on contact. Moves, rotations, drops and holds are ignored meanwhile; a held direction keeps its auto-shift charge, and a finger dragged sideways and still down moves the next piece to where it is, so both carry into the next piece.
- **Scoring**: 100 / 300 / 500 / 800 × level for 1–4 lines; soft drop +1 per row, hard drop +2 per row; level up every 10 lines; Guideline gravity curve.

### Handling (held keys)

| Held key          | Behavior                                                                                       | Default               | Lives in               |
| ----------------- | ---------------------------------------------------------------------------------------------- | --------------------- | ---------------------- |
| Left / right      | Delayed auto shift (DAS) then auto repeat rate (ARR); the most recently pressed direction wins | DAS 167 ms, ARR 33 ms | `KeyboardInputSource`  |
| Soft drop         | Gravity runs `softDropFactor` times faster while held; lock delay still applies on landing     | 20×                   | engine (`SetSoftDrop`) |
| Rotate, hard drop | No repeat; each needs a fresh press                                                            | —                     | `KeyboardInputSource`  |

Keys follow the Guideline defaults (arrows, Space, Z / X rotate, C / Shift hold) with WASD and Q as alternates. Ctrl is left out of rotation because browsers reserve Ctrl shortcuts (Ctrl+W closes the tab).

Enter and Space also press buttons, so they belong to a button the player reached with Tab (that is how settings opens without a mouse) until the next game key or click. A button that merely kept the focus after a click never swallows a hard drop.

### Touch

Modeled on the swipe controls of the official Tetris mobile app. Each finger is tracked on its own, so one can drag while another taps.

Touch and pen work anywhere on the game screen, not just the board, so a finger that misses the board still plays; only presses on buttons (Hold, Pause, Start) are left to the button. The mouse only works on the board, so clicking around a desktop page does nothing.

| Gesture                    | Behavior                                                                                   | Threshold                                 |
| -------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------- |
| Drag sideways              | One move per board column the finger travels, so the piece follows the finger              | One column, measured from the canvas      |
| Drag down                  | Soft drop while the finger stays at least a column below where it landed                   | One column                                |
| Hold still                 | Soft drop until the finger lifts; dragging sideways still steers                           | Stays within 16 px for 400 ms             |
| Flick down / up            | Hard drop / hold, judged on the last 100 ms only, so a slow drag that stops is not a flick | ≥ 0.6 px/ms over ≥ 24 px, mostly vertical |
| Tap right / left of center | Rotate clockwise / counter-clockwise, split at the board's center line                     | Moves ≤ 16 px and lifts within 400 ms     |

**Flick lock.** No finger swipes straight down, and a flick's sideways drift used to shift the piece a column or two just before the hard drop. Once a finger moves down at half flick speed (≥ 0.3 px/ms over the last 100 ms, at least 24 px and mostly vertical), it stops moving the piece sideways until it lifts. Slow soft-drop drags stay under that speed, so they can still steer.

A still finger is a tap until 400 ms and a soft drop after, one threshold so a press is never both. It matches Android's long-press timeout.

DAS/ARR are input-device timing, so they live in the input layer. Gravity is a game rule, so soft drop is an engine action.
