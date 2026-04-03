import { TileType } from '../types/core.js';
import { PROJECTILE_COLLISION_RADIUS, TILE_WIDTH, TILE_HEIGHT } from '../constants.js';
export class ProjectileSystem {
    constructor() {
        this.projectiles = new Map();
    }
    createProjectile(projectile) {
        this.projectiles.set(projectile.id, projectile);
    }
    /**
     * Move all projectiles and detect collisions.
     *
     * Returns projectiles that hit a target (target.health already reduced).
     * Gold rewards are NOT applied here — caller owns resource management.
     *
     * Projectiles are also removed when:
     *  - their target no longer exists in the enemy list
     *  - they collide with an obstacle tile
     */
    updateProjectiles(enemies, deltaTime, gameMap) {
        const expired = [];
        for (const projectile of this.projectiles.values()) {
            // Drop projectile if target is gone
            if (!enemies.some(e => e.id === projectile.target.id)) {
                expired.push(projectile);
                continue;
            }
            // Obstacle collision check (before moving)
            if (gameMap && this.hitsObstacle(projectile.position, gameMap)) {
                expired.push(projectile);
                continue;
            }
            if (this.moveTowardsTarget(projectile, deltaTime)) {
                // Hit — apply damage directly to the target object
                projectile.target.health = Math.max(0, projectile.target.health - projectile.damage);
                expired.push(projectile);
            }
        }
        for (const p of expired)
            this.projectiles.delete(p.id);
        return expired;
    }
    moveTowardsTarget(projectile, deltaTime) {
        const { position: pos, target, speed } = projectile;
        const dx = target.position.x - pos.x;
        const dy = target.position.y - pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= PROJECTILE_COLLISION_RADIUS)
            return true;
        const move = speed * deltaTime;
        pos.x += (dx / dist) * move;
        pos.y += (dy / dist) * move;
        return false;
    }
    hitsObstacle(position, map) {
        const col = Math.floor(position.x / TILE_WIDTH);
        const row = Math.floor(position.y / TILE_HEIGHT);
        if (row < 0 || row >= map.height || col < 0 || col >= map.width)
            return false;
        return map.tiles[row]?.[col]?.type === TileType.OBSTACLE;
    }
    removeProjectile(id) {
        const p = this.projectiles.get(id);
        if (p)
            this.projectiles.delete(id);
        return p;
    }
    getAllProjectiles() { return Array.from(this.projectiles.values()); }
    getProjectile(id) { return this.projectiles.get(id); }
    getProjectileCount() { return this.projectiles.size; }
    hasProjectile(id) { return this.projectiles.has(id); }
    checkCollision(projectile, enemy) {
        const dx = projectile.position.x - enemy.position.x;
        const dy = projectile.position.y - enemy.position.y;
        return Math.sqrt(dx * dx + dy * dy) <= PROJECTILE_COLLISION_RADIUS;
    }
    getProjectilesInRange(position, range) {
        return this.getAllProjectiles().filter(p => {
            const dx = p.position.x - position.x;
            const dy = p.position.y - position.y;
            return Math.sqrt(dx * dx + dy * dy) <= range;
        });
    }
    clear() { this.projectiles.clear(); }
}
//# sourceMappingURL=ProjectileSystem.js.map