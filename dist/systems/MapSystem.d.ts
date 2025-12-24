import { Map, Tile, GridCoordinate } from '../types/index.js';
export declare class MapSystem {
    private map;
    private readonly GRID_WIDTH;
    private readonly GRID_HEIGHT;
    private canvasWidth;
    private canvasHeight;
    /**
     * Set canvas dimensions for proper coordinate calculations
     */
    setCanvasDimensions(width: number, height: number): void;
    /**
     * Generate a random map with spawn point, goal point, and valid path
     * @param waveNumber Optional wave number for progressive complexity
     */
    generateMap(seed?: number, waveNumber?: number): Map;
    /**
     * Generate a fallback map with guaranteed minimum path length
     */
    private generateFallbackMap;
    /**
     * Get the current map
     */
    getMap(): Map | null;
    /**
     * Check if a grid coordinate is valid for tower placement
     */
    isValidPlacement(gridCoordinate: GridCoordinate): boolean;
    /**
     * Check if grid coordinates are within map bounds
     */
    isWithinBounds(gridCoordinate: GridCoordinate): boolean;
    /**
     * Mark a tile as occupied
     */
    setTileOccupied(gridCoordinate: GridCoordinate, occupied: boolean): void;
    /**
     * Get tile at grid coordinate
     */
    getTile(gridCoordinate: GridCoordinate): Tile | null;
    /**
     * Check if a grid coordinate is on the path
     */
    isOnPath(gridCoordinate: GridCoordinate): boolean;
    /**
     * Check if a grid coordinate is buildable (not on path, not occupied, within bounds)
     */
    isBuildable(gridCoordinate: GridCoordinate): boolean;
    /**
     * Get all valid placement positions on the map
     */
    getValidPlacementPositions(): GridCoordinate[];
    /**
     * Get all occupied positions on the map
     */
    getOccupiedPositions(): GridCoordinate[];
    /**
     * Validate grid coordinate with detailed error information
     */
    validateGridCoordinate(gridCoordinate: GridCoordinate): {
        isValid: boolean;
        errors: string[];
    };
    /**
     * Get grid dimensions
     */
    getGridDimensions(): {
        width: number;
        height: number;
    };
    /**
     * Check if coordinate is at the edge of the map
     */
    isAtEdge(gridCoordinate: GridCoordinate): boolean;
    /**
     * Get distance between two grid coordinates (Manhattan distance)
     */
    getGridDistance(from: GridCoordinate, to: GridCoordinate): number;
    /**
     * Get all neighbors of a grid coordinate (4-directional)
     */
    getGridNeighbors(gridCoordinate: GridCoordinate): GridCoordinate[];
    /**
     * Generate spawn and goal points with progressive complexity
     */
    private generateSpawnAndGoalPoints;
    /**
     * Generate corner-to-corner points for maximum path length
     */
    private generateCornerToCornerPoints;
    /**
     * Generate points on opposite edges
     */
    private generateOppositeEdgePoints;
    /**
     * Generate center-out pattern (center to edge)
     */
    private generateCenterOutPoints;
    /**
     * Generate spiral-like pattern (edge to near-center)
     */
    private generateSpiralPoints;
    /**
     * Generate a point on a specific edge
     */
    private generatePointOnEdge;
    /**
     * Add obstacles near the path to increase complexity based on wave number
     */
    private addObstaclesNearPath;
    /**
     * Check if a position is within a certain distance of any path tile
     */
    private isWithinDistanceOfPath;
    /**
     * Add obstacles to increase path complexity based on wave number (legacy method)
     */
    private addObstacles;
    /**
     * Clear all obstacles from the map
     */
    private clearObstacles;
    /**
     * Find path using A* pathfinding algorithm
     */
    private findPath;
    /**
     * Get valid neighbors for pathfinding during map generation
     */
    private getNeighborsForPathfinding;
    /**
     * Get valid neighbors for pathfinding
     */
    private getNeighbors;
    /**
     * Check if a position is walkable (not an obstacle)
     */
    private isWalkable;
    /**
     * Calculate Manhattan distance heuristic
     */
    private calculateHeuristic;
    /**
     * Reconstruct path from goal node back to start
     */
    private reconstructPath;
    /**
     * Set tile types based on generated path
     */
    private setTileTypes;
    /**
     * Convert grid coordinate to world position (center of tile)
     */
    private gridToPosition;
    /**
     * Convert world position to grid coordinate
     */
    private positionToGrid;
    /**
     * Check if two grid coordinates are equal
     */
    private gridEquals;
    /**
     * Convert grid coordinate to string for use as map key
     */
    private gridToString;
    /**
     * Simple seeded random number generator for reproducible maps
     */
    private seedValue;
    private setSeed;
    private seededRandom;
}
//# sourceMappingURL=MapSystem.d.ts.map