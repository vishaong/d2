import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { MapSystem } from './MapSystem.js';
import { TileType, GridCoordinate } from '../types/index.js';

describe('MapSystem', () => {
  let mapSystem: MapSystem;

  beforeEach(() => {
    mapSystem = new MapSystem();
  });

  describe('Map Generation', () => {
    it('should generate a valid map with spawn and goal points', () => {
      const map = mapSystem.generateMap(12345); // Use seed for reproducible test
      
      expect(map).toBeDefined();
      expect(map.width).toBe(15);
      expect(map.height).toBe(10);
      expect(map.tiles).toHaveLength(10);
      expect(map.tiles[0]).toHaveLength(15);
      expect(map.spawnPoint).toBeDefined();
      expect(map.goalPoint).toBeDefined();
      expect(map.path).toBeDefined();
      expect(map.path.length).toBeGreaterThan(0);
    });

    it('should create exactly one spawn and one goal tile', () => {
      const map = mapSystem.generateMap(12345);
      
      let spawnCount = 0;
      let goalCount = 0;
      
      for (let row = 0; row < map.height; row++) {
        for (let col = 0; col < map.width; col++) {
          const tile = map.tiles[row][col];
          if (tile.type === TileType.SPAWN) spawnCount++;
          if (tile.type === TileType.GOAL) goalCount++;
        }
      }
      
      expect(spawnCount).toBe(1);
      expect(goalCount).toBe(1);
    });

    it('should create a valid path from spawn to goal', () => {
      const map = mapSystem.generateMap(12345);
      
      expect(map.path.length).toBeGreaterThan(1);
      
      // First position should be spawn point
      expect(map.path[0].x).toBe(map.spawnPoint.x);
      expect(map.path[0].y).toBe(map.spawnPoint.y);
      
      // Last position should be goal point
      const lastIndex = map.path.length - 1;
      expect(map.path[lastIndex].x).toBe(map.goalPoint.x);
      expect(map.path[lastIndex].y).toBe(map.goalPoint.y);
    });
  });

  describe('Grid Coordinate Validation', () => {
    beforeEach(() => {
      mapSystem.generateMap(12345);
    });

    it('should validate coordinates within bounds', () => {
      expect(mapSystem.isWithinBounds({ row: 0, col: 0 })).toBe(true);
      expect(mapSystem.isWithinBounds({ row: 9, col: 14 })).toBe(true);
      expect(mapSystem.isWithinBounds({ row: 5, col: 7 })).toBe(true);
    });

    it('should reject coordinates outside bounds', () => {
      expect(mapSystem.isWithinBounds({ row: -1, col: 0 })).toBe(false);
      expect(mapSystem.isWithinBounds({ row: 0, col: -1 })).toBe(false);
      expect(mapSystem.isWithinBounds({ row: 10, col: 0 })).toBe(false);
      expect(mapSystem.isWithinBounds({ row: 0, col: 15 })).toBe(false);
      expect(mapSystem.isWithinBounds({ row: 15, col: 20 })).toBe(false);
    });

    it('should identify buildable tiles correctly', () => {
      const validPositions = mapSystem.getValidPlacementPositions();
      
      // Should have some valid positions
      expect(validPositions.length).toBeGreaterThan(0);
      
      // All valid positions should be buildable
      for (const pos of validPositions) {
        expect(mapSystem.isBuildable(pos)).toBe(true);
        expect(mapSystem.isValidPlacement(pos)).toBe(true);
      }
    });

    it('should reject placement on path tiles', () => {
      const map = mapSystem.getMap()!;
      
      // Find a path tile (excluding spawn and goal)
      let pathTile: GridCoordinate | null = null;
      for (let row = 0; row < map.height; row++) {
        for (let col = 0; col < map.width; col++) {
          const tile = map.tiles[row][col];
          if (tile.type === TileType.PATH) {
            pathTile = { row, col };
            break;
          }
        }
        if (pathTile) break;
      }
      
      if (pathTile) {
        expect(mapSystem.isValidPlacement(pathTile)).toBe(false);
        expect(mapSystem.isBuildable(pathTile)).toBe(false);
        expect(mapSystem.isOnPath(pathTile)).toBe(true);
      }
    });

    it('should handle tile occupation correctly', () => {
      const validPositions = mapSystem.getValidPlacementPositions();
      expect(validPositions.length).toBeGreaterThan(0);
      
      const testPos = validPositions[0];
      
      // Initially should be valid
      expect(mapSystem.isValidPlacement(testPos)).toBe(true);
      
      // Mark as occupied
      mapSystem.setTileOccupied(testPos, true);
      
      // Should no longer be valid for placement
      expect(mapSystem.isValidPlacement(testPos)).toBe(false);
      
      // Should appear in occupied positions
      const occupiedPositions = mapSystem.getOccupiedPositions();
      expect(occupiedPositions).toContainEqual(testPos);
      
      // Mark as unoccupied
      mapSystem.setTileOccupied(testPos, false);
      
      // Should be valid again
      expect(mapSystem.isValidPlacement(testPos)).toBe(true);
    });

    it('should provide detailed validation errors', () => {
      // Test out of bounds
      const outOfBounds = mapSystem.validateGridCoordinate({ row: -1, col: 0 });
      expect(outOfBounds.isValid).toBe(false);
      expect(outOfBounds.errors.length).toBeGreaterThan(0);
      expect(outOfBounds.errors[0]).toContain('out of bounds');
      
      // Test valid coordinate
      const validPositions = mapSystem.getValidPlacementPositions();
      if (validPositions.length > 0) {
        const valid = mapSystem.validateGridCoordinate(validPositions[0]);
        expect(valid.isValid).toBe(true);
        expect(valid.errors).toHaveLength(0);
      }
    });

    it('should calculate grid distances correctly', () => {
      const pos1 = { row: 0, col: 0 };
      const pos2 = { row: 3, col: 4 };
      
      const distance = mapSystem.getGridDistance(pos1, pos2);
      expect(distance).toBe(7); // Manhattan distance: |0-3| + |0-4| = 3 + 4 = 7
    });

    it('should find valid neighbors', () => {
      const center = { row: 5, col: 7 };
      const neighbors = mapSystem.getGridNeighbors(center);
      
      expect(neighbors).toHaveLength(4);
      expect(neighbors).toContainEqual({ row: 4, col: 7 }); // Up
      expect(neighbors).toContainEqual({ row: 6, col: 7 }); // Down
      expect(neighbors).toContainEqual({ row: 5, col: 6 }); // Left
      expect(neighbors).toContainEqual({ row: 5, col: 8 }); // Right
    });

    it('should handle edge neighbors correctly', () => {
      const corner = { row: 0, col: 0 };
      const neighbors = mapSystem.getGridNeighbors(corner);
      
      expect(neighbors).toHaveLength(2);
      expect(neighbors).toContainEqual({ row: 1, col: 0 }); // Down
      expect(neighbors).toContainEqual({ row: 0, col: 1 }); // Right
    });
  });

  describe('Grid Dimensions and Properties', () => {
    it('should return correct grid dimensions', () => {
      const dimensions = mapSystem.getGridDimensions();
      expect(dimensions.width).toBe(15);
      expect(dimensions.height).toBe(10);
    });

    it('should identify edge coordinates correctly', () => {
      expect(mapSystem.isAtEdge({ row: 0, col: 5 })).toBe(true); // Top edge
      expect(mapSystem.isAtEdge({ row: 9, col: 5 })).toBe(true); // Bottom edge
      expect(mapSystem.isAtEdge({ row: 5, col: 0 })).toBe(true); // Left edge
      expect(mapSystem.isAtEdge({ row: 5, col: 14 })).toBe(true); // Right edge
      expect(mapSystem.isAtEdge({ row: 5, col: 7 })).toBe(false); // Center
    });
  });

  describe('Property-Based Tests', () => {
    it('Property 1: Map generation creates valid layouts', () => {
      // **Feature: tower-defense-game, Property 1: Map generation creates valid layouts**
      // **Validates: Requirements 1.1, 1.2, 1.4**
      
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 1000000 }), (seed) => {
          const mapSystem = new MapSystem();
          const map = mapSystem.generateMap(seed);
          
          // Check that map has correct dimensions (15x10 grid)
          const hasCorrectDimensions = map.width === 15 && map.height === 10;
          
          // Check that map has exactly one spawn point
          let spawnCount = 0;
          let goalCount = 0;
          
          for (let row = 0; row < map.height; row++) {
            for (let col = 0; col < map.width; col++) {
              const tile = map.tiles[row][col];
              if (tile.type === TileType.SPAWN) spawnCount++;
              if (tile.type === TileType.GOAL) goalCount++;
            }
          }
          
          const hasOneSpawn = spawnCount === 1;
          const hasOneGoal = goalCount === 1;
          
          // Check that there is a valid path connecting spawn to goal
          const hasValidPath = map.path.length > 1 &&
            map.path[0].x === map.spawnPoint.x &&
            map.path[0].y === map.spawnPoint.y &&
            map.path[map.path.length - 1].x === map.goalPoint.x &&
            map.path[map.path.length - 1].y === map.goalPoint.y;
          
          return hasCorrectDimensions && hasOneSpawn && hasOneGoal && hasValidPath;
        }),
        { numRuns: 100 }
      );
    });
  });
});