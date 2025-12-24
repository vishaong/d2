# Tower Defense Game

A web-based tower defense game built with TypeScript and HTML5 Canvas.

## Project Structure

```
├── src/
│   ├── systems/        # Game logic systems (MapSystem, TowerSystem, etc.)
│   ├── entities/       # Game entities (Tower, Enemy, Projectile classes)
│   ├── utils/          # Utility functions and helpers
│   ├── types/          # TypeScript interfaces and type definitions
│   └── main.ts         # Main entry point
├── dist/               # Compiled JavaScript output
├── index.html          # Game HTML page with Canvas
├── package.json        # Project dependencies and scripts
├── tsconfig.json       # TypeScript configuration
└── vitest.config.ts    # Testing configuration
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the project:
   ```bash
   npm run build
   ```

3. Serve the game locally:
   ```bash
   npm run serve
   ```

4. Open your browser to `http://localhost:8000`

## Development

- `npm run dev` - Build and watch for changes
- `npm run test` - Run tests once
- `npm run test:watch` - Run tests in watch mode

## Game Features

- 15x10 grid-based tower placement
- Three tower types: Light, Medium, Heavy
- Three enemy types: Scout, Soldier, Tank
- Wave-based progression system
- Resource management (gold and lives)
- Property-based testing for correctness validation