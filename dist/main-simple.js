// Simplified Tower Defense Game - Direct system management
import { GameStatus, TowerType } from './types/index.js';
import { InputManager } from './systems/InputManager.js';
import { Renderer } from './systems/Renderer.js';
import { UISystem } from './systems/UISystem.js';
import { MapSystem } from './systems/MapSystem.js';
import { TowerSystem } from './systems/TowerSystem.js';
import { ResourceManager } from './systems/ResourceManager.js';
import { WaveSystem } from './systems/WaveSystem.js';
import { EnemySystem } from './systems/EnemySystem.js';
import { ProjectileSystem } from './systems/ProjectileSystem.js';
console.log('Tower Defense Game - Starting (Simplified)...');
// Initialize canvas
const canvas = document.getElementById('gameCanvas');
if (!canvas) {
    throw new Error('Could not find canvas element with id "gameCanvas"');
}
console.log('Canvas found:', canvas.width + 'x' + canvas.height);
// Initialize all systems independently
console.log('Initializing systems...');
const mapSystem = new MapSystem();
const towerSystem = new TowerSystem();
const resourceManager = new ResourceManager();
const enemySystem = new EnemySystem();
const waveSystem = new WaveSystem(enemySystem);
const projectileSystem = new ProjectileSystem();
const inputManager = new InputManager(canvas);
const renderer = new Renderer(canvas);
const uiSystem = new UISystem();
// Simple game state
let gameState = {
    currentWave: 0, // Start from 0 so first wave becomes 1
    gold: 300,
    lives: 20,
    gameStatus: GameStatus.PLAYING,
    isPaused: false
};
console.log('All systems initialized successfully');
console.log('Initial game state:', gameState);
// Generate initial map
mapSystem.setCanvasDimensions(canvas.width, canvas.height);
mapSystem.generateMap(undefined, 1); // Generate map for wave 1
const initialMap = mapSystem.getMap();
console.log('Map generated:', !!initialMap);
if (initialMap) {
    console.log('Map details:', {
        width: initialMap.width,
        height: initialMap.height,
        spawnPoint: initialMap.spawnPoint,
        goalPoint: initialMap.goalPoint,
        pathLength: initialMap.path.length
    });
    console.log('First few path points:', initialMap.path.slice(0, 5));
    console.log('Last few path points:', initialMap.path.slice(-5));
}
// Set up tile size for tower system
const tileSize = inputManager.getTileSize();
towerSystem.setTileSize(Math.min(tileSize.width, tileSize.height));
// Wave management functions
function isWaveComplete() {
    return !waveSystem.isActive() && enemySystem.getEnemyCount() === 0;
}
function startNextWave() {
    const nextWaveNumber = gameState.currentWave + 1;
    console.log('Starting next wave:', nextWaveNumber);
    // Map changes are now handled in wave completion, not wave start
    // This ensures players have time to place towers on new maps
    const success = waveSystem.startWave(nextWaveNumber, gameState);
    if (success) {
        console.log('Wave', nextWaveNumber, 'started successfully');
        // Update game state to reflect the new wave
        gameState.currentWave = nextWaveNumber;
    }
    return success;
}
/**
 * Determine if a new map should be generated for the given wave
 * @param waveNumber Current wave number
 * @returns true if new map should be generated
 */
function shouldRegenerateMap(waveNumber) {
    // Map change schedule (happens AFTER wave completion, BEFORE next wave starts):
    // After wave 3 completion -> new map for waves 4-6
    // After wave 6 completion -> new map for waves 7-9  
    // After wave 9 completion -> new map for waves 10-14
    // After every 5th wave from wave 10+ -> new map for next 5 waves
    if (waveNumber === 4)
        return true; // After wave 3 completion
    if (waveNumber === 7)
        return true; // After wave 6 completion
    if (waveNumber === 10)
        return true; // After wave 9 completion
    if (waveNumber > 10 && waveNumber % 5 === 0)
        return true; // Every 5 waves from wave 15, 20, 25...
    return false;
}
function getCurrentWaveInfo() {
    return {
        currentWave: gameState.currentWave,
        isActive: waveSystem.isActive(),
        enemyCount: enemySystem.getEnemyCount()
    };
}
// Set up UI
uiSystem.setRenderer(renderer);
uiSystem.setTowerSelectCallback((towerType) => {
    console.log('Tower selected:', towerType);
    gameState.selectedTowerType = towerType;
    // Clear any existing preview when selecting a new tower
    towerPreview = null;
});
uiSystem.setStartWaveCallback(() => {
    console.log('Start wave requested');
    if (isWaveComplete() && gameState.gameStatus === GameStatus.PLAYING) {
        startNextWave();
    }
});
uiSystem.setPauseCallback(() => {
    gameState.isPaused = !gameState.isPaused;
    gameState.gameStatus = gameState.isPaused ? GameStatus.PAUSED : GameStatus.PLAYING;
    console.log('Game paused:', gameState.isPaused);
});
uiSystem.setRestartCallback(() => {
    console.log('Restarting game...');
    // Reset everything
    mapSystem.generateMap();
    towerSystem.clear();
    enemySystem.clear();
    projectileSystem.clear();
    waveSystem.reset();
    resourceManager.reset();
    gameState = {
        currentWave: 0, // Start from 0 so first wave becomes 1
        gold: 300,
        lives: 20,
        gameStatus: GameStatus.PLAYING,
        isPaused: false
    };
    uiSystem.clearTowerSelection();
    console.log('Game restarted successfully');
});
// Handle tower placement
inputManager.addEventListener('click', (event) => {
    const selectedTowerType = uiSystem.getSelectedTowerType();
    if (selectedTowerType) {
        const currentMap = mapSystem.getMap();
        if (currentMap && mapSystem.isValidPlacement(event.gridCoordinate)) {
            const towerConfig = uiSystem.getAllTowerConfigs()[selectedTowerType];
            if (resourceManager.hasEnoughGold(towerConfig.cost)) {
                const tower = towerSystem.placeTower(selectedTowerType, event.gridCoordinate, gameState, currentMap);
                if (tower) {
                    resourceManager.spendGold(towerConfig.cost);
                    gameState.gold = resourceManager.getGold();
                    uiSystem.clearTowerSelection();
                    towerPreview = null; // Clear preview after placement
                    console.log('Tower placed:', tower.type);
                }
            }
            else {
                console.log('Not enough gold');
            }
        }
        else {
            console.log('Invalid placement');
        }
    }
});
// Handle mouse movement for tower preview
let towerPreview = null;
inputManager.addEventListener('mousemove', (event) => {
    const selectedTowerType = uiSystem.getSelectedTowerType();
    if (selectedTowerType) {
        const currentMap = mapSystem.getMap();
        const isValidPlacement = currentMap ? mapSystem.isValidPlacement(event.gridCoordinate) : false;
        towerPreview = {
            gridCoordinate: event.gridCoordinate,
            towerType: selectedTowerType,
            isValidPlacement: isValidPlacement
        };
    }
    else {
        towerPreview = null;
    }
});
// Handle keyboard input
inputManager.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
        gameState.isPaused = !gameState.isPaused;
        gameState.gameStatus = gameState.isPaused ? GameStatus.PAUSED : GameStatus.PLAYING;
    }
    if (event.key === 'Escape') {
        uiSystem.clearTowerSelection();
        towerPreview = null; // Clear tower preview
    }
    // Test keys
    if (event.key === 'g') {
        resourceManager.addGold(100);
        gameState.gold = resourceManager.getGold();
        console.log('Added gold, total:', gameState.gold);
    }
});
// Update UI
function updateUI() {
    gameState.gold = resourceManager.getGold();
    gameState.lives = resourceManager.getLives();
    if (resourceManager.isGameOver()) {
        gameState.gameStatus = GameStatus.GAME_OVER;
    }
    uiSystem.updateHUD(gameState);
    // Wave button logic - check if towers are placed
    const hasTowers = towerSystem.getAllTowers().length > 0;
    const canStartWave = isWaveComplete() && gameState.gameStatus === GameStatus.PLAYING;
    const waveInfo = getCurrentWaveInfo();
    uiSystem.updateStartWaveButton(canStartWave, waveInfo.isActive, hasTowers);
}
// Render game
function renderGame() {
    renderer.clear('#2c3e50');
    const tileSize = inputManager.getTileSize();
    const gridSize = inputManager.getGridSize();
    // Draw grid
    renderer.drawGrid(gridSize.width, gridSize.height, tileSize.width, tileSize.height, {
        strokeStyle: '#34495e',
        lineWidth: 1
    });
    // Draw map
    const currentMap = mapSystem.getMap();
    if (currentMap) {
        for (let row = 0; row < currentMap.height; row++) {
            for (let col = 0; col < currentMap.width; col++) {
                const tile = currentMap.tiles[row]?.[col];
                if (tile) {
                    let tileColor = '#ecf0f1';
                    switch (tile.type) {
                        case 'path':
                            tileColor = '#95a5a6';
                            break;
                        case 'spawn':
                            tileColor = '#3498db';
                            break;
                        case 'goal':
                            tileColor = '#e74c3c';
                            break;
                        case 'obstacle':
                            tileColor = '#34495e';
                            break;
                        case 'buildable':
                            tileColor = tile.isOccupied ? '#d5dbdb' : '#ecf0f1';
                            break;
                    }
                    renderer.drawTile({ row, col }, tileSize.width, tileSize.height, {
                        fillStyle: tileColor,
                        strokeStyle: '#bdc3c7',
                        lineWidth: 1
                    });
                    // Draw spawn/goal markers
                    if (tile.type === 'spawn') {
                        renderer.drawText('S', col * tileSize.width + tileSize.width / 2, row * tileSize.height + tileSize.height / 2, {
                            fillStyle: '#ffffff',
                            font: 'bold 16px Arial',
                            textAlign: 'center',
                            textBaseline: 'middle'
                        });
                    }
                    else if (tile.type === 'goal') {
                        renderer.drawText('G', col * tileSize.width + tileSize.width / 2, row * tileSize.height + tileSize.height / 2, {
                            fillStyle: '#ffffff',
                            font: 'bold 16px Arial',
                            textAlign: 'center',
                            textBaseline: 'middle'
                        });
                    }
                    else if (tile.type === 'obstacle') {
                        renderer.drawText('X', col * tileSize.width + tileSize.width / 2, row * tileSize.height + tileSize.height / 2, {
                            fillStyle: '#ffffff',
                            font: 'bold 16px Arial',
                            textAlign: 'center',
                            textBaseline: 'middle'
                        });
                    }
                }
            }
        }
    }
    // Draw towers
    const towers = towerSystem.getAllTowers();
    towers.forEach(tower => {
        const worldPos = {
            x: tower.position.col * tileSize.width + tileSize.width / 2,
            y: tower.position.row * tileSize.height + tileSize.height / 2
        };
        let towerColor = '#2c3e50';
        let towerSize = 15;
        let barrelLength = 15;
        let barrelWidth = 3;
        switch (tower.type) {
            case TowerType.LIGHT:
                towerColor = '#f39c12';
                towerSize = 12;
                barrelLength = 22; // Keep current length for light tower
                barrelWidth = 3; // Thin barrel
                break;
            case TowerType.MEDIUM:
                towerColor = '#e67e22';
                towerSize = 15;
                barrelLength = 25; // Longer to extend beyond tower body
                barrelWidth = 4; // Medium barrel
                break;
            case TowerType.HEAVY:
                towerColor = '#d35400';
                towerSize = 18;
                barrelLength = 28; // Much longer to extend beyond large tower body
                barrelWidth = 6; // Thick barrel
                break;
        }
        // Debug log for first few frames
        if (frameCount <= 3) {
            console.log(`Tower ${tower.type}: barrelAngle=${tower.barrelAngle}, barrelLength=${barrelLength}, barrelWidth=${barrelWidth}`);
        }
        // Draw cannon barrel FIRST (so it appears behind the tower body)
        // Ensure barrelAngle is defined, default to 0 if not
        const barrelAngle = tower.barrelAngle || 0;
        const barrelEndX = worldPos.x + Math.cos(barrelAngle) * barrelLength;
        const barrelEndY = worldPos.y + Math.sin(barrelAngle) * barrelLength;
        // Draw barrel as a thick line
        const ctx = renderer.getContext();
        ctx.save();
        ctx.strokeStyle = '#34495e';
        ctx.lineWidth = barrelWidth;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(worldPos.x, worldPos.y);
        ctx.lineTo(barrelEndX, barrelEndY);
        ctx.stroke();
        ctx.restore();
        // Draw tower base
        renderer.drawCircle(worldPos.x, worldPos.y, towerSize + 2, {
            fillStyle: '#2c3e50',
            strokeStyle: '#1a252f',
            lineWidth: 1
        });
        // Draw main tower body
        renderer.drawCircle(worldPos.x, worldPos.y, towerSize, {
            fillStyle: towerColor,
            strokeStyle: '#2c3e50',
            lineWidth: 2
        });
        const typeSymbol = tower.type.charAt(0).toUpperCase();
        renderer.drawText(typeSymbol, worldPos.x, worldPos.y, {
            fillStyle: '#ffffff',
            font: 'bold 12px Arial',
            textAlign: 'center',
            textBaseline: 'middle'
        });
        // Draw durability gauges
        drawTowerDurabilityGauges(renderer, tower, worldPos, tileSize);
        // Removed targeting line for cleaner visual effect
    });
    // Draw tower preview if a tower is selected
    if (towerPreview) {
        const previewWorldPos = {
            x: towerPreview.gridCoordinate.col * tileSize.width + tileSize.width / 2,
            y: towerPreview.gridCoordinate.row * tileSize.height + tileSize.height / 2
        };
        let previewTowerColor = '#2c3e50';
        let previewTowerSize = 15;
        let previewAlpha = towerPreview.isValidPlacement ? 0.6 : 0.3;
        let previewBorderColor = towerPreview.isValidPlacement ? '#27ae60' : '#e74c3c';
        // Set tower appearance based on type
        switch (towerPreview.towerType) {
            case TowerType.LIGHT:
                previewTowerColor = '#f39c12';
                previewTowerSize = 12;
                break;
            case TowerType.MEDIUM:
                previewTowerColor = '#e67e22';
                previewTowerSize = 15;
                break;
            case TowerType.HEAVY:
                previewTowerColor = '#d35400';
                previewTowerSize = 18;
                break;
        }
        // Draw placement area highlight
        renderer.drawTile(towerPreview.gridCoordinate, tileSize.width, tileSize.height, {
            fillStyle: towerPreview.isValidPlacement ? 'rgba(39, 174, 96, 0.2)' : 'rgba(231, 76, 60, 0.2)',
            strokeStyle: previewBorderColor,
            lineWidth: 2
        });
        // Save current context state
        const ctx = renderer.getContext();
        ctx.save();
        ctx.globalAlpha = previewAlpha;
        // Draw preview tower base
        renderer.drawCircle(previewWorldPos.x, previewWorldPos.y, previewTowerSize + 2, {
            fillStyle: '#2c3e50',
            strokeStyle: '#1a252f',
            lineWidth: 1
        });
        // Draw preview tower main body
        renderer.drawCircle(previewWorldPos.x, previewWorldPos.y, previewTowerSize, {
            fillStyle: previewTowerColor,
            strokeStyle: previewBorderColor,
            lineWidth: 2
        });
        // Draw tower type symbol
        const previewTypeSymbol = towerPreview.towerType.charAt(0).toUpperCase();
        renderer.drawText(previewTypeSymbol, previewWorldPos.x, previewWorldPos.y, {
            fillStyle: '#ffffff',
            font: 'bold 12px Arial',
            textAlign: 'center',
            textBaseline: 'middle'
        });
        // Draw range indicator if valid placement
        if (towerPreview.isValidPlacement) {
            const towerConfig = uiSystem.getAllTowerConfigs()[towerPreview.towerType];
            const rangeRadius = towerConfig.range * Math.min(tileSize.width, tileSize.height);
            renderer.drawCircle(previewWorldPos.x, previewWorldPos.y, rangeRadius, {
                fillStyle: 'rgba(52, 152, 219, 0.1)',
                strokeStyle: 'rgba(52, 152, 219, 0.3)',
                lineWidth: 1
            });
        }
        // Restore context state
        ctx.restore();
    }
    // Draw enemies
    const enemies = enemySystem.getAllEnemies();
    enemies.forEach(enemy => {
        let enemyColor = '#2c3e50';
        let enemySize = 8;
        switch (enemy.type) {
            case 'scout':
                enemyColor = '#3498db';
                enemySize = 6;
                break;
            case 'soldier':
                enemyColor = '#e67e22';
                enemySize = 8;
                break;
            case 'tank':
                enemyColor = '#e74c3c';
                enemySize = 12;
                break;
        }
        renderer.drawCircle(enemy.position.x, enemy.position.y, enemySize, {
            fillStyle: enemyColor,
            strokeStyle: '#2c3e50',
            lineWidth: 2
        });
        // Health bar
        const healthBarWidth = 24;
        const healthBarHeight = 4;
        renderer.drawHealthBar(enemy.position.x - healthBarWidth / 2, enemy.position.y - enemySize - 10, healthBarWidth, healthBarHeight, enemy.health, enemy.maxHealth, { strokeStyle: '#2c3e50', lineWidth: 1 });
    });
    // Draw projectiles with tower-specific colors
    const projectiles = projectileSystem.getAllProjectiles();
    projectiles.forEach(projectile => {
        let projectileColor = '#f1c40f'; // Default yellow
        let projectileBorderColor = '#f39c12';
        let projectileSize = 3;
        let trailColor = 'rgba(241, 196, 15, 0.3)'; // Default trail
        // Set color based on source tower type
        if (projectile.source) {
            switch (projectile.source.type) {
                case TowerType.LIGHT:
                    projectileColor = '#f39c12'; // Orange
                    projectileBorderColor = '#e67e22';
                    projectileSize = 2;
                    trailColor = 'rgba(243, 156, 18, 0.3)';
                    break;
                case TowerType.MEDIUM:
                    projectileColor = '#3498db'; // Blue
                    projectileBorderColor = '#2980b9';
                    projectileSize = 3;
                    trailColor = 'rgba(52, 152, 219, 0.3)';
                    break;
                case TowerType.HEAVY:
                    projectileColor = '#e74c3c'; // Red
                    projectileBorderColor = '#c0392b';
                    projectileSize = 4;
                    trailColor = 'rgba(231, 76, 60, 0.3)';
                    break;
            }
        }
        // Draw projectile trail effect
        renderer.drawCircle(projectile.position.x, projectile.position.y, projectileSize + 2, {
            fillStyle: trailColor,
            strokeStyle: 'transparent',
            lineWidth: 0
        });
        // Draw main projectile
        renderer.drawCircle(projectile.position.x, projectile.position.y, projectileSize, {
            fillStyle: projectileColor,
            strokeStyle: projectileBorderColor,
            lineWidth: 1
        });
    });
    // Removed title text to avoid UI interference
}
// Game loop
let frameCount = 0;
let lastUpdateTime = performance.now();
let mapGeneratedForNextWave = false; // Flag to prevent infinite map generation
function gameLoop() {
    frameCount++;
    const currentTime = performance.now();
    const deltaTime = (currentTime - lastUpdateTime) / 1000; // Convert to seconds
    lastUpdateTime = currentTime;
    // Update systems
    if (!gameState.isPaused && gameState.gameStatus === GameStatus.PLAYING) {
        const currentMap = mapSystem.getMap();
        if (currentMap) {
            // Update wave system (spawns enemies)
            waveSystem.update(deltaTime, currentTime / 1000, currentMap, gameState);
            // Update enemy movement
            const enemiesReachedGoal = enemySystem.updateEnemies(currentMap, deltaTime, gameState);
            // Handle enemies that reached goal
            for (const enemy of enemiesReachedGoal) {
                resourceManager.loseLife();
            }
            // Update towers (targeting and attacking) - creates projectiles
            const newProjectiles = towerSystem.updateTowers(enemySystem.getAllEnemies(), currentTime);
            // Remove expired towers
            const expiredTowerIds = towerSystem.removeExpiredTowers(currentMap);
            if (expiredTowerIds.length > 0) {
                console.log(`${expiredTowerIds.length} towers expired`);
            }
            // Add new projectiles to projectile system
            for (const projectile of newProjectiles) {
                projectileSystem.createProjectile(projectile);
            }
            // Update projectiles (movement and collision)
            const expiredProjectiles = projectileSystem.updateProjectiles(enemySystem.getAllEnemies(), deltaTime, gameState, currentMap // Pass current map for obstacle collision detection
            );
            // Handle projectile hits
            for (const projectile of expiredProjectiles) {
                const target = projectile.target;
                if (target.health <= 0) {
                    const goldReward = enemySystem.defeatEnemy(target.id, gameState);
                    resourceManager.addGold(goldReward);
                }
            }
            // Clean up dead enemies
            const goldFromCleanup = enemySystem.cleanupDeadEnemies(gameState);
            if (goldFromCleanup > 0) {
                resourceManager.addGold(goldFromCleanup);
            }
            // Check for wave completion and victory
            if (isWaveComplete()) {
                console.log('Wave', gameState.currentWave, 'completed!');
                // Check if we need to generate new map for next wave (only once per wave completion)
                if (!mapGeneratedForNextWave) {
                    const nextWaveNumber = gameState.currentWave + 1;
                    const shouldGenerateNewMap = shouldRegenerateMap(nextWaveNumber);
                    if (shouldGenerateNewMap) {
                        // Get refund for towers that will be cleared due to map change
                        const towersBeforeClearing = towerSystem.getAllTowers().length;
                        const refundAmount = towerSystem.clearAndGetRefund();
                        if (refundAmount > 0) {
                            resourceManager.addGold(refundAmount);
                            console.log(`Refunded ${refundAmount} gold for ${towersBeforeClearing} towers due to map change`);
                            // Show refund notification to player
                            uiSystem.showPlacementFeedback(`Map changed! Refunded ${refundAmount} gold for ${towersBeforeClearing} towers`, false);
                        }
                        // Generate new map
                        mapSystem.generateMap(undefined, nextWaveNumber);
                        console.log('Generated new map for upcoming wave', nextWaveNumber, '- towers cleared with refund');
                    }
                    mapGeneratedForNextWave = true; // Set flag to prevent repeated generation
                }
                if (gameState.currentWave >= 20) {
                    gameState.gameStatus = GameStatus.VICTORY;
                    console.log('Victory achieved!');
                }
                else {
                    console.log('Ready for next wave:', gameState.currentWave + 1);
                }
            }
            else {
                // Reset flag when wave is active (not complete)
                mapGeneratedForNextWave = false;
            }
        }
    }
    renderGame();
    updateUI();
    if (frameCount <= 5) {
        console.log('Game loop running, frame:', frameCount);
        console.log('Wave complete:', isWaveComplete());
        console.log('Game status:', gameState.gameStatus);
        console.log('Towers:', towerSystem.getAllTowers().length);
        console.log('Enemies:', enemySystem.getEnemyCount());
    }
    requestAnimationFrame(gameLoop);
}
// Start the game
console.log('Starting game loop...');
gameLoop();
console.log('Game initialized successfully!');
/**
 * Draw durability gauges for a tower
 * @param renderer Renderer instance
 * @param tower Tower to draw gauges for
 * @param worldPos Tower's world position
 * @param tileSize Tile size information
 */
function drawTowerDurabilityGauges(renderer, tower, worldPos, tileSize) {
    const gaugeWidth = 20;
    const gaugeHeight = 2;
    const gaugeSpacing = 1;
    // Calculate number of gauge rows based on tower type
    let gaugeRows = 1;
    switch (tower.type) {
        case TowerType.LIGHT:
            gaugeRows = 3;
            break;
        case TowerType.MEDIUM:
            gaugeRows = 2;
            break;
        case TowerType.HEAVY:
            gaugeRows = 1;
            break;
    }
    // Calculate shots per gauge (each gauge represents 1/5 of total shots)
    const shotsPerGauge = tower.maxShots / (gaugeRows * 5);
    // Start position (above the tower)
    const startY = worldPos.y - 25;
    const startX = worldPos.x - gaugeWidth / 2;
    // Draw each row of gauges
    for (let row = 0; row < gaugeRows; row++) {
        const rowY = startY - (row * (gaugeHeight + gaugeSpacing));
        // Draw 5 gauges per row
        for (let gauge = 0; gauge < 5; gauge++) {
            const gaugeX = startX + (gauge * (gaugeWidth / 5));
            const gaugeIndex = row * 5 + gauge;
            const shotsForThisGauge = (gaugeIndex + 1) * shotsPerGauge;
            // Determine gauge color based on remaining shots
            let gaugeColor = 'rgba(231, 76, 60, 0.6)'; // Red - empty
            if (tower.shotsRemaining >= shotsForThisGauge) {
                gaugeColor = 'rgba(46, 204, 113, 0.6)'; // Green - full
            }
            else if (tower.shotsRemaining >= shotsForThisGauge - shotsPerGauge) {
                // Partially filled gauge
                const fillRatio = (tower.shotsRemaining - (shotsForThisGauge - shotsPerGauge)) / shotsPerGauge;
                if (fillRatio > 0.6) {
                    gaugeColor = 'rgba(46, 204, 113, 0.6)'; // Green
                }
                else if (fillRatio > 0.3) {
                    gaugeColor = 'rgba(241, 196, 15, 0.6)'; // Yellow
                }
                else {
                    gaugeColor = 'rgba(230, 126, 34, 0.6)'; // Orange
                }
            }
            // Draw gauge background
            renderer.drawRectangle(gaugeX, rowY, gaugeWidth / 5 - 0.5, gaugeHeight, {
                fillStyle: 'rgba(44, 62, 80, 0.3)',
                strokeStyle: 'rgba(44, 62, 80, 0.5)',
                lineWidth: 0.5
            });
            // Draw gauge fill
            if (tower.shotsRemaining >= shotsForThisGauge - shotsPerGauge) {
                const fillWidth = (gaugeWidth / 5 - 0.5) * Math.min(1, Math.max(0, (tower.shotsRemaining - (shotsForThisGauge - shotsPerGauge)) / shotsPerGauge));
                if (fillWidth > 0) {
                    renderer.drawRectangle(gaugeX, rowY, fillWidth, gaugeHeight, {
                        fillStyle: gaugeColor,
                        strokeStyle: 'transparent',
                        lineWidth: 0
                    });
                }
            }
        }
    }
}
//# sourceMappingURL=main-simple.js.map