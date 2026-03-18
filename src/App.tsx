import { useState, useRef, useEffect, useCallback } from 'react';

// Types
interface Vector {
  x: number;
  y: number;
}

interface Wall {
  start: Vector;
  end: Vector;
}

interface Hazard {
  points: Vector[];
}

interface Rock {
  pos: Vector;
  size: Vector;
}

interface HoleData {
  name: string;
  par: number;
  ballStart: Vector;
  holePosition: Vector;
  walls: Wall[];
  water: Hazard[];
  sand: Hazard[];
  rocks: Rock[];
}

interface GameState {
  ballPos: Vector;
  ballVel: Vector;
  strokes: number;
  isAiming: boolean;
  aimStart: Vector | null;
  aimEnd: Vector | null;
  isBallMoving: boolean;
  ballInHole: boolean;
  showScorecard: boolean;
  currentHole: number;
  totalStrokes: number;
  scores: number[];
  message: string;
}

// Course data - 9 holes
const courses: HoleData[] = [
  {
    name: "First Swing",
    par: 2,
    ballStart: { x: 150, y: 300 },
    holePosition: { x: 650, y: 300 },
    walls: [
      { start: { x: 50, y: 200 }, end: { x: 50, y: 400 } },
      { start: { x: 750, y: 200 }, end: { x: 750, y: 400 } },
      { start: { x: 50, y: 200 }, end: { x: 750, y: 200 } },
      { start: { x: 50, y: 400 }, end: { x: 750, y: 400 } }
    ],
    water: [],
    sand: [],
    rocks: []
  },
  {
    name: "The Bend",
    par: 3,
    ballStart: { x: 100, y: 150 },
    holePosition: { x: 700, y: 450 },
    walls: [
      { start: { x: 50, y: 50 }, end: { x: 50, y: 350 } },
      { start: { x: 50, y: 350 }, end: { x: 400, y: 350 } },
      { start: { x: 400, y: 200 }, end: { x: 400, y: 500 } },
      { start: { x: 400, y: 500 }, end: { x: 750, y: 500 } },
      { start: { x: 750, y: 250 }, end: { x: 750, y: 500 } },
      { start: { x: 50, y: 50 }, end: { x: 750, y: 50 } },
      { start: { x: 750, y: 250 }, end: { x: 750, y: 50 } }
    ],
    water: [],
    sand: [],
    rocks: []
  },
  {
    name: "Water Hazard",
    par: 3,
    ballStart: { x: 150, y: 300 },
    holePosition: { x: 700, y: 300 },
    walls: [
      { start: { x: 50, y: 150 }, end: { x: 50, y: 450 } },
      { start: { x: 750, y: 150 }, end: { x: 750, y: 450 } },
      { start: { x: 50, y: 150 }, end: { x: 750, y: 150 } },
      { start: { x: 50, y: 450 }, end: { x: 750, y: 450 } }
    ],
    water: [
      { points: [{ x: 300, y: 150 }, { x: 500, y: 150 }, { x: 500, y: 450 }, { x: 300, y: 450 }] }
    ],
    sand: [],
    rocks: []
  },
  {
    name: "Sand Trap",
    par: 3,
    ballStart: { x: 150, y: 300 },
    holePosition: { x: 700, y: 300 },
    walls: [
      { start: { x: 50, y: 100 }, end: { x: 50, y: 500 } },
      { start: { x: 750, y: 100 }, end: { x: 750, y: 500 } },
      { start: { x: 50, y: 100 }, end: { x: 750, y: 100 } },
      { start: { x: 50, y: 500 }, end: { x: 750, y: 500 } }
    ],
    water: [],
    sand: [
      { points: [{ x: 350, y: 150 }, { x: 450, y: 150 }, { x: 450, y: 450 }, { x: 350, y: 450 }] }
    ],
    rocks: []
  },
  {
    name: "The Maze",
    par: 4,
    ballStart: { x: 100, y: 300 },
    holePosition: { x: 700, y: 300 },
    walls: [
      { start: { x: 50, y: 50 }, end: { x: 50, y: 550 } },
      { start: { x: 750, y: 50 }, end: { x: 750, y: 550 } },
      { start: { x: 50, y: 50 }, end: { x: 750, y: 50 } },
      { start: { x: 50, y: 550 }, end: { x: 750, y: 550 } },
      { start: { x: 200, y: 50 }, end: { x: 200, y: 250 } },
      { start: { x: 350, y: 150 }, end: { x: 350, y: 400 } },
      { start: { x: 500, y: 200 }, end: { x: 500, y: 550 } },
      { start: { x: 600, y: 50 }, end: { x: 600, y: 300 } }
    ],
    water: [],
    sand: [],
    rocks: []
  },
  {
    name: "Island Green",
    par: 3,
    ballStart: { x: 150, y: 300 },
    holePosition: { x: 650, y: 300 },
    walls: [
      { start: { x: 50, y: 100 }, end: { x: 50, y: 500 } },
      { start: { x: 750, y: 100 }, end: { x: 750, y: 500 } },
      { start: { x: 50, y: 100 }, end: { x: 750, y: 100 } },
      { start: { x: 50, y: 500 }, end: { x: 750, y: 500 } }
    ],
    water: [
      { points: [{ x: 300, y: 100 }, { x: 500, y: 100 }, { x: 500, y: 200 }, { x: 300, y: 200 }] },
      { points: [{ x: 300, y: 400 }, { x: 500, y: 400 }, { x: 500, y: 500 }, { x: 300, y: 500 }] },
      { points: [{ x: 550, y: 200 }, { x: 580, y: 200 }, { x: 580, y: 400 }, { x: 550, y: 400 }] }
    ],
    sand: [],
    rocks: []
  },
  {
    name: "Rocky Road",
    par: 4,
    ballStart: { x: 150, y: 300 },
    holePosition: { x: 700, y: 300 },
    walls: [
      { start: { x: 50, y: 100 }, end: { x: 50, y: 500 } },
      { start: { x: 750, y: 100 }, end: { x: 750, y: 500 } },
      { start: { x: 50, y: 100 }, end: { x: 750, y: 100 } },
      { start: { x: 50, y: 500 }, end: { x: 750, y: 500 } }
    ],
    water: [],
    sand: [],
    rocks: [
      { pos: { x: 250, y: 200 }, size: { x: 40, y: 40 } },
      { pos: { x: 400, y: 350 }, size: { x: 50, y: 50 } },
      { pos: { x: 550, y: 200 }, size: { x: 35, y: 35 } },
      { pos: { x: 350, y: 150 }, size: { x: 30, y: 30 } },
      { pos: { x: 500, y: 400 }, size: { x: 45, y: 45 } }
    ]
  },
  {
    name: "The Cliffs",
    par: 5,
    ballStart: { x: 100, y: 300 },
    holePosition: { x: 720, y: 300 },
    walls: [
      { start: { x: 50, y: 50 }, end: { x: 50, y: 550 } },
      { start: { x: 750, y: 50 }, end: { x: 750, y: 550 } },
      { start: { x: 50, y: 50 }, end: { x: 750, y: 50 } },
      { start: { x: 50, y: 550 }, end: { x: 750, y: 550 } },
      { start: { x: 50, y: 200 }, end: { x: 200, y: 200 } },
      { start: { x: 200, y: 400 }, end: { x: 50, y: 400 } },
      { start: { x: 300, y: 100 }, end: { x: 300, y: 250 } },
      { start: { x: 300, y: 350 }, end: { x: 300, y: 500 } },
      { start: { x: 450, y: 150 }, end: { x: 450, y: 300 } },
      { start: { x: 450, y: 400 }, end: { x: 450, y: 550 } },
      { start: { x: 600, y: 100 }, end: { x: 600, y: 280 } },
      { start: { x: 600, y: 380 }, end: { x: 600, y: 550 } }
    ],
    water: [
      { points: [{ x: 200, y: 200 }, { x: 300, y: 200 }, { x: 300, y: 400 }, { x: 200, y: 400 }] },
      { points: [{ x: 450, y: 300 }, { x: 600, y: 300 }, { x: 600, y: 400 }, { x: 450, y: 400 }] },
      { points: [{ x: 450, y: 150 }, { x: 600, y: 150 }, { x: 600, y: 250 }, { x: 450, y: 250 }] }
    ],
    sand: [],
    rocks: []
  },
  {
    name: "Final Challenge",
    par: 5,
    ballStart: { x: 100, y: 500 },
    holePosition: { x: 700, y: 100 },
    walls: [
      { start: { x: 50, y: 50 }, end: { x: 50, y: 550 } },
      { start: { x: 750, y: 50 }, end: { x: 750, y: 550 } },
      { start: { x: 50, y: 50 }, end: { x: 750, y: 50 } },
      { start: { x: 50, y: 550 }, end: { x: 750, y: 550 } },
      { start: { x: 200, y: 50 }, end: { x: 200, y: 300 } },
      { start: { x: 400, y: 200 }, end: { x: 400, y: 550 } },
      { start: { x: 550, y: 100 }, end: { x: 550, y: 400 } },
      { start: { x: 200, y: 400 }, end: { x: 350, y: 400 } }
    ],
    water: [
      { points: [{ x: 200, y: 300 }, { x: 400, y: 300 }, { x: 400, y: 400 }, { x: 200, y: 400 }] },
      { points: [{ x: 550, y: 400 }, { x: 750, y: 400 }, { x: 750, y: 500 }, { x: 550, y: 500 }] }
    ],
    sand: [
      { points: [{ x: 100, y: 200 }, { x: 200, y: 200 }, { x: 200, y: 300 }, { x: 100, y: 300 }] },
      { points: [{ x: 400, y: 100 }, { x: 550, y: 100 }, { x: 550, y: 200 }, { x: 400, y: 200 }] }
    ],
    rocks: [
      { pos: { x: 300, y: 150 }, size: { x: 40, y: 40 } },
      { pos: { x: 600, y: 250 }, size: { x: 35, y: 35 } }
    ]
  }
];

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const BALL_RADIUS = 10;
const HOLE_RADIUS = 15;
const FRICTION = 0.985;
const SAND_FRICTION = 0.95;
const MAX_POWER = 20;
const MIN_VELOCITY = 0.1;
const WALL_BOUNCE = 0.7;
const ROCK_BOUNCE = 0.5;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>(() => ({
    ballPos: { ...courses[0].ballStart },
    ballVel: { x: 0, y: 0 },
    strokes: 0,
    isAiming: false,
    aimStart: null,
    aimEnd: null,
    isBallMoving: false,
    ballInHole: false,
    showScorecard: false,
    currentHole: 0,
    totalStrokes: 0,
    scores: [],
    message: "Drag from ball to aim, release to shoot!"
  }));

  const lastValidPosRef = useRef<Vector>({ ...courses[0].ballStart });
  const animationRef = useRef<number>(0);

  const currentCourse = courses[gameState.currentHole];

  // Check if point is in polygon
  const pointInPolygon = useCallback((point: Vector, polygon: Vector[]): boolean => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].x, yi = polygon[i].y;
      const xj = polygon[j].x, yj = polygon[j].y;
      if (((yi > point.y) !== (yj > point.y)) && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }, []);

  // Check line segment intersection
  const lineIntersection = useCallback((p1: Vector, p2: Vector, p3: Vector, p4: Vector): Vector | null => {
    const x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
    const x3 = p3.x, y3 = p3.y, x4 = p4.x, y4 = p4.y;
    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(denom) < 0.0001) return null;
    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
    const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) };
    }
    return null;
  }, []);

  // Check collision with rectangle
  const pointInRect = useCallback((point: Vector, rectPos: Vector, rectSize: Vector): boolean => {
    return point.x >= rectPos.x && point.x <= rectPos.x + rectSize.x &&
           point.y >= rectPos.y && point.y <= rectPos.y + rectSize.y;
  }, []);

  // Reflect velocity off wall
  const reflectVelocity = useCallback((vel: Vector, wallStart: Vector, wallEnd: Vector): Vector => {
    const wallDx = wallEnd.x - wallStart.x;
    const wallDy = wallEnd.y - wallStart.y;
    const wallLen = Math.sqrt(wallDx * wallDx + wallDy * wallDy);
    const wallNorm = { x: -wallDy / wallLen, y: wallDx / wallLen };
    const dot = vel.x * wallNorm.x + vel.y * wallNorm.y;
    return {
      x: (vel.x - 2 * dot * wallNorm.x) * WALL_BOUNCE,
      y: (vel.y - 2 * dot * wallNorm.y) * WALL_BOUNCE
    };
  }, []);

  // Physics update
  const updatePhysics = useCallback(() => {
    if (!gameState.isBallMoving || gameState.ballInHole) return;

    setGameState(prev => {
      let newVel = { ...prev.ballVel };
      let newPos = { ...prev.ballPos };
      let newMessage = prev.message;
      let ballInWater = false;

      // Apply velocity
      newPos.x += newVel.x;
      newPos.y += newVel.y;

      // Check water hazards
      for (const water of currentCourse.water) {
        if (pointInPolygon(newPos, water.points)) {
          ballInWater = true;
          newMessage = "Water hazard! +1 stroke penalty";
          break;
        }
      }

      if (ballInWater) {
        return {
          ...prev,
          ballPos: { ...lastValidPosRef.current },
          ballVel: { x: 0, y: 0 },
          strokes: prev.strokes + 1,
          isBallMoving: false,
          message: newMessage
        };
      }

      // Check sand traps (increased friction)
      let inSand = false;
      for (const sand of currentCourse.sand) {
        if (pointInPolygon(newPos, sand.points)) {
          inSand = true;
          break;
        }
      }

      // Wall collisions
      for (const wall of currentCourse.walls) {
        const wallStart = wall.start;
        const wallEnd = wall.end;
        
        // Check collision with wall line
        const ballLine = { p1: prev.ballPos, p2: newPos };
        const intersection = lineIntersection(ballLine.p1, ballLine.p2, wallStart, wallEnd);
        
        if (intersection) {
          newVel = reflectVelocity(newVel, wallStart, wallEnd);
          newPos = intersection;
        }
      }

      // Rock collisions
      for (const rock of currentCourse.rocks) {
        if (pointInRect(newPos, rock.pos, rock.size)) {
          // Find closest edge and bounce
          const center = { x: rock.pos.x + rock.size.x / 2, y: rock.pos.y + rock.size.y / 2 };
          const dx = newPos.x - center.x;
          const dy = newPos.y - center.y;
          
          if (Math.abs(dx / rock.size.x) > Math.abs(dy / rock.size.y)) {
            newVel.x = -newVel.x * ROCK_BOUNCE;
            newPos.x = dx > 0 ? rock.pos.x + rock.size.x + BALL_RADIUS : rock.pos.x - BALL_RADIUS;
          } else {
            newVel.y = -newVel.y * ROCK_BOUNCE;
            newPos.y = dy > 0 ? rock.pos.y + rock.size.y + BALL_RADIUS : rock.pos.y - BALL_RADIUS;
          }
        }
      }

      // Apply friction
      const friction = inSand ? SAND_FRICTION : FRICTION;
      newVel.x *= friction;
      newVel.y *= friction;

      // Check if ball is in hole
      const distToHole = Math.sqrt(
        Math.pow(newPos.x - currentCourse.holePosition.x, 2) +
        Math.pow(newPos.y - currentCourse.holePosition.y, 2)
      );

      const speed = Math.sqrt(newVel.x * newVel.x + newVel.y * newVel.y);
      
      if (distToHole < HOLE_RADIUS && speed < 5) {
        newVel = { x: 0, y: 0 };
        newPos = { ...currentCourse.holePosition };
        const strokesForHole = prev.strokes;
        newMessage = `Hole in ${strokesForHole}! ${strokesForHole === currentCourse.par ? "Par!" : strokesForHole < currentCourse.par ? "Under par!" : "Over par"}`;
        
        const newScores = [...prev.scores, strokesForHole];
        const newTotal = prev.totalStrokes + strokesForHole;
        
        return {
          ...prev,
          ballPos: newPos,
          ballVel: newVel,
          isBallMoving: false,
          ballInHole: true,
          scores: newScores,
          totalStrokes: newTotal,
          message: newMessage
        };
      }

      // Stop ball if too slow
      if (speed < MIN_VELOCITY) {
        newVel = { x: 0, y: 0 };
        lastValidPosRef.current = { ...newPos };
        return {
          ...prev,
          ballPos: newPos,
          ballVel: newVel,
          isBallMoving: false,
          message: "Drag from ball to aim, release to shoot!"
        };
      }

      return {
        ...prev,
        ballPos: newPos,
        ballVel: newVel
      };
    });
  }, [gameState.isBallMoving, gameState.ballInHole, currentCourse, pointInPolygon, lineIntersection, pointInRect, reflectVelocity]);

  // Game loop
  useEffect(() => {
    const gameLoop = () => {
      if (gameState.isBallMoving) {
        updatePhysics();
      }
      animationRef.current = requestAnimationFrame(gameLoop);
    };
    
    if (gameState.isBallMoving) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    
    return () => cancelAnimationFrame(animationRef.current);
  }, [gameState.isBallMoving, updatePhysics]);

  // Render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#2D8B4E';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw water hazards
    ctx.fillStyle = '#4A90D9';
    for (const water of currentCourse.water) {
      ctx.beginPath();
      ctx.moveTo(water.points[0].x, water.points[0].y);
      for (let i = 1; i < water.points.length; i++) {
        ctx.lineTo(water.points[i].x, water.points[i].y);
      }
      ctx.closePath();
      ctx.fill();
      
      // Wave effect
      ctx.strokeStyle = '#6BB3F0';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw sand traps
    for (const sand of currentCourse.sand) {
      ctx.fillStyle = '#E8D4A8';
      ctx.beginPath();
      ctx.moveTo(sand.points[0].x, sand.points[0].y);
      for (let i = 1; i < sand.points.length; i++) {
        ctx.lineTo(sand.points[i].x, sand.points[i].y);
      }
      ctx.closePath();
      ctx.fill();
      
      // Sand dots pattern
      ctx.fillStyle = '#D4C094';
      const minX = Math.min(...sand.points.map(p => p.x));
      const maxX = Math.max(...sand.points.map(p => p.x));
      const minY = Math.min(...sand.points.map(p => p.y));
      const maxY = Math.max(...sand.points.map(p => p.y));
      
      for (let x = minX + 10; x < maxX - 10; x += 15) {
        for (let y = minY + 10; y < maxY - 10; y += 15) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw walls
    ctx.strokeStyle = '#4A3728';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (const wall of currentCourse.walls) {
      ctx.beginPath();
      ctx.moveTo(wall.start.x, wall.start.y);
      ctx.lineTo(wall.end.x, wall.end.y);
      ctx.stroke();
    }

    // Draw rocks
    ctx.fillStyle = '#6B7280';
    for (const rock of currentCourse.rocks) {
      ctx.beginPath();
      ctx.roundRect(rock.pos.x, rock.pos.y, rock.size.x, rock.size.y, 8);
      ctx.fill();
      ctx.strokeStyle = '#4B5563';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw hole
    ctx.fillStyle = '#1A1A2E';
    ctx.beginPath();
    ctx.arc(currentCourse.holePosition.x, currentCourse.holePosition.y, HOLE_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Draw flag
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(currentCourse.holePosition.x + HOLE_RADIUS - 2, currentCourse.holePosition.y - 40, 3, 40);
    ctx.beginPath();
    ctx.moveTo(currentCourse.holePosition.x + HOLE_RADIUS + 1, currentCourse.holePosition.y - 40);
    ctx.lineTo(currentCourse.holePosition.x + HOLE_RADIUS + 20, currentCourse.holePosition.y - 32);
    ctx.lineTo(currentCourse.holePosition.x + HOLE_RADIUS + 1, currentCourse.holePosition.y - 24);
    ctx.closePath();
    ctx.fill();

    // Draw aim line
    if (gameState.isAiming && gameState.aimStart && gameState.aimEnd) {
      const dx = gameState.aimStart.x - gameState.aimEnd.x;
      const dy = gameState.aimStart.y - gameState.aimEnd.y;
      
      // Draw dotted aim line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(gameState.ballPos.x, gameState.ballPos.y);
      ctx.lineTo(gameState.ballPos.x + dx * 2, gameState.ballPos.y + dy * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw ball (only if not in hole)
    if (!gameState.ballInHole) {
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(gameState.ballPos.x + 3, gameState.ballPos.y + 3, BALL_RADIUS, BALL_RADIUS * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Ball
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(gameState.ballPos.x, gameState.ballPos.y, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      
      // Highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(gameState.ballPos.x - 3, gameState.ballPos.y - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }

  }, [gameState, currentCourse]);

  // Mouse handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState.isBallMoving || gameState.ballInHole) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
    const y = (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);
    
    const distToBall = Math.sqrt(
      Math.pow(x - gameState.ballPos.x, 2) + Math.pow(y - gameState.ballPos.y, 2)
    );
    
    if (distToBall < 50) {
      setGameState(prev => ({
        ...prev,
        isAiming: true,
        aimStart: { x, y },
        aimEnd: { x, y }
      }));
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!gameState.isAiming) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
    const y = (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);
    
    setGameState(prev => ({
      ...prev,
      aimEnd: { x, y }
    }));
  };

  const handleMouseUp = () => {
    if (!gameState.isAiming || !gameState.aimEnd) return;
    
    const dx = gameState.aimStart!.x - gameState.aimEnd.x;
    const dy = gameState.aimStart!.y - gameState.aimEnd.y;
    const power = Math.min(Math.sqrt(dx * dx + dy * dy), 150) / 150;
    
    if (power < 0.05) {
      setGameState(prev => ({
        ...prev,
        isAiming: false,
        aimStart: null,
        aimEnd: null
      }));
      return;
    }
    
    const velocityScale = power * MAX_POWER;
    const angle = Math.atan2(dy, dx);
    
    lastValidPosRef.current = { ...gameState.ballPos };
    
    setGameState(prev => ({
      ...prev,
      ballVel: {
        x: Math.cos(angle) * velocityScale,
        y: Math.sin(angle) * velocityScale
      },
      strokes: prev.strokes + 1,
      isAiming: false,
      aimStart: null,
      aimEnd: null,
      isBallMoving: true,
      message: ""
    }));
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMouseDown({ clientX: touch.clientX, clientY: touch.clientY } as React.MouseEvent<HTMLCanvasElement>);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMouseMove({ clientX: touch.clientX, clientY: touch.clientY } as React.MouseEvent<HTMLCanvasElement>);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleMouseUp();
  };

  // Reset ball
  const resetBall = () => {
    if (gameState.isBallMoving) return;
    
    lastValidPosRef.current = { ...currentCourse.ballStart };
    setGameState(prev => ({
      ...prev,
      ballPos: { ...currentCourse.ballStart },
      ballVel: { x: 0, y: 0 },
      strokes: 0,
      ballInHole: false,
      message: "Drag from ball to aim, release to shoot!"
    }));
  };

  // Next hole
  const nextHole = () => {
    if (gameState.currentHole >= courses.length - 1) {
      setGameState(prev => ({
        ...prev,
        showScorecard: true
      }));
    } else {
      const nextHoleIndex = gameState.currentHole + 1;
      lastValidPosRef.current = { ...courses[nextHoleIndex].ballStart };
      setGameState(prev => ({
        ...prev,
        ballPos: { ...courses[nextHoleIndex].ballStart },
        ballVel: { x: 0, y: 0 },
        strokes: 0,
        isAiming: false,
        aimStart: null,
        aimEnd: null,
        isBallMoving: false,
        ballInHole: false,
        currentHole: nextHoleIndex,
        message: "Drag from ball to aim, release to shoot!"
      }));
    }
  };

  // New game
  const newGame = () => {
    lastValidPosRef.current = { ...courses[0].ballStart };
    setGameState({
      ballPos: { ...courses[0].ballStart },
      ballVel: { x: 0, y: 0 },
      strokes: 0,
      isAiming: false,
      aimStart: null,
      aimEnd: null,
      isBallMoving: false,
      ballInHole: false,
      showScorecard: false,
      currentHole: 0,
      totalStrokes: 0,
      scores: [],
      message: "Drag from ball to aim, release to shoot!"
    });
  };

  // Calculate power for display
  const getPower = () => {
    if (!gameState.isAiming || !gameState.aimStart || !gameState.aimEnd) return 0;
    const dx = gameState.aimStart.x - gameState.aimEnd.x;
    const dy = gameState.aimStart.y - gameState.aimEnd.y;
    return Math.min(Math.sqrt(dx * dx + dy * dy), 150) / 150;
  };

  const power = getPower();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col items-center justify-center p-4">
      {/* Title */}
      <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: "'Fredoka One', cursive" }}>
        ⛳ Tropical Mini Golf
      </h1>
      
      {/* HUD */}
      <div className="w-full max-w-3xl bg-slate-800/80 rounded-t-xl p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-sm text-slate-400">Hole</div>
            <div className="text-2xl font-bold" style={{ fontFamily: "'Fredoka One', cursive" }}>
              {gameState.currentHole + 1}/9
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-slate-400">Par</div>
            <div className="text-2xl font-bold text-green-400" style={{ fontFamily: "'Fredoka One', cursive" }}>
              {currentCourse.par}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-slate-400">Strokes</div>
            <div className="text-2xl font-bold text-yellow-400" style={{ fontFamily: "'Fredoka One', cursive" }}>
              {gameState.strokes}
            </div>
          </div>
        </div>
        <div className="text-center">
          <div className="text-sm text-slate-400">Total</div>
          <div className="text-2xl font-bold text-orange-400" style={{ fontFamily: "'Fredoka One', cursive" }}>
            {gameState.totalStrokes + gameState.strokes}
          </div>
        </div>
      </div>
      
      {/* Course Name */}
      <div className="w-full max-w-3xl bg-slate-700/50 px-4 py-2 text-center">
        <span className="text-slate-300 text-lg">{currentCourse.name}</span>
      </div>

      {/* Game Canvas */}
      <div className="relative bg-slate-900 rounded-b-xl overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="block cursor-crosshair"
          style={{ maxWidth: '100%', height: 'auto' }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
        
        {/* Message overlay */}
        {gameState.message && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-lg text-center">
            {gameState.message}
          </div>
        )}
      </div>

      {/* Power Bar */}
      <div className="w-full max-w-3xl bg-slate-800/80 px-4 py-3">
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">Power:</span>
          <div className="flex-1 h-6 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-75 rounded-full"
              style={{
                width: `${power * 100}%`,
                background: power < 0.33 
                  ? '#4ADE80' 
                  : power < 0.66 
                    ? '#FBBF24' 
                    : '#EF4444'
              }}
            />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="w-full max-w-3xl bg-slate-800/80 rounded-b-xl px-4 py-4 flex justify-between items-center">
        <button
          onClick={resetBall}
          disabled={gameState.isBallMoving}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            gameState.isBallMoving
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
              : 'bg-slate-600 hover:bg-slate-500 text-white'
          }`}
        >
          🔄 Reset Ball
        </button>
        
        {gameState.ballInHole && (
          <button
            onClick={nextHole}
            className="px-6 py-3 rounded-lg font-semibold bg-green-600 hover:bg-green-500 text-white transition-all"
          >
            {gameState.currentHole >= courses.length - 1 ? '📊 View Scorecard' : '➡️ Next Hole'}
          </button>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-4 text-slate-400 text-center text-sm">
        <p>🖱️ Click and drag from the ball to aim. Release to shoot!</p>
        <p className="mt-1">⛳ Get the ball in the hole in as few strokes as possible</p>
      </div>

      {/* Scorecard Modal */}
      {gameState.showScorecard && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full">
            <h2 className="text-3xl font-bold text-white text-center mb-6" style={{ fontFamily: "'Fredoka One', cursive" }}>
              🏆 Final Scorecard
            </h2>
            
            <div className="space-y-2 mb-6">
              {courses.map((course, i) => {
                const score = gameState.scores[i];
                const diff = score - course.par;
                return (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-slate-700">
                    <span className="text-white">{i + 1}. {course.name}</span>
                    <div className="flex gap-4">
                      <span className="text-slate-400">Par {course.par}</span>
                      <span className="text-yellow-400 font-bold">{score}</span>
                      <span className={`font-bold ${diff <= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {diff === 0 ? 'E' : diff > 0 ? `+${diff}` : diff}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="flex justify-between items-center py-4 border-t-2 border-slate-600">
              <span className="text-xl text-white font-bold">Total</span>
              <div className="flex gap-4">
                <span className="text-xl text-slate-400">
                  Par {courses.reduce((sum, c) => sum + c.par, 0)}
                </span>
                <span className="text-2xl text-yellow-400 font-bold">
                  {gameState.totalStrokes}
                </span>
              </div>
            </div>
            
            <button
              onClick={newGame}
              className="w-full mt-6 px-6 py-4 rounded-lg font-bold text-lg bg-green-600 hover:bg-green-500 text-white transition-all"
            >
              🔄 Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
