import { Projectile, Enemy, Map as GameMap } from '../types/entities.js';
import { Position } from '../types/core.js';
export declare class ProjectileSystem {
    private projectiles;
    createProjectile(projectile: Projectile): void;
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
    updateProjectiles(enemies: Enemy[], deltaTime: number, gameMap?: GameMap): Projectile[];
    private moveTowardsTarget;
    private hitsObstacle;
    removeProjectile(id: string): Projectile | undefined;
    getAllProjectiles(): Projectile[];
    getProjectile(id: string): Projectile | undefined;
    getProjectileCount(): number;
    hasProjectile(id: string): boolean;
    checkCollision(projectile: Projectile, enemy: Enemy): boolean;
    getProjectilesInRange(position: Position, range: number): Projectile[];
    clear(): void;
}
//# sourceMappingURL=ProjectileSystem.d.ts.map