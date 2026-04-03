// ============================================================
// Game-wide constants — single source of truth for magic numbers
// ============================================================

// Canvas / grid
export const CANVAS_WIDTH = 750;
export const CANVAS_HEIGHT = 500;
export const GRID_WIDTH = 15;
export const GRID_HEIGHT = 10;

// Tile sizes (derived)
export const TILE_WIDTH = CANVAS_WIDTH / GRID_WIDTH;   // 50
export const TILE_HEIGHT = CANVAS_HEIGHT / GRID_HEIGHT; // 50

// Projectile
export const PROJECTILE_SPEED = 200;          // px / second
export const PROJECTILE_COLLISION_RADIUS = 10; // px

// Enemy movement
export const ENEMY_SPEED_SCALE = 100;         // multiplier: speed * deltaTime * SCALE → px
export const ENEMY_PATH_THRESHOLD = 5;        // px — snap to next waypoint
export const ENEMY_GOAL_THRESHOLD = 10;       // px — consider goal reached

// Tower barrel visuals
export const BARREL_CONFIG = {
  light:  { length: 22, width: 3 },
  medium: { length: 25, width: 4 },
  heavy:  { length: 28, width: 6 },
} as const;

// Tower body visuals
export const TOWER_VISUAL = {
  light:  { color: '#f39c12', size: 12 },
  medium: { color: '#e67e22', size: 15 },
  heavy:  { color: '#d35400', size: 18 },
} as const;

// Enemy visuals
export const ENEMY_VISUAL = {
  scout:   { color: '#3498db', size: 6 },
  soldier: { color: '#e67e22', size: 8 },
  tank:    { color: '#e74c3c', size: 12 },
} as const;

// Projectile visuals
export const PROJECTILE_VISUAL = {
  light:  { color: '#f39c12', border: '#e67e22', size: 2, trail: 'rgba(243,156,18,0.3)' },
  medium: { color: '#3498db', border: '#2980b9', size: 3, trail: 'rgba(52,152,219,0.3)' },
  heavy:  { color: '#e74c3c', border: '#c0392b', size: 4, trail: 'rgba(231,76,60,0.3)' },
} as const;

// Durability gauge visuals
export const GAUGE_WIDTH = 20;
export const GAUGE_HEIGHT = 2;
export const GAUGE_SPACING = 1;
export const GAUGE_SEGMENTS = 5;
export const GAUGE_Y_OFFSET = 25; // px above tower centre

// Map generation
export const MIN_PATH_LENGTH = 20;
export const MAX_MAP_GEN_ATTEMPTS = 10;

// Wave / map change schedule
export const MAP_CHANGE_WAVES = [4, 7, 10] as const;
export const MAP_CHANGE_INTERVAL_AFTER = 10; // every 5 waves after wave 10
export const MAP_CHANGE_INTERVAL = 5;

// Starting resources
export const STARTING_GOLD = 300;
export const STARTING_LIVES = 20;

// Victory condition
export const VICTORY_WAVE = 20;
