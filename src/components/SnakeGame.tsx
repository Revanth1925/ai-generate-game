import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Point, Direction } from '../types';
import { GRID_SIZE, INITIAL_SNAKE, GAME_SPEED } from '../constants';
import { Trophy, RefreshCw, Play } from 'lucide-react';

interface SnakeGameProps {
  accentColor: string;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ accentColor }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(Direction.UP);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const onSnake = currentSnake.some(
        (segment) => segment.x === newFood!.x && segment.y === newFood!.y
      );
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(generateFood(INITIAL_SNAKE));
    setDirection(Direction.UP);
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction !== Direction.DOWN) setDirection(Direction.UP);
          break;
        case 'ArrowDown':
          if (direction !== Direction.UP) setDirection(Direction.DOWN);
          break;
        case 'ArrowLeft':
          if (direction !== Direction.RIGHT) setDirection(Direction.LEFT);
          break;
        case 'ArrowRight':
          if (direction !== Direction.LEFT) setDirection(Direction.RIGHT);
          break;
        case ' ': // Space to pause/resume or start
          if (isGameOver) resetGame();
          else setIsPaused((prev) => !prev);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver]);

  useEffect(() => {
    if (isGameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = { ...head };

        switch (direction) {
          case Direction.UP: newHead.y -= 1; break;
          case Direction.DOWN: newHead.y += 1; break;
          case Direction.LEFT: newHead.x -= 1; break;
          case Direction.RIGHT: newHead.x += 1; break;
        }

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setIsGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > highScore) setHighScore(nextScore);
            return nextScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [direction, food, isGameOver, isPaused, highScore, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }

    // Draw Snake
    snake.forEach((segment, index) => {
      const gradient = ctx.createRadialGradient(
        segment.x * cellSize + cellSize / 2,
        segment.y * cellSize + cellSize / 2,
        0,
        segment.x * cellSize + cellSize / 2,
        segment.y * cellSize + cellSize / 2,
        cellSize / 1.5
      );
      
      const opacity = Math.max(0.3, 1 - index / snake.length);
      gradient.addColorStop(0, accentColor);
      gradient.addColorStop(1, 'transparent');

      ctx.fillStyle = gradient;
      ctx.shadowBlur = 15;
      ctx.shadowColor = accentColor;
      
      // Draw a rounded rectangle for snake part
      const x = segment.x * cellSize + 2;
      const y = segment.y * cellSize + 2;
      const size = cellSize - 4;
      const radius = 4;

      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + size - radius, y);
      ctx.quadraticCurveTo(x + size, y, x + size, y + radius);
      ctx.lineTo(x + size, y + size - radius);
      ctx.quadraticCurveTo(x + size, y + size, x + size - radius, y + size);
      ctx.lineTo(x + radius, y + size);
      ctx.quadraticCurveTo(x, y + size, x, y + size - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fill();
    });

    // Draw Food
    ctx.fillStyle = '#ff0055';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff0055';
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Reset shadow for next frame
    ctx.shadowBlur = 0;

  }, [snake, food, accentColor]);

  return (
    <div className="relative w-full max-w-lg mx-auto">
      <div className="flex justify-between items-end mb-4 px-2">
        <div className="flex flex-col">
          <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest opacity-50 mb-1">Session Data</span>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-bold uppercase tracking-widest neon-text">
              HI: {highScore.toString().padStart(5, '0')}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-fuchsia-500 font-bold uppercase tracking-widest opacity-50 mb-1">Current Sync</span>
          <div className="text-3xl font-bold tracking-tighter neon-text-pink leading-none">
            {score.toString().padStart(5, '0')}
          </div>
        </div>
      </div>

      <div className="relative neon-border bg-black/80 rounded-sm overflow-hidden shadow-2xl">
        <div className="absolute top-3 left-3 text-[9px] text-cyan-400 font-bold opacity-30 z-10 uppercase tracking-[0.2em]">
          Arcade_Emulator // Snake_Core_v0.2
        </div>
        
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full h-auto aspect-square cursor-none opacity-90 transition-opacity duration-500"
          style={{ opacity: isPaused && !isGameOver ? 0.3 : 0.9 }}
        />

        <AnimatePresence>
          {isGameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6"
            >
              <div className="mb-6">
                <h2 className="text-5xl font-bold text-white mb-2 tracking-tighter neon-text-pink uppercase italic">Connection Lost</h2>
                <p className="text-fuchsia-500 font-bold text-xs uppercase tracking-[0.3em]">Neural desync detected</p>
              </div>
              
              <div className="mb-8 font-mono text-[11px] text-gray-500 uppercase leading-relaxed max-w-xs">
                Data stream terminated at terminal {score.toString().padStart(4, '0')}. 
                Manual override required to re-establish link.
              </div>

              <button
                onClick={resetGame}
                className="group relative px-10 py-3 bg-cyan-500 text-black font-black uppercase tracking-widest text-sm skew-x-[-10deg] hover:bg-white transition-all active:scale-95"
              >
                <span className="flex items-center gap-2 skew-x-[10deg]">
                  <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                  INITIATE REBOOT
                </span>
                <div className="absolute -inset-1 border border-cyan-400/50 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </motion.div>
          )}

          {isPaused && !isGameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-cyan-400/5 backdrop-blur-[2px] flex flex-col items-center justify-center pointer-events-none"
            >
              <motion.div
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="flex flex-col items-center"
              >
                <div className="text-6xl font-black text-cyan-400 tracking-tighter neon-text uppercase italic mb-2">Standby</div>
                <p className="text-cyan-400 font-bold tracking-[0.4em] text-xs uppercase">Press SPACE to Engage</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Arcade Frame Effect */}
        <div className="absolute inset-0 border-[12px] border-black/80 pointer-events-none z-10" />
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-6 md:gap-12">
        <div className="flex items-center gap-3">
          <div className="p-1 border border-white/20 rounded">
            <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f3ff]" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Arrow Inputs</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-1 border border-white/20 rounded">
            <div className="w-2 h-2 rounded-full bg-fuchsia-500 shadow-[0_0_8px_#ff00ea]" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Space to Toggle</span>
        </div>
      </div>
    </div>
  );
};
