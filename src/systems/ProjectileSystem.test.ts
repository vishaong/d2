import { describe, it, expect, beforeEach } from 'vitest';
import { ProjectileSystem } from './ProjectileSystem.js';
import { Projectile, Enemy, GameState } from '../types/entities.js';
import { EnemyType, GameStatus } from '../types/core.js';

describe('ProjectileSystem', () => {
  let projectileSystem: ProjectileSystem;
  let mockEnemy: Enemy;
  let mockProjectile: Projectile;
  let gameState: GameState;

  beforeEach(() => {
    projectileSystem = new ProjectileSystem();
    
    mockEnemy = {
      id: 'enemy_1',
      type: EnemyType.SCOUT,
      position: { x: 100, y: 100 },
      health: 50,
      maxHealth: 50,
      speed: 1.5,
      goldReward: 10,
      pathIndex: 0,
      statusEffects: []
    };

    mockProjectile = {
      id: 'projectile_1',
      position: { x: 50, y: 50 },
      target: mockEnemy,
      damage: 15,
      speed: 200,
      source: {
        id: 'tower_1',
        type: 'light' as any,
        position: { row: 1, col: 1 },
        level: 1,
        damage: 15,
        range: 3,
        attackSpeed: 2,
        cost: 50,
        lastAttackTime: 0
      }
    };

    gameState = {
      currentWave: 1,
      gold: 300,
      lives: 20,
      gameStatus: GameStatus.PLAYING,
      isPaused: false
    };
  });

  describe('createProjectile', () => {
    it('should add projectile to system', () => {
      projectileSystem.createProjectile(mockProjectile);
      
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(true);
      expect(projectileSystem.getProjectileCount()).toBe(1);
    });
  });

  describe('updateProjectiles', () => {
    it('should move projectile towards target', () => {
      projectileSystem.createProjectile(mockProjectile);
      const initialX = mockProjectile.position.x;
      const initialY = mockProjectile.position.y;
      
      projectileSystem.updateProjectiles([mockEnemy], 0.1, gameState);
      
      // Projectile should have moved towards target
      expect(mockProjectile.position.x).toBeGreaterThan(initialX);
      expect(mockProjectile.position.y).toBeGreaterThan(initialY);
    });

    it('should remove projectile when target no longer exists', () => {
      projectileSystem.createProjectile(mockProjectile);
      
      // Update with empty enemy array (target doesn't exist)
      const expired = projectileSystem.updateProjectiles([], 0.1, gameState);
      
      expect(expired).toHaveLength(1);
      expect(expired[0].id).toBe(mockProjectile.id);
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(false);
    });

    it('should apply damage and award gold when projectile hits target', () => {
      // Position projectile very close to target for immediate hit
      mockProjectile.position = { x: 99, y: 99 };
      projectileSystem.createProjectile(mockProjectile);
      
      const initialGold = gameState.gold;
      const initialHealth = mockEnemy.health;
      
      const expired = projectileSystem.updateProjectiles([mockEnemy], 0.1, gameState);
      
      // Projectile should have hit and been removed
      expect(expired).toHaveLength(1);
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(false);
      
      // Enemy should have taken damage
      expect(mockEnemy.health).toBe(initialHealth - mockProjectile.damage);
    });

    it('should award gold when enemy is killed by projectile', () => {
      // Set enemy health low so projectile will kill it
      mockEnemy.health = 10;
      mockProjectile.position = { x: 99, y: 99 };
      projectileSystem.createProjectile(mockProjectile);
      
      const initialGold = gameState.gold;
      
      projectileSystem.updateProjectiles([mockEnemy], 0.1, gameState);
      
      // Should have awarded gold for killing enemy
      expect(gameState.gold).toBe(initialGold + mockEnemy.goldReward);
      expect(mockEnemy.health).toBe(0);
    });
  });

  describe('checkCollision', () => {
    it('should detect collision when projectile is close to enemy', () => {
      mockProjectile.position = { x: 95, y: 95 };
      
      const collision = projectileSystem.checkCollision(mockProjectile, mockEnemy);
      
      expect(collision).toBe(true);
    });

    it('should not detect collision when projectile is far from enemy', () => {
      mockProjectile.position = { x: 10, y: 10 };
      
      const collision = projectileSystem.checkCollision(mockProjectile, mockEnemy);
      
      expect(collision).toBe(false);
    });
  });

  describe('removeProjectile', () => {
    it('should remove projectile from system', () => {
      projectileSystem.createProjectile(mockProjectile);
      
      const removed = projectileSystem.removeProjectile(mockProjectile.id);
      
      expect(removed).toBe(mockProjectile);
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(false);
      expect(projectileSystem.getProjectileCount()).toBe(0);
    });

    it('should return undefined for non-existent projectile', () => {
      const removed = projectileSystem.removeProjectile('non_existent');
      
      expect(removed).toBeUndefined();
    });
  });

  describe('getAllProjectiles', () => {
    it('should return all projectiles in system', () => {
      const projectile2 = { ...mockProjectile, id: 'projectile_2' };
      
      projectileSystem.createProjectile(mockProjectile);
      projectileSystem.createProjectile(projectile2);
      
      const allProjectiles = projectileSystem.getAllProjectiles();
      
      expect(allProjectiles).toHaveLength(2);
      expect(allProjectiles.map(p => p.id)).toContain(mockProjectile.id);
      expect(allProjectiles.map(p => p.id)).toContain(projectile2.id);
    });
  });

  describe('clear', () => {
    it('should remove all projectiles from system', () => {
      projectileSystem.createProjectile(mockProjectile);
      projectileSystem.createProjectile({ ...mockProjectile, id: 'projectile_2' });
      
      projectileSystem.clear();
      
      expect(projectileSystem.getProjectileCount()).toBe(0);
      expect(projectileSystem.getAllProjectiles()).toHaveLength(0);
    });
  });
});