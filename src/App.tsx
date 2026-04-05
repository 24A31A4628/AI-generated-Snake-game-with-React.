/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Trophy, Gamepad2, Activity, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Point {
  x: number;
  y: number;
}

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  color: string;
}

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };
const SPEED = 150;

const TRACKS: Track[] = [
  {
    id: 1,
    title: "NEON DREAMS",
    artist: "AI SYNTHWAVE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "#00FF00"
  },
  {
    id: 2,
    title: "CYBER PULSE",
    artist: "DIGITAL BEATS",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "#FF4444"
  },
  {
    id: 3,
    title: "GRID RUNNER",
    artist: "RETRO FUTURE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "#00E5FF"
  }
];

export default function App() {
  // --- Snake Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // --- Music Player State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentTrack = TRACKS[currentTrackIndex];

  // --- Game Logic ---
  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    setFood(newFood);
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE
      };

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsPaused(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  useEffect(() => {
    gameLoopRef.current = setInterval(moveSnake, SPEED);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake]);

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      {/* Atmospheric Background */}
      <div className="fixed inset-0 atmosphere -z-10" />

      {/* Main Glass Panel */}
      <div className="glass-panel w-full max-w-6xl p-8 flex flex-col gap-8">
        
        {/* Header - Brutalist/Hardware Mix */}
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 hardware-card flex items-center justify-center">
              <Gamepad2 className="w-6 h-6 text-hardware-accent" />
            </div>
            <div>
              <h1 className="font-display text-2xl tracking-tighter leading-none">GRID_SYSTEM.v1</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-hardware-accent animate-pulse shadow-[0_0_8px_#00FF00]' : 'bg-hardware-muted'}`} />
                <span className="font-mono text-[10px] text-hardware-muted uppercase tracking-widest">
                  {isPlaying ? 'ACTIVE_LINK' : 'STANDBY_MODE'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-12">
            <div className="flex flex-col items-end">
              <span className="font-mono text-[10px] text-hardware-muted uppercase tracking-widest">SCORE</span>
              <span className="font-display text-3xl text-hardware-accent">
                {score.toString().padStart(4, '0')}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="font-mono text-[10px] text-hardware-muted uppercase tracking-widest">PEAK</span>
              <span className="font-display text-3xl text-hardware-danger">
                {highScore.toString().padStart(4, '0')}
              </span>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Game Console - Hardware Style */}
          <div className="lg:col-span-8 hardware-card relative aspect-video overflow-hidden group">
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, #ffffff10 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
            </div>

            <div className="grid w-full h-full" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)` }}>
              {/* Snake */}
              {snake.map((segment, i) => (
                <div
                  key={i}
                  className={`absolute w-[5%] h-[5%] z-20 ${i === 0 ? 'bg-hardware-accent shadow-[0_0_15px_#00FF00]' : 'bg-hardware-accent/40'}`}
                  style={{ left: `${(segment.x / GRID_SIZE) * 100}%`, top: `${(segment.y / GRID_SIZE) * 100}%` }}
                />
              ))}

              {/* Food */}
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="absolute w-[5%] h-[5%] bg-hardware-danger shadow-[0_0_15px_#FF4444] z-10"
                style={{ left: `${(food.x / GRID_SIZE) * 100}%`, top: `${(food.y / GRID_SIZE) * 100}%` }}
              />
            </div>

            {/* Overlays */}
            <AnimatePresence>
              {(gameOver || isPaused) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-30 bg-hardware-bg/90 flex flex-col items-center justify-center p-8 text-center"
                >
                  {gameOver ? (
                    <>
                      <Trophy className="w-16 h-16 text-hardware-danger mb-4" />
                      <h2 className="font-display text-4xl mb-2 glitch-text">SYSTEM_FAILURE</h2>
                      <p className="font-mono text-xs text-hardware-muted mb-8 uppercase tracking-widest">Integrity compromised at grid coordinate {snake[0].x}:{snake[0].y}</p>
                      <button onClick={resetGame} className="px-10 py-4 border border-hardware-danger text-hardware-danger font-mono text-sm tracking-widest hover:bg-hardware-danger hover:text-white transition-all">
                        REBOOT_SYSTEM
                      </button>
                    </>
                  ) : (
                    <>
                      <Activity className="w-16 h-16 text-hardware-accent mb-4 animate-pulse" />
                      <h2 className="font-display text-4xl mb-2">PAUSED</h2>
                      <p className="font-mono text-xs text-hardware-muted mb-8 uppercase tracking-widest">System awaiting user input to resume processing</p>
                      <button onClick={() => setIsPaused(false)} className="px-10 py-4 border border-hardware-accent text-hardware-accent font-mono text-sm tracking-widest hover:bg-hardware-accent hover:text-white transition-all">
                        RESUME_LINK
                      </button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Specialist Music Tool */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="hardware-card p-6 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-hardware-muted" />
                  <span className="font-mono text-[10px] text-hardware-muted uppercase tracking-widest">AUDIO_UNIT</span>
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-hardware-accent" />
                  <span className="font-mono text-[10px] text-hardware-accent">24bit/96kHz</span>
                </div>
              </div>

              {/* Hardware Visualizer - Dashed Radial */}
              <div className="relative aspect-square mb-8 flex items-center justify-center">
                <div className="absolute inset-0 radial-track opacity-20" />
                <motion.div
                  animate={isPlaying ? { rotate: 360 } : {}}
                  transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                  className="w-4/5 h-4/5 radial-track flex items-center justify-center relative"
                >
                  <div className="w-full h-full absolute border-t-2 border-hardware-accent rounded-full opacity-40" />
                  <Music className="w-12 h-12 text-hardware-accent opacity-20" />
                </motion.div>
                
                {/* Monospace Timecode */}
                <div className="absolute bottom-4 font-mono text-xs tracking-widest text-hardware-muted">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>

              <div className="mb-8">
                <h3 className="font-display text-lg tracking-tight truncate">{currentTrack.title}</h3>
                <p className="font-mono text-[10px] text-hardware-muted uppercase tracking-widest mt-1">{currentTrack.artist}</p>
              </div>

              {/* Hardware Controls */}
              <div className="grid grid-cols-3 gap-4">
                <button onClick={prevTrack} className="h-12 border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors">
                  <SkipBack className="w-5 h-5" />
                </button>
                <button onClick={togglePlay} className={`h-12 border ${isPlaying ? 'border-hardware-accent bg-hardware-accent/10' : 'border-white/10'} flex items-center justify-center hover:bg-white/5 transition-colors`}>
                  {isPlaying ? <Pause className="w-5 h-5 text-hardware-accent" /> : <Play className="w-5 h-5" />}
                </button>
                <button onClick={nextTrack} className="h-12 border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors">
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Bar - Hardware Style */}
              <div className="mt-8 flex flex-col gap-2">
                <div className="flex justify-between font-mono text-[8px] text-hardware-muted uppercase tracking-widest">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-hardware-accent"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
              </div>
            </div>

            {/* System Status - Micro Labels */}
            <div className="hardware-card p-4 grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[8px] text-hardware-muted uppercase tracking-widest">GRID_STATUS</span>
                <span className="font-mono text-[10px] text-hardware-accent">NOMINAL</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[8px] text-hardware-muted uppercase tracking-widest">SYNC_LINK</span>
                <span className="font-mono text-[10px] text-hardware-accent">ESTABLISHED</span>
              </div>
            </div>
          </div>
        </main>

        <footer className="flex items-center justify-between border-t border-white/10 pt-6 font-mono text-[8px] text-hardware-muted uppercase tracking-[0.3em]">
          <span>&copy; 2026 NEON_GRID_SYSTEMS // SPECIALIST_INTERFACE</span>
          <div className="flex gap-4">
            <span>LATENCY: 12ms</span>
            <span>UPTIME: 99.9%</span>
          </div>
        </footer>
      </div>

      {/* Hidden Audio */}
      <audio ref={audioRef} src={currentTrack.url} onTimeUpdate={handleTimeUpdate} onEnded={nextTrack} />
    </div>
  );
}
