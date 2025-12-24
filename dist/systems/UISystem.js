import { GameStatus, TowerType } from '../types/index.js';
export const TOWER_CONFIGS = {
    [TowerType.LIGHT]: { cost: 50, damage: 15, range: 4, attackSpeed: 2, maxShots: 300 },
    [TowerType.MEDIUM]: { cost: 100, damage: 30, range: 3, attackSpeed: 1, maxShots: 200 },
    [TowerType.HEAVY]: { cost: 150, damage: 60, range: 2, attackSpeed: 0.5, maxShots: 100 }
};
export class UISystem {
    constructor() {
        this.selectedTowerType = null;
        this.elements = this.initializeUIElements();
        this.setupEventListeners();
    }
    /**
     * Set renderer for visual feedback
     */
    setRenderer(renderer) {
        this.renderer = renderer;
        this.canvas = renderer.getCanvas();
    }
    /**
     * Initialize UI elements from the DOM
     */
    initializeUIElements() {
        const goldDisplay = document.getElementById('goldDisplay');
        const livesDisplay = document.getElementById('livesDisplay');
        const waveDisplay = document.getElementById('waveDisplay');
        const gameStatus = document.getElementById('gameStatus');
        const lightTowerBtn = document.getElementById('lightTowerBtn');
        const mediumTowerBtn = document.getElementById('mediumTowerBtn');
        const heavyTowerBtn = document.getElementById('heavyTowerBtn');
        const startWaveBtn = document.getElementById('startWaveBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        if (!goldDisplay || !livesDisplay || !waveDisplay || !gameStatus ||
            !lightTowerBtn || !mediumTowerBtn || !heavyTowerBtn ||
            !startWaveBtn || !pauseBtn) {
            throw new Error('Required UI elements not found in DOM');
        }
        return {
            goldDisplay,
            livesDisplay,
            waveDisplay,
            gameStatus,
            lightTowerBtn,
            mediumTowerBtn,
            heavyTowerBtn,
            startWaveBtn,
            pauseBtn
        };
    }
    /**
     * Set up event listeners for UI elements
     */
    setupEventListeners() {
        // Tower selection buttons
        this.elements.lightTowerBtn.addEventListener('click', () => {
            this.selectTowerType(TowerType.LIGHT);
        });
        this.elements.mediumTowerBtn.addEventListener('click', () => {
            this.selectTowerType(TowerType.MEDIUM);
        });
        this.elements.heavyTowerBtn.addEventListener('click', () => {
            this.selectTowerType(TowerType.HEAVY);
        });
        // Wave control button
        this.elements.startWaveBtn.addEventListener('click', () => {
            if (this.onStartWaveCallback) {
                this.onStartWaveCallback();
            }
        });
        // Pause button
        this.elements.pauseBtn.addEventListener('click', () => {
            if (this.onPauseCallback) {
                this.onPauseCallback();
            }
        });
    }
    /**
     * Update the HUD display with current game state
     * Requirement 7.1: Display current gold, lives, and wave number
     */
    updateHUD(gameState) {
        // Update resource displays
        this.elements.goldDisplay.textContent = `Gold: ${gameState.gold}`;
        this.elements.livesDisplay.textContent = `Lives: ${gameState.lives}`;
        this.elements.waveDisplay.textContent = `Wave: ${gameState.currentWave}`;
        // Update game status display
        this.updateGameStatusDisplay(gameState.gameStatus);
        // Update tower button states based on available gold
        this.updateTowerButtonStates(gameState.gold);
        // Update pause button based on game state
        this.updatePauseButton(gameState);
        // Handle game over/victory screens
        this.updateGameStatusUI(gameState);
    }
    /**
     * Update game status indicators
     * Requirement 7.1: Add game status indicators (playing, paused, game over)
     */
    updateGameStatusDisplay(status) {
        let statusText = '';
        let statusClass = '';
        switch (status) {
            case GameStatus.MENU:
                statusText = 'Ready to Start';
                statusClass = 'status-ready';
                break;
            case GameStatus.PLAYING:
                statusText = 'Game Active';
                statusClass = 'status-playing';
                break;
            case GameStatus.PAUSED:
                statusText = 'Game Paused';
                statusClass = 'status-paused';
                break;
            case GameStatus.GAME_OVER:
                statusText = 'Game Over';
                statusClass = 'status-game-over';
                break;
            case GameStatus.VICTORY:
                statusText = 'Victory!';
                statusClass = 'status-victory';
                break;
        }
        this.elements.gameStatus.textContent = statusText;
        this.elements.gameStatus.className = statusClass;
    }
    /**
     * Update tower button states based on available gold
     * Requirement 2.5: Disable tower placement for towers player cannot afford
     */
    updateTowerButtonStates(gold) {
        const buttons = [
            { button: this.elements.lightTowerBtn, type: TowerType.LIGHT },
            { button: this.elements.mediumTowerBtn, type: TowerType.MEDIUM },
            { button: this.elements.heavyTowerBtn, type: TowerType.HEAVY }
        ];
        buttons.forEach(({ button, type }) => {
            const config = TOWER_CONFIGS[type];
            const canAfford = gold >= config.cost;
            button.disabled = !canAfford;
            // Update button text with detailed tower info
            const affordabilityIndicator = canAfford ? '' : ' (Cannot Afford)';
            const towerInfo = `${this.getTowerDisplayName(type)} ($${config.cost}) - DMG:${config.damage} RNG:${config.range}${affordabilityIndicator}`;
            button.textContent = towerInfo;
        });
    }
    /**
     * Get display name for tower type
     */
    getTowerDisplayName(type) {
        switch (type) {
            case TowerType.LIGHT:
                return 'Light Tower';
            case TowerType.MEDIUM:
                return 'Medium Tower';
            case TowerType.HEAVY:
                return 'Heavy Tower';
            default:
                return 'Unknown Tower';
        }
    }
    /**
     * Select a tower type and provide visual feedback
     * Requirement 7.5: Highlight the selected tower type
     */
    selectTowerType(towerType) {
        // Clear previous selection
        this.clearTowerSelection();
        // Set new selection
        this.selectedTowerType = towerType;
        // Add visual feedback for selected tower
        const selectedButton = this.getTowerButton(towerType);
        if (selectedButton) {
            selectedButton.classList.add('selected');
        }
        // Notify callback
        if (this.onTowerSelectCallback) {
            this.onTowerSelectCallback(towerType);
        }
    }
    /**
     * Clear tower selection
     */
    clearTowerSelection() {
        this.selectedTowerType = null;
        // Remove selection styling from all tower buttons
        [this.elements.lightTowerBtn, this.elements.mediumTowerBtn, this.elements.heavyTowerBtn]
            .forEach(button => button.classList.remove('selected'));
    }
    /**
     * Get the currently selected tower type
     */
    getSelectedTowerType() {
        return this.selectedTowerType;
    }
    /**
     * Get tower button element by type
     */
    getTowerButton(type) {
        switch (type) {
            case TowerType.LIGHT:
                return this.elements.lightTowerBtn;
            case TowerType.MEDIUM:
                return this.elements.mediumTowerBtn;
            case TowerType.HEAVY:
                return this.elements.heavyTowerBtn;
            default:
                return null;
        }
    }
    /**
     * Set callback for tower selection events
     */
    setTowerSelectCallback(callback) {
        this.onTowerSelectCallback = callback;
    }
    /**
     * Set callback for start wave events
     */
    setStartWaveCallback(callback) {
        this.onStartWaveCallback = callback;
    }
    /**
     * Set callback for pause events
     */
    setPauseCallback(callback) {
        this.onPauseCallback = callback;
    }
    /**
     * Set callback for restart events
     */
    setRestartCallback(callback) {
        this.onRestartCallback = callback;
    }
    /**
     * Update start wave button state
     */
    updateStartWaveButton(canStartWave, waveActive, hasTowers = true) {
        // Disable button if wave is active, can't start wave, or no towers are placed
        this.elements.startWaveBtn.disabled = !canStartWave || waveActive || !hasTowers;
        if (waveActive) {
            this.elements.startWaveBtn.textContent = 'Wave in Progress';
        }
        else if (!hasTowers) {
            this.elements.startWaveBtn.textContent = 'Place Towers First';
        }
        else {
            this.elements.startWaveBtn.textContent = 'Start Next Wave';
        }
    }
    /**
     * Show tower selection interface with costs
     * Requirement 7.2: Show tower selection interface with costs and descriptions
     */
    showTowerInfo(towerType) {
        const config = TOWER_CONFIGS[towerType];
        return `${this.getTowerDisplayName(towerType)}: Cost: $${config.cost}, Damage: ${config.damage}, Range: ${config.range}, Attack Speed: ${config.attackSpeed}/sec`;
    }
    /**
     * Get all tower configurations for display
     */
    getAllTowerConfigs() {
        return TOWER_CONFIGS;
    }
    /**
     * Render tower placement preview with enhanced visual effects
     * Requirement 7.2: Add visual feedback for selected tower type
     */
    renderTowerPlacementPreview(mouseX, mouseY, isValidPlacement) {
        if (!this.renderer || !this.selectedTowerType) {
            return;
        }
        const tileSize = 50; // Assuming 50px tiles
        const gridX = Math.floor(mouseX / tileSize) * tileSize;
        const gridY = Math.floor(mouseY / tileSize) * tileSize;
        // Draw placement preview with enhanced visual effects
        const color = isValidPlacement ? '#27ae60' : '#e74c3c';
        const borderColor = isValidPlacement ? '#2ecc71' : '#c0392b';
        const alpha = 0.6;
        this.renderer.save();
        this.renderer.getContext().globalAlpha = alpha;
        // Draw main placement area
        this.renderer.drawRectangle(gridX + 2, gridY + 2, tileSize - 4, tileSize - 4, {
            fillStyle: color,
            strokeStyle: borderColor,
            lineWidth: 3
        });
        // Draw tower range preview if valid placement
        if (isValidPlacement) {
            const config = TOWER_CONFIGS[this.selectedTowerType];
            const centerX = gridX + tileSize / 2;
            const centerY = gridY + tileSize / 2;
            const rangeRadius = config.range * tileSize;
            // Draw range circle
            this.renderer.getContext().globalAlpha = 0.2;
            this.renderer.drawCircle(centerX, centerY, rangeRadius, {
                fillStyle: '#3498db',
                strokeStyle: '#2980b9',
                lineWidth: 2
            });
        }
        this.renderer.getContext().globalAlpha = alpha;
        // Draw tower type indicator with enhanced styling
        const towerSymbol = this.getTowerTypeSymbol(this.selectedTowerType);
        const towerColor = this.getTowerTypeColor(this.selectedTowerType);
        // Draw tower preview
        this.renderer.drawCircle(gridX + tileSize / 2, gridY + tileSize / 2, 12, {
            fillStyle: towerColor,
            strokeStyle: '#2c3e50',
            lineWidth: 2
        });
        this.renderer.drawText(towerSymbol, gridX + tileSize / 2, gridY + tileSize / 2, {
            fillStyle: '#ffffff',
            font: 'bold 14px Arial',
            textAlign: 'center',
            textBaseline: 'middle'
        });
        // Draw cost indicator
        const config = TOWER_CONFIGS[this.selectedTowerType];
        this.renderer.drawText(`$${config.cost}`, gridX + tileSize / 2, gridY + tileSize + 15, {
            fillStyle: isValidPlacement ? '#27ae60' : '#e74c3c',
            font: 'bold 12px Arial',
            textAlign: 'center',
            textBaseline: 'middle'
        });
        this.renderer.restore();
    }
    /**
     * Get symbol for tower type
     */
    getTowerTypeSymbol(type) {
        switch (type) {
            case TowerType.LIGHT:
                return 'L';
            case TowerType.MEDIUM:
                return 'M';
            case TowerType.HEAVY:
                return 'H';
            default:
                return '?';
        }
    }
    /**
     * Get color for tower type
     */
    getTowerTypeColor(type) {
        switch (type) {
            case TowerType.LIGHT:
                return '#f39c12';
            case TowerType.MEDIUM:
                return '#e67e22';
            case TowerType.HEAVY:
                return '#d35400';
            default:
                return '#2c3e50';
        }
    }
    /**
     * Show placement feedback message
     */
    showPlacementFeedback(message, isError = false) {
        // Create or update feedback element
        let feedbackElement = document.getElementById('placementFeedback');
        if (!feedbackElement) {
            feedbackElement = document.createElement('div');
            feedbackElement.id = 'placementFeedback';
            feedbackElement.style.position = 'fixed';
            feedbackElement.style.top = '10px';
            feedbackElement.style.right = '10px';
            feedbackElement.style.padding = '10px';
            feedbackElement.style.borderRadius = '5px';
            feedbackElement.style.zIndex = '1000';
            feedbackElement.style.transition = 'opacity 0.3s';
            document.body.appendChild(feedbackElement);
        }
        feedbackElement.textContent = message;
        feedbackElement.style.backgroundColor = isError ? '#e74c3c' : '#27ae60';
        feedbackElement.style.color = '#ffffff';
        feedbackElement.style.opacity = '1';
        // Auto-hide after 2 seconds
        setTimeout(() => {
            if (feedbackElement) {
                feedbackElement.style.opacity = '0';
                setTimeout(() => {
                    if (feedbackElement && feedbackElement.parentNode) {
                        feedbackElement.parentNode.removeChild(feedbackElement);
                    }
                }, 300);
            }
        }, 2000);
    }
    /**
     * Show game over screen with restart option
     * Requirement 7.3: Implement game over screen with restart option
     */
    showGameOverScreen(finalWave, finalScore) {
        this.hideGameOverScreen(); // Remove any existing screen
        const gameOverScreen = document.createElement('div');
        gameOverScreen.id = 'gameOverScreen';
        gameOverScreen.style.position = 'fixed';
        gameOverScreen.style.top = '0';
        gameOverScreen.style.left = '0';
        gameOverScreen.style.width = '100%';
        gameOverScreen.style.height = '100%';
        gameOverScreen.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        gameOverScreen.style.display = 'flex';
        gameOverScreen.style.flexDirection = 'column';
        gameOverScreen.style.justifyContent = 'center';
        gameOverScreen.style.alignItems = 'center';
        gameOverScreen.style.zIndex = '2000';
        gameOverScreen.style.color = '#ffffff';
        gameOverScreen.style.fontFamily = 'Arial, sans-serif';
        const title = document.createElement('h1');
        title.textContent = 'Game Over';
        title.style.fontSize = '48px';
        title.style.marginBottom = '20px';
        title.style.color = '#e74c3c';
        const stats = document.createElement('div');
        stats.style.textAlign = 'center';
        stats.style.marginBottom = '30px';
        stats.innerHTML = `
      <p style="font-size: 24px; margin: 10px 0;">Final Wave: ${finalWave}</p>
      <p style="font-size: 24px; margin: 10px 0;">Score: ${finalScore}</p>
    `;
        const restartButton = document.createElement('button');
        restartButton.textContent = 'Restart Game';
        restartButton.style.fontSize = '20px';
        restartButton.style.padding = '15px 30px';
        restartButton.style.backgroundColor = '#3498db';
        restartButton.style.color = '#ffffff';
        restartButton.style.border = 'none';
        restartButton.style.borderRadius = '5px';
        restartButton.style.cursor = 'pointer';
        restartButton.addEventListener('click', () => {
            console.log('Restart button clicked');
            this.hideGameOverScreen();
            if (this.onRestartCallback) {
                console.log('Calling onRestartCallback');
                this.onRestartCallback();
            }
            else {
                console.log('onRestartCallback is not set');
            }
        });
        restartButton.addEventListener('mouseenter', () => {
            restartButton.style.backgroundColor = '#2980b9';
        });
        restartButton.addEventListener('mouseleave', () => {
            restartButton.style.backgroundColor = '#3498db';
        });
        gameOverScreen.appendChild(title);
        gameOverScreen.appendChild(stats);
        gameOverScreen.appendChild(restartButton);
        document.body.appendChild(gameOverScreen);
    }
    /**
     * Hide game over screen
     */
    hideGameOverScreen() {
        const existingScreen = document.getElementById('gameOverScreen');
        if (existingScreen && existingScreen.parentNode) {
            existingScreen.parentNode.removeChild(existingScreen);
        }
    }
    /**
     * Show victory screen
     * Requirement 7.3: Implement victory screen with restart option
     */
    showVictoryScreen(finalWave, finalScore) {
        this.hideGameOverScreen(); // Remove any existing screen
        const victoryScreen = document.createElement('div');
        victoryScreen.id = 'gameOverScreen'; // Reuse same ID for cleanup
        victoryScreen.style.position = 'fixed';
        victoryScreen.style.top = '0';
        victoryScreen.style.left = '0';
        victoryScreen.style.width = '100%';
        victoryScreen.style.height = '100%';
        victoryScreen.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        victoryScreen.style.display = 'flex';
        victoryScreen.style.flexDirection = 'column';
        victoryScreen.style.justifyContent = 'center';
        victoryScreen.style.alignItems = 'center';
        victoryScreen.style.zIndex = '2000';
        victoryScreen.style.color = '#ffffff';
        victoryScreen.style.fontFamily = 'Arial, sans-serif';
        const title = document.createElement('h1');
        title.textContent = 'Victory!';
        title.style.fontSize = '48px';
        title.style.marginBottom = '20px';
        title.style.color = '#27ae60';
        const stats = document.createElement('div');
        stats.style.textAlign = 'center';
        stats.style.marginBottom = '30px';
        stats.innerHTML = `
      <p style="font-size: 24px; margin: 10px 0;">Waves Completed: ${finalWave}</p>
      <p style="font-size: 24px; margin: 10px 0;">Final Score: ${finalScore}</p>
      <p style="font-size: 18px; margin: 10px 0; color: #f39c12;">Congratulations! You defended successfully!</p>
    `;
        const playAgainButton = document.createElement('button');
        playAgainButton.textContent = 'Play Again';
        playAgainButton.style.fontSize = '20px';
        playAgainButton.style.padding = '15px 30px';
        playAgainButton.style.backgroundColor = '#27ae60';
        playAgainButton.style.color = '#ffffff';
        playAgainButton.style.border = 'none';
        playAgainButton.style.borderRadius = '5px';
        playAgainButton.style.cursor = 'pointer';
        playAgainButton.addEventListener('click', () => {
            this.hideGameOverScreen();
            if (this.onRestartCallback) {
                this.onRestartCallback();
            }
        });
        playAgainButton.addEventListener('mouseenter', () => {
            playAgainButton.style.backgroundColor = '#2ecc71';
        });
        playAgainButton.addEventListener('mouseleave', () => {
            playAgainButton.style.backgroundColor = '#27ae60';
        });
        victoryScreen.appendChild(title);
        victoryScreen.appendChild(stats);
        victoryScreen.appendChild(playAgainButton);
        document.body.appendChild(victoryScreen);
    }
    /**
     * Update UI based on game status
     * Requirement 7.3, 7.4: Handle game over and victory states
     */
    updateGameStatusUI(gameState) {
        if (gameState.gameStatus === GameStatus.GAME_OVER) {
            // Calculate score (could be enhanced with more sophisticated scoring)
            const score = (gameState.currentWave - 1) * 100 + gameState.gold;
            this.showGameOverScreen(gameState.currentWave, score);
        }
        else if (gameState.gameStatus === GameStatus.VICTORY) {
            const score = gameState.currentWave * 100 + gameState.gold + gameState.lives * 50;
            this.showVictoryScreen(gameState.currentWave, score);
        }
        else {
            this.hideGameOverScreen();
        }
    }
    /**
     * Enable or disable pause functionality based on game state
     * Requirement 7.4: Create pause/resume functionality
     */
    updatePauseButton(gameState) {
        const canPause = gameState.gameStatus === GameStatus.PLAYING || gameState.gameStatus === GameStatus.PAUSED;
        this.elements.pauseBtn.disabled = !canPause;
        if (gameState.gameStatus === GameStatus.GAME_OVER || gameState.gameStatus === GameStatus.VICTORY) {
            this.elements.pauseBtn.textContent = 'Game Ended';
        }
        else {
            this.elements.pauseBtn.textContent = gameState.isPaused ? 'Resume' : 'Pause';
        }
    }
}
//# sourceMappingURL=UISystem.js.map