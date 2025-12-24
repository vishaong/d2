import { Projectile, Enemy, GameState } from '../types/entities.js';
import { Position } from '../types/core.js';

export class ProjectileSystem {
  private projectiles: Map<string, Projectile> = new Map<string, Projectile>();

  /**
   * Creates a new projectile and adds it to the system
   * @param projectile Projectile to add
   */
  createProjectile(projectile: Projectile): void {
    this.projectiles.set(projectile.id, projectile);
  }

  /**
   * Updates all projectiles, handling movement and collision detection
   * @param enemies Array of current enemies
   * @param deltaTime Time elapsed since last update in seconds
   * @param gameState Current game state (for gold rewards)
   * @returns Array of projectiles that hit targets or expired
   */
  updateProjectiles(enemies: Enemy[], deltaTime: number, gameState: GameState): Projectile[] {
    const expiredProjectiles: Projectile[] = [];

    for (const projectile of this.projectiles.values()) {
      // Check if target enemy still exists
      const targetExists = enemies.some(enemy => enemy.id === projectile.target.id);
      if (!targetExists) {
        // Target no longer exists, remove projectile
        expiredProjectiles.push(projectile);
        continue;
      }

      // Update projectile position towards target
      const hit = this.updateProjectileMovement(projectile, deltaTime);
      
      if (hit) {
        // Apply damage to target
        this.applyProjectileDamage(projectile, gameState);
        expiredProjectiles.push(projectile);
      }
    }

    // Remove expired projectiles
    for (const projectile of expiredProjectiles) {
      this.removeProjectile(projectile.id);
    }

    return expiredProjectiles;
  }

  /**
   * Updates movement for a single projectile
   * @param projectile Projectile to update
   * @param deltaTime Time elapsed in seconds
   * @returns true if projectile hit target, false otherwise
   */
  private updateProjectileMovement(projectile: Projectile, deltaTime: number): boolean {
    const target = projectile.target;
    
    // Calculate direction to target
    const dx = target.position.x - projectile.position.x;
    const dy = target.position.y - projectile.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Check if projectile has reached target (collision detection)
    const collisionRadius = 10; // 10 pixel collision radius
    if (distance <= collisionRadius) {
      return true; // Hit detected
    }

    // Move projectile towards target
    const moveDistance = projectile.speed * deltaTime;
    const moveX = (dx / distance) * moveDistance;
    const moveY = (dy / distance) * moveDistance;

    projectile.position.x += moveX;
    projectile.position.y += moveY;

    return false; // No hit yet
  }

  /**
   * Applies damage from a projectile to its target
   * @param projectile Projectile that hit
   * @param gameState Current game state (for gold rewards)
   */
  private applyProjectileDamage(projectile: Projectile, gameState: GameState): void {
    const target = projectile.target;
    
    // Apply damage to target
    target.health = Math.max(0, target.health - projectile.damage);
    
    // Check if enemy was killed and award gold
    if (target.health <= 0) {
      gameState.gold += target.goldReward;
    }
  }

  /**
   * Checks collision between a projectile and an enemy
   * @param projectile Projectile to check
   * @param enemy Enemy to check
   * @returns true if collision detected, false otherwise
   */
  checkCollision(projectile: Projectile, enemy: Enemy): boolean {
    const distance = this.calculateDistance(projectile.position, enemy.position);
    const collisionRadius = 10; // 10 pixel collision radius
    return distance <= collisionRadius;
  }

  /**
   * Removes a projectile from the system
   * @param projectileId ID of the projectile to remove
   * @returns The removed projectile if found, undefined otherwise
   */
  removeProjectile(projectileId: string): Projectile | undefined {
    const projectile = this.projectiles.get(projectileId);
    if (projectile) {
      this.projectiles.delete(projectileId);
    }
    return projectile;
  }

  /**
   * Gets all projectiles in the system
   * @returns Array of all projectiles
   */
  getAllProjectiles(): Projectile[] {
    return Array.from(this.projectiles.values());
  }

  /**
   * Gets a projectile by ID
   * @param projectileId ID of the projectile
   * @returns The projectile if found, undefined otherwise
   */
  getProjectile(projectileId: string): Projectile | undefined {
    return this.projectiles.get(projectileId);
  }

  /**
   * Gets the count of projectiles currently in the system
   * @returns Number of active projectiles
   */
  getProjectileCount(): number {
    return this.projectiles.size;
  }

  /**
   * Gets projectiles within a certain range of a position
   * @param position Position to check from
   * @param range Range to check within
   * @returns Array of projectiles within range
   */
  getProjectilesInRange(position: Position, range: number): Projectile[] {
    return this.getAllProjectiles().filter(projectile => {
      const distance = this.calculateDistance(position, projectile.position);
      return distance <= range;
    });
  }

  /**
   * Checks if a projectile exists in the system
   * @param projectileId ID of the projectile to check
   * @returns true if projectile exists, false otherwise
   */
  hasProjectile(projectileId: string): boolean {
    return this.projectiles.has(projectileId);
  }

  /**
   * Calculates distance between two positions
   * @param pos1 First position
   * @param pos2 Second position
   * @returns Distance between positions
   */
  private calculateDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Clears all projectiles from the system
   */
  clear(): void {
    this.projectiles.clear();
  }
}