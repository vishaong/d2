import { GameStatus } from '../types/index.js';
import { WaveSystem } from './WaveSystem.js';
import { EnemySystem } from './EnemySystem.js';
import { ProjectileSystem } from './ProjectileSystem.js';
export class GameEngine {
    constructor(canvas, mapSystem, towerSystem, resourceManager) {
        this.isRunning = false;
        this.lastFrameTime = 0;
        this.targetFPS = 60;
        this.frameInterval = 1000 / this.targetFPS;
        this.animationFrameId = null;
        /**
         * Main game loop using requestAnimationFrame
         */
        this.gameLoop = () => {
            if (!this.isRunning) {
                return;
            }
            const currentTime = performance.now();
            const deltaTime = currentTime - this.lastFrameTime;
            // Frame rate limiting
            if (deltaTime >= this.frameInterval) {
                // Update game logic
                this.update(deltaTime / 1000); // Convert to seconds
                // Render the game
                this.render();
                this.lastFrameTime = currentTime - (deltaTime % this.frameInterval);
            }
            // Schedule next frame
            this.animationFrameId = requestAnimationFrame(this.gameLoop);
        };
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Could not get 2D rendering context from canvas');
        }
        this.ctx = ctx;
        // Store system references
        this.mapSystem = mapSystem;
        this.towerSystem = towerSystem;
        this.resourceManager = resourceManager;
        // Initialize game state
        this.gameState = {
            currentWave: 1,
            gold: resourceManager.getGold(),
            lives: resourceManager.getLives(),
            gameStatus: GameStatus.MENU,
            isPaused: false
        };
        // Initialize game systems
        this.enemySystem = new EnemySystem();
        this.waveSystem = new WaveSystem(this.enemySystem);
        this.projectileSystem = new ProjectileSystem();
    }
    /**
     * Start the game engine and begin the game loop
     */
    start() {
        if (this.isRunning) {
            return;
        }
        this.isRunning = true;
        this.gameState.gameStatus = GameStatus.PLAYING;
        this.lastFrameTime = performance.now();
        this.gameLoop();
    }
    /**
     * Stop the game engine and cancel the game loop
     */
    stop() {
        this.isRunning = false;
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }
    /**
     * Pause or resume the game
     */
    togglePause() {
        this.gameState.isPaused = !this.gameState.isPaused;
        this.gameState.gameStatus = this.gameState.isPaused ? GameStatus.PAUSED : GameStatus.PLAYING;
    }
    /**
     * Get the current game state
     */
    getGameState() {
        return { ...this.gameState };
    }
    /**
     * Update the game state
     */
    updateGameState(updates) {
        this.gameState = { ...this.gameState, ...updates };
    }
    /**
     * Get the canvas rendering context
     */
    getContext() {
        return this.ctx;
    }
    /**
     * Get the wave system instance
     */
    getWaveSystem() {
        return this.waveSystem;
    }
    /**
     * Get the enemy system instance
     */
    getEnemySystem() {
        return this.enemySystem;
    }
    /**
     * Get the tower system instance
     */
    getTowerSystem() {
        return this.towerSystem;
    }
    /**
     * Get the projectile system instance
     */
    getProjectileSystem() {
        return this.projectileSystem;
    }
    /**
     * Get the resource manager instance
     */
    getResourceManager() {
        return this.resourceManager;
    }
    /**
     * Get the map system instance
     */
    getMapSystem() {
        return this.mapSystem;
    }
    /**
     * Start the next wave
     */
    startNextWave() {
        const nextWaveNumber = this.gameState.currentWave + (this.waveSystem.isActive() ? 0 : 1);
        const success = this.waveSystem.startWave(nextWaveNumber, this.gameState);
        if (success) {
            this.gameState.currentWave = nextWaveNumber;
        }
        return success;
    }
    /**
     * Get current wave information for display
     */
    getCurrentWaveInfo() {
        const currentWave = this.gameState.currentWave;
        const isActive = this.waveSystem.isActive();
        const progress = this.waveSystem.getCurrentWaveProgress();
        const waveInfo = this.waveSystem.getWaveProgressionInfo(currentWave);
        const difficulty = waveInfo.difficulty;
        let nextWaveDifficulty = undefined;
        try {
            const nextWaveInfo = this.waveSystem.getWaveProgressionInfo(currentWave + 1);
            nextWaveDifficulty = nextWaveInfo.difficulty;
        }
        catch {
            // Next wave info not available
        }
        return {
            currentWave,
            isActive,
            progress,
            difficulty,
            nextWaveDifficulty
        };
    }
    /**
     * Get the canvas element
     */
    getCanvas() {
        return this.canvas;
    }
    /**
     * Update game logic
     * @param deltaTime Time elapsed since last frame in seconds
     */
    update(deltaTime) {
        // Skip updates if game is paused or not playing
        if (this.gameState.isPaused || this.gameState.gameStatus !== GameStatus.PLAYING) {
            return;
        }
        const currentTime = performance.now();
        const currentMap = this.mapSystem.getMap();
        if (!currentMap) {
            return;
        }
        // Update wave system (handles enemy spawning)
        this.waveSystem.update(deltaTime, currentTime / 1000, currentMap, this.gameState);
        // Update enemy movement and check for goal reaches
        const enemiesReachedGoal = this.enemySystem.updateEnemies(currentMap, deltaTime, this.gameState);
        // Handle enemies that reached the goal (reduce lives)
        for (const enemy of enemiesReachedGoal) {
            this.resourceManager.loseLife();
        }
        // Update towers (targeting and attacking) - creates projectiles
        const newProjectiles = this.towerSystem.updateTowers(this.enemySystem.getAllEnemies(), currentTime);
        // Add new projectiles to projectile system
        for (const projectile of newProjectiles) {
            this.projectileSystem.createProjectile(projectile);
        }
        // Update projectiles (movement and collision detection)
        const expiredProjectiles = this.projectileSystem.updateProjectiles(this.enemySystem.getAllEnemies(), deltaTime, this.gameState);
        // Handle projectile hits - remove dead enemies and award gold
        for (const projectile of expiredProjectiles) {
            const target = projectile.target;
            if (target.health <= 0) {
                // Enemy was killed by projectile, remove from enemy system and award gold
                const goldReward = this.enemySystem.defeatEnemy(target.id, this.gameState);
                this.resourceManager.addGold(goldReward);
            }
        }
        // Clean up any remaining dead enemies (safety check)
        const goldFromCleanup = this.enemySystem.cleanupDeadEnemies(this.gameState);
        if (goldFromCleanup > 0) {
            this.resourceManager.addGold(goldFromCleanup);
        }
        // Sync game state with resource manager
        this.gameState.gold = this.resourceManager.getGold();
        this.gameState.lives = this.resourceManager.getLives();
        // Check for game over condition
        if (this.resourceManager.isGameOver()) {
            this.gameState.gameStatus = GameStatus.GAME_OVER;
        }
        // Check for wave completion and victory conditions
        this.checkWaveCompletion();
    }
    /**
     * Render the game
     */
    render() {
        // Clear the canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // Set background
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        // TODO: Render all game elements here
        // - Render map/grid
        // - Render towers
        // - Render enemies
        // - Render projectiles
        // - Render UI elements
        // Temporary rendering for testing
        this.renderGameState();
    }
    /**
     * Check for wave completion and victory conditions
     */
    checkWaveCompletion() {
        // Check if current wave is complete (no active wave and no enemies remaining)
        if (!this.waveSystem.isActive() && this.enemySystem.getEnemyCount() === 0) {
            // Wave completed - could trigger UI updates or bonuses here
            // Check for victory condition (reaching a high wave number)
            if (this.gameState.currentWave >= 20) {
                this.gameState.gameStatus = GameStatus.VICTORY;
            }
        }
    }
    /**
     * Check if the current wave is complete
     */
    isWaveComplete() {
        return !this.waveSystem.isActive() && this.enemySystem.getEnemyCount() === 0;
    }
    renderGameState() {
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'left';
        const padding = 10;
        let y = 30;
        this.ctx.fillText(`Status: ${this.gameState.gameStatus}`, padding, y);
        y += 25;
        // Enhanced wave display with difficulty information
        const waveInfo = this.getCurrentWaveInfo();
        this.ctx.fillText(`Wave: ${waveInfo.currentWave} (Difficulty: ${waveInfo.difficulty.toFixed(1)})`, padding, y);
        y += 25;
        // Show wave progress if active
        if (waveInfo.isActive && waveInfo.progress) {
            const progressPercent = (waveInfo.progress.spawnProgress * 100).toFixed(0);
            this.ctx.fillText(`Wave Progress: ${waveInfo.progress.enemiesSpawned}/${waveInfo.progress.totalEnemies} (${progressPercent}%)`, padding, y);
            y += 25;
        }
        this.ctx.fillText(`Gold: ${this.gameState.gold}`, padding, y);
        y += 25;
        this.ctx.fillText(`Lives: ${this.gameState.lives}`, padding, y);
        // Show FPS
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`Target FPS: ${this.targetFPS}`, this.canvas.width - padding, 30);
        // Show next wave difficulty if available
        if (waveInfo.nextWaveDifficulty !== undefined) {
            this.ctx.fillText(`Next Wave Difficulty: ${waveInfo.nextWaveDifficulty.toFixed(1)}`, this.canvas.width - padding, 55);
        }
    }
}
//# sourceMappingURL=GameEngine.js.map