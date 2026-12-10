# tetris-fun

Just a fun little Tetris game, playable in the browser on desktop and mobile.

Built with React 19, Vite 8 and strict TypeScript, with a pure, fully unit-tested game engine.

## Controls

| Action                   | Keyboard  | Touch                             |
| ------------------------ | --------- | --------------------------------- |
| Move left / right        | ← → / A D | Tap the left / right of the board |
| Soft drop                | ↓ / S     | —                                 |
| Hard drop                | Space     | Swipe down                        |
| Rotate clockwise         | ↑ / W     | Tap the top of the board          |
| Rotate counter-clockwise | Z / Q     | Tap the bottom of the board       |
| Pause                    | Esc / P   | Pause button                      |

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
