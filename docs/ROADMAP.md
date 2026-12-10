# Roadmap

Future requirements, roughly in priority order. Check this list before adding scope; move items into a PR when they're picked up.

## Visuals

- **Line-clear and lock animations** in the pixel-art style, drawn from sprites in `src/graphics/`.
- **Juice effects driven by game events** (the engine already emits `WallKick`, `HardDrop`, `LinesCleared`, `PieceLocked`):
  - a subtle 2–3 px, ~80 ms nudge in the kick direction on wall kicks
  - board bounce on hard drop, flash on line clears
  - every effect behind a settings toggle, and disabled under `prefers-reduced-motion`

## Gameplay

- T-spin detection, combos and back-to-back bonuses.
- Lock delay that shrinks at higher levels.
- Handling settings panel (DAS / ARR / soft drop factor), saved to `localStorage`.
- 180° rotation with SRS+ kicks, as in TETR.IO. Not in the Guideline; its usual key (A) is taken by WASD, so it needs a free key such as E.

## Mobile

- Touch sensitivity setting (drag step and flick speed), saved to `localStorage`.

## Audio

- Music and sound effects.

## Platform

- Online leaderboard: a small backend (Firebase or AWS) plus TanStack Query on the client for the server-owned data.
- Playwright end-to-end smoke test in CI.
