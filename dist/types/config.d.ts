import { TowerType, EnemyType } from './core.js';
export interface TowerStats {
    damage: number;
    range: number;
    attackSpeed: number;
    cost: number;
    maxShots: number;
}
export interface TowerConfig {
    [TowerType.LIGHT]: TowerStats;
    [TowerType.MEDIUM]: TowerStats;
    [TowerType.HEAVY]: TowerStats;
}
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
export interface WaveEnemyGroup {
    type: EnemyType;
    count: number;
    spawnDelay: number;
}
export interface WaveConfig {
    waveNumber: number;
    enemies: WaveEnemyGroup[];
    totalEnemies: number;
}
//# sourceMappingURL=config.d.ts.map