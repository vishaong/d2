// Core position and coordinate types
export interface Position {
  x: number;
  y: number;
}

export interface GridCoordinate {
  row: number;
  col: number;
}

// Game enums
export enum TowerType {
  LIGHT = 'light',    // Fast, low damage
  MEDIUM = 'medium',  // Balanced stats
  HEAVY = 'heavy'     // Slow, high damage
}

export enum EnemyType {
  SCOUT = 'scout',    // Fast, low health
  SOLDIER = 'soldier', // Balanced stats
  TANK = 'tank'       // Slow, high health
}

export enum GameStatus {
  MENU = 'menu',
  PLAYING = 'playing',
  PAUSED = 'paused',
  GAME_OVER = 'game_over',
  VICTORY = 'victory'
}

export enum TileType {
  BUILDABLE = 'buildable',
  PATH = 'path',
  SPAWN = 'spawn',
  GOAL = 'goal',
  OBSTACLE = 'obstacle'
}

// Status effects for future extensibility
export interface StatusEffect {
  type: string;
  duration: number;
  value: number;
}