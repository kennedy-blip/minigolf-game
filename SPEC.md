# Mini Golf Game - SPEC.md

## Concept & Vision

A vibrant, arcade-style mini golf game with a top-down perspective that captures the satisfying physics of putting. The game features a tropical island theme with crystal-clear water hazards, sandy bunkers, and lush green courses. Each hole presents unique challenges with creative obstacle placement, rewarding precision and strategic shot planning.

## Design Language

### Aesthetic Direction
Tropical resort mini golf meets retro arcade — bright, cheerful colors with subtle gradients suggesting depth. Clean geometric shapes with soft shadows for depth perception.

### Color Palette
- **Primary (Grass)**: `#2D8B4E` (fairway green)
- **Secondary (Sand)**: `#E8D4A8` (beach sand)
- **Accent (Water)**: `#4A90D9` (clear water)
- **Ball**: `#FFFFFF` with subtle shadow
- **Hole**: `#1A1A2E` (dark hole)
- **Power Bar**: Gradient from `#4ADE80` (low) → `#FBBF24` (medium) → `#EF4444` (high)
- **UI Background**: `#1E3A5F` (deep blue)
- **Text**: `#F0F9FF` (off-white)

### Typography
- **Primary**: 'Fredoka One' — playful, rounded for headings and scores
- **Secondary**: 'Inter' — clean, readable for UI elements

### Spatial System
- Canvas-based rendering for smooth ball physics
- Fixed viewport with course scaled to fit
- UI overlay for controls and scorecard

### Motion Philosophy
- Ball physics: realistic friction, collision bounce with energy loss
- Power bar: smooth fill animation
- Hole completion: celebratory particle burst
- Transitions between holes: smooth fade

## Layout & Structure

### Game Screen Layout
```
┌─────────────────────────────────────┐
│  Hole X/9    Par X    Strokes: X   │  ← Top HUD
├─────────────────────────────────────┤
│                                     │
│         COURSE CANVAS               │
│    (Ball, Hole, Obstacles, Water)   │
│                                     │
├─────────────────────────────────────┤
│  [Power Bar]    [Aiming Indicator]  │  ← Controls
├─────────────────────────────────────┤
│  [Reset Ball]  [Next Hole]         │  ← Actions
└─────────────────────────────────────┘
```

### Responsive Strategy
- Desktop: Full canvas with comfortable controls
- Mobile: Touch-friendly with larger hit areas

## Features & Interactions

### Core Mechanics

**Aiming System**
- Click and drag from ball to set direction (opposite of drag)
- Dotted line shows aim trajectory (reflects off walls)
- Release to confirm aim direction

**Power Control**
- Drag distance determines power (capped at max)
- Visual power bar fills proportionally
- Color shifts from green → yellow → red as power increases

**Ball Physics**
- Velocity-based movement with frame-independent updates
- Friction coefficient slows ball over time
- Collision detection with walls (reflection with energy loss)
- Collision with obstacles (bounce with reduced velocity)
- Water hazard: ball resets to last position + 1 stroke penalty
- Hole detection: ball sinks when close enough and slow enough

**Obstacle Hazards**
- **Water**: Ball resets, +1 stroke penalty
- **Sand bunkers**: Increased friction (slower movement)
- **Walls**: Standard bounce physics
- **Rocks**: Reduced bounce, deflects ball

**Scoring**
- Stroke counter per hole
- Par displayed for each hole
- Total score tracked across all holes
- Final scorecard with hole-by-hole breakdown

### Game Flow
1. Start at Hole 1
2. Aim and shoot until ball in hole
3. View score for hole, proceed to next
4. After Hole 9, show final scorecard
5. Option to replay

## Component Inventory

### HUD Component
- Displays: Current hole number, par for hole, stroke count
- States: Active game, hole complete, game over

### Power Bar
- Horizontal bar showing current shot power
- States: Empty (not aiming), filling (during aim), locked (ready to shoot)
- Color gradient based on power level

### Aim Line
- Dotted line from ball showing shot direction
- Updates in real-time during drag
- Shows predicted bounces off walls

### Ball
- White circle with subtle shadow
- States: Stationary (can shoot), moving (disabled input), in-hole (celebration)

### Hole
- Dark circle with flag indicator
- Pulsing animation when ball is close

### Obstacles
- **Water**: Blue with wave animation
- **Sand**: Tan with dot pattern
- **Walls**: Dark brown, solid
- **Rocks**: Gray, rounded rectangles

### Scorecard
- Modal overlay showing all holes
- Columns: Hole#, Par, Strokes, +/-
- Total row at bottom
- States: In-progress (current hole highlighted), final

### Control Buttons
- **Reset Ball**: Returns ball to hole start (only when stationary)
- **Next Hole**: Appears after ball in hole
- **New Game**: Appears on final scorecard

## Course Design (9 Holes)

1. **"First Swing"** - Par 2: Straight shot, no obstacles
2. **"The Bend"** - Par 3: L-shaped with one wall bounce
3. **"Water Hazard"** - Par 3: Water in the middle, must aim around
4. **"Sand Trap"** - Par 3: Large sand bunker blocking direct path
5. **"The Maze"** - Par 4: Multiple wall segments creating a maze
6. **"Island Green"** - Par 3: Water surrounding the hole
7. **"Rocky Road"** - Par 4: Scattered rocks deflecting shots
8. **"The Cliffs"** - Par 5: Narrow passages with water on sides
9. **"Final Challenge"** - Par 5: Combination of all hazards

## Technical Approach

- **Framework**: React with TypeScript
- **Rendering**: HTML5 Canvas for game area
- **State Management**: React useState/useReducer
- **Physics**: Custom physics engine (velocity, friction, collision)
- **Animation**: requestAnimationFrame for smooth 60fps
- **Styling**: Tailwind CSS for UI elements
