# tetris-fun

Just a fun little Tetris game, playable in the browser on desktop and mobile.

Built with React 19, Vite 8 and strict TypeScript, with a pure, fully unit-tested game engine.

## Controls

The Tetris Guideline defaults, with WASD and Q as alternates. Touch follows the swipe controls of the official mobile app.

| Action                   | Keyboard  | Touch                           |
| ------------------------ | --------- | ------------------------------- |
| Move left / right        | ← → / A D | Drag sideways                   |
| Soft drop                | ↓ / S     | Drag down and hold              |
| Hard drop                | Space     | Flick down                      |
| Rotate clockwise         | ↑ X / W   | Tap the right half of the board |
| Rotate counter-clockwise | Z / Q     | Tap the left half of the board  |
| Hold                     | C / Shift | Flick up, or tap the Hold box   |
| Pause                    | Esc / P   | Pause button                    |

## Getting started

Requires Node 26 (see `.nvmrc`).

```sh
npm install
npm run dev          # http://localhost:5173
npm run dev -- --host  # also reachable from a phone on the same network
npm run check        # lint, format, typecheck, test, build
```

## Docs

- [Architecture and decisions](docs/ARCHITECTURE.md), with a visual overview in [docs/architecture.html](docs/architecture.html) (open it in a browser)
- [Roadmap](docs/ROADMAP.md)
