import { Enemy, Map as GameMap } from '../types/entities.js';
import { EnemyType, Position } from '../types/core.js';
import { EnemyConfig } from '../types/config.js';
export declare const ENEMY_CONFIG: EnemyConfig;
export declare class EnemySystem {
    private enemies;
    private nextEnemyId;
    spawnEnemy(enemyType: EnemyType, map: GameMap): Enemy;
    /**
     * Move all enemies along the path.
     * Returns enemies that reached the goal (caller handles life loss).
     */
    updateEnemies(map: GameMap, deltaTime: number): Enemy[];
    private updateEnemyMovement;
    /**
     * Remove a defeated enemy and return its gold reward.
     * Gold is NOT added to gameState here — caller (main loop) owns that.
     */
    defeatEnemy(enemyId: string): number;
    /** Remove dead enemies (health ≤ 0) and return total gold reward. */
    cleanupDeadEnemies(): {
        ids: string[];
        totalGold: number;
    };
    removeEnemy(enemyId: string): Enemy | undefined;
    getAllEnemies(): Enemy[];
    getEnemy(enemyId: string): Enemy | undefined;
    getEnemyCount(): number;
    hasEnemy(enemyId: string): boolean;
    getEnemiesInRange(position: Position, range: number): Enemy[];
    clear(): void;
}
//# sourceMappingURL=EnemySystem.d.ts.map