import { GameState, TowerType } from '../types/index.js';
import { Renderer } from './Renderer.js';
export interface UIElements {
    goldDisplay: HTMLElement;
    livesDisplay: HTMLElement;
    waveDisplay: HTMLElement;
    gameStatus: HTMLElement;
    lightTowerBtn: HTMLButtonElement;
    mediumTowerBtn: HTMLButtonElement;
    heavyTowerBtn: HTMLButtonElement;
    startWaveBtn: HTMLButtonElement;
    pauseBtn: HTMLButtonElement;
}
export interface TowerConfig {
    cost: number;
    damage: number;
    range: number;
    attackSpeed: number;
    maxShots: number;
}
export declare const TOWER_CONFIGS: Record<TowerType, TowerConfig>;
export declare class UISystem {
    private elements;
    private selectedTowerType;
    private onTowerSelectCallback?;
    private onStartWaveCallback?;
    private onPauseCallback?;
    private onRestartCallback?;
    private renderer?;
    private canvas?;
    constructor();
    /**
     * Set renderer for visual feedback
     */
    setRenderer(renderer: Renderer): void;
    /**
     * Initialize UI elements from the DOM
     */
    private initializeUIElements;
    /**
     * Set up event listeners for UI elements
     */
    private setupEventListeners;
    /**
     * Update the HUD display with current game state
     * Requirement 7.1: Display current gold, lives, and wave number
     */
    updateHUD(gameState: GameState): void;
    /**
     * Update game status indicators
     * Requirement 7.1: Add game status indicators (playing, paused, game over)
     */
    private updateGameStatusDisplay;
    /**
     * Update tower button states based on available gold
     * Requirement 2.5: Disable tower placement for towers player cannot afford
     */
    private updateTowerButtonStates;
    /**
     * Get display name for tower type
     */
    private getTowerDisplayName;
    /**
     * Select a tower type and provide visual feedback
     * Requirement 7.5: Highlight the selected tower type
     */
    private selectTowerType;
    /**
     * Clear tower selection
     */
    clearTowerSelection(): void;
    /**
     * Get the currently selected tower type
     */
    getSelectedTowerType(): TowerType | null;
    /**
     * Get tower button element by type
     */
    private getTowerButton;
    /**
     * Set callback for tower selection events
     */
    setTowerSelectCallback(callback: (towerType: TowerType) => void): void;
    /**
     * Set callback for start wave events
     */
    setStartWaveCallback(callback: () => void): void;
    /**
     * Set callback for pause events
     */
    setPauseCallback(callback: () => void): void;
    /**
     * Set callback for restart events
     */
    setRestartCallback(callback: () => void): void;
    /**
     * Update start wave button state
     */
    updateStartWaveButton(canStartWave: boolean, waveActive: boolean, hasTowers?: boolean): void;
    /**
     * Show tower selection interface with costs
     * Requirement 7.2: Show tower selection interface with costs and descriptions
     */
    showTowerInfo(towerType: TowerType): string;
    /**
     * Get all tower configurations for display
     */
    getAllTowerConfigs(): Record<TowerType, TowerConfig>;
    /**
     * Render tower placement preview with enhanced visual effects
     * Requirement 7.2: Add visual feedback for selected tower type
     */
    renderTowerPlacementPreview(mouseX: number, mouseY: number, isValidPlacement: boolean): void;
    /**
     * Get symbol for tower type
     */
    private getTowerTypeSymbol;
    /**
     * Get color for tower type
     */
    private getTowerTypeColor;
    /**
     * Show placement feedback message
     */
    showPlacementFeedback(message: string, isError?: boolean): void;
    /**
     * Show game over screen with restart option
     * Requirement 7.3: Implement game over screen with restart option
     */
    showGameOverScreen(finalWave: number, finalScore: number): void;
    /**
     * Hide game over screen
     */
    hideGameOverScreen(): void;
    /**
     * Show victory screen
     * Requirement 7.3: Implement victory screen with restart option
     */
    showVictoryScreen(finalWave: number, finalScore: number): void;
    /**
     * Update UI based on game status
     * Requirement 7.3, 7.4: Handle game over and victory states
     */
    updateGameStatusUI(gameState: GameState): void;
    /**
     * Enable or disable pause functionality based on game state
     * Requirement 7.4: Create pause/resume functionality
     */
    updatePauseButton(gameState: GameState): void;
}
//# sourceMappingURL=UISystem.d.ts.map