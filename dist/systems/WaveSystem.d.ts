import { WaveConfig } from '../types/config.js';
import { EnemyType } from '../types/core.js';
import { GameState, Map as GameMap } from '../types/entities.js';
import { EnemySystem } from './EnemySystem.js';
export declare class WaveSystem {
    private enemySystem;
    private waveConfigs;
    private currentWaveIndex;
    private isWaveActive;
    private enemiesSpawned;
    private currentGroupIndex;
    private lastSpawnTime;
    private enemiesInCurrentGroup;
    constructor(enemySystem: EnemySystem);
    /**
     * Initialize predefined wave configurations
     */
    private initializeWaveConfigs;
    /**
     * Starts the specified wave
     * @param waveNumber Wave number to start (1-based)
     * @param gameState Current game state
     * @returns true if wave was started successfully, false otherwise
     */
    startWave(waveNumber: number, gameState: GameState): boolean;
    /**
     * Updates the wave system, handling enemy spawning
     * @param deltaTime Time elapsed since last update in seconds
     * @param currentTime Current game time in seconds
     * @param map Current map for enemy spawning
     * @param gameState Current game state
     */
    update(deltaTime: number, currentTime: number, map: GameMap, gameState: GameState): void;
    /**
     * Checks if the next enemy should be spawned
     * @param currentTime Current game time in seconds
     * @param waveConfig Current wave configuration
     * @returns true if next enemy should be spawned
     */
    private shouldSpawnNextEnemy;
    /**
     * Spawns the next enemy in the current wave
     * @param map Current map for spawning
     * @param waveConfig Current wave configuration
     */
    private spawnNextEnemy;
    /**
     * Checks if the current wave is complete
     * @param waveConfig Current wave configuration
     * @returns true if wave is complete
     */
    private isWaveComplete;
    /**
     * Completes the current wave
     */
    private completeWave;
    /**
     * Gets the current wave configuration
     * @returns Current wave config or undefined if no active wave
     */
    private getCurrentWaveConfig;
    /**
     * Generates a dynamic wave configuration for higher wave numbers
     * Implements progressive difficulty scaling with more enemies and stronger types
     * @param waveNumber Wave number to generate
     * @returns Generated wave configuration
     */
    private generateDynamicWave;
    /**
     * Gets the current wave number
     * @returns Current wave number (1-based)
     */
    getCurrentWaveNumber(): number;
    /**
     * Checks if a wave is currently active
     * @returns true if wave is active, false otherwise
     */
    isActive(): boolean;
    /**
     * Gets the configuration for a specific wave
     * @param waveNumber Wave number (1-based)
     * @returns Wave configuration or undefined if not found
     */
    getWaveConfig(waveNumber: number): WaveConfig | undefined;
    /**
     * Gets the total number of predefined waves
     * @returns Number of predefined waves
     */
    getPredefinedWaveCount(): number;
    /**
     * Calculates the difficulty metric for a wave
     * @param waveConfig Wave configuration to analyze
     * @returns Difficulty score
     */
    calculateWaveDifficulty(waveConfig: WaveConfig): number;
    /**
     * Resets the wave system to initial state
     */
    reset(): void;
    /**
     * Gets detailed wave progression information
     * @param waveNumber Wave number to analyze
     * @returns Wave progression details
     */
    getWaveProgressionInfo(waveNumber: number): {
        waveNumber: number;
        difficulty: number;
        totalEnemies: number;
        enemyComposition: {
            [key in EnemyType]: number;
        };
        difficultyTier: number;
        isProgressionWave: boolean;
    };
    /**
     * Compares difficulty between two waves
     * @param wave1 First wave number
     * @param wave2 Second wave number
     * @returns Difficulty comparison result
     */
    compareWaveDifficulty(wave1: number, wave2: number): {
        wave1Difficulty: number;
        wave2Difficulty: number;
        difficultyIncrease: number;
        percentageIncrease: number;
        isProgressive: boolean;
    };
    /**
     * Gets the current wave's spawn progress
     * @returns Spawn progress information
     */
    getCurrentWaveProgress(): {
        enemiesSpawned: number;
        totalEnemies: number;
        currentGroup: number;
        totalGroups: number;
        spawnProgress: number;
        isComplete: boolean;
    } | null;
    /**
     * Validates that wave difficulty progression is maintained
     * @param startWave Starting wave number
     * @param endWave Ending wave number
     * @returns Validation result
     */
    validateDifficultyProgression(startWave: number, endWave: number): {
        isValid: boolean;
        violations: Array<{
            wave1: number;
            wave2: number;
            reason: string;
        }>;
    };
}
//# sourceMappingURL=WaveSystem.d.ts.map