// Game enums
export var TowerType;
(function (TowerType) {
    TowerType["LIGHT"] = "light";
    TowerType["MEDIUM"] = "medium";
    TowerType["HEAVY"] = "heavy"; // Slow, high damage
})(TowerType || (TowerType = {}));
export var EnemyType;
(function (EnemyType) {
    EnemyType["SCOUT"] = "scout";
    EnemyType["SOLDIER"] = "soldier";
    EnemyType["TANK"] = "tank"; // Slow, high health
})(EnemyType || (EnemyType = {}));
export var GameStatus;
(function (GameStatus) {
    GameStatus["MENU"] = "menu";
    GameStatus["PLAYING"] = "playing";
    GameStatus["PAUSED"] = "paused";
    GameStatus["GAME_OVER"] = "game_over";
    GameStatus["VICTORY"] = "victory";
})(GameStatus || (GameStatus = {}));
export var TileType;
(function (TileType) {
    TileType["BUILDABLE"] = "buildable";
    TileType["PATH"] = "path";
    TileType["SPAWN"] = "spawn";
    TileType["GOAL"] = "goal";
    TileType["OBSTACLE"] = "obstacle";
})(TileType || (TileType = {}));
//# sourceMappingURL=core.js.map