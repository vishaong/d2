// Main entry point for the Tower Defense Game
import { GameStatus, TowerType, GameState } from './types/index.js';
import { GameEngine } from './systems/GameEngine.js';
import { InputManager } from './systems/InputManager.js';
import { Renderer } from './systems/Renderer.js';
import { UISystem } from './systems/UISystem.js';
import { MapSystem } from './systems/MapSystem.js';
import { TowerSystem } from './systems/TowerSystem.js';
import { ResourceManager } from './systems/ResourceManager.js';
import { WaveSystem } from './systems/WaveSystem.js';
import { EnemySystem } from './systems/EnemySystem.js';
import { ProjectileSystem } from './systems/ProjectileSystem.js';

console.log('Tower Defense Game - Starting...');

// Initialize canvas
const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
if (!canvas) {
  console.error('Canvas element with id "gameCanvas" not found');
  throw new Error('Could not find canvas element with id "gameCanvas"');
}

console.log('Canvas found:', canvas.width + 'x' + canvas.height);

// Test canvas context
const testCtx = canvas.getContext('2d');
if (!testCtx) {
  console.error('Could not get 2D rendering context');
  throw new Error('Could not get 2D rendering context from canvas');
}
console.log('Canvas 2D context obtained successfully');

// Initialize core systems independently
console.log('Initializing core systems...');
const mapSystem = new MapSystem();
const towerSystem = new TowerSystem();
const resourceManager = new ResourceManager();
const enemySystem = new EnemySystem();
const waveSystem = new WaveSystem(enemySystem);
const projectileSystem = new ProjectileSystem();
const inputManager = new InputManager(canvas);
const renderer = new Renderer(canvas);
const uiSystem = new UISystem();

// Initialize GameEngine with required systems
const gameEngine = new GameEngine(canvas, mapSystem, towerSystem, resourceManager);

// Simple game state management (without GameEngine dependency)
let gameState: GameState = {
  currentWave: 1,
  gold: resourceManager.getGold(),
  lives: resourceManager.getLives(),
  gameStatus: GameStatus.PLAYING,
  isPaused: false
};

console.log('Core systems initialized successfully');
console.log('Initial game state:', gameState);

// Generate initial map
console.log('Generating initial map...');
mapSystem.generateMap();
const initialMap = mapSystem.getMap();
if (initialMap) {
  console.log('Initial map generated successfully:', {
    width: initialMap.width,
    height: initialMap.height,
    spawnPoint: initialMap.spawnPoint,
    goalPoint: initialMap.goalPoint,
    pathLength: initialMap.path.length
  });
} else {
  console.error('Failed to generate initial map');
}

// Set up tile size for tower system
const tileSize = inputManager.getTileSize();
towerSystem.setTileSize(Math.min(tileSize.width, tileSize.height)); // Use the smaller dimension for square tiles

// Simple wave management functions
function isWaveComplete(): boolean {
  return !waveSystem.isActive() && enemySystem.getEnemyCount() === 0;
}

function startNextWave(): boolean {
  console.log('Starting next wave:', gameState.currentWave);
  const success = waveSystem.startWave(gameState.currentWave, gameState);
  if (success) {
    console.log('Wave', gameState.currentWave, 'started successfully');
    return true;
  } else {
    console.error('Failed to start wave', gameState.currentWave);
    return false;
  }
}

function getCurrentWaveInfo() {
  return {
    currentWave: gameState.currentWave,
    isActive: waveSystem.isActive(),
    enemyCount: enemySystem.getEnemyCount()
  };
}

// Set up UI renderer for visual feedback
uiSystem.setRenderer(renderer);

// Set up UI callbacks
uiSystem.setTowerSelectCallback((towerType) => {
  console.log('Tower selected:', towerType);
  gameState.selectedTowerType = towerType;
});

uiSystem.setStartWaveCallback(() => {
  console.log('Start wave requested');
  if (isWaveComplete() && gameState.gameStatus === GameStatus.PLAYING) {
    startNextWave();
  }
});

uiSystem.setPauseCallback(() => {
  console.log('Pause/Resume requested');
  gameState.isPaused = !gameState.isPaused;
  gameState.gameStatus = gameState.isPaused ? GameStatus.PAUSED : GameStatus.PLAYING;
});

uiSystem.setRestartCallback(() => {
  console.log('Restart requested');
  // Reset all systems
  mapSystem.generateMap();
  towerSystem.clear();
  enemySystem.clear();
  projectileSystem.clear();
  waveSystem.reset();
  resourceManager.reset();
  
  // Reset game state
  gameState = {
    currentWave: 1,
    gold: resourceManager.getGold(),
    lives: resourceManager.getLives(),
    gameStatus: GameStatus.PLAYING,
    isPaused: false
  };
  
  // Clear UI selections
  uiSystem.clearTowerSelection();
  uiSystem.hideGameOverScreen();
  
  // Clear placement preview
  (canvas as any).placementPreview = null;
  
  console.log('Game restarted successfully');
});

// Handle tower placement clicks
inputManager.addEventListener('click', (event) => {
  console.log('Click detected at:', event.position, 'Grid:', event.gridCoordinate);
  
  const selectedTowerType = uiSystem.getSelectedTowerType();
  
  if (selectedTowerType) {
    // Attempt to place tower
    const currentState = gameEngine.getGameState();
    const currentMap = mapSystem.getMap();
    
    if (currentMap) {
      // Check if placement is valid
      const isValidPlacement = mapSystem.isValidPlacement(event.gridCoordinate);
      
      if (isValidPlacement) {
        // Check if player has enough gold
        const towerConfig = uiSystem.getAllTowerConfigs()[selectedTowerType];
        
        if (resourceManager.hasEnoughGold(towerConfig.cost)) {
          // Place the tower
          const tower = towerSystem.placeTower(
            selectedTowerType,
            event.gridCoordinate,
            currentState,
            currentMap
          );
          
          if (tower) {
            // Deduct cost from resources
            resourceManager.spendGold(towerConfig.cost);
            
            // Update game state
            gameEngine.updateGameState({
              gold: resourceManager.getGold()
            });
            
            // Clear tower selection after successful placement
            uiSystem.clearTowerSelection();
            
            // Show success feedback
            uiSystem.showPlacementFeedback(`${uiSystem.showTowerInfo(selectedTowerType)} placed successfully!`);
            
            console.log('Tower placed successfully:', tower);
            console.log('Tower system tile size:', tileSize);
            console.log('Tower world position:', {
              x: tower.position.col * Math.min(tileSize.width, tileSize.height) + Math.min(tileSize.width, tileSize.height) / 2,
              y: tower.position.row * Math.min(tileSize.width, tileSize.height) + Math.min(tileSize.width, tileSize.height) / 2
            });
          } else {
            uiSystem.showPlacementFeedback('Failed to place tower', true);
          }
        } else {
          uiSystem.showPlacementFeedback(`Insufficient gold! Need $${towerConfig.cost}, have $${resourceManager.getGold()}`, true);
        }
      } else {
        uiSystem.showPlacementFeedback('Invalid placement location', true);
      }
    }
  } else {
    // No tower selected, just add gold for testing
    const currentState = gameEngine.getGameState();
    gameEngine.updateGameState({
      gold: currentState.gold + 10
    });
  }
});

// Handle mouse movement for tower placement preview
canvas.addEventListener('mousemove', (event) => {
  const selectedTowerType = uiSystem.getSelectedTowerType();
  
  if (selectedTowerType) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    
    // Convert to grid coordinates
    const tileSize = inputManager.getTileSize();
    const gridCoordinate = {
      row: Math.floor(mouseY / tileSize.height),
      col: Math.floor(mouseX / tileSize.width)
    };
    
    // Check if placement is valid
    const isValidPlacement = mapSystem.isValidPlacement(gridCoordinate);
    
    // This will be rendered in the game loop
    (canvas as any).placementPreview = {
      mouseX,
      mouseY,
      isValidPlacement
    };
  } else {
    (canvas as any).placementPreview = null;
  }
});

// Test keyboard input
inputManager.addEventListener('keydown', (event) => {
  if (event.key === ' ') {
    gameEngine.togglePause();
    console.log('Game paused/resumed');
  }
  
  // ESC key to clear tower selection
  if (event.key === 'Escape') {
    uiSystem.clearTowerSelection();
    (canvas as any).placementPreview = null;
  }
  
  // Test keys for development
  if (event.key === 'l') {
    // Lose a life for testing
    resourceManager.loseLife();
    console.log('Lost a life (test). Lives remaining:', resourceManager.getLives());
  }
  
  if (event.key === 'g') {
    // Add gold for testing
    resourceManager.addGold(100);
    console.log('Added 100 gold (test). Total gold:', resourceManager.getGold());
  }
  
  if (event.key === 'w') {
    // Advance wave for testing victory condition
    const currentState = gameEngine.getGameState();
    gameEngine.updateGameState({
      currentWave: currentState.currentWave + 1
    });
    console.log('Advanced wave (test). Current wave:', currentState.currentWave + 1);
  }
});

// Update UI periodically
function updateUI() {
  // Sync resource manager with game state
  gameState.gold = resourceManager.getGold();
  gameState.lives = resourceManager.getLives();
  
  // Check for game over condition
  if (resourceManager.isGameOver() && gameState.gameStatus !== GameStatus.GAME_OVER) {
    gameState.gameStatus = GameStatus.GAME_OVER;
    console.log('Game Over - Lives reached zero');
  }
  
  // Check for victory condition
  if (gameState.currentWave >= 20 && gameState.gameStatus !== GameStatus.VICTORY && gameState.gameStatus !== GameStatus.GAME_OVER) {
    gameState.gameStatus = GameStatus.VICTORY;
    console.log('Victory - Reached wave 20!');
  }
  
  uiSystem.updateHUD(gameState);
  
  // Simple wave button logic - check if towers are placed before allowing wave start
  const hasTowers = towerSystem.getAllTowers().length > 0;
  const canStartWave = isWaveComplete() && gameState.gameStatus === GameStatus.PLAYING;
  const waveInfo = getCurrentWaveInfo();
  
  // Debug logging for wave button state
  if (gameLoopCount <= 5) {
    console.log('Wave button state check:', {
      isWaveComplete: isWaveComplete(),
      gameStatus: gameState.gameStatus,
      canStartWave: canStartWave,
      hasTowers: hasTowers,
      waveInfo: waveInfo
    });
  }
  
  uiSystem.updateStartWaveButton(canStartWave, waveInfo.isActive, hasTowers);
}

// Enhanced renderer with map, towers, enemies, and projectiles
let renderCount = 0;
function renderGame() {
  try {
    renderCount++;
    if (renderCount <= 5) {
      console.log(`renderGame() called (${renderCount})`);
    }
    renderer.clear('#2c3e50');
    if (renderCount <= 5) {
      console.log('Canvas cleared');
    }
    
    // Draw grid
    const tileSize = inputManager.getTileSize();
    const gridSize = inputManager.getGridSize();
    
    if (!tileSize || !gridSize) {
      console.error('Invalid tile size or grid size:', { tileSize, gridSize });
      return;
    }
    
    if (renderCount <= 5) {
      console.log('Drawing grid:', gridSize.width, 'x', gridSize.height, 'with tile size:', tileSize.width, 'x', tileSize.height);
    }
    renderer.drawGrid(gridSize.width, gridSize.height, tileSize.width, tileSize.height, {
      strokeStyle: '#34495e',
      lineWidth: 1
    });
    if (renderCount <= 5) {
      console.log('Grid drawn');
    }

  // Draw map tiles with enhanced visual distinction
  const currentMap = mapSystem.getMap();
  if (currentMap) {
    if (renderCount <= 5) {
      console.log('Rendering map with', currentMap.width, 'x', currentMap.height, 'tiles');
    }
    let tilesRendered = 0;
    for (let row = 0; row < currentMap.height; row++) {
      for (let col = 0; col < currentMap.width; col++) {
        const tile = currentMap.tiles[row]?.[col];
        if (tile) {
          let tileColor = '#ecf0f1'; // Default buildable
          let borderColor = '#bdc3c7';
          
          switch (tile.type) {
            case 'path':
              tileColor = '#95a5a6';
              borderColor = '#7f8c8d';
              break;
            case 'spawn':
              tileColor = '#3498db';
              borderColor = '#2980b9';
              break;
            case 'goal':
              tileColor = '#e74c3c';
              borderColor = '#c0392b';
              break;
            case 'buildable':
              if (tile.isOccupied) {
                tileColor = '#d5dbdb';
                borderColor = '#a6acaf';
              }
              break;
          }
          
          renderer.drawTile(
            { row, col },
            tileSize.width,
            tileSize.height,
            { 
              fillStyle: tileColor,
              strokeStyle: borderColor,
              lineWidth: 1
            }
          );
          tilesRendered++;

          // Add special markers for spawn and goal
          if (tile.type === 'spawn') {
            renderer.drawText('S', 
              col * tileSize.width + tileSize.width / 2,
              row * tileSize.height + tileSize.height / 2,
              {
                fillStyle: '#ffffff',
                font: 'bold 16px Arial',
                textAlign: 'center',
                textBaseline: 'middle'
              }
            );
          } else if (tile.type === 'goal') {
            renderer.drawText('G', 
              col * tileSize.width + tileSize.width / 2,
              row * tileSize.height + tileSize.height / 2,
              {
                fillStyle: '#ffffff',
                font: 'bold 16px Arial',
                textAlign: 'center',
                textBaseline: 'middle'
              }
            );
          }
        }
      }
    }
    if (renderCount <= 5) {
      console.log('Rendered', tilesRendered, 'tiles');
    }
  } else {
    if (renderCount <= 5) {
      console.warn('No map available for rendering');
    }
  }

  // Draw towers with enhanced visual effects
  const towers = towerSystem.getAllTowers();
  towers.forEach(tower => {
    const worldPos = {
      x: tower.position.col * tileSize.width + tileSize.width / 2,
      y: tower.position.row * tileSize.height + tileSize.height / 2
    };
    
    let towerColor = '#2c3e50';
    let towerBorderColor = '#34495e';
    let towerSize = 15;
    
    switch (tower.type) {
      case TowerType.LIGHT:
        towerColor = '#f39c12';
        towerBorderColor = '#e67e22';
        towerSize = 12;
        break;
      case TowerType.MEDIUM:
        towerColor = '#e67e22';
        towerBorderColor = '#d35400';
        towerSize = 15;
        break;
      case TowerType.HEAVY:
        towerColor = '#d35400';
        towerBorderColor = '#a04000';
        towerSize = 18;
        break;
    }
    
    // Draw tower base
    renderer.drawCircle(worldPos.x, worldPos.y, towerSize + 2, {
      fillStyle: '#2c3e50',
      strokeStyle: '#1a252f',
      lineWidth: 1
    });
    
    // Draw main tower
    renderer.drawCircle(worldPos.x, worldPos.y, towerSize, {
      fillStyle: towerColor,
      strokeStyle: towerBorderColor,
      lineWidth: 2
    });
    
    // Draw tower type indicator
    const typeSymbol = tower.type.charAt(0).toUpperCase();
    renderer.drawText(typeSymbol, worldPos.x, worldPos.y, {
      fillStyle: '#ffffff',
      font: 'bold 12px Arial',
      textAlign: 'center',
      textBaseline: 'middle'
    });

    // Draw targeting line if tower has a target
    if (tower.target) {
      renderer.drawLine(
        worldPos.x,
        worldPos.y,
        tower.target.position.x,
        tower.target.position.y,
        {
          strokeStyle: '#e74c3c',
          lineWidth: 2
        }
      );
    }
  });

  // Draw enemies with enhanced visual effects
  const enemies = enemySystem.getAllEnemies();
  enemies.forEach(enemy => {
    let enemyColor = '#2c3e50';
    let enemySize = 8;
    let enemyBorderColor = '#34495e';
    
    switch (enemy.type) {
      case 'scout':
        enemyColor = '#3498db';
        enemyBorderColor = '#2980b9';
        enemySize = 6;
        break;
      case 'soldier':
        enemyColor = '#e67e22';
        enemyBorderColor = '#d35400';
        enemySize = 8;
        break;
      case 'tank':
        enemyColor = '#e74c3c';
        enemyBorderColor = '#c0392b';
        enemySize = 12;
        break;
    }
    
    renderer.drawCircle(enemy.position.x, enemy.position.y, enemySize, {
      fillStyle: enemyColor,
      strokeStyle: enemyBorderColor,
      lineWidth: 2
    });
    
    // Draw enemy type indicator
    const typeSymbol = enemy.type.charAt(0).toUpperCase();
    renderer.drawText(typeSymbol, enemy.position.x, enemy.position.y, {
      fillStyle: '#ffffff',
      font: 'bold 10px Arial',
      textAlign: 'center',
      textBaseline: 'middle'
    });
    
    // Draw enhanced health bar using renderer method
    const healthBarWidth = 24;
    const healthBarHeight = 4;
    renderer.drawHealthBar(
      enemy.position.x - healthBarWidth / 2,
      enemy.position.y - enemySize - 10,
      healthBarWidth,
      healthBarHeight,
      enemy.health,
      enemy.maxHealth,
      {
        strokeStyle: '#2c3e50',
        lineWidth: 1
      }
    );
  });

  // Draw projectiles with enhanced visual effects
  const projectiles = projectileSystem.getAllProjectiles();
  projectiles.forEach(projectile => {
    // Draw projectile trail effect
    renderer.drawCircle(projectile.position.x, projectile.position.y, 5, {
      fillStyle: 'rgba(241, 196, 15, 0.3)',
      strokeStyle: 'rgba(243, 156, 18, 0.5)',
      lineWidth: 1
    });
    
    // Draw main projectile
    renderer.drawCircle(projectile.position.x, projectile.position.y, 3, {
      fillStyle: '#f1c40f',
      strokeStyle: '#f39c12',
      lineWidth: 1
    });

    // Draw targeting line to show projectile direction
    const dx = projectile.target.position.x - projectile.position.x;
    const dy = projectile.target.position.y - projectile.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 0) {
      const lineLength = Math.min(30, distance);
      const endX = projectile.position.x + (dx / distance) * lineLength;
      const endY = projectile.position.y + (dy / distance) * lineLength;
      
      renderer.drawLine(
        projectile.position.x,
        projectile.position.y,
        endX,
        endY,
        {
          strokeStyle: 'rgba(241, 196, 15, 0.6)',
          lineWidth: 2
        }
      );
    }
  });

  // Draw tower placement preview
  const placementPreview = (canvas as any).placementPreview;
  if (placementPreview) {
    uiSystem.renderTowerPlacementPreview(
      placementPreview.mouseX,
      placementPreview.mouseY,
      placementPreview.isValidPlacement
    );
  }

  renderer.drawText('Tower Defense Game', canvas.width / 2, 30, {
    fillStyle: '#ecf0f1',
    font: '24px Arial',
    textAlign: 'center'
  });

  renderer.drawText('Select a tower and click to place. Press ESC to cancel. L=lose life, G=add gold, W=advance wave', canvas.width / 2, canvas.height - 20, {
    fillStyle: '#bdc3c7',
    font: '12px Arial',
    textAlign: 'center'
  });
  
  } catch (error) {
    console.error('Error in renderGame:', error);
    // Draw error message on canvas
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#e74c3c';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      const errorMessage = error instanceof Error ? error.message : String(error);
      ctx.fillText('Rendering Error: ' + errorMessage, canvas.width / 2, canvas.height / 2);
    }
  }
}

// Use our own game loop instead of GameEngine's internal loop
// GameEngine.start() causes rendering conflicts, so we handle the loop manually

// Initial render and UI update
console.log('Starting game loop...');
updateUI();

// Game loop that updates UI and renders
let gameLoopCount = 0;
let lastUpdateTime = performance.now();

function gameLoop() {
  gameLoopCount++;
  const currentTime = performance.now();
  const deltaTime = (currentTime - lastUpdateTime) / 1000; // Convert to seconds
  lastUpdateTime = currentTime;
  
  if (gameLoopCount <= 5) {
    console.log(`gameLoop() called (${gameLoopCount})`);
  }
  
  // Update game logic if not paused
  if (!gameState.isPaused && gameState.gameStatus === GameStatus.PLAYING) {
    const currentMap = mapSystem.getMap();
    
    if (currentMap) {
      // Update wave system (handles enemy spawning)
      waveSystem.update(deltaTime, currentTime / 1000, currentMap, gameState);

      // Update enemy movement and check for goal reaches
      const enemiesReachedGoal = enemySystem.updateEnemies(currentMap, deltaTime, gameState);
      
      // Handle enemies that reached the goal (reduce lives)
      for (const enemy of enemiesReachedGoal) {
        resourceManager.loseLife();
      }

      // Update towers (targeting and attacking) - creates projectiles
      const newProjectiles = towerSystem.updateTowers(enemySystem.getAllEnemies(), currentTime);
      
      // Debug tower activity
      if (gameLoopCount <= 10 && newProjectiles.length > 0) {
        console.log(`Towers created ${newProjectiles.length} projectiles at time ${currentTime}`);
      }
      
      // Add new projectiles to projectile system
      for (const projectile of newProjectiles) {
        projectileSystem.createProjectile(projectile);
      }

      // Update projectiles (movement and collision detection)
      const expiredProjectiles = projectileSystem.updateProjectiles(
        enemySystem.getAllEnemies(), 
        deltaTime, 
        gameState
      );

      // Handle projectile hits - remove dead enemies and award gold
      for (const projectile of expiredProjectiles) {
        const target = projectile.target;
        if (target.health <= 0) {
          // Enemy was killed by projectile, remove from enemy system and award gold
          const goldReward = enemySystem.defeatEnemy(target.id, gameState);
          resourceManager.addGold(goldReward);
        }
      }

      // Clean up any remaining dead enemies (safety check)
      const goldFromCleanup = enemySystem.cleanupDeadEnemies(gameState);
      if (goldFromCleanup > 0) {
        resourceManager.addGold(goldFromCleanup);
      }

      // Check for wave completion
      if (isWaveComplete() && gameState.currentWave < 20) {
        // Wave completed, ready for next wave
      } else if (gameState.currentWave >= 20 && isWaveComplete()) {
        // Victory condition
        gameState.gameStatus = GameStatus.VICTORY;
      }
    }
  }
  
  renderGame();
  updateUI();
  requestAnimationFrame(gameLoop);
}

gameLoop();

console.log('Game systems initialized and loop started');
console.log('Systems initialized:', {
  gameEngine: !!gameEngine,
  inputManager: !!inputManager,
  renderer: !!renderer,
  uiSystem: !!uiSystem,
  mapSystem: !!mapSystem,
  towerSystem: !!towerSystem,
  resourceManager: !!resourceManager
});