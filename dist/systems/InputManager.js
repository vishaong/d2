export class InputManager {
    constructor(canvas, gridWidth = 15, gridHeight = 10) {
        this.eventHandlers = new Map();
        this.isEnabled = true;
        this.canvas = canvas;
        this.gridSize = { width: gridWidth, height: gridHeight };
        // Calculate tile size based on canvas and grid dimensions
        this.tileSize = {
            width: canvas.width / gridWidth,
            height: canvas.height / gridHeight
        };
        this.setupEventListeners();
    }
    /**
     * Enable or disable input processing
     */
    setEnabled(enabled) {
        this.isEnabled = enabled;
    }
    /**
     * Add an event handler for a specific event type
     */
    addEventListener(eventType, handler) {
        if (!this.eventHandlers.has(eventType)) {
            this.eventHandlers.set(eventType, []);
        }
        this.eventHandlers.get(eventType).push(handler);
    }
    /**
     * Remove an event handler for a specific event type
     */
    removeEventListener(eventType, handler) {
        const handlers = this.eventHandlers.get(eventType);
        if (handlers) {
            const index = handlers.indexOf(handler);
            if (index > -1) {
                handlers.splice(index, 1);
            }
        }
    }
    /**
     * Convert screen coordinates to grid coordinates
     */
    screenToGrid(screenX, screenY) {
        const col = Math.floor(screenX / this.tileSize.width);
        const row = Math.floor(screenY / this.tileSize.height);
        // Clamp to grid bounds
        return {
            col: Math.max(0, Math.min(col, this.gridSize.width - 1)),
            row: Math.max(0, Math.min(row, this.gridSize.height - 1))
        };
    }
    /**
     * Convert grid coordinates to screen coordinates (center of tile)
     */
    gridToScreen(gridCoordinate) {
        return {
            x: (gridCoordinate.col + 0.5) * this.tileSize.width,
            y: (gridCoordinate.row + 0.5) * this.tileSize.height
        };
    }
    /**
     * Check if grid coordinates are within bounds
     */
    isValidGridCoordinate(gridCoordinate) {
        return (gridCoordinate.col >= 0 &&
            gridCoordinate.col < this.gridSize.width &&
            gridCoordinate.row >= 0 &&
            gridCoordinate.row < this.gridSize.height);
    }
    /**
     * Get the current tile size
     */
    getTileSize() {
        return { ...this.tileSize };
    }
    /**
     * Get the current grid size
     */
    getGridSize() {
        return { ...this.gridSize };
    }
    /**
     * Update grid and tile sizes (useful for canvas resizing)
     */
    updateDimensions(canvasWidth, canvasHeight) {
        this.tileSize = {
            width: canvasWidth / this.gridSize.width,
            height: canvasHeight / this.gridSize.height
        };
    }
    /**
     * Dispatch an input event to all registered handlers
     */
    dispatchEvent(event) {
        if (!this.isEnabled) {
            return;
        }
        const handlers = this.eventHandlers.get(event.type);
        if (handlers) {
            handlers.forEach(handler => {
                try {
                    handler(event);
                }
                catch (error) {
                    console.error(`Error in input event handler for ${event.type}:`, error);
                }
            });
        }
    }
    /**
     * Get mouse position relative to canvas
     */
    getMousePosition(mouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: mouseEvent.clientX - rect.left,
            y: mouseEvent.clientY - rect.top
        };
    }
    /**
     * Setup DOM event listeners
     */
    setupEventListeners() {
        // Mouse click events
        this.canvas.addEventListener('click', (event) => {
            const position = this.getMousePosition(event);
            const gridCoordinate = this.screenToGrid(position.x, position.y);
            this.dispatchEvent({
                type: 'click',
                position,
                gridCoordinate,
                button: event.button
            });
        });
        // Mouse move events
        this.canvas.addEventListener('mousemove', (event) => {
            const position = this.getMousePosition(event);
            const gridCoordinate = this.screenToGrid(position.x, position.y);
            this.dispatchEvent({
                type: 'mousemove',
                position,
                gridCoordinate
            });
        });
        // Keyboard events
        document.addEventListener('keydown', (event) => {
            // Create a dummy position for keyboard events
            const position = { x: 0, y: 0 };
            const gridCoordinate = { row: 0, col: 0 };
            this.dispatchEvent({
                type: 'keydown',
                position,
                gridCoordinate,
                key: event.key
            });
        });
        document.addEventListener('keyup', (event) => {
            // Create a dummy position for keyboard events
            const position = { x: 0, y: 0 };
            const gridCoordinate = { row: 0, col: 0 };
            this.dispatchEvent({
                type: 'keyup',
                position,
                gridCoordinate,
                key: event.key
            });
        });
        // Prevent context menu on right click
        this.canvas.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });
    }
    /**
     * Clean up event listeners
     */
    destroy() {
        this.eventHandlers.clear();
        // Note: DOM event listeners are automatically cleaned up when the canvas is removed
    }
}
//# sourceMappingURL=InputManager.js.map