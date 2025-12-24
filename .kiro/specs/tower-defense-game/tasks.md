# Implementation Plan

- [x] 1. Set up project structure and core interfaces





  - Create HTML file with Canvas element for game rendering
  - Set up TypeScript configuration and build system
  - Define core interfaces and enums (Position, GridCoordinate, TowerType, EnemyType, GameStatus)
  - Create basic project directory structure (src/systems, src/entities, src/utils)
  - _Requirements: 8.1_

- [x] 2. Implement core game engine and rendering system





  - [x] 2.1 Create GameEngine class with game loop


    - Implement update/render cycle with requestAnimationFrame
    - Add timing and frame rate management
    - Create basic Canvas rendering context setup
    - _Requirements: 8.2_

  - [x] 2.2 Implement InputManager for user interactions


    - Handle mouse click events and coordinate conversion
    - Convert screen coordinates to grid coordinates
    - Manage UI interaction event dispatching
    - _Requirements: 8.3_

  - [x] 2.3 Create Renderer class for Canvas operations


    - Implement basic drawing functions (rectangles, circles, text)
    - Add sprite rendering capabilities
    - Create efficient dirty rectangle update system
    - _Requirements: 8.4_

- [x] 3. Implement map generation and grid system




  - [x] 3.1 Create MapSystem with random map generation


    - Generate 15x10 grid with spawn and goal points
    - Implement pathfinding algorithm (A* or BFS) for valid path creation
    - Create tile type assignment (buildable, path, spawn, goal)
    - _Requirements: 1.1, 1.2, 1.4_

  - [x] 3.2 Write property test for map generation





    - **Property 1: Map generation creates valid layouts**
    - **Validates: Requirements 1.1, 1.2, 1.4**

  - [x] 3.3 Implement grid coordinate validation


    - Create functions to check valid placement positions
    - Add boundary checking for 15x10 grid
    - Implement tile occupation tracking
    - _Requirements: 2.2_

- [x] 4. Implement tower system







  - [x] 4.1 Create Tower entity and TowerSystem


    - Define Tower class with stats (damage, range, attackSpeed, cost)
    - Implement three tower types (Light, Medium, Heavy) with configurations
    - Create tower placement logic with grid coordinate validation
    - _Requirements: 2.1, 2.3_

  - [x] 4.2 Write property test for tower placement





    - **Property 2: Tower placement manages resources and state correctly**
    - **Validates: Requirements 2.1, 2.3, 5.3**

  - [x] 4.3 Write property test for invalid placement rejection





    - **Property 3: Invalid tower placement is rejected**
    - **Validates: Requirements 2.2**

  - [x] 4.4 Implement tower targeting system


    - Create enemy detection within tower range
    - Implement closest-to-goal targeting priority
    - Add target acquisition and tracking logic
    - _Requirements: 3.1, 3.5_

  - [x] 4.5 Write property test for tower targeting





    - **Property 5: Tower targeting selects closest enemy**
    - **Validates: Requirements 3.1, 3.5**


  - [x] 4.6 Implement tower attack mechanics


    - Create attack timing based on attackSpeed
    - Implement damage application to target enemies
    - Add projectile creation and management
    - _Requirements: 3.2_

  - [x] 4.7 Write property test for tower damage





    - **Property 6: Tower attacks deal correct damage**
    - **Validates: Requirements 3.2**

- [x] 5. Implement enemy system




  - [x] 5.1 Create Enemy entity and EnemySystem


    - Define Enemy class with stats (health, speed, goldReward)
    - Implement three enemy types (Scout, Soldier, Tank) with configurations
    - Create enemy spawning logic at designated spawn point
    - _Requirements: 4.5_

  - [x] 5.2 Write property test for enemy creation





    - **Property 11: Enemy creation assigns correct stats**
    - **Validates: Requirements 4.5**

  - [x] 5.3 Implement enemy movement system


    - Create path-following movement logic
    - Implement speed-based position updates
    - Add goal detection and life reduction mechanics
    - _Requirements: 4.2, 4.3_

  - [x] 5.4 Write property test for enemy movement





    - **Property 9: Enemy movement follows path and speed**
    - **Validates: Requirements 4.2**

  - [x] 5.5 Write property test for goal reaching





    - **Property 10: Goal reaching reduces lives**
    - **Validates: Requirements 4.3, 5.4**

  - [x] 5.6 Implement enemy defeat mechanics


    - Create health reduction and death detection
    - Add gold reward distribution to player
    - Implement enemy removal from game
    - _Requirements: 3.4, 5.2_

  - [x] 5.7 Write property test for enemy defeat





    - **Property 7: Enemy defeat awards resources**
    - **Validates: Requirements 3.4, 5.2**

- [x] 6. Implement resource management system




  - [x] 6.1 Create ResourceManager class


    - Initialize starting resources (300 gold, 20 lives)
    - Implement gold spending and earning functions
    - Add life management and game over detection
    - _Requirements: 5.1, 5.5_

  - [x] 6.2 Write property test for gold availability





    - **Property 4: Gold availability controls tower placement**
    - **Validates: Requirements 2.5**

  - [x] 6.3 Write unit tests for resource initialization





    - Test starting gold (300) and lives (20)
    - Test game over trigger when lives reach zero
    - _Requirements: 5.1, 5.5_

- [x] 7. Implement wave system and progression




  - [x] 7.1 Create WaveSystem and wave configurations

    - Define wave compositions with enemy types and counts
    - Implement wave spawning with appropriate timing intervals
    - Create wave completion detection logic
    - _Requirements: 6.2_

  - [x] 7.2 Write property test for wave spawning






    - **Property 8: Wave spawning follows configuration**
    - **Validates: Requirements 4.1, 6.2**

  - [x] 7.3 Implement difficulty progression

    - Create wave difficulty scaling algorithm
    - Add more enemies and stronger types in later waves
    - Implement wave number tracking and display
    - _Requirements: 6.3_

  - [x] 7.4 Write property test for difficulty progression










    - **Property 12: Wave difficulty progression**
    - **Validates: Requirements 6.3**

- [x] 8. Implement projectile system




  - [x] 8.1 Create Projectile entity and ProjectileSystem

    - Define Projectile class with position, target, and damage
    - Implement projectile movement toward target enemies
    - Add collision detection and damage application
    - _Requirements: 3.2, 3.3_

  - [x] 8.2 Write unit tests for projectile mechanics





    - Test projectile creation from tower attacks
    - Test projectile-enemy collision detection
    - Test damage application on collision
    - _Requirements: 3.2_

- [x] 9. Implement user interface




  - [x] 9.1 Create game HUD and information display


    - Display current gold, lives, and wave number
    - Create tower selection interface with costs
    - Add game status indicators (playing, paused, game over)
    - _Requirements: 7.1_

  - [x] 9.2 Implement tower selection and placement UI


    - Create clickable tower type buttons
    - Add visual feedback for selected tower type
    - Implement click-to-place tower mechanics
    - _Requirements: 7.2, 7.5_

  - [x] 9.3 Create wave control interface


    - Add "Start Next Wave" button
    - Implement game over screen with restart option
    - Create pause/resume functionality
    - _Requirements: 7.3, 7.4_

- [x] 10. Integrate all systems and final polish




  - [x] 10.1 Wire together all game systems


    - Connect tower attacks to projectile creation
    - Link enemy defeats to resource rewards
    - Integrate wave completion with UI updates
    - _Requirements: 8.1, 8.4_

  - [x] 10.2 Add visual effects and feedback


    - Implement tower placement preview
    - Add enemy health bars
    - Create visual distinction between tile types
    - _Requirements: 1.3, 4.4_

  - [x] 10.3 Write integration tests





    - Test complete game flow from start to game over
    - Test tower placement and enemy defeat cycle
    - Test wave progression and resource management
    - _Requirements: 8.1_

- [x] 11. Final checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.