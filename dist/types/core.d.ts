export interface Position {
    x: number;
    y: number;
}
export interface GridCoordinate {
    row: number;
    col: number;
}
export declare enum TowerType {
    LIGHT = "light",// Fast, low damage
    MEDIUM = "medium",// Balanced stats
    HEAVY = "heavy"
}
export declare enum EnemyType {
    SCOUT = "scout",// Fast, low health
    SOLDIER = "soldier",// Balanced stats
    TANK = "tank"
}
export declare enum GameStatus {
    MENU = "menu",
    PLAYING = "playing",
    PAUSED = "paused",
    GAME_OVER = "game_over",
    VICTORY = "victory"
}
export declare enum TileType {
    BUILDABLE = "buildable",
    PATH = "path",
    SPAWN = "spawn",
    GOAL = "goal",
    OBSTACLE = "obstacle"
}
export interface StatusEffect {
    type: string;
    duration: number;
    value: number;
}
//# sourceMappingURL=core.d.ts.map