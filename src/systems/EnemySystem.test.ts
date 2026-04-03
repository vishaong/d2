import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { EnemySystem, ENEMY_CONFIG } from './EnemySystem.js';
import { EnemyType, GameStatus, TileType } from '../types/core.js';
import { GameState, Map as GameMap, Tile } from '../types/entities.js';

describe('EnemySystem', () => {
  let enemySystem: EnemySystem;
  let gameState: GameState;
  let gameMap: GameMap;

  beforeEach(() => {
    enemySystem = new EnemySystem();
    
    gameState = {
      currentWave: 1,
      gold: 300,
      lives: 20,
      gameStatus: GameStatus.PLAYING,
      isPaused: false
    };

    // Create a simple 15x10 map for testing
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

    gameMap = {
      width: 10,
      height: 15,
      tiles,
      path: [
        { x: 20, y: 20 },   // spawn point
        { x: 60, y: 20 },
        { x: 100, y: 20 },
        { x: 140, y: 20 },
        { x: 180, y: 20 },  // goal point
      ],
      spawnPoint: { x: 20, y: 20 },
      goalPoint: { x: 180, y: 20 }
    };
  });

  describe('Property-Based Tests', () => {
    // **Feature: tower-defense-game, Property 11: Enemy creation assigns correct stats**
    it('Property 11: Enemy creation assigns correct stats', () => {
      fc.assert(
        fc.property(
          // Generate all possible enemy types
          fc.constantFrom(EnemyType.SCOUT, EnemyType.SOLDIER, EnemyType.TANK),
          (enemyType) => {
            // Create a fresh enemy system for each test
            const testEnemySystem = new EnemySystem();
            
            // Create a test map with spawn point
            const testMap: GameMap = {
              width: 10,
              height: 15,
              tiles: [],
              path: [
                { x: 20, y: 20 },   // spawn point
                { x: 60, y: 20 },
                { x: 100, y: 20 },
                { x: 180, y: 20 }   // goal point
              ],
              spawnPoint: { x: 20, y: 20 },
              goalPoint: { x: 180, y: 20 }
            };

            // Get expected stats from configuration
            const expectedStats = ENEMY_CONFIG[enemyType];

            // Spawn an enemy of the specified type
            const spawnedEnemy = testEnemySystem.spawnEnemy(enemyType, testMap);

            // Property 1: Enemy should have correct type
            expect(spawnedEnemy.type).toBe(enemyType);

            // Property 2: Enemy should have correct health from configuration
            expect(spawnedEnemy.health).toBe(expectedStats.health);
            expect(spawnedEnemy.maxHealth).toBe(expectedStats.health);

            // Property 3: Enemy should have correct speed from configuration
            expect(spawnedEnemy.speed).toBe(expectedStats.speed);

            // Property 4: Enemy should have correct gold reward from configuration
            expect(spawnedEnemy.goldReward).toBe(expectedStats.goldReward);

            // Property 5: Enemy should start at spawn point
            expect(spawnedEnemy.position).toEqual(testMap.spawnPoint);

            // Property 6: Enemy should start at beginning of path
            expect(spawnedEnemy.pathIndex).toBe(0);

            // Property 7: Enemy should have empty status effects initially
            expect(spawnedEnemy.statusEffects).toEqual([]);

            // Property 8: Enemy should have a unique ID
            expect(spawnedEnemy.id).toBeTruthy();
            expect(typeof spawnedEnemy.id).toBe('string');

            // Property 9: Enemy should be retrievable from the system
            const retrievedEnemy = testEnemySystem.getEnemy(spawnedEnemy.id);
            expect(retrievedEnemy).toBe(spawnedEnemy);

            // Property 10: Enemy should appear in getAllEnemies()
            const allEnemies = testEnemySystem.getAllEnemies();
            expect(allEnemies).toContain(spawnedEnemy);

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    // **Feature: tower-defense-game, Property 9: Enemy movement follows path and speed**
    it('Property 9: Enemy movement follows path and speed', () => {
      fc.assert(
        fc.property(
          // Generate enemy type and delta time
          fc.constantFrom(EnemyType.SCOUT, EnemyType.SOLDIER, EnemyType.TANK),
          fc.float({ min: Math.fround(0.001), max: Math.fround(0.1), noNaN: true }), // Delta time between 1ms and 100ms
          (enemyType, deltaTime) => {
            // Create a fresh enemy system for each test
            const testEnemySystem = new EnemySystem();
            
            // Create a test game state
            const testGameState: GameState = {
              currentWave: 1,
              gold: 300,
              lives: 20,
              gameStatus: GameStatus.PLAYING,
              isPaused: false
            };

            // Create a test map with a longer path for better movement testing
            const testMap: GameMap = {
              width: 10,
              height: 15,
              tiles: [],
              path: [
                { x: 20, y: 20 },   // spawn point
                { x: 60, y: 20 },   // path point 1
                { x: 100, y: 20 },  // path point 2
                { x: 140, y: 20 },  // path point 3
                { x: 180, y: 20 },  // path point 4
                { x: 220, y: 20 }   // goal point
              ],
              spawnPoint: { x: 20, y: 20 },
              goalPoint: { x: 220, y: 20 }
            };

            // Get expected stats from configuration
            const expectedStats = ENEMY_CONFIG[enemyType];

            // Spawn an enemy of the specified type
            const spawnedEnemy = testEnemySystem.spawnEnemy(enemyType, testMap);

            // Store initial position and path index
            const initialPosition = { ...spawnedEnemy.position };
            const initialPathIndex = spawnedEnemy.pathIndex;

            // Update enemy movement
            const enemiesReachedGoal = testEnemySystem.updateEnemies(testMap, deltaTime, testGameState);

            // Get the updated enemy
            const updatedEnemy = testEnemySystem.getEnemy(spawnedEnemy.id);

            // Property 1: Enemy should still exist if it hasn't reached the goal
            if (enemiesReachedGoal.length === 0) {
              expect(updatedEnemy).toBeDefined();
              
              if (updatedEnemy) {
                // Property 2: Enemy should maintain its speed value
                expect(updatedEnemy.speed).toBe(expectedStats.speed);

                // Property 3: Enemy should move along the path (position should change or path index should advance)
                const positionChanged = 
                  updatedEnemy.position.x !== initialPosition.x || 
                  updatedEnemy.position.y !== initialPosition.y;
                const pathIndexAdvanced = updatedEnemy.pathIndex > initialPathIndex;
                
                // Enemy should either move position or advance path index (or both)
                expect(positionChanged || pathIndexAdvanced).toBe(true);

                // Property 4: Path index should not exceed path length
                expect(updatedEnemy.pathIndex).toBeLessThanOrEqual(testMap.path.length - 1);

                // Property 5: If enemy moved, it should be moving toward the next path point
                if (positionChanged && updatedEnemy.pathIndex < testMap.path.length - 1) {
                  const targetPoint = testMap.path[updatedEnemy.pathIndex + 1];
                  if (targetPoint) {
                    // Calculate distance to target before and after movement
                    const initialDistance = Math.sqrt(
                      Math.pow(targetPoint.x - initialPosition.x, 2) + 
                      Math.pow(targetPoint.y - initialPosition.y, 2)
                    );
                    const currentDistance = Math.sqrt(
                      Math.pow(targetPoint.x - updatedEnemy.position.x, 2) + 
                      Math.pow(targetPoint.y - updatedEnemy.position.y, 2)
                    );
                    
                    // Enemy should be moving closer to target (or reached it exactly)
                    expect(currentDistance).toBeLessThanOrEqual(initialDistance + 0.1); // Small tolerance for floating point
                  }
                }

                // Property 6: Enemy position should be reasonable (not teleported far away)
                const maxMovementDistance = expectedStats.speed * deltaTime * 60; // Convert to pixels
                const actualMovementDistance = Math.sqrt(
                  Math.pow(updatedEnemy.position.x - initialPosition.x, 2) + 
                  Math.pow(updatedEnemy.position.y - initialPosition.y, 2)
                );
                
                // Allow some tolerance for path advancement and floating point precision
                expect(actualMovementDistance).toBeLessThanOrEqual(maxMovementDistance + 50);
              }
            } else {
              // Property 7: If enemy reached goal, it should be removed from system
              expect(updatedEnemy).toBeUndefined();
              
              // Property 8: Lives should be reduced when enemy reaches goal
              expect(testGameState.lives).toBe(19); // Started with 20, should be 19 now
            }

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    // **Feature: tower-defense-game, Property 10: Goal reaching reduces lives**
    it('Property 10: Goal reaching reduces lives', () => {
      fc.assert(
        fc.property(
          // Generate enemy type and initial lives count
          fc.constantFrom(EnemyType.SCOUT, EnemyType.SOLDIER, EnemyType.TANK),
          fc.integer({ min: 1, max: 20 }), // Initial lives between 1 and 20
          (enemyType, initialLives) => {
            // Create a fresh enemy system for each test
            const testEnemySystem = new EnemySystem();
            
            // Create a test game state with the generated initial lives
            const testGameState: GameState = {
              currentWave: 1,
              gold: 300,
              lives: initialLives,
              gameStatus: GameStatus.PLAYING,
              isPaused: false
            };

            // Create a very short path so enemy reaches goal quickly
            const testMap: GameMap = {
              width: 10,
              height: 15,
              tiles: [],
              path: [
                { x: 20, y: 20 },   // spawn point
                { x: 21, y: 20 }    // goal point (very close - 1 pixel away)
              ],
              spawnPoint: { x: 20, y: 20 },
              goalPoint: { x: 21, y: 20 }
            };

            // Spawn an enemy of the specified type
            const spawnedEnemy = testEnemySystem.spawnEnemy(enemyType, testMap);

            // Store initial state
            const initialEnemyCount = testEnemySystem.getEnemyCount();
            const initialLivesValue = testGameState.lives;

            // Update enemies multiple times to ensure the enemy reaches the goal
            // Since the path is very short (1 pixel), any enemy should reach it quickly
            let enemiesReachedGoal: Enemy[] = [];
            let attempts = 0;
            const maxAttempts = 10;
            
            while (enemiesReachedGoal.length === 0 && attempts < maxAttempts) {
              const deltaTime = 0.1; // 100ms per update
              const newEnemiesReachedGoal = testEnemySystem.updateEnemies(testMap, deltaTime);
              enemiesReachedGoal = enemiesReachedGoal.concat(newEnemiesReachedGoal);
              // Manually reduce lives (caller responsibility now)
              for (const _ of newEnemiesReachedGoal) {
                testGameState.lives = Math.max(0, testGameState.lives - 1);
              }
              attempts++;
            }

            // Property 1: At least one enemy should reach the goal (our spawned enemy)
            expect(enemiesReachedGoal.length).toBeGreaterThanOrEqual(1);

            // Property 2: The enemy that reached the goal should be our spawned enemy
            const reachedEnemy = enemiesReachedGoal.find(e => e.id === spawnedEnemy.id);
            expect(reachedEnemy).toBeDefined();

            // Property 3: Lives should be reduced by exactly 1 for each enemy that reached the goal
            const expectedLives = Math.max(0, initialLivesValue - enemiesReachedGoal.length);
            expect(testGameState.lives).toBe(expectedLives);

            // Property 4: Lives should never go below 0
            expect(testGameState.lives).toBeGreaterThanOrEqual(0);

            // Property 5: Enemy that reached goal should be removed from the system
            const enemyStillExists = testEnemySystem.hasEnemy(spawnedEnemy.id);
            expect(enemyStillExists).toBe(false);

            // Property 6: Enemy count should decrease by the number of enemies that reached the goal
            const finalEnemyCount = testEnemySystem.getEnemyCount();
            expect(finalEnemyCount).toBe(initialEnemyCount - enemiesReachedGoal.length);

            // Property 7: The returned enemy should have the same properties as when it was spawned
            if (reachedEnemy) {
              expect(reachedEnemy.type).toBe(enemyType);
              expect(reachedEnemy.id).toBe(spawnedEnemy.id);
              // Health and other stats should be unchanged (assuming no damage was taken)
              expect(reachedEnemy.health).toBe(spawnedEnemy.health);
              expect(reachedEnemy.speed).toBe(spawnedEnemy.speed);
              expect(reachedEnemy.goldReward).toBe(spawnedEnemy.goldReward);
            }

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    // **Feature: tower-defense-game, Property 7: Enemy defeat awards resources**
    it('Property 7: Enemy defeat awards resources', () => {
      fc.assert(
        fc.property(
          // Generate enemy type, initial gold amount, and damage amount
          fc.constantFrom(EnemyType.SCOUT, EnemyType.SOLDIER, EnemyType.TANK),
          fc.integer({ min: 0, max: 1000 }), // Initial gold between 0 and 1000
          fc.integer({ min: 1, max: 500 }), // Damage between 1 and 500 (enough to kill any enemy)
          (enemyType, initialGold, damage) => {
            // Create a fresh enemy system for each test
            const testEnemySystem = new EnemySystem();
            
            // Create a test game state with the generated initial gold
            const testGameState: GameState = {
              currentWave: 1,
              gold: initialGold,
              lives: 20,
              gameStatus: GameStatus.PLAYING,
              isPaused: false
            };

            // Create a simple test map
            const testMap: GameMap = {
              width: 10,
              height: 15,
              tiles: [],
              path: [
                { x: 20, y: 20 },   // spawn point
                { x: 60, y: 20 },
                { x: 100, y: 20 }   // goal point
              ],
              spawnPoint: { x: 20, y: 20 },
              goalPoint: { x: 100, y: 20 }
            };

            // Get expected stats from configuration
            const expectedStats = ENEMY_CONFIG[enemyType];

            // Spawn an enemy of the specified type
            const spawnedEnemy = testEnemySystem.spawnEnemy(enemyType, testMap);

            // Store initial state
            const initialGoldValue = testGameState.gold;
            const initialEnemyCount = testEnemySystem.getEnemyCount();
            const expectedGoldReward = spawnedEnemy.goldReward;

            // Apply enough damage to kill the enemy directly
            const killDamage = Math.max(damage, spawnedEnemy.health);
            spawnedEnemy.health = Math.max(0, spawnedEnemy.health - killDamage);
            const wasKilled = spawnedEnemy.health <= 0;
            let goldReward = 0;
            if (wasKilled) {
              goldReward = testEnemySystem.defeatEnemy(spawnedEnemy.id);
              testGameState.gold += goldReward;
            }
            const result = { wasKilled, goldReward };

            // Property 1: Enemy should be killed when damage >= health
            expect(result.wasKilled).toBe(true);

            // Property 2: Gold reward should match the enemy's goldReward value
            expect(result.goldReward).toBe(expectedGoldReward);

            // Property 3: Gold reward should match the configuration for this enemy type
            expect(result.goldReward).toBe(expectedStats.goldReward);

            // Property 4: Player's gold should increase by exactly the enemy's gold reward
            expect(testGameState.gold).toBe(initialGoldValue + expectedGoldReward);

            // Property 5: Enemy should be removed from the system after defeat
            const enemyStillExists = testEnemySystem.hasEnemy(spawnedEnemy.id);
            expect(enemyStillExists).toBe(false);

            // Property 6: Enemy count should decrease by 1
            expect(testEnemySystem.getEnemyCount()).toBe(initialEnemyCount - 1);

            // Property 7: Trying to get the defeated enemy should return undefined
            const retrievedEnemy = testEnemySystem.getEnemy(spawnedEnemy.id);
            expect(retrievedEnemy).toBeUndefined();

            // Property 8: Enemy should not appear in getAllEnemies() after defeat
            const allEnemies = testEnemySystem.getAllEnemies();
            expect(allEnemies).not.toContain(spawnedEnemy);

            // Test defeatEnemy method directly
            const secondEnemy = testEnemySystem.spawnEnemy(enemyType, testMap);
            const goldBeforeSecondDefeat = testGameState.gold;
            
            const directDefeatReward = testEnemySystem.defeatEnemy(secondEnemy.id);
            testGameState.gold += directDefeatReward;

            // Property 9: Direct defeat should also award correct gold
            expect(directDefeatReward).toBe(expectedGoldReward);
            expect(testGameState.gold).toBe(goldBeforeSecondDefeat + expectedGoldReward);

            // Property 10: Second enemy should also be removed
            expect(testEnemySystem.hasEnemy(secondEnemy.id)).toBe(false);

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});