import { EnemyType } from '../types/core.js';
export class WaveSystem {
    constructor(enemySystem) {
        this.enemySystem = enemySystem;
        this.waveConfigs = [];
        this.currentWaveIndex = 0;
        this.isWaveActive = false;
        this.enemiesSpawned = 0;
        this.currentGroupIndex = 0;
        this.lastSpawnTime = 0;
        this.enemiesInCurrentGroup = 0;
        this.initializeWaveConfigs();
    }
    /**
     * Initialize predefined wave configurations
     */
    initializeWaveConfigs() {
        // Wave 1: Easy start with scouts
        this.waveConfigs.push({
            waveNumber: 1,
            enemies: [
                { type: EnemyType.SCOUT, count: 3, spawnDelay: 1.2 }
            ],
            totalEnemies: 3
        });
        // Wave 2: More scouts with faster spawn
        this.waveConfigs.push({
            waveNumber: 2,
            enemies: [
                { type: EnemyType.SCOUT, count: 5, spawnDelay: 1.0 }
            ],
            totalEnemies: 5
        });
        // Wave 3: Mix of scouts and soldiers with higher difficulty
        this.waveConfigs.push({
            waveNumber: 3,
            enemies: [
                { type: EnemyType.SCOUT, count: 4, spawnDelay: 0.9 },
                { type: EnemyType.SOLDIER, count: 3, spawnDelay: 1.3 }
            ],
            totalEnemies: 7
        });
        // Wave 4: First tank appears
        this.waveConfigs.push({
            waveNumber: 4,
            enemies: [
                { type: EnemyType.SCOUT, count: 4, spawnDelay: 0.8 },
                { type: EnemyType.SOLDIER, count: 3, spawnDelay: 1.0 },
                { type: EnemyType.TANK, count: 1, spawnDelay: 2.0 }
            ],
            totalEnemies: 8
        });
        // Wave 5: Increased difficulty
        this.waveConfigs.push({
            waveNumber: 5,
            enemies: [
                { type: EnemyType.SCOUT, count: 6, spawnDelay: 0.6 },
                { type: EnemyType.SOLDIER, count: 4, spawnDelay: 1.0 },
                { type: EnemyType.TANK, count: 2, spawnDelay: 1.8 }
            ],
            totalEnemies: 12
        });
    }
    /**
     * Starts the specified wave
     * @param waveNumber Wave number to start (1-based)
     * @param gameState Current game state
     * @returns true if wave was started successfully, false otherwise
     */
    startWave(waveNumber, gameState) {
        if (this.isWaveActive) {
            return false; // Cannot start wave while another is active
        }
        const waveIndex = waveNumber - 1;
        let waveConfig;
        if (waveIndex < this.waveConfigs.length && this.waveConfigs[waveIndex]) {
            // Use predefined wave configuration
            waveConfig = this.waveConfigs[waveIndex];
        }
        else {
            // Generate dynamic wave for higher wave numbers
            waveConfig = this.generateDynamicWave(waveNumber);
        }
        this.currentWaveIndex = waveIndex;
        this.isWaveActive = true;
        this.enemiesSpawned = 0;
        this.currentGroupIndex = 0;
        this.lastSpawnTime = 0;
        this.enemiesInCurrentGroup = 0;
        // Update game state
        gameState.currentWave = waveNumber;
        return true;
    }
    /**
     * Updates the wave system, handling enemy spawning
     * @param deltaTime Time elapsed since last update in seconds
     * @param currentTime Current game time in seconds
     * @param map Current map for enemy spawning
     * @param gameState Current game state
     */
    update(deltaTime, currentTime, map, gameState) {
        if (!this.isWaveActive) {
            return;
        }
        const currentWave = this.getCurrentWaveConfig();
        if (!currentWave) {
            return;
        }
        // Check if we need to spawn the next enemy
        if (this.shouldSpawnNextEnemy(currentTime, currentWave)) {
            this.spawnNextEnemy(map, currentWave);
        }
        // Check if wave is complete
        if (this.isWaveComplete(currentWave)) {
            this.completeWave();
        }
    }
    /**
     * Checks if the next enemy should be spawned
     * @param currentTime Current game time in seconds
     * @param waveConfig Current wave configuration
     * @returns true if next enemy should be spawned
     */
    shouldSpawnNextEnemy(currentTime, waveConfig) {
        if (this.enemiesSpawned >= waveConfig.totalEnemies) {
            return false; // All enemies spawned
        }
        if (this.currentGroupIndex >= waveConfig.enemies.length) {
            return false; // All groups processed
        }
        const currentGroup = waveConfig.enemies[this.currentGroupIndex];
        if (!currentGroup) {
            return false; // No current group available
        }
        const timeSinceLastSpawn = currentTime - this.lastSpawnTime;
        return timeSinceLastSpawn >= currentGroup.spawnDelay;
    }
    /**
     * Spawns the next enemy in the current wave
     * @param map Current map for spawning
     * @param waveConfig Current wave configuration
     */
    spawnNextEnemy(map, waveConfig) {
        if (this.currentGroupIndex >= waveConfig.enemies.length) {
            return; // No more groups to spawn
        }
        const currentGroup = waveConfig.enemies[this.currentGroupIndex];
        if (!currentGroup) {
            return; // No current group available
        }
        // Spawn enemy of current group type
        this.enemySystem.spawnEnemy(currentGroup.type, map);
        this.enemiesSpawned++;
        this.enemiesInCurrentGroup++;
        this.lastSpawnTime = performance.now() / 1000; // Convert to seconds
        // Check if current group is complete
        if (this.enemiesInCurrentGroup >= currentGroup.count) {
            this.currentGroupIndex++;
            this.enemiesInCurrentGroup = 0;
        }
    }
    /**
     * Checks if the current wave is complete
     * @param waveConfig Current wave configuration
     * @returns true if wave is complete
     */
    isWaveComplete(waveConfig) {
        // Wave is complete when all enemies are spawned AND no enemies remain alive
        const allEnemiesSpawned = this.enemiesSpawned >= waveConfig.totalEnemies;
        const noEnemiesRemaining = this.enemySystem.getEnemyCount() === 0;
        return allEnemiesSpawned && noEnemiesRemaining;
    }
    /**
     * Completes the current wave
     */
    completeWave() {
        this.isWaveActive = false;
        this.currentWaveIndex++;
    }
    /**
     * Gets the current wave configuration
     * @returns Current wave config or undefined if no active wave
     */
    getCurrentWaveConfig() {
        if (this.currentWaveIndex < this.waveConfigs.length) {
            return this.waveConfigs[this.currentWaveIndex];
        }
        // Generate dynamic wave for higher numbers
        return this.generateDynamicWave(this.currentWaveIndex + 1);
    }
    /**
     * Generates a dynamic wave configuration for higher wave numbers
     * Implements progressive difficulty scaling with more enemies and stronger types
     * @param waveNumber Wave number to generate
     * @returns Generated wave configuration
     */
    generateDynamicWave(waveNumber) {
        // Progressive difficulty scaling
        const waveGroup = Math.floor((waveNumber - 1) / 5); // Every 5 waves increases difficulty tier
        const waveInGroup = ((waveNumber - 1) % 5) + 1; // Position within current difficulty tier
        // Base enemy count grows with wave number
        const baseEnemyCount = 8 + Math.floor(waveNumber * 1.5);
        // Difficulty progression factors
        const difficultyMultiplier = 1 + (waveGroup * 0.3); // 30% increase per tier
        const spawnRateMultiplier = 1 + (waveGroup * 0.2); // 20% faster spawning per tier
        // Calculate enemy distribution with progressive introduction of stronger types
        let scoutRatio = 0.5; // Start with 50% scouts
        let soldierRatio = 0.3; // 30% soldiers
        let tankRatio = 0.2; // 20% tanks
        // Adjust ratios based on wave progression
        if (waveNumber < 4) {
            // Early waves: mostly scouts and soldiers
            tankRatio = 0;
            soldierRatio = Math.min(0.4, waveNumber * 0.1);
            scoutRatio = 1 - soldierRatio;
        }
        else if (waveNumber < 10) {
            // Mid waves: introduce tanks gradually
            tankRatio = Math.min(0.3, (waveNumber - 3) * 0.05);
            soldierRatio = 0.4;
            scoutRatio = 1 - soldierRatio - tankRatio;
        }
        else {
            // Late waves: more tanks, fewer scouts
            // Ensure tank ratio starts from where mid-waves left off and increases
            const midWaveTankRatio = Math.min(0.3, (10 - 3) * 0.05); // What wave 10 would have in mid-wave logic
            tankRatio = Math.max(midWaveTankRatio, Math.min(0.5, 0.3 + ((waveNumber - 10) * 0.02)));
            // Gradually reduce scouts and soldiers, but maintain progression
            const waveProgressBeyond10 = waveNumber - 10;
            scoutRatio = Math.max(0.2, 0.3 - (waveProgressBeyond10 * 0.02)); // Start from mid-wave scout ratio
            soldierRatio = Math.max(0.2, 0.4 - (waveProgressBeyond10 * 0.01)); // Start from mid-wave soldier ratio
            // Ensure ratios sum to 1, prioritizing tank ratio
            const totalRatio = scoutRatio + soldierRatio + tankRatio;
            if (totalRatio > 1) {
                const excess = totalRatio - 1;
                // Reduce scout and soldier ratios proportionally
                const scoutReduction = (scoutRatio / (scoutRatio + soldierRatio)) * excess;
                const soldierReduction = (soldierRatio / (scoutRatio + soldierRatio)) * excess;
                scoutRatio = Math.max(0.1, scoutRatio - scoutReduction);
                soldierRatio = Math.max(0.1, soldierRatio - soldierReduction);
            }
        }
        // Calculate actual enemy counts
        const totalEnemies = Math.floor(baseEnemyCount * difficultyMultiplier);
        const scoutCount = Math.max(1, Math.floor(totalEnemies * scoutRatio));
        const soldierCount = Math.max(0, Math.floor(totalEnemies * soldierRatio));
        const tankCount = Math.max(0, Math.floor(totalEnemies * tankRatio));
        const enemies = [];
        // Add scouts with progressively faster spawn rate
        if (scoutCount > 0) {
            enemies.push({
                type: EnemyType.SCOUT,
                count: scoutCount,
                spawnDelay: Math.max(0.2, (1.0 - (waveNumber * 0.03)) / spawnRateMultiplier)
            });
        }
        // Add soldiers with moderate spawn rate
        if (soldierCount > 0) {
            enemies.push({
                type: EnemyType.SOLDIER,
                count: soldierCount,
                spawnDelay: Math.max(0.4, (1.3 - (waveNumber * 0.02)) / spawnRateMultiplier)
            });
        }
        // Add tanks with slower but increasing spawn rate
        if (tankCount > 0) {
            enemies.push({
                type: EnemyType.TANK,
                count: tankCount,
                spawnDelay: Math.max(0.8, (2.2 - (waveNumber * 0.015)) / spawnRateMultiplier)
            });
        }
        // Ensure we have the correct total
        const actualTotal = scoutCount + soldierCount + tankCount;
        return {
            waveNumber,
            enemies,
            totalEnemies: actualTotal
        };
    }
    /**
     * Gets the current wave number
     * @returns Current wave number (1-based)
     */
    getCurrentWaveNumber() {
        return this.currentWaveIndex + 1;
    }
    /**
     * Checks if a wave is currently active
     * @returns true if wave is active, false otherwise
     */
    isActive() {
        return this.isWaveActive;
    }
    /**
     * Gets the configuration for a specific wave
     * @param waveNumber Wave number (1-based)
     * @returns Wave configuration or undefined if not found
     */
    getWaveConfig(waveNumber) {
        const waveIndex = waveNumber - 1;
        if (waveIndex < this.waveConfigs.length) {
            return this.waveConfigs[waveIndex];
        }
        // Generate dynamic wave config for preview
        return this.generateDynamicWave(waveNumber);
    }
    /**
     * Gets the total number of predefined waves
     * @returns Number of predefined waves
     */
    getPredefinedWaveCount() {
        return this.waveConfigs.length;
    }
    /**
     * Calculates the difficulty metric for a wave
     * @param waveConfig Wave configuration to analyze
     * @returns Difficulty score
     */
    calculateWaveDifficulty(waveConfig) {
        let difficulty = 0;
        for (const group of waveConfig.enemies) {
            let enemyDifficulty = 0;
            // Assign difficulty values based on enemy type
            switch (group.type) {
                case EnemyType.SCOUT:
                    enemyDifficulty = 1;
                    break;
                case EnemyType.SOLDIER:
                    enemyDifficulty = 2;
                    break;
                case EnemyType.TANK:
                    enemyDifficulty = 4;
                    break;
            }
            // Factor in spawn rate (faster spawning = higher difficulty)
            const spawnRateMultiplier = Math.max(0.5, 2.0 - group.spawnDelay);
            difficulty += group.count * enemyDifficulty * spawnRateMultiplier;
        }
        return difficulty;
    }
    /**
     * Resets the wave system to initial state
     */
    reset() {
        this.currentWaveIndex = 0;
        this.isWaveActive = false;
        this.enemiesSpawned = 0;
        this.currentGroupIndex = 0;
        this.lastSpawnTime = 0;
        this.enemiesInCurrentGroup = 0;
    }
    /**
     * Gets detailed wave progression information
     * @param waveNumber Wave number to analyze
     * @returns Wave progression details
     */
    getWaveProgressionInfo(waveNumber) {
        const waveConfig = this.getWaveConfig(waveNumber);
        if (!waveConfig) {
            throw new Error(`Cannot get wave config for wave ${waveNumber}`);
        }
        const difficulty = this.calculateWaveDifficulty(waveConfig);
        const difficultyTier = Math.floor((waveNumber - 1) / 5) + 1;
        const isProgressionWave = (waveNumber % 5) === 0; // Every 5th wave is a progression wave
        // Calculate enemy composition
        const enemyComposition = {
            [EnemyType.SCOUT]: 0,
            [EnemyType.SOLDIER]: 0,
            [EnemyType.TANK]: 0
        };
        for (const group of waveConfig.enemies) {
            enemyComposition[group.type] = group.count;
        }
        return {
            waveNumber,
            difficulty,
            totalEnemies: waveConfig.totalEnemies,
            enemyComposition,
            difficultyTier,
            isProgressionWave
        };
    }
    /**
     * Compares difficulty between two waves
     * @param wave1 First wave number
     * @param wave2 Second wave number
     * @returns Difficulty comparison result
     */
    compareWaveDifficulty(wave1, wave2) {
        const config1 = this.getWaveConfig(wave1);
        const config2 = this.getWaveConfig(wave2);
        if (!config1 || !config2) {
            throw new Error(`Cannot compare waves ${wave1} and ${wave2}`);
        }
        const difficulty1 = this.calculateWaveDifficulty(config1);
        const difficulty2 = this.calculateWaveDifficulty(config2);
        const difficultyIncrease = difficulty2 - difficulty1;
        const percentageIncrease = difficulty1 > 0 ? (difficultyIncrease / difficulty1) * 100 : 0;
        const isProgressive = difficulty2 > difficulty1;
        return {
            wave1Difficulty: difficulty1,
            wave2Difficulty: difficulty2,
            difficultyIncrease,
            percentageIncrease,
            isProgressive
        };
    }
    /**
     * Gets the current wave's spawn progress
     * @returns Spawn progress information
     */
    getCurrentWaveProgress() {
        if (!this.isWaveActive) {
            return null;
        }
        const currentWave = this.getCurrentWaveConfig();
        if (!currentWave) {
            return null;
        }
        const spawnProgress = currentWave.totalEnemies > 0
            ? this.enemiesSpawned / currentWave.totalEnemies
            : 0;
        return {
            enemiesSpawned: this.enemiesSpawned,
            totalEnemies: currentWave.totalEnemies,
            currentGroup: this.currentGroupIndex + 1,
            totalGroups: currentWave.enemies.length,
            spawnProgress,
            isComplete: this.isWaveComplete(currentWave)
        };
    }
    /**
     * Validates that wave difficulty progression is maintained
     * @param startWave Starting wave number
     * @param endWave Ending wave number
     * @returns Validation result
     */
    validateDifficultyProgression(startWave, endWave) {
        const violations = [];
        for (let i = startWave; i < endWave; i++) {
            const comparison = this.compareWaveDifficulty(i, i + 1);
            if (!comparison.isProgressive) {
                violations.push({
                    wave1: i,
                    wave2: i + 1,
                    reason: `Wave ${i + 1} has lower difficulty than wave ${i}`
                });
            }
        }
        return {
            isValid: violations.length === 0,
            violations
        };
    }
}
//# sourceMappingURL=WaveSystem.js.map