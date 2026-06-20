# Neon Rooftop Runner

Neon Rooftop Runner is a browser parkour game built with Phaser, TypeScript, and Vite. Run across neon rooftops, jump gaps, slide under hazards, collect energy, and push for a new best score.

## Features

- Fast side-scrolling rooftop runner gameplay.
- Procedurally generated platforms, gaps, collectibles, and obstacles.
- Keyboard and touch controls for desktop and mobile play.
- Responsive Phaser canvas with arcade physics.
- Local best-score saving through browser storage.
- Neon city visuals with generated in-game textures and a custom background asset.

## Controls

- `Space`, `W`, or `Arrow Up`: jump.
- `Shift`, `S`, or `Arrow Down`: slide.
- `P`: pause or resume.
- `R`: restart after a run.
- Touch devices show on-screen jump, slide, and pause buttons.

## Requirements

- Node.js 18 or newer.
- npm.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
src/
  assets/              Static art assets.
  scenes/              Phaser scenes for boot, menu, gameplay, and game over.
  main.ts              Phaser game configuration and startup.
  style.css            Page and game container styling.
```

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
