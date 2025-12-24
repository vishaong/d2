import { GameState } from '../types/index.js';
import { WaveSystem } from './WaveSystem.js';
import { EnemySystem } from './EnemySystem.js';
import { TowerSystem } from './TowerSystem.js';
import { ProjectileSystem } from './ProjectileSystem.js';
import { ResourceManager } from './ResourceManager.js';
import { MapSystem } from './MapSystem.js';
export declare class GameEngine {
    private canvas;
    private ctx;
    private gameState;
    private isRunning;
    private lastFrameTime;
    private targetFPS;
    private frameInterval;
    private animationFrameId;
    private enemySystem;
    private waveSystem;
    private towerSystem;
    private projectileSystem;
    private resourceManager;
    private mapSystem;
    constructor(canvas: HTMLCanvasElement, mapSystem: MapSystem, towerSystem: TowerSystem, resourceManager: ResourceManager);
    /**
     * Start the game engine and begin the game loop
     */
    start(): void;
    /**
     * Stop the game engine and cancel the game loop
     */
    stop(): void;
    /**
     * Pause or resume the game
     */
    togglePause(): void;
    /**
     * Get the current game state
     */
    getGameState(): GameState;
    /**
     * Update the game state
     */
    updateGameState(updates: Partial<GameState>): void;
    /**
     * Get the canvas rendering context
     */
    getContext(): CanvasRenderingContext2D;
    /**
     * Get the wave system instance
     */
    getWaveSystem(): WaveSystem;
    /**
     * Get the enemy system instance
     */
    getEnemySystem(): EnemySystem;
    /**
     * Get the tower system instance
     */
    getTowerSystem(): TowerSystem;
    /**
     * Get the projectile system instance
     */
    getProjectileSystem(): ProjectileSystem;
    /**
     * Get the resource manager instance
     */
    getResourceManager(): ResourceManager;
    /**
     * Get the map system instance
     */
    getMapSystem(): MapSystem;
    /**
     * Start the next wave
     */
    startNextWave(): boolean;
    /**
     * Get current wave information for display
     */
    getCurrentWaveInfo(): {
        currentWave: number;
        isActive: boolean;
        progress: any;
        difficulty: number;
        nextWaveDifficulty?: number | undefined;
    };
    /**
     * Get the canvas element
     */
    getCanvas(): HTMLCanvasElement;
    /**
     * Main game loop using requestAnimationFrame
     */
    private gameLoop;
    /**
     * Update game logic
     * @param deltaTime Time elapsed since last frame in seconds
     */
    private update;
    /**
     * Render the game
     */
    private render;
    /**
     * Check for wave completion and victory conditions
     */
    private checkWaveCompletion;
    /**
     * Check if the current wave is complete
     */
    isWaveComplete(): boolean;
    private renderGameState;
}
//# sourceMappingURL=GameEngine.d.ts.map