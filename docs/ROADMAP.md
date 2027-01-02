# Roadmap

Future requirements, roughly in priority order. Check this list before adding scope; move items into a PR when they're picked up.

## Visuals

- **Level themes**: every few levels, an NES-style palette swap of the block ramps and the forest moving through the times of day, with line-clear effects themed per level band instead of the random pool.
- **Lock animation** in the pixel-art style, drawn from sprites in `src/graphics/`.
- **Juice effects driven by game events** (the engine already emits `WallKick`, `HardDrop`, `PieceLocked`):
  - a subtle 2–3 px, ~80 ms nudge in the kick direction on wall kicks
  - board bounce on hard drop
  - each behind a switch in the settings window, and off under `prefers-reduced-motion`, like the line-clear shake and flash

## Gameplay

- T-spin detection, combos and back-to-back bonuses.
- Lock delay that shrinks at higher levels.
- Handling settings (DAS / ARR / soft drop factor) in the settings window, saved to `localStorage`.
- Input buffering during the line-clear pause: a rotation or hold pressed during it applies as the next piece spawns.
- 180° rotation with SRS+ kicks, as in TETR.IO. Not in the Guideline; its usual key (A) is taken by WASD, so it needs a free key such as E.

## Mobile

- Touch sensitivity setting (drag step and flick speed) in the settings window, saved to `localStorage`.

## Audio

- Music and sound effects.

## Platform

- Online leaderboard: a small backend (Firebase or AWS) plus TanStack Query on the client for the server-owned data.
- Playwright end-to-end smoke test in CI.
