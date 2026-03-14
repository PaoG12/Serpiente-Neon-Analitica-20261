/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Play, RotateCcw, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Zap } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = 'UP';
const INITIAL_SPEED = 180;
const MIN_SPEED = 60;
const POINTS_PER_LEVEL = 5;

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export default function App() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const lastDirectionRef = useRef<Direction>(INITIAL_DIRECTION);

  // Load high score
  useEffect(() => {
    const saved = localStorage.getItem('neon-snake-2d-high-score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  // Save high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('neon-snake-2d-high-score', score.toString());
    }
  }, [score, highScore]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(generateFood(INITIAL_SNAKE));
    setDirection(INITIAL_DIRECTION);
    lastDirectionRef.current = INITIAL_DIRECTION;
    setIsGameOver(false);
    setScore(0);
    setLevel(1);
    setSpeed(INITIAL_SPEED);
    setIsStarted(true);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || !isStarted) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        setIsGameOver(true);
        return prevSnake;
      }

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 1;
          if (newScore % POINTS_PER_LEVEL === 0) {
            setLevel(l => l + 1);
            setSpeed(prevSpeed => Math.max(MIN_SPEED, prevSpeed - 12));
          }
          return newScore;
        });
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      lastDirectionRef.current = direction;
      return newSnake;
    });
  }, [direction, food, isGameOver, isStarted, generateFood]);

  useEffect(() => {
    if (isStarted && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, speed);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isStarted, isGameOver, moveSnake, speed]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (lastDirectionRef.current !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (lastDirectionRef.current !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (lastDirectionRef.current !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (lastDirectionRef.current !== 'LEFT') setDirection('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const handleDirectionChange = (newDir: Direction) => {
    if (
      (newDir === 'UP' && lastDirectionRef.current !== 'DOWN') ||
      (newDir === 'DOWN' && lastDirectionRef.current !== 'UP') ||
      (newDir === 'LEFT' && lastDirectionRef.current !== 'RIGHT') ||
      (newDir === 'RIGHT' && lastDirectionRef.current !== 'LEFT')
    ) {
      setDirection(newDir);
    }
  };

  const getEyeRotation = () => {
    switch (direction) {
      case 'UP': return 'rotate-0';
      case 'DOWN': return 'rotate-180';
      case 'LEFT': return '-rotate-90';
      case 'RIGHT': return 'rotate-90';
      default: return 'rotate-0';
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-neon-bg">
      {/* Header */}
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <div className="flex flex-col">
          <h1 className="text-4xl font-black italic neon-text-purple tracking-tighter">NEON</h1>
          <h1 className="text-4xl font-black italic neon-text-fuchsia tracking-tighter -mt-2">SNAKE</h1>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-full border border-white/10">
            <Trophy size={14} className="text-yellow-400" />
            <span className="text-xs font-mono uppercase tracking-widest opacity-70">Best:</span>
            <span className="text-sm font-bold font-mono">{highScore}</span>
          </div>
          <div className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-full border border-white/10">
            <Zap size={14} className="text-neon-fuchsia" />
            <span className="text-xs font-mono uppercase tracking-widest opacity-70">Level:</span>
            <span className="text-sm font-bold font-mono">{level}</span>
          </div>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative group">
        <div 
          className={`grid grid-cols-20 grid-rows-20 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] bg-black/40 rounded-lg overflow-hidden relative border-2 ${isGameOver ? 'border-red-500/50' : 'border-white/10'}`}
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)` 
          }}
        >
          {/* Grid lines (subtle) */}
          <div className="absolute inset-0 grid grid-cols-20 grid-rows-20 pointer-events-none opacity-5">
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
              <div key={i} className="border-[0.5px] border-white" />
            ))}
          </div>

          {/* Food */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            key={`food-${food.x}-${food.y}`}
            className="neon-glow-fuchsia bg-neon-fuchsia rounded-full m-1"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
            }}
          />

          {/* Snake */}
          {snake.map((segment, i) => (
            <div
              key={`${i}-${segment.x}-${segment.y}`}
              className={`rounded-sm m-[1px] relative flex items-center justify-center ${i === 0 ? 'bg-white neon-glow-purple z-10' : 'bg-neon-purple opacity-80'}`}
              style={{
                gridColumnStart: segment.x + 1,
                gridRowStart: segment.y + 1,
                boxShadow: i === 0 ? '0 0 15px #bc13fe' : 'none'
              }}
            >
              {/* Eyes for the head */}
              {i === 0 && (
                <div className={`flex justify-around w-full px-[15%] transition-transform duration-200 ${getEyeRotation()}`}>
                  <div className="w-[25%] aspect-square bg-black rounded-full flex items-center justify-center">
                    <div className="w-[40%] aspect-square bg-white rounded-full -translate-y-[10%]" />
                  </div>
                  <div className="w-[25%] aspect-square bg-black rounded-full flex items-center justify-center">
                    <div className="w-[40%] aspect-square bg-white rounded-full -translate-y-[10%]" />
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Overlays */}
          <AnimatePresence>
            {!isStarted && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-20"
              >
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={resetGame}
                  className="group relative flex items-center gap-3 px-8 py-4 bg-neon-purple rounded-full font-bold text-xl neon-border-purple transition-all"
                >
                  <Play fill="currentColor" />
                  START GAME
                </motion.button>
                <p className="mt-6 text-xs font-mono uppercase tracking-[0.3em] opacity-50">Use Arrows to Control</p>
              </motion.div>
            )}

            {isGameOver && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md z-30"
              >
                <h2 className="text-5xl font-black italic text-red-500 mb-2 tracking-tighter">GAME OVER</h2>
                <div className="flex flex-col items-center mb-8">
                  <span className="text-xs font-mono uppercase tracking-widest opacity-50">Final Score</span>
                  <span className="text-4xl font-bold font-mono neon-text-fuchsia">{score}</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={resetGame}
                  className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-bold text-xl hover:bg-neon-fuchsia hover:text-white transition-colors"
                >
                  <RotateCcw size={24} />
                  TRY AGAIN
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Score Display (Floating) */}
        <div className="absolute -top-4 -right-4 bg-neon-fuchsia text-white px-4 py-2 rounded-lg font-black italic text-2xl shadow-xl transform rotate-12 z-10">
          {score}
        </div>
      </div>

      {/* Mobile Controls */}
      <div className="mt-12 grid grid-cols-3 gap-4 sm:hidden">
        <div />
        <button 
          onClick={() => handleDirectionChange('UP')}
          className="w-16 h-16 flex items-center justify-center bg-white/5 border border-white/10 rounded-2xl active:bg-neon-purple active:neon-border-purple"
        >
          <ChevronUp size={32} />
        </button>
        <div />
        <button 
          onClick={() => handleDirectionChange('LEFT')}
          className="w-16 h-16 flex items-center justify-center bg-white/5 border border-white/10 rounded-2xl active:bg-neon-purple active:neon-border-purple"
        >
          <ChevronLeft size={32} />
        </button>
        <button 
          onClick={() => handleDirectionChange('DOWN')}
          className="w-16 h-16 flex items-center justify-center bg-white/5 border border-white/10 rounded-2xl active:bg-neon-purple active:neon-border-purple"
        >
          <ChevronDown size={32} />
        </button>
        <button 
          onClick={() => handleDirectionChange('RIGHT')}
          className="w-16 h-16 flex items-center justify-center bg-white/5 border border-white/10 rounded-2xl active:bg-neon-purple active:neon-border-purple"
        >
          <ChevronRight size={32} />
        </button>
      </div>

      {/* Desktop Instructions */}
      <div className="mt-12 hidden sm:flex items-center gap-8 opacity-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 border border-white/30 rounded flex items-center justify-center text-xs">↑</div>
          <div className="w-8 h-8 border border-white/30 rounded flex items-center justify-center text-xs">↓</div>
          <div className="w-8 h-8 border border-white/30 rounded flex items-center justify-center text-xs">←</div>
          <div className="w-8 h-8 border border-white/30 rounded flex items-center justify-center text-xs">→</div>
          <span className="text-[10px] uppercase tracking-widest ml-2">Move</span>
        </div>
        <div className="h-4 w-[1px] bg-white/20" />
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-neon-fuchsia rounded-full" />
          <span className="text-[10px] uppercase tracking-widest">Eat to level up</span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-12 text-[10px] font-mono uppercase tracking-[0.5em] opacity-20">
        Neon Arcade Series // Vol. 01
      </div>
    </div>
  );
}
