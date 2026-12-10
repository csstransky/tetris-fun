# Roadmap

Future requirements, roughly in priority order. Check this list before adding scope; move items into a PR when they're picked up.

## Visuals

- **Pixel-art pass** in a Shovel Knight style: sprite sheets, integer scaling, `imageSmoothingEnabled = false`. Consider a PixiJS renderer behind the existing `Renderer` interface.
- **Juice effects driven by game events** (the engine already emits `WallKick`, `HardDrop`, `LinesCleared`, `PieceLocked`):
  - a subtle 2–3 px, ~80 ms nudge in the kick direction on wall kicks
  - board bounce on hard drop, flash on line clears
  - every effect behind a settings toggle, and disabled under `prefers-reduced-motion`

## Gameplay

- Hold piece.
- T-spin detection, combos and back-to-back bonuses.
- Lock delay that shrinks at higher levels.
- Handling settings panel (DAS / ARR / soft drop factor), saved to `localStorage`.

## Mobile

- Press and hold the bottom zone to soft drop.

## Audio

- Music and sound effects.

## Platform

- Online leaderboard: a small backend (Firebase or AWS) plus TanStack Query on the client for the server-owned data.
- Playwright end-to-end smoke test in CI.
