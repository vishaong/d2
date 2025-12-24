import { Position, GridCoordinate, TowerType, EnemyType, StatusEffect, TileType, GameStatus } from './core.js';
export interface Tower {
    id: string;
    type: TowerType;
    position: GridCoordinate;
    level: number;
    damage: number;
    range: number;
    attackSpeed: number;
    cost: number;
    lastAttackTime: number;
    target?: Enemy;
    maxShots: number;
    shotsRemaining: number;
    barrelAngle: number;
}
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
export interface Projectile {
    id: string;
    position: Position;
    target: Enemy;
    damage: number;
    speed: number;
    source: Tower;
}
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
export interface GameState {
    currentWave: number;
    gold: number;
    lives: number;
    gameStatus: GameStatus;
    selectedTowerType?: TowerType;
    isPaused: boolean;
}
//# sourceMappingURL=entities.d.ts.map