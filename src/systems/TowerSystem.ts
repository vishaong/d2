import { Tower, Enemy, GameState, Map as GameMap, Projectile } from '../types/entities.js';
import { TowerType, GridCoordinate, Position } from '../types/core.js';
import { TowerConfig } from '../types/config.js';

// Tower configuration with stats for each tower type
export const TOWER_CONFIG: TowerConfig = {
  [TowerType.LIGHT]: {
    damage: 15,
    range: 4, // Longest range - sniper role
    attackSpeed: 2, // 2 attacks per second
    cost: 50,
    maxShots: 300 // Light tower has most shots
  },
  [TowerType.MEDIUM]: {
    damage: 30,
    range: 3, // Medium range - balanced role
    attackSpeed: 1, // 1 attack per second
    cost: 100,
    maxShots: 200 // Medium tower has medium shots
  },
  [TowerType.HEAVY]: {
    damage: 60, // Increased damage to compensate for short range
    range: 2, // Shortest range - close combat role
    attackSpeed: 0.5, // 0.5 attacks per second
    cost: 150,
    maxShots: 100 // Heavy tower has least shots but highest damage
  }
};

export class TowerSystem {
  private towers: Map<string, Tower> = new Map<string, Tower>();
  private nextTowerId = 1;
  private tileSize: number = 40; // Default tile size, can be updated

  /**
   * Set the tile size for coordinate calculations
   */
  public setTileSize(tileSize: number): void {
    this.tileSize = tileSize;
  }

  /**
   * Attempts to place a tower at the specified grid coordinate
   * @param towerType The type of tower to place
   * @param position The grid coordinate where to place the tower
   * @param gameState Current game state (for gold validation)
   * @param map Current map (for placement validation)
   * @returns The created tower if successful, null if placement failed
   */
  placeTower(
    towerType: TowerType, 
    position: GridCoordinate, 
    gameState: GameState, 
    map: GameMap
  ): Tower | null {
    // Validate placement position
    if (!this.isValidPlacement(position, map)) {
      return null;
    }

    // Get tower stats and validate cost
    const stats = TOWER_CONFIG[towerType];
    if (gameState.gold < stats.cost) {
      return null;
    }

    // Create the tower
    const tower: Tower = {
      id: `tower_${this.nextTowerId++}`,
      type: towerType,
      position,
      level: 1,
      damage: stats.damage,
      range: stats.range,
      attackSpeed: stats.attackSpeed,
      cost: stats.cost,
      lastAttackTime: 0,
      maxShots: stats.maxShots,
      shotsRemaining: stats.maxShots,
      barrelAngle: 0 // Initialize barrel pointing right (0 radians)
    };

    // Add tower to system and mark tile as occupied
    this.towers.set(tower.id, tower);
    const tile = map.tiles[position.row]?.[position.col];
    if (tile) {
      tile.isOccupied = true;
      tile.tower = tower;
    }

    return tower;
  }

  /**
   * Validates if a tower can be placed at the given position
   * @param position Grid coordinate to validate
   * @param map Current map
   * @returns true if placement is valid, false otherwise
   */
  isValidPlacement(position: GridCoordinate, map: GameMap): boolean {
    // Check bounds
    if (position.row < 0 || position.row >= map.height || 
        position.col < 0 || position.col >= map.width) {
      return false;
    }

    const tile = map.tiles[position.row]?.[position.col];
    
    // Check if tile is buildable and not occupied
    return tile ? tile.type === 'buildable' && !tile.isOccupied : false;
  }

  /**
   * Removes a tower from the system
   * @param towerId ID of the tower to remove
   * @param map Current map
   * @returns true if tower was removed, false if not found
   */
  removeTower(towerId: string, map: GameMap): boolean {
    const tower = this.towers.get(towerId);
    if (!tower) {
      return false;
    }

    // Clear tile occupation
    const tile = map.tiles[tower.position.row]?.[tower.position.col];
    if (tile) {
      tile.isOccupied = false;
      if ('tower' in tile) {
        delete tile.tower;
      }
    }

    // Remove from system
    this.towers.delete(towerId);
    return true;
  }

  /**
   * Gets all towers in the system
   * @returns Array of all towers
   */
  getAllTowers(): Tower[] {
    return Array.from(this.towers.values());
  }

  /**
   * Gets a tower by ID
   * @param towerId ID of the tower
   * @returns The tower if found, undefined otherwise
   */
  getTower(towerId: string): Tower | undefined {
    return this.towers.get(towerId);
  }

  /**
   * Gets towers within range of a position
   * @param position Position to check from
   * @param range Range to check within
   * @returns Array of towers within range
   */
  getTowersInRange(position: Position, range: number): Tower[] {
    return this.getAllTowers().filter(tower => {
      const towerWorldPos = this.gridToWorldPosition(tower.position);
      const distance = this.calculateDistance(position, towerWorldPos);
      return distance <= range;
    });
  }

  /**
   * Updates all towers, handling targeting and attacking
   * @param enemies Array of current enemies
   * @param currentTime Current game time in milliseconds
   * @returns Array of projectiles created by tower attacks
   */
  updateTowers(enemies: Enemy[], currentTime: number): Projectile[] {
    const projectiles: Projectile[] = [];
    
    for (const tower of this.towers.values()) {
      this.updateTowerTargeting(tower, enemies);
      
      // Try to attack if tower has a target
      const projectile = this.tryAttack(tower, currentTime);
      if (projectile) {
        projectiles.push(projectile);
      }
    }
    
    return projectiles;
  }

  /**
   * Removes expired towers (towers with no shots remaining)
   * @param map Current map to clear tile occupation
   * @returns Array of expired tower IDs that were removed
   */
  removeExpiredTowers(map: GameMap): string[] {
    const expiredTowerIds: string[] = [];
    
    for (const [towerId, tower] of this.towers.entries()) {
      if (tower.shotsRemaining <= 0) {
        // Clear tile occupation
        const tile = map.tiles[tower.position.row]?.[tower.position.col];
        if (tile) {
          tile.isOccupied = false;
          if ('tower' in tile) {
            delete tile.tower;
          }
        }
        
        // Remove from system
        this.towers.delete(towerId);
        expiredTowerIds.push(towerId);
        
        console.log(`Tower ${towerId} (${tower.type}) expired after ${tower.maxShots} shots`);
      }
    }
    
    return expiredTowerIds;
  }

  /**
   * Updates targeting for a specific tower
   * @param tower Tower to update targeting for
   * @param enemies Array of current enemies
   */
  private updateTowerTargeting(tower: Tower, enemies: Enemy[]): void {
    // Check if current target is still valid (exists and in range)
    if (tower.target) {
      const targetStillExists = enemies.some(enemy => enemy.id === tower.target?.id);
      if (!targetStillExists || !this.isEnemyInRange(tower, tower.target)) {
        delete tower.target;
      }
    }

    // Find new target if needed
    if (!tower.target) {
      const newTarget = this.findBestTarget(tower, enemies);
      if (newTarget) {
        tower.target = newTarget;
      }
    }

    // Update barrel angle to point towards target
    if (tower.target) {
      this.updateBarrelAngle(tower, tower.target);
    }
  }

  /**
   * Updates the barrel angle to point towards the target
   * @param tower Tower to update
   * @param target Target enemy
   */
  private updateBarrelAngle(tower: Tower, target: Enemy): void {
    const towerWorldPos = this.gridToWorldPosition(tower.position);
    const dx = target.position.x - towerWorldPos.x;
    const dy = target.position.y - towerWorldPos.y;
    
    // Calculate angle in radians (atan2 returns angle from -π to π)
    const targetAngle = Math.atan2(dy, dx);
    
    // Smooth barrel rotation - gradually rotate towards target
    const angleDifference = this.normalizeAngle(targetAngle - tower.barrelAngle);
    const rotationSpeed = 0.15; // Rotation speed factor (0-1, higher = faster)
    
    tower.barrelAngle += angleDifference * rotationSpeed;
    tower.barrelAngle = this.normalizeAngle(tower.barrelAngle);
  }

  /**
   * Normalizes an angle to be between -π and π
   * @param angle Angle in radians
   * @returns Normalized angle
   */
  private normalizeAngle(angle: number): number {
    while (angle > Math.PI) angle -= 2 * Math.PI;
    while (angle < -Math.PI) angle += 2 * Math.PI;
    return angle;
  }

  /**
   * Finds the best target for a tower (closest to goal)
   * @param tower Tower looking for target
   * @param enemies Array of available enemies
   * @returns Best enemy target or undefined if none in range
   */
  private findBestTarget(tower: Tower, enemies: Enemy[]): Enemy | undefined {
    const enemiesInRange = enemies.filter(enemy => this.isEnemyInRange(tower, enemy));
    
    if (enemiesInRange.length === 0) {
      return undefined;
    }

    // Sort by path progress (closest to goal first)
    // Higher pathIndex means closer to goal
    enemiesInRange.sort((a, b) => b.pathIndex - a.pathIndex);
    
    return enemiesInRange[0];
  }

  /**
   * Checks if an enemy is within a tower's range
   * @param tower Tower to check from
   * @param enemy Enemy to check
   * @returns true if enemy is in range, false otherwise
   */
  private isEnemyInRange(tower: Tower, enemy: Enemy): boolean {
    const towerWorldPos = this.gridToWorldPosition(tower.position);
    const distance = this.calculateDistance(towerWorldPos, enemy.position);
    
    // Convert tower range from grid units to world units
    const rangeInWorldUnits = tower.range * this.tileSize;
    
    return distance <= rangeInWorldUnits;
  }

  /**
   * Gets all enemies within range of a specific tower
   * @param tower Tower to check from
   * @param enemies Array of enemies to check
   * @returns Array of enemies within range
   */
  getEnemiesInRange(tower: Tower, enemies: Enemy[]): Enemy[] {
    return enemies.filter(enemy => this.isEnemyInRange(tower, enemy));
  }

  /**
   * Attempts to attack with a tower if conditions are met
   * @param tower Tower attempting to attack
   * @param currentTime Current game time in milliseconds
   * @returns Projectile if attack was made, undefined otherwise
   */
  private tryAttack(tower: Tower, currentTime: number): Projectile | undefined {
    // Check if tower has a target
    if (!tower.target) {
      return undefined;
    }

    // Check if enough time has passed since last attack
    const timeSinceLastAttack = currentTime - tower.lastAttackTime;
    const attackCooldown = 1000 / tower.attackSpeed; // Convert attacks per second to milliseconds

    // Don't allow attack if not enough time has passed (except for very first attack when lastAttackTime is 0 and currentTime is 0)
    if (timeSinceLastAttack < attackCooldown && !(tower.lastAttackTime === 0 && currentTime === 0)) {
      return undefined;
    }

    // Check if tower has shots remaining
    if (tower.shotsRemaining <= 0) {
      return undefined; // Tower is expired
    }

    // Create projectile
    const projectile = this.createProjectile(tower, tower.target);
    
    // Update tower's last attack time and decrease shots remaining
    tower.lastAttackTime = currentTime;
    tower.shotsRemaining--;

    return projectile;
  }

  /**
   * Creates a projectile from a tower to a target enemy
   * @param tower Source tower
   * @param target Target enemy
   * @returns Created projectile
   */
  private createProjectile(tower: Tower, target: Enemy): Projectile {
    const towerWorldPos = this.gridToWorldPosition(tower.position);
    
    // Calculate barrel length based on tower type
    let barrelLength = 15; // Default barrel length
    switch (tower.type) {
      case TowerType.LIGHT: barrelLength = 18; break; // Longer barrel for sniper
      case TowerType.MEDIUM: barrelLength = 15; break; // Medium barrel
      case TowerType.HEAVY: barrelLength = 12; break; // Shorter barrel for heavy
    }
    
    // Calculate projectile spawn position at the end of the barrel
    const barrelEndX = towerWorldPos.x + Math.cos(tower.barrelAngle) * barrelLength;
    const barrelEndY = towerWorldPos.y + Math.sin(tower.barrelAngle) * barrelLength;
    
    return {
      id: `projectile_${Date.now()}_${Math.random()}`,
      position: { x: barrelEndX, y: barrelEndY },
      target: target,
      damage: tower.damage,
      speed: 200, // pixels per second
      source: tower
    };
  }

  /**
   * Applies damage to an enemy from a projectile hit
   * @param enemy Enemy to damage
   * @param damage Amount of damage to apply
   * @returns true if enemy was killed, false otherwise
   */
  applyDamage(enemy: Enemy, damage: number): boolean {
    enemy.health = Math.max(0, enemy.health - damage);
    return enemy.health <= 0;
  }

  /**
   * Converts grid coordinate to world position
   * @param gridPos Grid coordinate
   * @returns World position
   */
  private gridToWorldPosition(gridPos: GridCoordinate): Position {
    return {
      x: gridPos.col * this.tileSize + this.tileSize / 2,
      y: gridPos.row * this.tileSize + this.tileSize / 2
    };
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
   * Clears all towers from the system and returns total refund amount
   * @returns Total cost of all cleared towers (for refund)
   */
  clearAndGetRefund(): number {
    let totalRefund = 0;
    
    for (const tower of this.towers.values()) {
      // Only refund towers that still have shots remaining (not expired)
      if (tower.shotsRemaining > 0) {
        totalRefund += tower.cost;
        console.log(`Refunding tower ${tower.id} (${tower.type}): ${tower.cost} gold`);
      } else {
        console.log(`No refund for expired tower ${tower.id} (${tower.type})`);
      }
    }
    
    this.towers.clear();
    this.nextTowerId = 1;
    
    return totalRefund;
  }

  /**
   * Clears all towers from the system (no refund)
   */
  clear(): void {
    this.towers.clear();
    this.nextTowerId = 1;
  }
}