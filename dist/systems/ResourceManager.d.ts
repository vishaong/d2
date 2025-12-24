import { GameStatus } from '../types/index.js';
export interface ResourceState {
    gold: number;
    lives: number;
    gameStatus: GameStatus;
}
export declare class ResourceManager {
    private gold;
    private lives;
    private gameStatus;
    private onGameOverCallback?;
    constructor();
    /**
     * Get current resource state
     */
    getResourceState(): ResourceState;
    /**
     * Get current gold amount
     */
    getGold(): number;
    /**
     * Get current lives count
     */
    getLives(): number;
    /**
     * Get current game status
     */
    getGameStatus(): GameStatus;
    /**
     * Set game status
     */
    setGameStatus(status: GameStatus): void;
    /**
     * Attempt to spend gold for tower purchase
     * Returns true if successful, false if insufficient funds
     * Requirement 5.3: Subtract tower cost from player's gold
     */
    spendGold(amount: number): boolean;
    /**
     * Add gold from enemy defeats or other sources
     * Requirement 5.2: Add enemy's gold reward to player's total
     */
    addGold(amount: number): void;
    /**
     * Check if player has sufficient gold for a purchase
     */
    hasEnoughGold(amount: number): boolean;
    /**
     * Lose a life when enemy reaches goal
     * Requirement 5.4: Decrease player's lives by one
     */
    loseLife(): void;
    /**
     * Add lives (for potential power-ups or bonuses)
     */
    addLives(amount: number): void;
    /**
     * Check if game is over (lives <= 0)
     */
    isGameOver(): boolean;
    /**
     * Reset resources to starting values
     */
    reset(): void;
    /**
     * Set callback function to be called when game over occurs
     */
    setGameOverCallback(callback: () => void): void;
    /**
     * Get a summary of current resources for display
     */
    getResourceSummary(): string;
}
//# sourceMappingURL=ResourceManager.d.ts.map