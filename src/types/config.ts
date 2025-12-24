import { TowerType, EnemyType } from './core.js';

// Tower configuration interface
export interface TowerStats {
  damage: number;
  range: number;
  attackSpeed: number; // attacks per second
  cost: number;
  maxShots: number; // Maximum shots before tower expires
}

export interface TowerConfig {
  [TowerType.LIGHT]: TowerStats;
  [TowerType.MEDIUM]: TowerStats;
  [TowerType.HEAVY]: TowerStats;
}

// Enemy configuration interface
export interface EnemyStats {
  health: number;
  speed: number;
  goldReward: number;
}

export interface EnemyConfig {
  [EnemyType.SCOUT]: EnemyStats;
  [EnemyType.SOLDIER]: EnemyStats;
  [EnemyType.TANK]: EnemyStats;
}

// Wave configuration interface
export interface WaveEnemyGroup {
  type: EnemyType;
  count: number;
  spawnDelay: number; // seconds between spawns
}

export interface WaveConfig {
  waveNumber: number;
  enemies: WaveEnemyGroup[];
  totalEnemies: number;
}