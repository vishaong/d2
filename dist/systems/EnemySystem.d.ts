import { Enemy, GameState, Map as GameMap } from '../types/entities.js';
import { EnemyType, Position } from '../types/core.js';
import { EnemyConfig } from '../types/config.js';
export declare const ENEMY_CONFIG: EnemyConfig;
export declare class EnemySystem {
    private enemies;
    private nextEnemyId;
    /**
     * Spawns an enemy of the specified type at the spawn point
     * @param enemyType The type of enemy to spawn
     * @param map Current map (for spawn point location)
     * @returns The created enemy
     */
    spawnEnemy(enemyType: EnemyType, map: GameMap): Enemy;
    /**
     * Updates all enemies, handling movement along the path
     * @param map Current map (for path information)
     * @param deltaTime Time elapsed since last update in seconds
     * @param gameState Current game state (for life reduction)
     * @returns Array of enemies that reached the goal
     */
    updateEnemies(map: GameMap, deltaTime: number, gameState: GameState): Enemy[];
    /**
     * Updates movement for a single enemy
     * @param enemy Enemy to update
     * @param map Current map
     * @param deltaTime Time elapsed in seconds
     * @returns true if enemy reached the goal, false otherwise
     */
    private updateEnemyMovement;
    /**
     * Checks if an enemy has reached the goal position
     * @param enemy Enemy to check
     * @param map Current map
     * @returns true if enemy is at or very close to goal, false otherwise
     */
    private hasReachedGoal;
    /**
     * Applies damage to an enemy and handles defeat mechanics
     * @param enemyId ID of the enemy to damage
     * @param damage Amount of damage to apply
     * @param gameState Current game state (for gold rewards)
     * @returns Object containing defeat status and gold reward
     */
    applyDamage(enemyId: string, damage: number, gameState: GameState): {
        wasKilled: boolean;
        goldReward: number;
    };
    /**
     * Handles enemy defeat without external damage (for direct removal)
     * @param enemyId ID of the enemy to defeat
     * @param gameState Current game state (for gold rewards)
     * @returns Gold reward amount if enemy existed, 0 otherwise
     */
    defeatEnemy(enemyId: string, gameState: GameState): number;
    /**
     * Removes an enemy from the system
     * @param enemyId ID of the enemy to remove
     * @returns The removed enemy if found, undefined otherwise
     */
    removeEnemy(enemyId: string): Enemy | undefined;
    /**
     * Gets all enemies in the system
     * @returns Array of all enemies
     */
    getAllEnemies(): Enemy[];
    /**
     * Gets an enemy by ID
     * @param enemyId ID of the enemy
     * @returns The enemy if found, undefined otherwise
     */
    getEnemy(enemyId: string): Enemy | undefined;
    /**
     * Gets enemies within a certain range of a position
     * @param position Position to check from
     * @param range Range to check within
     * @returns Array of enemies within range
     */
    getEnemiesInRange(position: Position, range: number): Enemy[];
    /**
     * Gets the count of enemies currently in the system
     * @returns Number of active enemies
     */
    getEnemyCount(): number;
    /**
     * Gets enemies that are dead (health <= 0) but still in system
     * @returns Array of dead enemies
     */
    getDeadEnemies(): Enemy[];
    /**
     * Removes all dead enemies from the system and awards gold
     * @param gameState Current game state (for gold rewards)
     * @returns Total gold awarded from removed enemies
     */
    cleanupDeadEnemies(gameState: GameState): number;
    /**
     * Checks if an enemy exists in the system
     * @param enemyId ID of the enemy to check
     * @returns true if enemy exists, false otherwise
     */
    hasEnemy(enemyId: string): boolean;
    /**
     * Calculates distance between two positions
     * @param pos1 First position
     * @param pos2 Second position
     * @returns Distance between positions
     */
    private calculateDistance;
    /**
     * Clears all enemies from the system
     */
    clear(): void;
}
//# sourceMappingURL=EnemySystem.d.ts.map