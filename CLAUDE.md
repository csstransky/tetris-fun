# CLAUDE.md

Guidance for AI assistants (and humans) working in this repository.

## Project

A browser Tetris game: React 19 + Vite 8 + TypeScript 6 (strict). Playable with keyboard (arrows / WASD) and touch.

- Architecture and the reasoning behind each decision: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Future requirements and ideas (check here before adding scope): [docs/ROADMAP.md](docs/ROADMAP.md)

## Commands

Node 26 (see `.nvmrc`).

| Command             | Purpose                                                  |
| ------------------- | -------------------------------------------------------- |
| `npm run dev`       | Dev server (`-- --host` to test on a phone over the LAN) |
| `npm run check`     | Everything CI runs: lint, format, typecheck, test, build |
| `npm test`          | Unit tests once (`npm run test:watch` while developing)  |
| `npm run lint`      | ESLint with `typescript-eslint` strict type-checked      |
| `npm run typecheck` | `tsc -b`                                                 |
| `npm run format`    | Prettier write                                           |

Run `npm run check` before every commit.

## Layering (enforced by ESLint: `LAYER_IMPORTS` in `eslint.config.js`)

```
components → hooks → runtime / input / render → graphics → engine
```

- `src/engine/` is **pure TypeScript game logic**. No React, no DOM, no `Date`/`performance`/`Math.random`, no imports from outside `engine/`. Time arrives through the `Tick` action and randomness through an injected seeded generator, so every behavior is deterministic and unit-testable.
- `src/runtime/` owns the game loop (`requestAnimationFrame`) and exposes the engine state as an external store.
- `src/input/` translates devices into `InputIntent`s. **Every input device must implement the `InputSource` interface** in `src/input/InputSource.ts`; the rest of the app only knows about `InputSource`.
- `src/graphics/` is **pure data describing how things look**: the palettes and every sprite, written as text pixel maps or, for scenery, small generators. No React, no DOM; it imports only `@/engine/index.ts` and itself. Line-clear effects live in `src/graphics/effects/`: pure functions that return draw commands, each built with `defineLineClearEffect`, which draws nothing from 90% of the pause on and crops everything to the well. `src/graphics/levels/` picks the look of a level from its number alone, in two lists that don't know about each other: `LINE_CLEAR_THEMES` (effect and palette) and `LEVEL_BACKGROUNDS`. Use `displayedLevel(state)`, not `state.level`, for anything drawn: a clear that levels up plays in the old level's look. Board colors come from the theme's `BlockArt` (`scene.art` in effects), never from a fixed palette. Change the art here; the dev server shows every sprite by name at `/gallery/sprites/`, plays every effect at `/gallery/effects/` and shows every level at `/gallery/themes/`.
- `src/render/` draws engine state. **Every renderer must implement `Renderer`** in `src/render/Renderer.ts`. It also bakes sprites into images and publishes the screen's colors (`installTheme`) and the level's background (`installBackground`) to CSS as custom properties, so stylesheets never hard-code colors. `drawCommands` puts the effects' draw commands on the canvas.
- `src/hooks/` and `src/components/` are the React layer. React renders the HUD and overlays only; the board is drawn to a canvas by the renderer, never through React state.
- `gallery/` (beside `src/`) holds pages for reviewing the art on the dev server: `/gallery/sprites/`, `/gallery/effects/` and `/gallery/themes/`, with a menu at `/gallery/` that picks up new folders automatically. Each folder is one whole page: `index.html`, the `main.tsx` it loads, and everything only that page uses. The gallery imports from `src/`, never the reverse. `vite build` bundles only the root `index.html`, so production leaves the gallery out. Every page, the game included, starts through `mountPage`.

## Conventions

- **No abbreviations in names.** `columnOffset`, `rowIndex`, `elapsedMilliseconds`, `rotationDirection` — not `dx`, `dir`, `cw`, `dt`. Well-known acronyms (`id`, `url`, `rgb`) are fine.
- **Constant objects instead of `enum`** (`erasableSyntaxOnly` forbids enums). Pattern:
  ```ts
  export const RotationDirection = {
    Clockwise: 'clockwise',
    CounterClockwise: 'counterClockwise',
  } as const;
  export type RotationDirection = (typeof RotationDirection)[keyof typeof RotationDirection];
  ```
- **Discriminated unions + exhaustive `switch`** for actions, events and intents (`switch-exhaustiveness-check` is on).
- **Engine state is immutable.** Return the same object when nothing changed (a no-op `Tick` must return the identical reference).
- **Selector rule for `useSyncExternalStore`:** selector hooks must return a primitive or a reference that already exists in state. Never build a new object or array inside a selector or `getSnapshot` — it causes an infinite render loop.
- **`const` arrow functions, never the `function` keyword:** `const repeatsAfter = (heldMilliseconds: number): number => { ... };`, components included. Class and object methods stay methods. ESLint enforces it.
- **Imports use the `@/` alias for `src/`** (`import { getCell } from '@/engine/index.ts'`) and `@gallery/` for `gallery/`, never relative paths. Code outside `engine/` imports from `@/engine/index.ts` only. ESLint enforces both.
- **No `useEffect` in components.** Derive the value while rendering or handle it in the event that caused it. To connect to an outside system, write a named hook in `src/hooks/`. ESLint enforces it.
- **No timers or animation frames** outside `src/runtime/` and `src/input/`. ESLint enforces it.
- **No inline lint suppressions:** `eslint-disable` comments have no effect. Fix the cause, or change the rule in `eslint.config.js`, where it gets reviewed.
- Grid reads go through `getCell()` in `engine/board.ts` (handles `noUncheckedIndexedAccess` in one place).
- **Comments:** document the contract in JSDoc on the declaration (behavior, units, edge cases, `@returns`, `@throws`, `@example`); add `@param` only when it says more than the name and type. `eslint-plugin-jsdoc` checks that tags match the code and rejects descriptions that only repeat the name. Avoid inline `//` comments: rename, extract a function or write a test instead. Keep one only for a fact the code cannot show, such as a browser quirk. Never write a comment justifying a workaround; fix the cause or add a lint rule. When code changes, update its comments in the same commit.
- Tests are colocated as `*.test.ts` next to the code they cover. `engine/gameInvariants.test.ts` plays random games and checks what must always hold; add to it when a new engine rule implies something that is always true.
- Commits: one per logical block, short plain-sentence messages.
