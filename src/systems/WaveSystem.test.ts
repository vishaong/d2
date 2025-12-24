import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { WaveSystem } from './WaveSystem.js';
import { EnemySystem } from './EnemySystem.js';
import { GameState, Map as GameMap } from '../types/entities.js';
import { GameStatus, EnemyType } from '../types/core.js';

describe('WaveSystem', () => {
  let waveSystem: WaveSystem;
  let enemySystem: EnemySystem;
  let gameState: GameState;
  let mockMap: GameMap;

  beforeEach(() => {
    enemySystem = new EnemySystem();
    waveSystem = new WaveSystem(enemySystem);
    
    gameState = {
      currentWave: 1,
      gold: 300,
      lives: 20,
      gameStatus: GameStatus.PLAYING,
      isPaused: false
    };

    mockMap = {
      width: 15,
      height: 10,
      tiles: [],
      path: [
        { x: 0, y: 50 },
        { x: 100, y: 50 },
        { x: 200, y: 50 }
      ],
      spawnPoint: { x: 0, y: 50 },
      goalPoint: { x: 200, y: 50 }
    };
  });

  describe('Wave Configuration', () => {
    it('should have predefined wave configurations', () => {
      const wave1Config = waveSystem.getWaveConfig(1);
      expect(wave1Config).toBeDefined();
      expect(wave1Config?.waveNumber).toBe(1);
      expect(wave1Config?.totalEnemies).toBeGreaterThan(0);
    });

    it('should generate dynamic waves for higher wave numbers', () => {
      const wave10Config = waveSystem.getWaveConfig(10);
      expect(wave10Config).toBeDefined();
      expect(wave10Config?.waveNumber).toBe(10);
      expect(wave10Config?.totalEnemies).toBeGreaterThan(0);
    });
  });

  describe('Wave Starting', () => {
    it('should start a wave successfully', () => {
      const success = waveSystem.startWave(1, gameState);
      expect(success).toBe(true);
      expect(waveSystem.isActive()).toBe(true);
      expect(gameState.currentWave).toBe(1);
    });

    it('should not start a wave if one is already active', () => {
      waveSystem.startWave(1, gameState);
      const success = waveSystem.startWave(2, gameState);
      expect(success).toBe(false);
      expect(gameState.currentWave).toBe(1); // Should remain unchanged
    });
  });

  describe('Difficulty Progression', () => {
    it('should have increasing difficulty for consecutive waves', () => {
      const wave1Config = waveSystem.getWaveConfig(1);
      const wave2Config = waveSystem.getWaveConfig(2);
      const wave5Config = waveSystem.getWaveConfig(5);

      expect(wave1Config).toBeDefined();
      expect(wave2Config).toBeDefined();
      expect(wave5Config).toBeDefined();

      const difficulty1 = waveSystem.calculateWaveDifficulty(wave1Config!);
      const difficulty2 = waveSystem.calculateWaveDifficulty(wave2Config!);
      const difficulty5 = waveSystem.calculateWaveDifficulty(wave5Config!);

      expect(difficulty2).toBeGreaterThanOrEqual(difficulty1);
      expect(difficulty5).toBeGreaterThan(difficulty2);
    });

    it('should validate difficulty progression correctly', () => {
      const validation = waveSystem.validateDifficultyProgression(1, 3);
      expect(validation.isValid).toBe(true);
      expect(validation.violations).toHaveLength(0);
    });

    it('should provide wave progression information', () => {
      const waveInfo = waveSystem.getWaveProgressionInfo(3);
      
      expect(waveInfo.waveNumber).toBe(3);
      expect(waveInfo.difficulty).toBeGreaterThan(0);
      expect(waveInfo.totalEnemies).toBeGreaterThan(0);
      expect(waveInfo.difficultyTier).toBeGreaterThanOrEqual(1);
      expect(typeof waveInfo.isProgressionWave).toBe('boolean');
    });
  });

  describe('Wave Comparison', () => {
    it('should compare wave difficulties correctly', () => {
      const comparison = waveSystem.compareWaveDifficulty(1, 3);
      
      expect(comparison.wave1Difficulty).toBeGreaterThan(0);
      expect(comparison.wave2Difficulty).toBeGreaterThan(0);
      expect(comparison.isProgressive).toBe(true);
      expect(comparison.difficultyIncrease).toBeGreaterThan(0);
      expect(comparison.percentageIncrease).toBeGreaterThan(0);
    });
  });

  describe('Dynamic Wave Generation', () => {
    it('should generate waves with appropriate enemy distribution for early waves', () => {
      const wave3Config = waveSystem.getWaveConfig(3); // Changed to wave 3 which has soldiers
      expect(wave3Config).toBeDefined();
      
      // Wave 3 should have scouts and soldiers, but no tanks
      const hasScouts = wave3Config!.enemies.some(group => group.type === EnemyType.SCOUT);
      const hasSoldiers = wave3Config!.enemies.some(group => group.type === EnemyType.SOLDIER);
      const hasTanks = wave3Config!.enemies.some(group => group.type === EnemyType.TANK);
      
      expect(hasScouts).toBe(true);
      expect(hasSoldiers).toBe(true);
      expect(hasTanks).toBe(false);
    });

    it('should introduce tanks in later waves', () => {
      const wave5Config = waveSystem.getWaveConfig(5);
      expect(wave5Config).toBeDefined();
      
      // Later waves should include tanks
      const hasTanks = wave5Config!.enemies.some(group => group.type === EnemyType.TANK);
      expect(hasTanks).toBe(true);
    });

    it('should have faster spawn rates for higher waves', () => {
      const wave1Config = waveSystem.getWaveConfig(1);
      const wave10Config = waveSystem.getWaveConfig(10);
      
      expect(wave1Config).toBeDefined();
      expect(wave10Config).toBeDefined();
      
      // Find scout groups in both waves for comparison
      const wave1Scout = wave1Config!.enemies.find(group => group.type === EnemyType.SCOUT);
      const wave10Scout = wave10Config!.enemies.find(group => group.type === EnemyType.SCOUT);
      
      if (wave1Scout && wave10Scout) {
        expect(wave10Scout.spawnDelay).toBeLessThan(wave1Scout.spawnDelay);
      }
    });
  });

  describe('Wave Progress Tracking', () => {
    it('should return null progress when no wave is active', () => {
      const progress = waveSystem.getCurrentWaveProgress();
      expect(progress).toBeNull();
    });

    it('should track wave progress when active', () => {
      waveSystem.startWave(1, gameState);
      const progress = waveSystem.getCurrentWaveProgress();
      
      expect(progress).toBeDefined();
      expect(progress!.enemiesSpawned).toBe(0);
      expect(progress!.totalEnemies).toBeGreaterThan(0);
      expect(progress!.currentGroup).toBe(1);
      expect(progress!.spawnProgress).toBe(0);
      expect(progress!.isComplete).toBe(false);
    });
  });

  describe('Wave Reset', () => {
    it('should reset wave system to initial state', () => {
      waveSystem.startWave(3, gameState);
      expect(waveSystem.isActive()).toBe(true);
      expect(waveSystem.getCurrentWaveNumber()).toBe(3); // Should be the wave we started
      
      waveSystem.reset();
      expect(waveSystem.isActive()).toBe(false);
      expect(waveSystem.getCurrentWaveNumber()).toBe(1);
    });
  });

  describe('Property-Based Tests', () => {
    // **Feature: tower-defense-game, Property 8: Wave spawning follows configuration**
    it('should spawn enemies according to wave configuration', () => {
      fc.assert(fc.property(
        fc.integer({ min: 1, max: 20 }), // Wave number
        (waveNumber) => {
          // Reset systems for clean test
          waveSystem.reset();
          enemySystem.clear();
          
          // Get the wave configuration
          const waveConfig = waveSystem.getWaveConfig(waveNumber);
          expect(waveConfig).toBeDefined();
          
          if (!waveConfig) return true; // Skip if no config
          
          // Start the wave
          const startSuccess = waveSystem.startWave(waveNumber, gameState);
          expect(startSuccess).toBe(true);
          
          // Verify wave configuration properties
          expect(waveConfig.waveNumber).toBe(waveNumber);
          expect(waveConfig.totalEnemies).toBeGreaterThan(0);
          expect(waveConfig.enemies.length).toBeGreaterThan(0);
          
          // Verify total enemies matches sum of enemy groups
          const calculatedTotal = waveConfig.enemies.reduce((sum, group) => sum + group.count, 0);
          expect(waveConfig.totalEnemies).toBe(calculatedTotal);
          
          // Verify each enemy group has valid properties
          for (const enemyGroup of waveConfig.enemies) {
            expect(enemyGroup.count).toBeGreaterThan(0);
            expect(enemyGroup.spawnDelay).toBeGreaterThan(0);
            expect(Object.values(EnemyType)).toContain(enemyGroup.type);
          }
          
          // Verify wave spawning state is correctly initialized
          expect(waveSystem.isActive()).toBe(true);
          expect(gameState.currentWave).toBe(waveNumber);
          
          return true;
        }
      ), { numRuns: 100 });
    });

    // **Feature: tower-defense-game, Property 12: Wave difficulty progression**
    it('should have progressive difficulty increase between consecutive waves', () => {
      fc.assert(fc.property(
        fc.integer({ min: 1, max: 19 }), // Wave number (max 19 so we can test wave+1)
        (waveNumber) => {
          // Get configurations for consecutive waves
          const currentWaveConfig = waveSystem.getWaveConfig(waveNumber);
          const nextWaveConfig = waveSystem.getWaveConfig(waveNumber + 1);
          
          expect(currentWaveConfig).toBeDefined();
          expect(nextWaveConfig).toBeDefined();
          
          if (!currentWaveConfig || !nextWaveConfig) return true; // Skip if configs missing
          
          // Calculate difficulty for both waves
          const currentDifficulty = waveSystem.calculateWaveDifficulty(currentWaveConfig);
          const nextDifficulty = waveSystem.calculateWaveDifficulty(nextWaveConfig);
          
          // Verify both difficulties are positive
          expect(currentDifficulty).toBeGreaterThan(0);
          expect(nextDifficulty).toBeGreaterThan(0);
          
          // Core property: later wave should have higher difficulty
          expect(nextDifficulty).toBeGreaterThan(currentDifficulty);
          
          // Additional verification: next wave should have more enemies or stronger types
          const currentTotal = currentWaveConfig.totalEnemies;
          const nextTotal = nextWaveConfig.totalEnemies;
          
          // Either more enemies OR stronger enemy composition (measured by difficulty)
          const hasMoreEnemies = nextTotal > currentTotal;
          const hasStrongerComposition = nextDifficulty / nextTotal > currentDifficulty / currentTotal;
          
          expect(hasMoreEnemies || hasStrongerComposition).toBe(true);
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });
});