import { GameStatus } from '../types/index.js';

export interface ResourceState {
  gold: number;
  lives: number;
  gameStatus: GameStatus;
}

export class ResourceManager {
  private gold: number;
  private lives: number;
  private gameStatus: GameStatus;
  private onGameOverCallback?: () => void;

  constructor() {
    // Initialize starting resources as per requirements 5.1
    this.gold = 300;
    this.lives = 20;
    this.gameStatus = GameStatus.MENU;
  }

  /**
   * Get current resource state
   */
  public getResourceState(): ResourceState {
    return {
      gold: this.gold,
      lives: this.lives,
      gameStatus: this.gameStatus
    };
  }

  /**
   * Get current gold amount
   */
  public getGold(): number {
    return this.gold;
  }

  /**
   * Get current lives count
   */
  public getLives(): number {
    return this.lives;
  }

  /**
   * Get current game status
   */
  public getGameStatus(): GameStatus {
    return this.gameStatus;
  }

  /**
   * Set game status
   */
  public setGameStatus(status: GameStatus): void {
    this.gameStatus = status;
  }

  /**
   * Attempt to spend gold for tower purchase
   * Returns true if successful, false if insufficient funds
   * Requirement 5.3: Subtract tower cost from player's gold
   */
  public spendGold(amount: number): boolean {
    if (amount < 0) {
      throw new Error('Cannot spend negative gold amount');
    }
    
    if (this.gold >= amount) {
      this.gold -= amount;
      return true;
    }
    
    return false;
  }

  /**
   * Add gold from enemy defeats or other sources
   * Requirement 5.2: Add enemy's gold reward to player's total
   */
  public addGold(amount: number): void {
    if (amount < 0) {
      throw new Error('Cannot add negative gold amount');
    }
    
    this.gold += amount;
  }

  /**
   * Check if player has sufficient gold for a purchase
   */
  public hasEnoughGold(amount: number): boolean {
    return this.gold >= amount;
  }

  /**
   * Lose a life when enemy reaches goal
   * Requirement 5.4: Decrease player's lives by one
   */
  public loseLife(): void {
    if (this.lives > 0) {
      this.lives -= 1;
      
      // Check for game over condition
      // Requirement 5.5: Trigger game over when lives reach zero
      if (this.lives <= 0) {
        this.gameStatus = GameStatus.GAME_OVER;
        if (this.onGameOverCallback) {
          this.onGameOverCallback();
        }
      }
    }
  }

  /**
   * Add lives (for potential power-ups or bonuses)
   */
  public addLives(amount: number): void {
    if (amount < 0) {
      throw new Error('Cannot add negative lives amount');
    }
    
    this.lives += amount;
  }

  /**
   * Check if game is over (lives <= 0)
   */
  public isGameOver(): boolean {
    return this.lives <= 0 || this.gameStatus === GameStatus.GAME_OVER;
  }

  /**
   * Reset resources to starting values
   */
  public reset(): void {
    this.gold = 300;
    this.lives = 20;
    this.gameStatus = GameStatus.MENU;
  }

  /**
   * Set callback function to be called when game over occurs
   */
  public setGameOverCallback(callback: () => void): void {
    this.onGameOverCallback = callback;
  }

  /**
   * Get a summary of current resources for display
   */
  public getResourceSummary(): string {
    return `Gold: ${this.gold}, Lives: ${this.lives}`;
  }
}