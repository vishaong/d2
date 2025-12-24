import { Tower, Enemy, GameState, Map as GameMap, Projectile } from '../types/entities.js';
import { TowerType, GridCoordinate, Position } from '../types/core.js';
import { TowerConfig } from '../types/config.js';
export declare const TOWER_CONFIG: TowerConfig;
export declare class TowerSystem {
    private towers;
    private nextTowerId;
    private tileSize;
    /**
     * Set the tile size for coordinate calculations
     */
    setTileSize(tileSize: number): void;
    /**
     * Attempts to place a tower at the specified grid coordinate
     * @param towerType The type of tower to place
     * @param position The grid coordinate where to place the tower
     * @param gameState Current game state (for gold validation)
     * @param map Current map (for placement validation)
     * @returns The created tower if successful, null if placement failed
     */
    placeTower(towerType: TowerType, position: GridCoordinate, gameState: GameState, map: GameMap): Tower | null;
    /**
     * Validates if a tower can be placed at the given position
     * @param position Grid coordinate to validate
     * @param map Current map
     * @returns true if placement is valid, false otherwise
     */
    isValidPlacement(position: GridCoordinate, map: GameMap): boolean;
    /**
     * Removes a tower from the system
     * @param towerId ID of the tower to remove
     * @param map Current map
     * @returns true if tower was removed, false if not found
     */
    removeTower(towerId: string, map: GameMap): boolean;
    /**
     * Gets all towers in the system
     * @returns Array of all towers
     */
    getAllTowers(): Tower[];
    /**
     * Gets a tower by ID
     * @param towerId ID of the tower
     * @returns The tower if found, undefined otherwise
     */
    getTower(towerId: string): Tower | undefined;
    /**
     * Gets towers within range of a position
     * @param position Position to check from
     * @param range Range to check within
     * @returns Array of towers within range
     */
    getTowersInRange(position: Position, range: number): Tower[];
    /**
     * Updates all towers, handling targeting and attacking
     * @param enemies Array of current enemies
     * @param currentTime Current game time in milliseconds
     * @returns Array of projectiles created by tower attacks
     */
    updateTowers(enemies: Enemy[], currentTime: number): Projectile[];
    /**
     * Removes expired towers (towers with no shots remaining)
     * @param map Current map to clear tile occupation
     * @returns Array of expired tower IDs that were removed
     */
    removeExpiredTowers(map: GameMap): string[];
    /**
     * Updates targeting for a specific tower
     * @param tower Tower to update targeting for
     * @param enemies Array of current enemies
     */
    private updateTowerTargeting;
    /**
     * Updates the barrel angle to point towards the target
     * @param tower Tower to update
     * @param target Target enemy
     */
    private updateBarrelAngle;
    /**
     * Normalizes an angle to be between -π and π
     * @param angle Angle in radians
     * @returns Normalized angle
     */
    private normalizeAngle;
    /**
     * Finds the best target for a tower (closest to goal)
     * @param tower Tower looking for target
     * @param enemies Array of available enemies
     * @returns Best enemy target or undefined if none in range
     */
    private findBestTarget;
    /**
     * Checks if an enemy is within a tower's range
     * @param tower Tower to check from
     * @param enemy Enemy to check
     * @returns true if enemy is in range, false otherwise
     */
    private isEnemyInRange;
    /**
     * Gets all enemies within range of a specific tower
     * @param tower Tower to check from
     * @param enemies Array of enemies to check
     * @returns Array of enemies within range
     */
    getEnemiesInRange(tower: Tower, enemies: Enemy[]): Enemy[];
    /**
     * Attempts to attack with a tower if conditions are met
     * @param tower Tower attempting to attack
     * @param currentTime Current game time in milliseconds
     * @returns Projectile if attack was made, undefined otherwise
     */
    private tryAttack;
    /**
     * Creates a projectile from a tower to a target enemy
     * @param tower Source tower
     * @param target Target enemy
     * @returns Created projectile
     */
    private createProjectile;
    /**
     * Applies damage to an enemy from a projectile hit
     * @param enemy Enemy to damage
     * @param damage Amount of damage to apply
     * @returns true if enemy was killed, false otherwise
     */
    applyDamage(enemy: Enemy, damage: number): boolean;
    /**
     * Converts grid coordinate to world position
     * @param gridPos Grid coordinate
     * @returns World position
     */
    private gridToWorldPosition;
    /**
     * Calculates distance between two positions
     * @param pos1 First position
     * @param pos2 Second position
     * @returns Distance between positions
     */
    private calculateDistance;
    /**
     * Clears all towers from the system and returns total refund amount
     * @returns Total cost of all cleared towers (for refund)
     */
    clearAndGetRefund(): number;
    /**
     * Clears all towers from the system (no refund)
     */
    clear(): void;
}
//# sourceMappingURL=TowerSystem.d.ts.map