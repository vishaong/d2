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
import { STARTING_GOLD, STARTING_LIVES, VICTORY_WAVE, MAP_CHANGE_WAVES, MAP_CHANGE_INTERVAL_AFTER, MAP_CHANGE_INTERVAL, BARREL_CONFIG, TOWER_VISUAL, ENEMY_VISUAL, PROJECTILE_VISUAL, GAUGE_WIDTH, GAUGE_HEIGHT, GAUGE_SPACING, GAUGE_SEGMENTS, GAUGE_Y_OFFSET, } from './constants.js';
// ─── Canvas ──────────────────────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
if (!canvas)
    throw new Error('Canvas element "gameCanvas" not found');
// ─── Systems ─────────────────────────────────────────────────────────────────
const mapSystem = new MapSystem();
const towerSystem = new TowerSystem();
const resourceManager = new ResourceManager();
const enemySystem = new EnemySystem();
const waveSystem = new WaveSystem(enemySystem);
const projectileSystem = new ProjectileSystem();
const inputManager = new InputManager(canvas);
const renderer = new Renderer(canvas);
const uiSystem = new UISystem();
// ─── Game state ──────────────────────────────────────────────────────────────
let gameState = createInitialState();
function createInitialState() {
    return {
        currentWave: 0,
        gold: STARTING_GOLD,
        lives: STARTING_LIVES,
        gameStatus: GameStatus.PLAYING,
        isPaused: false,
    };
}
// ─── Initial map ─────────────────────────────────────────────────────────────
mapSystem.setCanvasDimensions(canvas.width, canvas.height);
mapSystem.generateMap(undefined, 1);
const tileSize = inputManager.getTileSize();
towerSystem.setTileSize(Math.min(tileSize.width, tileSize.height));
// ─── Wave helpers ─────────────────────────────────────────────────────────────
function isWaveComplete() {
    return !waveSystem.isActive() && enemySystem.getEnemyCount() === 0;
}
function shouldRegenerateMap(nextWave) {
    if (MAP_CHANGE_WAVES.includes(nextWave))
        return true;
    if (nextWave > MAP_CHANGE_INTERVAL_AFTER && nextWave % MAP_CHANGE_INTERVAL === 0)
        return true;
    return false;
}
function startNextWave() {
    if (!isWaveComplete() || gameState.gameStatus !== GameStatus.PLAYING)
        return;
    const next = gameState.currentWave + 1;
    if (waveSystem.startWave(next, gameState)) {
        gameState.currentWave = next;
    }
}
// ─── UI callbacks ─────────────────────────────────────────────────────────────
uiSystem.setRenderer(renderer);
uiSystem.setTowerSelectCallback((type) => {
    gameState.selectedTowerType = type;
    towerPreview = null;
});
uiSystem.setStartWaveCallback(startNextWave);
uiSystem.setPauseCallback(() => {
    gameState.isPaused = !gameState.isPaused;
    gameState.gameStatus = gameState.isPaused ? GameStatus.PAUSED : GameStatus.PLAYING;
});
uiSystem.setRestartCallback(() => {
    mapSystem.generateMap(undefined, 1);
    towerSystem.clear();
    enemySystem.clear();
    projectileSystem.clear();
    waveSystem.reset();
    resourceManager.reset();
    gameState = createInitialState();
    mapGeneratedForNextWave = false;
    uiSystem.clearTowerSelection();
    towerPreview = null;
});
// ─── Input: tower placement ───────────────────────────────────────────────────
let towerPreview = null;
inputManager.addEventListener('click', (event) => {
    const selectedType = uiSystem.getSelectedTowerType();
    if (!selectedType)
        return;
    const map = mapSystem.getMap();
    if (!map || !mapSystem.isValidPlacement(event.gridCoordinate))
        return;
    const cfg = uiSystem.getAllTowerConfigs()[selectedType];
    if (!resourceManager.hasEnoughGold(cfg.cost))
        return;
    const tower = towerSystem.placeTower(selectedType, event.gridCoordinate, gameState, map);
    if (tower) {
        resourceManager.spendGold(cfg.cost);
        gameState.gold = resourceManager.getGold();
        uiSystem.clearTowerSelection();
        towerPreview = null;
    }
});
inputManager.addEventListener('mousemove', (event) => {
    const selectedType = uiSystem.getSelectedTowerType();
    if (!selectedType) {
        towerPreview = null;
        return;
    }
    const map = mapSystem.getMap();
    towerPreview = {
        gridCoordinate: event.gridCoordinate,
        towerType: selectedType,
        isValidPlacement: map ? mapSystem.isValidPlacement(event.gridCoordinate) : false,
    };
});
inputManager.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
        gameState.isPaused = !gameState.isPaused;
        gameState.gameStatus = gameState.isPaused ? GameStatus.PAUSED : GameStatus.PLAYING;
    }
    if (event.key === 'Escape') {
        uiSystem.clearTowerSelection();
        towerPreview = null;
    }
    // Debug: add gold
    if (event.key === 'g') {
        resourceManager.addGold(100);
        gameState.gold = resourceManager.getGold();
    }
});
// ─── Game loop ────────────────────────────────────────────────────────────────
let lastUpdateTime = performance.now();
let mapGeneratedForNextWave = false;
function gameLoop() {
    const now = performance.now();
    const dt = (now - lastUpdateTime) / 1000;
    lastUpdateTime = now;
    if (!gameState.isPaused && gameState.gameStatus === GameStatus.PLAYING) {
        update(dt, now);
    }
    renderGame();
    updateUI();
    requestAnimationFrame(gameLoop);
}
function update(dt, nowMs) {
    const map = mapSystem.getMap();
    if (!map)
        return;
    // Spawn enemies
    waveSystem.update(dt, nowMs / 1000, map, gameState);
    // Move enemies — get those that reached the goal
    const reachedGoal = enemySystem.updateEnemies(map, dt);
    for (const _ of reachedGoal)
        resourceManager.loseLife();
    // Towers attack
    const newProjectiles = towerSystem.updateTowers(enemySystem.getAllEnemies(), nowMs);
    for (const p of newProjectiles)
        projectileSystem.createProjectile(p);
    // Remove expired towers
    towerSystem.removeExpiredTowers(map);
    // Move projectiles & detect hits
    const expiredProjectiles = projectileSystem.updateProjectiles(enemySystem.getAllEnemies(), dt, map);
    // Award gold for kills — single source of truth via resourceManager
    for (const proj of expiredProjectiles) {
        if (proj.target.health <= 0) {
            const gold = enemySystem.defeatEnemy(proj.target.id);
            resourceManager.addGold(gold);
        }
    }
    // Clean up any remaining dead enemies (e.g. killed by multiple hits)
    const { totalGold } = enemySystem.cleanupDeadEnemies();
    if (totalGold > 0)
        resourceManager.addGold(totalGold);
    // Wave completion
    if (isWaveComplete()) {
        if (!mapGeneratedForNextWave) {
            const nextWave = gameState.currentWave + 1;
            if (shouldRegenerateMap(nextWave)) {
                const refund = towerSystem.clearAndGetRefund();
                if (refund > 0) {
                    resourceManager.addGold(refund);
                    uiSystem.showPlacementFeedback(`Map changed! Refunded ${refund} gold for towers`, false);
                }
                mapSystem.generateMap(undefined, nextWave);
            }
            mapGeneratedForNextWave = true;
        }
        if (gameState.currentWave >= VICTORY_WAVE) {
            gameState.gameStatus = GameStatus.VICTORY;
        }
    }
    else {
        mapGeneratedForNextWave = false;
    }
}
// ─── UI update ────────────────────────────────────────────────────────────────
function updateUI() {
    gameState.gold = resourceManager.getGold();
    gameState.lives = resourceManager.getLives();
    if (resourceManager.isGameOver())
        gameState.gameStatus = GameStatus.GAME_OVER;
    uiSystem.updateHUD(gameState);
    const hasTowers = towerSystem.getAllTowers().length > 0;
    const canStart = isWaveComplete() && gameState.gameStatus === GameStatus.PLAYING;
    const waveActive = waveSystem.isActive();
    uiSystem.updateStartWaveButton(canStart, waveActive, hasTowers);
}
// ─── Rendering ────────────────────────────────────────────────────────────────
function renderGame() {
    renderer.clear('#2c3e50');
    const ts = inputManager.getTileSize();
    const grid = inputManager.getGridSize();
    renderer.drawGrid(grid.width, grid.height, ts.width, ts.height, {
        strokeStyle: '#34495e', lineWidth: 1,
    });
    renderMap(ts);
    renderTowers(ts);
    renderTowerPreview(ts);
    renderEnemies();
    renderProjectiles();
}
function renderMap(ts) {
    const map = mapSystem.getMap();
    if (!map)
        return;
    const tileColors = {
        path: '#95a5a6',
        spawn: '#3498db',
        goal: '#e74c3c',
        obstacle: '#34495e',
        buildable: '#ecf0f1',
    };
    const tileLabels = { spawn: 'S', goal: 'G', obstacle: 'X' };
    for (let row = 0; row < map.height; row++) {
        for (let col = 0; col < map.width; col++) {
            const tile = map.tiles[row]?.[col];
            if (!tile)
                continue;
            const color = tile.type === 'buildable' && tile.isOccupied
                ? '#d5dbdb'
                : (tileColors[tile.type] ?? '#ecf0f1');
            renderer.drawTile({ row, col }, ts.width, ts.height, {
                fillStyle: color, strokeStyle: '#bdc3c7', lineWidth: 1,
            });
            const label = tileLabels[tile.type];
            if (label) {
                renderer.drawText(label, col * ts.width + ts.width / 2, row * ts.height + ts.height / 2, {
                    fillStyle: '#ffffff', font: 'bold 16px Arial',
                    textAlign: 'center', textBaseline: 'middle',
                });
            }
        }
    }
}
function renderTowers(ts) {
    for (const tower of towerSystem.getAllTowers()) {
        const wx = tower.position.col * ts.width + ts.width / 2;
        const wy = tower.position.row * ts.height + ts.height / 2;
        const vis = TOWER_VISUAL[tower.type];
        const barrel = BARREL_CONFIG[tower.type];
        const angle = tower.barrelAngle ?? 0;
        // Barrel (behind body)
        const bx = wx + Math.cos(angle) * barrel.length;
        const by = wy + Math.sin(angle) * barrel.length;
        const ctx = renderer.getContext();
        ctx.save();
        ctx.strokeStyle = '#34495e';
        ctx.lineWidth = barrel.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.restore();
        // Base ring
        renderer.drawCircle(wx, wy, vis.size + 2, {
            fillStyle: '#2c3e50', strokeStyle: '#1a252f', lineWidth: 1,
        });
        // Body
        renderer.drawCircle(wx, wy, vis.size, {
            fillStyle: vis.color, strokeStyle: '#2c3e50', lineWidth: 2,
        });
        // Label
        renderer.drawText(tower.type.charAt(0).toUpperCase(), wx, wy, {
            fillStyle: '#ffffff', font: 'bold 12px Arial',
            textAlign: 'center', textBaseline: 'middle',
        });
        drawDurabilityGauges(renderer, tower, { x: wx, y: wy });
    }
}
function renderTowerPreview(ts) {
    if (!towerPreview)
        return;
    const { gridCoordinate: gc, towerType, isValidPlacement: valid } = towerPreview;
    const wx = gc.col * ts.width + ts.width / 2;
    const wy = gc.row * ts.height + ts.height / 2;
    const vis = TOWER_VISUAL[towerType];
    renderer.drawTile(gc, ts.width, ts.height, {
        fillStyle: valid ? 'rgba(39,174,96,0.2)' : 'rgba(231,76,60,0.2)',
        strokeStyle: valid ? '#27ae60' : '#e74c3c',
        lineWidth: 2,
    });
    const ctx = renderer.getContext();
    ctx.save();
    ctx.globalAlpha = valid ? 0.6 : 0.3;
    renderer.drawCircle(wx, wy, vis.size + 2, { fillStyle: '#2c3e50', strokeStyle: '#1a252f', lineWidth: 1 });
    renderer.drawCircle(wx, wy, vis.size, {
        fillStyle: vis.color,
        strokeStyle: valid ? '#27ae60' : '#e74c3c',
        lineWidth: 2,
    });
    renderer.drawText(towerType.charAt(0).toUpperCase(), wx, wy, {
        fillStyle: '#ffffff', font: 'bold 12px Arial',
        textAlign: 'center', textBaseline: 'middle',
    });
    if (valid) {
        const cfg = uiSystem.getAllTowerConfigs()[towerType];
        const r = cfg.range * Math.min(ts.width, ts.height);
        renderer.drawCircle(wx, wy, r, {
            fillStyle: 'rgba(52,152,219,0.1)', strokeStyle: 'rgba(52,152,219,0.3)', lineWidth: 1,
        });
    }
    ctx.restore();
}
function renderEnemies() {
    for (const enemy of enemySystem.getAllEnemies()) {
        const vis = ENEMY_VISUAL[enemy.type];
        renderer.drawCircle(enemy.position.x, enemy.position.y, vis.size, {
            fillStyle: vis.color, strokeStyle: '#2c3e50', lineWidth: 2,
        });
        renderer.drawHealthBar(enemy.position.x - 12, enemy.position.y - vis.size - 10, 24, 4, enemy.health, enemy.maxHealth, { strokeStyle: '#2c3e50', lineWidth: 1 });
    }
}
function renderProjectiles() {
    for (const proj of projectileSystem.getAllProjectiles()) {
        const vis = PROJECTILE_VISUAL[proj.source.type];
        // Trail
        renderer.drawCircle(proj.position.x, proj.position.y, vis.size + 2, {
            fillStyle: vis.trail, strokeStyle: 'transparent', lineWidth: 0,
        });
        // Body
        renderer.drawCircle(proj.position.x, proj.position.y, vis.size, {
            fillStyle: vis.color, strokeStyle: vis.border, lineWidth: 1,
        });
    }
}
// ─── Durability gauges ────────────────────────────────────────────────────────
function drawDurabilityGauges(renderer, tower, worldPos) {
    const rows = tower.type === TowerType.LIGHT ? 3 : tower.type === TowerType.MEDIUM ? 2 : 1;
    const shotsPerSeg = tower.maxShots / (rows * GAUGE_SEGMENTS);
    const startX = worldPos.x - GAUGE_WIDTH / 2;
    const baseY = worldPos.y - GAUGE_Y_OFFSET;
    for (let row = 0; row < rows; row++) {
        const rowY = baseY - row * (GAUGE_HEIGHT + GAUGE_SPACING);
        for (let seg = 0; seg < GAUGE_SEGMENTS; seg++) {
            const gx = startX + seg * (GAUGE_WIDTH / GAUGE_SEGMENTS);
            const gw = GAUGE_WIDTH / GAUGE_SEGMENTS - 0.5;
            const idx = row * GAUGE_SEGMENTS + seg;
            const threshold = (idx + 1) * shotsPerSeg;
            const prev = idx * shotsPerSeg;
            // Background
            renderer.drawRectangle(gx, rowY, gw, GAUGE_HEIGHT, {
                fillStyle: 'rgba(44,62,80,0.3)', strokeStyle: 'rgba(44,62,80,0.5)', lineWidth: 0.5,
            });
            if (tower.shotsRemaining >= prev) {
                const fill = Math.min(1, (tower.shotsRemaining - prev) / shotsPerSeg);
                const ratio = tower.shotsRemaining / tower.maxShots;
                const color = ratio > 0.6
                    ? 'rgba(46,204,113,0.6)'
                    : ratio > 0.3
                        ? 'rgba(241,196,15,0.6)'
                        : 'rgba(230,126,34,0.6)';
                renderer.drawRectangle(gx, rowY, gw * fill, GAUGE_HEIGHT, {
                    fillStyle: color, strokeStyle: 'transparent', lineWidth: 0,
                });
            }
        }
    }
}
// ─── Start ────────────────────────────────────────────────────────────────────
gameLoop();
//# sourceMappingURL=main-simple.js.map