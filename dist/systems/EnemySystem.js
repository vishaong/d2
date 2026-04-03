import { EnemyType } from '../types/core.js';
import { ENEMY_SPEED_SCALE, ENEMY_PATH_THRESHOLD } from '../constants.js';
export const ENEMY_CONFIG = {
    [EnemyType.SCOUT]: { health: 50, speed: 1.5, goldReward: 10 },
    [EnemyType.SOLDIER]: { health: 100, speed: 1.0, goldReward: 20 },
    [EnemyType.TANK]: { health: 300, speed: 0.5, goldReward: 50 },
};
export class EnemySystem {
    constructor() {
        this.enemies = new Map();
        this.nextEnemyId = 1;
    }
    spawnEnemy(enemyType, map) {
        const stats = ENEMY_CONFIG[enemyType];
        const enemy = {
            id: `enemy_${this.nextEnemyId++}`,
            type: enemyType,
            position: { ...map.spawnPoint },
            health: stats.health,
            maxHealth: stats.health,
            speed: stats.speed,
            goldReward: stats.goldReward,
            pathIndex: 0,
            statusEffects: [],
        };
        this.enemies.set(enemy.id, enemy);
        return enemy;
    }
    /**
     * Move all enemies along the path.
     * Returns enemies that reached the goal (caller handles life loss).
     */
    updateEnemies(map, deltaTime) {
        const reachedGoal = [];
        for (const enemy of this.enemies.values()) {
            if (this.updateEnemyMovement(enemy, map, deltaTime)) {
                reachedGoal.push(enemy);
            }
        }
        for (const enemy of reachedGoal) {
            this.enemies.delete(enemy.id);
        }
        return reachedGoal;
    }
    updateEnemyMovement(enemy, map, deltaTime) {
        if (enemy.pathIndex >= map.path.length - 1)
            return true;
        const target = map.path[enemy.pathIndex + 1];
        if (!target)
            return true;
        const dx = target.x - enemy.position.x;
        const dy = target.y - enemy.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < ENEMY_PATH_THRESHOLD) {
            enemy.pathIndex++;
            enemy.position = { ...target };
            return enemy.pathIndex >= map.path.length - 1;
        }
        const move = enemy.speed * deltaTime * ENEMY_SPEED_SCALE;
        enemy.position.x += (dx / distance) * move;
        enemy.position.y += (dy / distance) * move;
        return false;
    }
    /**
     * Remove a defeated enemy and return its gold reward.
     * Gold is NOT added to gameState here — caller (main loop) owns that.
     */
    defeatEnemy(enemyId) {
        const enemy = this.enemies.get(enemyId);
        if (!enemy)
            return 0;
        this.enemies.delete(enemyId);
        return enemy.goldReward;
    }
    /** Remove dead enemies (health ≤ 0) and return total gold reward. */
    cleanupDeadEnemies() {
        let totalGold = 0;
        const ids = [];
        for (const [id, enemy] of this.enemies) {
            if (enemy.health <= 0) {
                totalGold += enemy.goldReward;
                ids.push(id);
                this.enemies.delete(id);
            }
        }
        return { ids, totalGold };
    }
    removeEnemy(enemyId) {
        const enemy = this.enemies.get(enemyId);
        if (enemy)
            this.enemies.delete(enemyId);
        return enemy;
    }
    getAllEnemies() { return Array.from(this.enemies.values()); }
    getEnemy(enemyId) { return this.enemies.get(enemyId); }
    getEnemyCount() { return this.enemies.size; }
    hasEnemy(enemyId) { return this.enemies.has(enemyId); }
    getEnemiesInRange(position, range) {
        return this.getAllEnemies().filter(e => {
            const dx = e.position.x - position.x;
            const dy = e.position.y - position.y;
            return Math.sqrt(dx * dx + dy * dy) <= range;
        });
    }
    clear() {
        this.enemies.clear();
        this.nextEnemyId = 1;
    }
}
//# sourceMappingURL=EnemySystem.js.map