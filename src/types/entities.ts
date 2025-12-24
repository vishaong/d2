import { Position, GridCoordinate, TowerType, EnemyType, StatusEffect, TileType, GameStatus } from './core.js';

// Tower entity interface
export interface Tower {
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
  // Durability system
  maxShots: number; // Maximum shots before tower expires
  shotsRemaining: number; // Current shots remaining
  // Cannon barrel direction for visual effects
  barrelAngle: number; // Angle in radians where the barrel is pointing
}

// Enemy entity interface
export interface Enemy {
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

// Projectile entity interface
export interface Projectile {
  id: string;
  position: Position;
  target: Enemy;
  damage: number;
  speed: number;
  source: Tower;
}

// Map and tile interfaces
export interface Tile {
  type: TileType;
  isOccupied: boolean;
  tower?: Tower;
}

export interface Map {
  width: number;
  height: number;
  tiles: Tile[][];
  path: Position[];
  spawnPoint: Position;
  goalPoint: Position;
}

// Game state interface
export interface GameState {
  currentWave: number;
  gold: number;
  lives: number;
  gameStatus: GameStatus;
  selectedTowerType?: TowerType;
  isPaused: boolean;
}