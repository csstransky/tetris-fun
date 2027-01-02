# tetris-fun

Just a fun little Tetris game, playable in the browser on desktop and mobile.

Built with React 19, Vite 8 and strict TypeScript, with a pure, fully unit-tested game engine.

**Play it:** https://tetris-fun-tau.vercel.app/

<p>
  <img src="docs/screenshots/playing.png" alt="Desktop: the board mid-game with score, next pieces and controls beside it" width="560">
  <img src="docs/screenshots/mobile-playing.png" alt="Phone: the board filling the screen under a compact score bar" width="190">
</p>

## Controls

The Tetris Guideline defaults, with WASD and Q as alternates. Touch follows the swipe controls of the official mobile app and works anywhere on the screen, not just on the board.

| Action                   | Keyboard      | Touch                                |
| ------------------------ | ------------- | ------------------------------------ |
| Move left / right        | ← → / A D     | Drag sideways                        |
| Soft drop                | ↓ / S         | Drag down, or hold a finger still    |
| Hard drop                | Space         | Flick down                           |
| Rotate clockwise         | ↑ X / W       | Tap right of the board's center line |
| Rotate counter-clockwise | Z / Q         | Tap left of the board's center line  |
| Hold                     | C / Shift     | Flick up, or tap the Hold box        |
| Pause                    | Esc / P       | Pause button                         |
| Settings                 | Wrench button | Wrench button                        |

## Getting started

Requires Node 26 (see `.nvmrc`).

```sh
npm install
npm run dev          # http://localhost:5173
npm run dev -- --host  # also reachable from a phone on the same network
npm run check        # lint, format, typecheck, test, build
```

With the dev server running, http://localhost:5173/gallery shows every sprite, line-clear effect and level theme in the game.

## Docs

- [Architecture and decisions](docs/ARCHITECTURE.md), with a visual overview in [docs/architecture.html](docs/architecture.html) (open it in a browser)
- [Roadmap](docs/ROADMAP.md)
