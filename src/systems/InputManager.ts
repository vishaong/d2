import { Position, GridCoordinate } from '../types/index.js';

export interface InputEvent {
  type: 'click' | 'mousemove' | 'keydown' | 'keyup';
  position: Position;
  gridCoordinate: GridCoordinate;
  key?: string;
  button?: number;
}

export type InputEventHandler = (event: InputEvent) => void;

export class InputManager {
  private canvas: HTMLCanvasElement;
  private eventHandlers: Map<string, InputEventHandler[]> = new Map();
  private gridSize: { width: number; height: number };
  private tileSize: { width: number; height: number };
  private isEnabled: boolean = true;

  constructor(canvas: HTMLCanvasElement, gridWidth: number = 15, gridHeight: number = 10) {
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
  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Add an event handler for a specific event type
   */
  public addEventListener(eventType: string, handler: InputEventHandler): void {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, []);
    }
    this.eventHandlers.get(eventType)!.push(handler);
  }

  /**
   * Remove an event handler for a specific event type
   */
  public removeEventListener(eventType: string, handler: InputEventHandler): void {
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
  public screenToGrid(screenX: number, screenY: number): GridCoordinate {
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
  public gridToScreen(gridCoordinate: GridCoordinate): Position {
    return {
      x: (gridCoordinate.col + 0.5) * this.tileSize.width,
      y: (gridCoordinate.row + 0.5) * this.tileSize.height
    };
  }

  /**
   * Check if grid coordinates are within bounds
   */
  public isValidGridCoordinate(gridCoordinate: GridCoordinate): boolean {
    return (
      gridCoordinate.col >= 0 &&
      gridCoordinate.col < this.gridSize.width &&
      gridCoordinate.row >= 0 &&
      gridCoordinate.row < this.gridSize.height
    );
  }

  /**
   * Get the current tile size
   */
  public getTileSize(): { width: number; height: number } {
    return { ...this.tileSize };
  }

  /**
   * Get the current grid size
   */
  public getGridSize(): { width: number; height: number } {
    return { ...this.gridSize };
  }

  /**
   * Update grid and tile sizes (useful for canvas resizing)
   */
  public updateDimensions(canvasWidth: number, canvasHeight: number): void {
    this.tileSize = {
      width: canvasWidth / this.gridSize.width,
      height: canvasHeight / this.gridSize.height
    };
  }

  /**
   * Dispatch an input event to all registered handlers
   */
  private dispatchEvent(event: InputEvent): void {
    if (!this.isEnabled) {
      return;
    }

    const handlers = this.eventHandlers.get(event.type);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          console.error(`Error in input event handler for ${event.type}:`, error);
        }
      });
    }
  }

  /**
   * Get mouse position relative to canvas
   */
  private getMousePosition(mouseEvent: MouseEvent): Position {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: mouseEvent.clientX - rect.left,
      y: mouseEvent.clientY - rect.top
    };
  }

  /**
   * Setup DOM event listeners
   */
  private setupEventListeners(): void {
    // Mouse click events
    this.canvas.addEventListener('click', (event: MouseEvent) => {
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
    this.canvas.addEventListener('mousemove', (event: MouseEvent) => {
      const position = this.getMousePosition(event);
      const gridCoordinate = this.screenToGrid(position.x, position.y);
      
      this.dispatchEvent({
        type: 'mousemove',
        position,
        gridCoordinate
      });
    });

    // Keyboard events
    document.addEventListener('keydown', (event: KeyboardEvent) => {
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

    document.addEventListener('keyup', (event: KeyboardEvent) => {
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
    this.canvas.addEventListener('contextmenu', (event: Event) => {
      event.preventDefault();
    });
  }

  /**
   * Clean up event listeners
   */
  public destroy(): void {
    this.eventHandlers.clear();
    // Note: DOM event listeners are automatically cleaned up when the canvas is removed
  }
}