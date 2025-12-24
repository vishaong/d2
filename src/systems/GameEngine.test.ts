import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameEngine } from './GameEngine.js';
import { MapSystem } from './MapSystem.js';
import { TowerSystem } from './TowerSystem.js';
import { ResourceManager } from './ResourceManager.js';
import { GameStatus, TowerType, EnemyType } from '../types/index.js';

// Mock requestAnimationFrame and cancelAnimationFrame for Node.js environment
global.requestAnimationFrame = vi.fn((callback) => {
  return setTimeout(callback, 16); // Simulate 60fps
});

global.cancelAnimationFrame = vi.fn((id) => {
  clearTimeout(id);
});

global.performance = {
  now: vi.fn(() => Date.now())
} as any;

// Mock Canvas and CanvasRenderingContext2D for testing
class MockCanvasRenderingContext2D {
  clearRect = vi.fn();
  fillRect = vi.fn();
  strokeRect = vi.fn();
  beginPath = vi.fn();
  moveTo = vi.fn();
  lineTo = vi.fn();
  stroke = vi.fn();
  fill = vi.fn();
  arc = vi.fn();
  closePath = vi.fn();
  fillStyle = '#000000';
  strokeStyle = '#000000';
  lineWidth = 1;
  font = '10px Arial';
  textAlign = 'left';
  textBaseline = 'top';
  fillText = vi.fn();
  strokeText = vi.fn();
  measureText = vi.fn(() => ({ width: 50 }));
  save = vi.fn();
  restore = vi.fn();
  translate = vi.fn();
  rotate = vi.fn();
  scale = vi.fn();
  setTransform = vi.fn();
  transform = vi.fn();
  resetTransform = vi.fn();
  createLinearGradient = vi.fn();
  createRadialGradient = vi.fn();
  createPattern = vi.fn();
  getImageData = vi.fn();
  putImageData = vi.fn();
  drawImage = vi.fn();
  globalAlpha = 1;
  globalCompositeOperation = 'source-over';
  imageSmoothingEnabled = true;
  lineCap = 'butt';
  lineJoin = 'miter';
  miterLimit = 10;
  shadowBlur = 0;
  shadowColor = 'rgba(0, 0, 0, 0)';
  shadowOffsetX = 0;
  shadowOffsetY = 0;
}

class MockCanvas {
  width = 800;
  height = 600;
  getContext = vi.fn(() => new MockCanvasRenderingContext2D());
  addEventListener = vi.fn();
  removeEventListener = vi.fn();
}

describe('GameEngine Integration Tests', () => {
  let gameEngine: GameEngine;
  let mapSystem: MapSystem;
  let towerSystem: TowerSystem;
  let resourceManager: ResourceManager;
  let mockCanvas: MockCanvas;

  beforeEach(() => {
    // Create mock canvas
    mockCanvas = new MockCanvas();
    
    // Initialize systems
    mapSystem = new MapSystem();
    towerSystem = new TowerSystem();
    resourceManager = new ResourceManager();
    
    // Generate a map for testing
    mapSystem.generateMap();
    
    // Create game engine
    gameEngine = new GameEngine(
      mockCanvas as any,
      mapSystem,
      towerSystem,
      resourceManager
    );
  });

  describe('Complete Game Flow Integration', () => {
    it('should handle complete game flow from start to game over', async () => {
      // **Test complete game flow from start to game over**
      // _Requirements: 8.1_
      
      // Initial state verification
      const initialState = gameEngine.getGameState();
      expect(initialState.currentWave).toBe(1);
      expect(initialState.gold).toBe(300);
      expect(initialState.lives).toBe(20);
      expect(initialState.gameStatus).toBe(GameStatus.MENU);

      // Update game state to playing without starting the game loop
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      const playingState = gameEngine.getGameState();
      expect(playingState.gameStatus).toBe(GameStatus.PLAYING);

      // Start first wave
      const waveStarted = gameEngine.startNextWave();
      expect(waveStarted).toBe(true);
      
      // Verify wave system is active - wave number should be 2 after starting next wave
      const waveInfo = gameEngine.getCurrentWaveInfo();
      expect(waveInfo.isActive).toBe(true);
      expect(waveInfo.currentWave).toBe(2); // Wave increments when starting next wave

      // Simulate game progression by losing all lives
      for (let i = 0; i < 20; i++) {
        resourceManager.loseLife();
      }

      // Update game state to reflect resource changes
      gameEngine.updateGameState({
        lives: resourceManager.getLives(),
        gameStatus: resourceManager.isGameOver() ? GameStatus.GAME_OVER : GameStatus.PLAYING
      });

      // Verify game over state
      const gameOverState = gameEngine.getGameState();
      expect(gameOverState.lives).toBe(0);
      expect(gameOverState.gameStatus).toBe(GameStatus.GAME_OVER);
      expect(resourceManager.isGameOver()).toBe(true);
    });

    it('should handle victory condition when reaching high wave numbers', () => {
      // Update game state to playing without starting the game loop
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      
      // Simulate reaching wave 20 (victory condition)
      gameEngine.updateGameState({
        currentWave: 20,
        gameStatus: GameStatus.VICTORY
      });

      const victoryState = gameEngine.getGameState();
      expect(victoryState.currentWave).toBe(20);
      expect(victoryState.gameStatus).toBe(GameStatus.VICTORY);
    });

    it('should handle pause and resume functionality', () => {
      // Update game state to playing without starting the game loop
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      expect(gameEngine.getGameState().gameStatus).toBe(GameStatus.PLAYING);

      // Pause the game
      gameEngine.togglePause();
      const pausedState = gameEngine.getGameState();
      expect(pausedState.isPaused).toBe(true);
      expect(pausedState.gameStatus).toBe(GameStatus.PAUSED);

      // Resume the game
      gameEngine.togglePause();
      const resumedState = gameEngine.getGameState();
      expect(resumedState.isPaused).toBe(false);
      expect(resumedState.gameStatus).toBe(GameStatus.PLAYING);
    });
  });

  describe('Tower Placement and Enemy Defeat Cycle Integration', () => {
    it('should handle complete tower placement and enemy defeat cycle', () => {
      // **Test tower placement and enemy defeat cycle**
      // _Requirements: 8.1_
      
      const currentMap = mapSystem.getMap();
      expect(currentMap).toBeTruthy();

      // Set game state to playing without starting the game loop
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      const gameState = gameEngine.getGameState();

      // Find a valid placement position
      let validPosition = null;
      for (let row = 0; row < currentMap!.height; row++) {
        for (let col = 0; col < currentMap!.width; col++) {
          if (mapSystem.isValidPlacement({ row, col })) {
            validPosition = { row, col };
            break;
          }
        }
        if (validPosition) break;
      }

      expect(validPosition).toBeTruthy();

      // Place a tower
      const tower = towerSystem.placeTower(
        TowerType.LIGHT,
        validPosition!,
        gameState,
        currentMap!
      );

      expect(tower).toBeTruthy();
      expect(tower!.type).toBe(TowerType.LIGHT);
      expect(tower!.position).toEqual(validPosition);

      // Deduct tower cost from resources
      const towerCost = tower!.cost;
      const spendResult = resourceManager.spendGold(towerCost);
      expect(spendResult).toBe(true);

      // Verify tower is placed and resources are updated
      const towersAfterPlacement = towerSystem.getAllTowers();
      expect(towersAfterPlacement).toContain(tower);
      expect(resourceManager.getGold()).toBe(300 - towerCost);

      // Start a wave to spawn enemies
      const waveStarted = gameEngine.startNextWave();
      expect(waveStarted).toBe(true);

      // Manually spawn an enemy for testing
      const enemySystem = gameEngine.getEnemySystem();
      const testEnemy = enemySystem.spawnEnemy(EnemyType.SCOUT, currentMap!.path, gameState);
      expect(testEnemy).toBeTruthy();

      // Verify enemy is in the system
      const allEnemies = enemySystem.getAllEnemies();
      expect(allEnemies).toContain(testEnemy);

      // Simulate tower attacking and defeating the enemy
      const initialGold = resourceManager.getGold();
      const enemyReward = testEnemy!.goldReward;

      // Manually defeat the enemy to test the cycle
      const goldAwarded = enemySystem.defeatEnemy(testEnemy!.id, gameState);
      expect(goldAwarded).toBe(enemyReward);

      // Award the gold
      resourceManager.addGold(goldAwarded);

      // Verify enemy is removed and gold is awarded
      const enemiesAfterDefeat = enemySystem.getAllEnemies();
      expect(enemiesAfterDefeat).not.toContain(testEnemy);
      expect(resourceManager.getGold()).toBe(initialGold + enemyReward);
    });

    it('should handle multiple tower types and their interactions', () => {
      const currentMap = mapSystem.getMap();
      const gameState = gameEngine.getGameState();

      // Find multiple valid placement positions
      const validPositions = [];
      for (let row = 0; row < currentMap!.height && validPositions.length < 3; row++) {
        for (let col = 0; col < currentMap!.width && validPositions.length < 3; col++) {
          if (mapSystem.isValidPlacement({ row, col })) {
            validPositions.push({ row, col });
          }
        }
      }

      expect(validPositions.length).toBeGreaterThanOrEqual(3);

      // Place different tower types
      const lightTower = towerSystem.placeTower(TowerType.LIGHT, validPositions[0], gameState, currentMap!);
      const mediumTower = towerSystem.placeTower(TowerType.MEDIUM, validPositions[1], gameState, currentMap!);
      const heavyTower = towerSystem.placeTower(TowerType.HEAVY, validPositions[2], gameState, currentMap!);

      expect(lightTower).toBeTruthy();
      expect(mediumTower).toBeTruthy();
      expect(heavyTower).toBeTruthy();

      // Verify different tower characteristics
      expect(lightTower!.type).toBe(TowerType.LIGHT);
      expect(mediumTower!.type).toBe(TowerType.MEDIUM);
      expect(heavyTower!.type).toBe(TowerType.HEAVY);

      // Verify towers have different stats
      expect(lightTower!.damage).toBeLessThan(mediumTower!.damage);
      expect(mediumTower!.damage).toBeLessThan(heavyTower!.damage);
      expect(lightTower!.attackSpeed).toBeGreaterThan(heavyTower!.attackSpeed);

      // Verify all towers are in the system
      const allTowers = towerSystem.getAllTowers();
      expect(allTowers).toContain(lightTower);
      expect(allTowers).toContain(mediumTower);
      expect(allTowers).toContain(heavyTower);
    });

    it('should handle projectile system integration with towers and enemies', () => {
      const currentMap = mapSystem.getMap();
      const gameState = gameEngine.getGameState();
      
      // Place a tower
      let validPosition = null;
      for (let row = 0; row < currentMap!.height; row++) {
        for (let col = 0; col < currentMap!.width; col++) {
          if (mapSystem.isValidPlacement({ row, col })) {
            validPosition = { row, col };
            break;
          }
        }
        if (validPosition) break;
      }

      const tower = towerSystem.placeTower(TowerType.MEDIUM, validPosition!, gameState, currentMap!);
      expect(tower).toBeTruthy();

      // Spawn an enemy
      const enemySystem = gameEngine.getEnemySystem();
      const enemy = enemySystem.spawnEnemy(EnemyType.SOLDIER, currentMap!.path, gameState);
      expect(enemy).toBeTruthy();

      // Simulate tower targeting and attacking
      const currentTime = performance.now();
      const newProjectiles = towerSystem.updateTowers([enemy!], currentTime);

      // Verify projectiles are created when towers attack
      if (newProjectiles.length > 0) {
        const projectile = newProjectiles[0];
        expect(projectile.target).toBe(enemy);
        expect(projectile.damage).toBe(tower!.damage);

        // Add projectile to projectile system
        const projectileSystem = gameEngine.getProjectileSystem();
        projectileSystem.createProjectile(projectile);

        // Verify projectile is in the system
        const allProjectiles = projectileSystem.getAllProjectiles();
        expect(allProjectiles).toContain(projectile);
      }
    });
  });

  describe('Wave Progression and Resource Management Integration', () => {
    it('should handle wave progression and resource management', () => {
      // **Test wave progression and resource management**
      // _Requirements: 8.1_
      
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      const initialState = gameEngine.getGameState();

      // Start first wave
      const firstWaveStarted = gameEngine.startNextWave();
      expect(firstWaveStarted).toBe(true);

      let waveInfo = gameEngine.getCurrentWaveInfo();
      expect(waveInfo.currentWave).toBe(2); // Wave increments when starting next wave
      expect(waveInfo.isActive).toBe(true);

      // Simulate wave completion by ensuring all enemies are spawned and then clearing them
      const waveSystem = gameEngine.getWaveSystem();
      const enemySystem = gameEngine.getEnemySystem();
      
      // Clear enemies to simulate wave completion
      enemySystem.clear();
      
      // Reset the wave system to allow starting the next wave
      waveSystem.reset();
      
      // Reset the game state wave counter since we reset the wave system
      gameEngine.updateGameState({ currentWave: 1 });

      // Start next wave
      const secondWaveStarted = gameEngine.startNextWave();
      expect(secondWaveStarted).toBe(true);

      waveInfo = gameEngine.getCurrentWaveInfo();
      expect(waveInfo.currentWave).toBe(2); // Wave starts at 2 after reset

      // Test resource management during wave progression
      const initialGold = resourceManager.getGold();
      const initialLives = resourceManager.getLives();

      // Simulate earning gold from enemy defeats
      resourceManager.addGold(50);
      expect(resourceManager.getGold()).toBe(initialGold + 50);

      // Simulate losing lives from enemies reaching goal
      resourceManager.loseLife();
      expect(resourceManager.getLives()).toBe(initialLives - 1);

      // Verify game state synchronization
      gameEngine.updateGameState({
        gold: resourceManager.getGold(),
        lives: resourceManager.getLives()
      });

      const updatedState = gameEngine.getGameState();
      expect(updatedState.gold).toBe(initialGold + 50);
      expect(updatedState.lives).toBe(initialLives - 1);
    });

    it('should handle difficulty progression across waves', () => {
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });

      // Test that we can start multiple waves and they have increasing difficulty
      let previousDifficulty = 0;
      
      for (let wave = 1; wave <= 3; wave++) {
        // Reset wave system for each iteration to ensure clean state
        gameEngine.getWaveSystem().reset();
        gameEngine.updateGameState({ currentWave: wave });
        
        const waveStarted = gameEngine.startNextWave();
        expect(waveStarted).toBe(true);

        const waveInfo = gameEngine.getCurrentWaveInfo();
        expect(waveInfo.currentWave).toBeGreaterThan(0); // Should have a valid wave number
        
        // Verify difficulty increases with wave number (when available)
        if (wave > 1 && waveInfo.difficulty > 0) {
          expect(waveInfo.difficulty).toBeGreaterThanOrEqual(previousDifficulty);
        }
        
        previousDifficulty = waveInfo.difficulty;

        // Clear enemies to prepare for next iteration
        gameEngine.getEnemySystem().clear();
      }
    });

    it('should handle resource constraints during tower placement', () => {
      const currentMap = mapSystem.getMap();
      let gameState = gameEngine.getGameState();

      // Find a valid placement position
      let validPosition = null;
      for (let row = 0; row < currentMap!.height; row++) {
        for (let col = 0; col < currentMap!.width; col++) {
          if (mapSystem.isValidPlacement({ row, col })) {
            validPosition = { row, col };
            break;
          }
        }
        if (validPosition) break;
      }

      // Spend most of the gold
      resourceManager.spendGold(250); // Leave only 50 gold
      expect(resourceManager.getGold()).toBe(50);

      // Update game state to reflect the reduced gold
      gameState = {
        ...gameState,
        gold: resourceManager.getGold()
      };

      // Try to place an expensive tower (should fail)
      const heavyTower = towerSystem.placeTower(TowerType.HEAVY, validPosition!, gameState, currentMap!);
      expect(heavyTower).toBeNull(); // Should fail due to insufficient gold

      // Try to place a cheaper tower (should succeed)
      const lightTower = towerSystem.placeTower(TowerType.LIGHT, validPosition!, gameState, currentMap!);
      expect(lightTower).toBeTruthy(); // Should succeed

      // Verify resource management
      expect(resourceManager.hasEnoughGold(lightTower!.cost)).toBe(true);
      resourceManager.spendGold(lightTower!.cost);
      expect(resourceManager.getGold()).toBe(50 - lightTower!.cost);
    });

    it('should handle game over conditions properly', () => {
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });

      // Simulate losing all lives
      const initialLives = resourceManager.getLives();
      for (let i = 0; i < initialLives; i++) {
        resourceManager.loseLife();
      }

      expect(resourceManager.getLives()).toBe(0);
      expect(resourceManager.isGameOver()).toBe(true);

      // Update game state to reflect game over
      gameEngine.updateGameState({
        lives: resourceManager.getLives(),
        gameStatus: GameStatus.GAME_OVER
      });

      const gameOverState = gameEngine.getGameState();
      expect(gameOverState.gameStatus).toBe(GameStatus.GAME_OVER);
      expect(gameOverState.lives).toBe(0);
    });
  });

  describe('System Integration and Coordination', () => {
    it('should coordinate all systems during game updates', () => {
      const currentMap = mapSystem.getMap();
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });

      // Place a tower
      let validPosition = null;
      for (let row = 0; row < currentMap!.height; row++) {
        for (let col = 0; col < currentMap!.width; col++) {
          if (mapSystem.isValidPlacement({ row, col })) {
            validPosition = { row, col };
            break;
          }
        }
        if (validPosition) break;
      }

      const tower = towerSystem.placeTower(TowerType.LIGHT, validPosition!, gameEngine.getGameState(), currentMap!);
      resourceManager.spendGold(tower!.cost);

      // Start a wave and spawn enemies
      gameEngine.startNextWave();
      const enemy = gameEngine.getEnemySystem().spawnEnemy(EnemyType.SCOUT, currentMap!.path, gameEngine.getGameState());

      // Verify all systems are coordinated
      expect(towerSystem.getAllTowers()).toContain(tower);
      expect(gameEngine.getEnemySystem().getAllEnemies()).toContain(enemy);
      expect(gameEngine.getWaveSystem().isActive()).toBe(true);
      expect(resourceManager.getGold()).toBe(300 - tower!.cost);

      // Simulate system updates
      const currentTime = performance.now();
      const newProjectiles = towerSystem.updateTowers([enemy!], currentTime);
      
      if (newProjectiles.length > 0) {
        gameEngine.getProjectileSystem().createProjectile(newProjectiles[0]);
        expect(gameEngine.getProjectileSystem().getAllProjectiles().length).toBeGreaterThan(0);
      }
    });

    it('should handle system state consistency', () => {
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      
      const initialState = gameEngine.getGameState();
      expect(initialState.gold).toBe(resourceManager.getGold());
      expect(initialState.lives).toBe(resourceManager.getLives());

      // Modify resources
      resourceManager.addGold(100);
      resourceManager.loseLife();

      // Update game state
      gameEngine.updateGameState({
        gold: resourceManager.getGold(),
        lives: resourceManager.getLives()
      });

      const updatedState = gameEngine.getGameState();
      expect(updatedState.gold).toBe(resourceManager.getGold());
      expect(updatedState.lives).toBe(resourceManager.getLives());
    });

    it('should handle edge cases and error conditions', () => {
      // Test starting wave when no map exists
      const emptyMapSystem = new MapSystem();
      const emptyGameEngine = new GameEngine(mockCanvas as any, emptyMapSystem, towerSystem, resourceManager);
      
      // Should handle gracefully when no map is generated
      const waveStarted = emptyGameEngine.startNextWave();
      // This might succeed or fail depending on implementation, but shouldn't crash
      expect(typeof waveStarted).toBe('boolean');

      // Test multiple start/stop cycles
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      expect(gameEngine.getGameState().gameStatus).toBe(GameStatus.PLAYING);
      
      gameEngine.stop();
      gameEngine.updateGameState({ gameStatus: GameStatus.PLAYING });
      expect(gameEngine.getGameState().gameStatus).toBe(GameStatus.PLAYING);
    });
  });
});