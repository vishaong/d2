# Wave System Usage Example

This document shows how to use the WaveSystem with the GameEngine.

## Basic Usage

```typescript
import { GameEngine } from './src/systems/GameEngine.js';

// Create game engine with canvas
const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const gameEngine = new GameEngine(canvas);

// Get wave system instance
const waveSystem = gameEngine.getWaveSystem();

// Start the first wave
gameEngine.startNextWave();

// Check wave information
const waveInfo = gameEngine.getCurrentWaveInfo();
console.log(`Current wave: ${waveInfo.currentWave}`);
console.log(`Wave difficulty: ${waveInfo.difficulty}`);
console.log(`Is active: ${waveInfo.isActive}`);

// Get wave configuration
const wave1Config = waveSystem.getWaveConfig(1);
console.log('Wave 1 enemies:', wave1Config?.enemies);

// Compare wave difficulties
const comparison = waveSystem.compareWaveDifficulty(1, 5);
console.log(`Difficulty increase: ${comparison.percentageIncrease}%`);
```

## Wave Progression Features

### Predefined Waves (1-5)
- Wave 1: 3 scouts (easy start)
- Wave 2: 5 scouts (more enemies)
- Wave 3: 4 scouts + 3 soldiers (mixed types)
- Wave 4: 4 scouts + 3 soldiers + 1 tank (first tank)
- Wave 5: 6 scouts + 4 soldiers + 2 tanks (increased difficulty)

### Dynamic Wave Generation (6+)
- Progressive difficulty scaling every 5 waves
- Enemy type ratios change based on wave number
- Spawn rates increase with wave progression
- Tank introduction starts at wave 4

### Difficulty Progression
- Each wave has higher difficulty than the previous
- Difficulty calculated based on enemy types, counts, and spawn rates
- Validation methods ensure proper progression
- Detailed progression information available

## Integration with Game Loop

```typescript
// In your game loop update method
const deltaTime = 0.016; // 60 FPS
const currentTime = performance.now() / 1000;

// Update wave system (handles enemy spawning)
waveSystem.update(deltaTime, currentTime, map, gameState);

// Check if wave is complete
const progress = waveSystem.getCurrentWaveProgress();
if (progress && progress.isComplete) {
  // Wave finished, player can start next wave
  console.log('Wave complete! Ready for next wave.');
}
```