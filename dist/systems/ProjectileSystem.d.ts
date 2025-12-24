import { Projectile, Enemy, GameState, Map as GameMap } from '../types/entities.js';
import { Position } from '../types/core.js';
export declare class ProjectileSystem {
    private projectiles;
    /**
     * Creates a new projectile and adds it to the system
     * @param projectile Projectile to add
     */
    createProjectile(projectile: Projectile): void;
    /**
     * Updates all projectiles, handling movement and collision detection
     * @param enemies Array of current enemies
     * @param deltaTime Time elapsed since last update in seconds
     * @param gameState Current game state (for gold rewards)
     * @param gameMap Current game map (for obstacle collision detection)
     * @returns Array of projectiles that hit targets or expired
     */
    updateProjectiles(enemies: Enemy[], deltaTime: number, gameState: GameState, gameMap?: GameMap): Projectile[];
    /**
     * Updates movement for a single projectile
     * @param projectile Projectile to update
     * @param deltaTime Time elapsed in seconds
     * @returns true if projectile hit target, false otherwise
     */
    private updateProjectileMovement;
    /**
     * Applies damage from a projectile to its target
     * @param projectile Projectile that hit
     * @param gameState Current game state (for gold rewards)
     */
    private applyProjectileDamage;
    /**
     * Checks if a projectile collides with any obstacles on the map
     * @param projectile Projectile to check
     * @param gameMap Current game map
     * @returns true if collision detected, false otherwise
     */
    private checkObstacleCollision;
    /**
     * Convert world position to grid coordinate
     * @param position World position
     * @param gameMap Current game map
     * @returns Grid coordinate
     */
    private positionToGrid;
    /**
     * Checks collision between a projectile and an enemy
     * @param projectile Projectile to check
     * @param enemy Enemy to check
     * @returns true if collision detected, false otherwise
     */
    checkCollision(projectile: Projectile, enemy: Enemy): boolean;
    /**
     * Removes a projectile from the system
     * @param projectileId ID of the projectile to remove
     * @returns The removed projectile if found, undefined otherwise
     */
    removeProjectile(projectileId: string): Projectile | undefined;
    /**
     * Gets all projectiles in the system
     * @returns Array of all projectiles
     */
    getAllProjectiles(): Projectile[];
    /**
     * Gets a projectile by ID
     * @param projectileId ID of the projectile
     * @returns The projectile if found, undefined otherwise
     */
    getProjectile(projectileId: string): Projectile | undefined;
    /**
     * Gets the count of projectiles currently in the system
     * @returns Number of active projectiles
     */
    getProjectileCount(): number;
    /**
     * Gets projectiles within a certain range of a position
     * @param position Position to check from
     * @param range Range to check within
     * @returns Array of projectiles within range
     */
    getProjectilesInRange(position: Position, range: number): Projectile[];
    /**
     * Checks if a projectile exists in the system
     * @param projectileId ID of the projectile to check
     * @returns true if projectile exists, false otherwise
     */
    hasProjectile(projectileId: string): boolean;
    /**
     * Calculates distance between two positions
     * @param pos1 First position
     * @param pos2 Second position
     * @returns Distance between positions
     */
    private calculateDistance;
    /**
     * Clears all projectiles from the system
     */
    clear(): void;
}
//# sourceMappingURL=ProjectileSystem.d.ts.map