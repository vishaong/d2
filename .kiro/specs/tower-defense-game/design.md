# Tower Defense Game Design Document

## Overview

The Tower Defense Game is a web-based real-time strategy game built using HTML5 Canvas and TypeScript. The system employs a modular architecture with clear separation between game logic, rendering, and user interface components. The game features a tile-based grid system for tower placement, a predetermined path system for enemy movement, and a wave-based progression system that provides escalating challenge.

The core gameplay loop consists of: map generation → tower placement → wave execution → resource management → progression to next wave. The system is designed to be extensible, allowing for future additions of new tower types, enemy varieties, and game mechanics.

## Architecture

### High-Level Architecture

The system follows a layered architecture pattern:

```
┌─────────────────────────────────────┐
│           UI Layer                  │
│  (Game Interface, Controls, HUD)    │
├─────────────────────────────────────┤
│         Game Logic Layer            │
│  (Game State, Rules, Mechanics)     │
├─────────────────────────────────────┤
│        Entity Management            │
│  (Towers, Enemies, Projectiles)    │
├─────────────────────────────────────┤
│         Core Systems                │
│  (Rendering, Input, Audio)          │
└─────────────────────────────────────┘
```

### Core Design Patterns

1. **Game Loop Pattern**: Separates update logic from rendering
2. **Component Pattern**: Modular entity composition
3. **Observer Pattern**: Event-driven communication between systems
4. **State Pattern**: Game state management (Menu, Playing, GameOver)
5. **Object Pool Pattern**: Efficient memory management for projectiles and enemies

## Components and Interfaces

### Core Game Engine

**GameEngine**
- Manages the main game loop (update/render cycle)
- Coordinates between all game systems
- Handles timing and frame rate management

**InputManager**
- Processes mouse clicks and keyboard input
- Translates screen coordinates to grid coordinates
- Manages UI interaction events

**Renderer**
- Handles all Canvas drawing operations
- Manages sprite rendering and animations
- Implements efficient dirty rectangle updates

### Game Systems

**MapSystem**
- Generates random maps with valid paths
- Manages grid-based tile system (15x10)
- Provides pathfinding and validation services
- Interface: `generateMap()`, `isValidPlacement()`, `getPath()`

**TowerSystem**
- Manages tower placement and removal
- Handles tower targeting and attack logic
- Processes tower upgrades and abilities
- Interface: `placeTower()`, `updateTowers()`, `getTowersInRange()`

**EnemySystem**
- Spawns enemies according to wave configuration
- Updates enemy movement along predetermined paths
- Manages enemy health and status effects
- Interface: `spawnEnemy()`, `updateEnemies()`, `removeEnemy()`

**ProjectileSystem**
- Creates and manages projectile entities
- Handles projectile-enemy collision detection
- Applies damage and visual effects
- Interface: `createProjectile()`, `updateProjectiles()`, `checkCollisions()`

**WaveSystem**
- Defines wave compositions and timing
- Controls enemy spawning schedules
- Manages wave progression and difficulty scaling
- Interface: `startWave()`, `getWaveConfig()`, `isWaveComplete()`

**ResourceSystem**
- Tracks player gold and lives
- Validates resource expenditures
- Handles resource rewards and penalties
- Interface: `spendGold()`, `addGold()`, `loseLife()`, `getResources()`

## Data Models

### Core Entities

**Position**
```typescript
interface Position {
  x: number;
  y: number;
}
```

**GridCoordinate**
```typescript
interface GridCoordinate {
  row: number;
  col: number;
}
```

**Tower**
```typescript
interface Tower {
  id: string;
  type: TowerType;
  position: GridCoordinate;
  level: number;
  damage: number;
  range: number;
  attackSpeed: number; // attacks per second
  cost: number;
  lastAttackTime: number;
  target?: Enemy;
}

enum TowerType {
  LIGHT = 'light',    // Fast, low damage
  MEDIUM = 'medium',  // Balanced stats
  HEAVY = 'heavy'     // Slow, high damage
}
```

**Enemy**
```typescript
interface Enemy {
  id: string;
  type: EnemyType;
  position: Position;
  health: number;
  maxHealth: number;
  speed: number;
  goldReward: number;
  pathIndex: number;
  statusEffects: StatusEffect[];
}

enum EnemyType {
  SCOUT = 'scout',    // Fast, low health
  SOLDIER = 'soldier', // Balanced stats
  TANK = 'tank'       // Slow, high health
}
```

**Projectile**
```typescript
interface Projectile {
  id: string;
  position: Position;
  target: Enemy;
  damage: number;
  speed: number;
  source: Tower;
}
```

**GameState**
```typescript
interface GameState {
  currentWave: number;
  gold: number;
  lives: number;
  gameStatus: GameStatus;
  selectedTowerType?: TowerType;
  isPaused: boolean;
}

enum GameStatus {
  MENU = 'menu',
  PLAYING = 'playing',
  PAUSED = 'paused',
  GAME_OVER = 'game_over',
  VICTORY = 'victory'
}
```

**Map**
```typescript
interface Map {
  width: number;
  height: number;
  tiles: Tile[][];
  path: Position[];
  spawnPoint: Position;
  goalPoint: Position;
}

interface Tile {
  type: TileType;
  isOccupied: boolean;
  tower?: Tower;
}

enum TileType {
  BUILDABLE = 'buildable',
  PATH = 'path',
  SPAWN = 'spawn',
  GOAL = 'goal'
}
```

### Configuration Data

**TowerConfig**
```typescript
interface TowerConfig {
  [TowerType.LIGHT]: {
    damage: 15;
    range: 3;
    attackSpeed: 2; // 2 attacks per second
    cost: 50;
  };
  [TowerType.MEDIUM]: {
    damage: 30;
    range: 3;
    attackSpeed: 1;
    cost: 100;
  };
  [TowerType.HEAVY]: {
    damage: 50;
    range: 3;
    attackSpeed: 0.5;
    cost: 150;
  };
}
```

**EnemyConfig**
```typescript
interface EnemyConfig {
  [EnemyType.SCOUT]: {
    health: 50;
    speed: 1.5;
    goldReward: 10;
  };
  [EnemyType.SOLDIER]: {
    health: 100;
    speed: 1.0;
    goldReward: 20;
  };
  [EnemyType.TANK]: {
    health: 300;
    speed: 0.5;
    goldReward: 50;
  };
}
```

**WaveConfig**
```typescript
interface WaveConfig {
  waveNumber: number;
  enemies: {
    type: EnemyType;
    count: number;
    spawnDelay: number; // seconds between spawns
  }[];
  totalEnemies: number;
}
```
## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated to eliminate redundancy:

- Properties 2.1 and 5.3 both test resource deduction during tower purchase - these can be combined into a comprehensive tower purchase property
- Properties 3.4 and 5.2 both test enemy defeat rewards - these can be combined into an enemy defeat property  
- Properties 4.3 and 5.4 both test life loss when enemies reach goal - these can be combined into a goal-reaching property

### Core Properties

**Property 1: Map generation creates valid layouts**
*For any* random seed, generating a map should produce exactly one spawn point, one goal point, and a valid path connecting them in a 15x10 grid
**Validates: Requirements 1.1, 1.2, 1.4**

**Property 2: Tower placement manages resources and state correctly**
*For any* valid grid position and tower type, placing a tower should deduct the correct cost from gold, mark the tile as occupied, and create the tower with proper stats
**Validates: Requirements 2.1, 2.3, 5.3**

**Property 3: Invalid tower placement is rejected**
*For any* invalid grid position (occupied, on path, or out of bounds), attempting to place a tower should be rejected and leave the game state unchanged
**Validates: Requirements 2.2**

**Property 4: Gold availability controls tower placement**
*For any* tower type and gold amount, tower placement should only be allowed when the player has sufficient gold to afford the tower cost
**Validates: Requirements 2.5**

**Property 5: Tower targeting selects closest enemy**
*For any* tower with multiple enemies in range, the tower should target the enemy that is closest to the goal point
**Validates: Requirements 3.1, 3.5**

**Property 6: Tower attacks deal correct damage**
*For any* tower attack on an enemy, the enemy's health should be reduced by exactly the tower's damage amount
**Validates: Requirements 3.2**

**Property 7: Enemy defeat awards resources**
*For any* enemy that reaches zero health, the enemy should be removed from the game and the player should receive gold equal to the enemy's reward value
**Validates: Requirements 3.4, 5.2**

**Property 8: Wave spawning follows configuration**
*For any* wave configuration, starting the wave should spawn enemies of the correct types and quantities at the designated spawn point
**Validates: Requirements 4.1, 6.2**

**Property 9: Enemy movement follows path and speed**
*For any* enemy on the map, the enemy should move along the predetermined path at its specified speed value
**Validates: Requirements 4.2**

**Property 10: Goal reaching reduces lives**
*For any* enemy that reaches the goal point, the player's lives should decrease by exactly one and the enemy should be removed
**Validates: Requirements 4.3, 5.4**

**Property 11: Enemy creation assigns correct stats**
*For any* enemy type, creating an enemy should assign the health, speed, and gold reward values specified in the enemy configuration
**Validates: Requirements 4.5**

**Property 12: Wave difficulty progression**
*For any* two consecutive waves, the later wave should have a higher difficulty metric (more enemies, stronger types, or both) than the earlier wave
**Validates: Requirements 6.3**

## Error Handling

### Input Validation
- **Invalid Grid Coordinates**: Reject placement attempts outside the 15x10 grid bounds
- **Occupied Tiles**: Prevent tower placement on tiles already containing towers
- **Path Tiles**: Block tower placement on path, spawn, and goal tiles
- **Insufficient Resources**: Disable actions when player lacks required gold

### Game State Errors
- **Missing Path**: Regenerate map if pathfinding fails to connect spawn to goal
- **Invalid Enemy Position**: Reset enemy to last valid path position if it moves off-path
- **Negative Resources**: Clamp gold and lives to minimum values of 0

### System Errors
- **Rendering Failures**: Gracefully handle Canvas context loss and reinitialize
- **Performance Issues**: Implement frame rate limiting and object pooling
- **Memory Leaks**: Properly dispose of removed entities and event listeners

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests** verify specific examples, edge cases, and error conditions
- **Property tests** verify universal properties that should hold across all inputs
- Together they provide comprehensive coverage: unit tests catch concrete bugs, property tests verify general correctness

### Unit Testing Requirements

Unit tests will cover:
- Specific examples that demonstrate correct behavior (e.g., placing a Light tower costs exactly 50 gold)
- Integration points between components (e.g., tower attacks triggering projectile creation)
- Edge cases and boundary conditions (e.g., enemy with 1 HP taking 50 damage)
- Error handling scenarios (e.g., attempting to place tower with 0 gold)

### Property-Based Testing Requirements

Property-based testing will use **fast-check** library for TypeScript/JavaScript. Each property-based test will:
- Run a minimum of 100 iterations to ensure thorough random testing
- Be tagged with comments explicitly referencing the correctness property from this design document
- Use the format: `**Feature: tower-defense-game, Property {number}: {property_text}**`
- Each correctness property will be implemented by a SINGLE property-based test

Example property test structure:
```typescript
// **Feature: tower-defense-game, Property 1: Map generation creates valid layouts**
fc.assert(fc.property(fc.integer(), (seed) => {
  const map = generateMap(seed);
  return hasOneSpawn(map) && hasOneGoal(map) && hasValidPath(map) && isCorrectSize(map);
}), { numRuns: 100 });
```

### Test Organization

Tests will be organized by system:
- `MapSystem.test.ts` - Map generation and pathfinding tests
- `TowerSystem.test.ts` - Tower placement, targeting, and attack tests  
- `EnemySystem.test.ts` - Enemy spawning, movement, and defeat tests
- `ResourceSystem.test.ts` - Gold and life management tests
- `WaveSystem.test.ts` - Wave progression and difficulty tests
- `GameEngine.test.ts` - Integration and game loop tests

Each test file will contain both unit tests and property-based tests for its respective system, with property tests clearly marked and linked to design document properties.