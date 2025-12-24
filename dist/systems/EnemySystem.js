import { EnemyType } from '../types/core.js';
// Enemy configuration with stats for each enemy type
export const ENEMY_CONFIG = {
    [EnemyType.SCOUT]: {
        health: 50,
        speed: 1.5,
        goldReward: 10
    },
    [EnemyType.SOLDIER]: {
        health: 100,
        speed: 1.0,
        goldReward: 20
    },
    [EnemyType.TANK]: {
        health: 300,
        speed: 0.5,
        goldReward: 50
    }
};
export class EnemySystem {
    constructor() {
        this.enemies = new Map();
        this.nextEnemyId = 1;
    }
    /**
     * Spawns an enemy of the specified type at the spawn point
     * @param enemyType The type of enemy to spawn
     * @param map Current map (for spawn point location)
     * @returns The created enemy
     */
    spawnEnemy(enemyType, map) {
        const stats = ENEMY_CONFIG[enemyType];
        const enemy = {
            id: `enemy_${this.nextEnemyId++}`,
            type: enemyType,
            position: { ...map.spawnPoint }, // Start at spawn point
            health: stats.health,
            maxHealth: stats.health,
            speed: stats.speed,
            goldReward: stats.goldReward,
            pathIndex: 0, // Start at beginning of path
            statusEffects: []
        };
        console.log(`Spawned ${enemyType} at position:`, enemy.position, 'Path length:', map.path.length);
        this.enemies.set(enemy.id, enemy);
        return enemy;
    }
    /**
     * Updates all enemies, handling movement along the path
     * @param map Current map (for path information)
     * @param deltaTime Time elapsed since last update in seconds
     * @param gameState Current game state (for life reduction)
     * @returns Array of enemies that reached the goal
     */
    updateEnemies(map, deltaTime, gameState) {
        const enemiesReachedGoal = [];
        for (const enemy of this.enemies.values()) {
            const reachedGoal = this.updateEnemyMovement(enemy, map, deltaTime);
            if (reachedGoal) {
                enemiesReachedGoal.push(enemy);
                // Reduce player lives when enemy reaches goal
                gameState.lives = Math.max(0, gameState.lives - 1);
            }
        }
        // Remove enemies that reached the goal
        for (const enemy of enemiesReachedGoal) {
            this.removeEnemy(enemy.id);
        }
        return enemiesReachedGoal;
    }
    /**
     * Updates movement for a single enemy
     * @param enemy Enemy to update
     * @param map Current map
     * @param deltaTime Time elapsed in seconds
     * @returns true if enemy reached the goal, false otherwise
     */
    updateEnemyMovement(enemy, map, deltaTime) {
        // Check if enemy has reached the end of the path
        if (enemy.pathIndex >= map.path.length - 1) {
            return true; // Enemy reached goal
        }
        // Get current target position (next point on path)
        const targetPosition = map.path[enemy.pathIndex + 1];
        if (!targetPosition) {
            return true; // No more path points, consider reached goal
        }
        // Calculate movement towards target
        const dx = targetPosition.x - enemy.position.x;
        const dy = targetPosition.y - enemy.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        // If very close to target, move to next path point
        if (distance < 5) { // 5 pixel threshold
            enemy.pathIndex++;
            enemy.position = { ...targetPosition };
            // Check if this was the last point (goal reached)
            if (enemy.pathIndex >= map.path.length - 1) {
                return true;
            }
        }
        else {
            // Move towards target based on speed
            const moveDistance = enemy.speed * deltaTime * 100; // Convert speed to pixels per second
            const moveX = (dx / distance) * moveDistance;
            const moveY = (dy / distance) * moveDistance;
            enemy.position.x += moveX;
            enemy.position.y += moveY;
        }
        return false;
    }
    /**
     * Checks if an enemy has reached the goal position
     * @param enemy Enemy to check
     * @param map Current map
     * @returns true if enemy is at or very close to goal, false otherwise
     */
    hasReachedGoal(enemy, map) {
        const goalDistance = this.calculateDistance(enemy.position, map.goalPoint);
        return goalDistance < 10; // 10 pixel threshold for goal detection
    }
    /**
     * Applies damage to an enemy and handles defeat mechanics
     * @param enemyId ID of the enemy to damage
     * @param damage Amount of damage to apply
     * @param gameState Current game state (for gold rewards)
     * @returns Object containing defeat status and gold reward
     */
    applyDamage(enemyId, damage, gameState) {
        const enemy = this.enemies.get(enemyId);
        if (!enemy) {
            return { wasKilled: false, goldReward: 0 };
        }
        // Apply damage
        enemy.health = Math.max(0, enemy.health - damage);
        // Check if enemy was killed
        if (enemy.health <= 0) {
            const goldReward = enemy.goldReward;
            // Award gold to player
            gameState.gold += goldReward;
            // Remove enemy from system
            this.removeEnemy(enemyId);
            return { wasKilled: true, goldReward };
        }
        return { wasKilled: false, goldReward: 0 };
    }
    /**
     * Handles enemy defeat without external damage (for direct removal)
     * @param enemyId ID of the enemy to defeat
     * @param gameState Current game state (for gold rewards)
     * @returns Gold reward amount if enemy existed, 0 otherwise
     */
    defeatEnemy(enemyId, gameState) {
        const enemy = this.enemies.get(enemyId);
        if (!enemy) {
            return 0;
        }
        const goldReward = enemy.goldReward;
        // Award gold to player
        gameState.gold += goldReward;
        // Remove enemy from system
        this.removeEnemy(enemyId);
        return goldReward;
    }
    /**
     * Removes an enemy from the system
     * @param enemyId ID of the enemy to remove
     * @returns The removed enemy if found, undefined otherwise
     */
    removeEnemy(enemyId) {
        const enemy = this.enemies.get(enemyId);
        if (enemy) {
            this.enemies.delete(enemyId);
        }
        return enemy;
    }
    /**
     * Gets all enemies in the system
     * @returns Array of all enemies
     */
    getAllEnemies() {
        return Array.from(this.enemies.values());
    }
    /**
     * Gets an enemy by ID
     * @param enemyId ID of the enemy
     * @returns The enemy if found, undefined otherwise
     */
    getEnemy(enemyId) {
        return this.enemies.get(enemyId);
    }
    /**
     * Gets enemies within a certain range of a position
     * @param position Position to check from
     * @param range Range to check within
     * @returns Array of enemies within range
     */
    getEnemiesInRange(position, range) {
        return this.getAllEnemies().filter(enemy => {
            const distance = this.calculateDistance(position, enemy.position);
            return distance <= range;
        });
    }
    /**
     * Gets the count of enemies currently in the system
     * @returns Number of active enemies
     */
    getEnemyCount() {
        return this.enemies.size;
    }
    /**
     * Gets enemies that are dead (health <= 0) but still in system
     * @returns Array of dead enemies
     */
    getDeadEnemies() {
        return this.getAllEnemies().filter(enemy => enemy.health <= 0);
    }
    /**
     * Removes all dead enemies from the system and awards gold
     * @param gameState Current game state (for gold rewards)
     * @returns Total gold awarded from removed enemies
     */
    cleanupDeadEnemies(gameState) {
        const deadEnemies = this.getDeadEnemies();
        let totalGoldAwarded = 0;
        for (const enemy of deadEnemies) {
            totalGoldAwarded += enemy.goldReward;
            gameState.gold += enemy.goldReward;
            this.removeEnemy(enemy.id);
        }
        return totalGoldAwarded;
    }
    /**
     * Checks if an enemy exists in the system
     * @param enemyId ID of the enemy to check
     * @returns true if enemy exists, false otherwise
     */
    hasEnemy(enemyId) {
        return this.enemies.has(enemyId);
    }
    /**
     * Calculates distance between two positions
     * @param pos1 First position
     * @param pos2 Second position
     * @returns Distance between positions
     */
    calculateDistance(pos1, pos2) {
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    /**
     * Clears all enemies from the system
     */
    clear() {
        this.enemies.clear();
        this.nextEnemyId = 1;
    }
}
//# sourceMappingURL=EnemySystem.js.map