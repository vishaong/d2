import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { ResourceManager } from './ResourceManager.js';
import { TowerSystem, TOWER_CONFIG } from './TowerSystem.js';
import { GameStatus, TowerType, TileType } from '../types/index.js';
import { GameState, Map as GameMap, Tile } from '../types/entities.js';

describe('ResourceManager', () => {
  let resourceManager: ResourceManager;

  beforeEach(() => {
    resourceManager = new ResourceManager();
  });

  describe('initialization', () => {
    it('should initialize with correct starting resources', () => {
      // Requirement 5.1: Initialize with 300 gold and 20 lives
      expect(resourceManager.getGold()).toBe(300);
      expect(resourceManager.getLives()).toBe(20);
      expect(resourceManager.getGameStatus()).toBe(GameStatus.MENU);
    });

    it('should provide correct resource state', () => {
      const state = resourceManager.getResourceState();
      expect(state.gold).toBe(300);
      expect(state.lives).toBe(20);
      expect(state.gameStatus).toBe(GameStatus.MENU);
    });
  });

  describe('gold management', () => {
    it('should spend gold successfully when sufficient funds available', () => {
      const result = resourceManager.spendGold(50);
      expect(result).toBe(true);
      expect(resourceManager.getGold()).toBe(250);
    });

    it('should reject spending when insufficient funds', () => {
      const result = resourceManager.spendGold(350);
      expect(result).toBe(false);
      expect(resourceManager.getGold()).toBe(300); // Should remain unchanged
    });

    it('should add gold correctly', () => {
      resourceManager.addGold(100);
      expect(resourceManager.getGold()).toBe(400);
    });

    it('should check gold availability correctly', () => {
      expect(resourceManager.hasEnoughGold(300)).toBe(true);
      expect(resourceManager.hasEnoughGold(301)).toBe(false);
      expect(resourceManager.hasEnoughGold(150)).toBe(true);
    });

    it('should throw error for negative gold amounts', () => {
      expect(() => resourceManager.spendGold(-10)).toThrow('Cannot spend negative gold amount');
      expect(() => resourceManager.addGold(-5)).toThrow('Cannot add negative gold amount');
    });
  });

  describe('life management', () => {
    it('should lose life correctly', () => {
      resourceManager.loseLife();
      expect(resourceManager.getLives()).toBe(19);
    });

    it('should add lives correctly', () => {
      resourceManager.addLives(5);
      expect(resourceManager.getLives()).toBe(25);
    });

    it('should trigger game over when lives reach zero', () => {
      // Lose all lives
      for (let i = 0; i < 20; i++) {
        resourceManager.loseLife();
      }
      
      expect(resourceManager.getLives()).toBe(0);
      expect(resourceManager.getGameStatus()).toBe(GameStatus.GAME_OVER);
      expect(resourceManager.isGameOver()).toBe(true);
    });

    it('should not reduce lives below zero', () => {
      // Lose more lives than available
      for (let i = 0; i < 25; i++) {
        resourceManager.loseLife();
      }
      
      expect(resourceManager.getLives()).toBe(0);
    });

    it('should throw error for negative lives amount', () => {
      expect(() => resourceManager.addLives(-3)).toThrow('Cannot add negative lives amount');
    });
  });

  describe('game over detection', () => {
    it('should detect game over when lives are zero', () => {
      // Reduce lives to zero
      for (let i = 0; i < 20; i++) {
        resourceManager.loseLife();
      }
      
      expect(resourceManager.isGameOver()).toBe(true);
    });

    it('should detect game over when status is GAME_OVER', () => {
      resourceManager.setGameStatus(GameStatus.GAME_OVER);
      expect(resourceManager.isGameOver()).toBe(true);
    });

    it('should not be game over initially', () => {
      expect(resourceManager.isGameOver()).toBe(false);
    });
  });

  describe('reset functionality', () => {
    it('should reset to initial state', () => {
      // Modify state
      resourceManager.spendGold(100);
      resourceManager.loseLife();
      resourceManager.setGameStatus(GameStatus.PLAYING);
      
      // Reset
      resourceManager.reset();
      
      // Verify reset to initial state
      expect(resourceManager.getGold()).toBe(300);
      expect(resourceManager.getLives()).toBe(20);
      expect(resourceManager.getGameStatus()).toBe(GameStatus.MENU);
    });
  });

  describe('game over callback', () => {
    it('should call game over callback when lives reach zero', () => {
      let callbackCalled = false;
      resourceManager.setGameOverCallback(() => {
        callbackCalled = true;
      });
      
      // Lose all lives
      for (let i = 0; i < 20; i++) {
        resourceManager.loseLife();
      }
      
      expect(callbackCalled).toBe(true);
    });

    it('should not call callback when lives are above zero', () => {
      let callbackCalled = false;
      resourceManager.setGameOverCallback(() => {
        callbackCalled = true;
      });
      
      resourceManager.loseLife(); // Still have 19 lives left
      
      expect(callbackCalled).toBe(false);
    });
  });

  describe('resource summary', () => {
    it('should provide correct resource summary', () => {
      const summary = resourceManager.getResourceSummary();
      expect(summary).toBe('Gold: 300, Lives: 20');
      
      resourceManager.spendGold(50);
      resourceManager.loseLife();
      
      const updatedSummary = resourceManager.getResourceSummary();
      expect(summary).toBe('Gold: 300, Lives: 20'); // Original summary unchanged
      expect(updatedSummary).toBe('Gold: 250, Lives: 19');
    });
  });

  describe('Property-Based Tests', () => {
    // **Feature: tower-defense-game, Property 4: Gold availability controls tower placement**
    it('Property 4: Gold availability controls tower placement', () => {
      fc.assert(
        fc.property(
          // Generate tower types
          fc.constantFrom(TowerType.LIGHT, TowerType.MEDIUM, TowerType.HEAVY),
          // Generate gold amounts (including insufficient amounts)
          fc.integer({ min: 0, max: 300 }),
          // Generate valid grid positions
          fc.record({
            row: fc.integer({ min: 0, max: 14 }),
            col: fc.integer({ min: 0, max: 9 })
          }),
          (towerType, goldAmount, position) => {
            // Create a fresh resource manager and tower system for each test
            const testResourceManager = new ResourceManager();
            const testTowerSystem = new TowerSystem();
            
            // Set the gold amount by spending or adding gold to reach the target amount
            const initialGold = testResourceManager.getGold(); // 300
            if (goldAmount < initialGold) {
              testResourceManager.spendGold(initialGold - goldAmount);
            } else if (goldAmount > initialGold) {
              testResourceManager.addGold(goldAmount - initialGold);
            }
            
            // Verify we have the correct gold amount
            expect(testResourceManager.getGold()).toBe(goldAmount);

            // Create game state with the test gold amount
            const testGameState: GameState = {
              currentWave: 1,
              gold: goldAmount,
              lives: 20,
              gameStatus: GameStatus.PLAYING,
              isPaused: false
            };

            // Create a map with all buildable tiles
            const tiles: Tile[][] = [];
            for (let row = 0; row < 15; row++) {
              tiles[row] = [];
              for (let col = 0; col < 10; col++) {
                tiles[row][col] = {
                  type: TileType.BUILDABLE,
                  isOccupied: false
                };
              }
            }

            const testMap: GameMap = {
              width: 10,
              height: 15,
              tiles,
              path: [],
              spawnPoint: { x: 0, y: 0 },
              goalPoint: { x: 400, y: 600 }
            };

            // Get the tower cost
            const towerCost = TOWER_CONFIG[towerType].cost;
            
            // Attempt to place the tower
            const placedTower = testTowerSystem.placeTower(towerType, position, testGameState, testMap);

            // Property: Tower placement should succeed if and only if player has enough gold
            if (goldAmount >= towerCost) {
              // Should succeed - player has enough gold
              expect(placedTower).toBeTruthy();
              expect(placedTower?.type).toBe(towerType);
              expect(placedTower?.cost).toBe(towerCost);
              
              // Tile should be marked as occupied
              const tile = testMap.tiles[position.row][position.col];
              expect(tile?.isOccupied).toBe(true);
              expect(tile?.tower).toBe(placedTower);
              
              // Tower should be in the system
              expect(testTowerSystem.getAllTowers()).toContain(placedTower);
            } else {
              // Should fail - player doesn't have enough gold
              expect(placedTower).toBeNull();
              
              // Tile should remain unoccupied
              const tile = testMap.tiles[position.row][position.col];
              expect(tile?.isOccupied).toBe(false);
              expect(tile?.tower).toBeUndefined();
              
              // No towers should be in the system
              expect(testTowerSystem.getAllTowers()).toHaveLength(0);
            }

            // Property: ResourceManager's hasEnoughGold should match the placement result
            const hasEnoughGold = testResourceManager.hasEnoughGold(towerCost);
            const placementSucceeded = placedTower !== null;
            expect(hasEnoughGold).toBe(placementSucceeded);

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});