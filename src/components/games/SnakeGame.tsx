import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw, Trophy } from 'lucide-react';

const GRID = 18;
const CELL = 20;
const BEST_KEY = 'nd11_snake_best';

type Point = { x: number; y: number };
type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

function randomFood(snake: Point[]): Point {
  while (true) {
    const p = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
  }
}

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dirRef = useRef<Dir>('RIGHT');
  const nextDirRef = useRef<Dir>('RIGHT');

  const [snake, setSnake] = useState<Point[]>([
    { x: 6, y: 9 },
    { x: 5, y: 9 },
    { x: 4, y: 9 },
  ]);
  const [food, setFood] = useState<Point>({ x: 12, y: 9 });
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(BEST_KEY) || '0');
    } catch {
      return 0;
    }
  });

  const reset = useCallback(() => {
    const init: Point[] = [
      { x: 6, y: 9 },
      { x: 5, y: 9 },
      { x: 4, y: 9 },
    ];
    dirRef.current = 'RIGHT';
    nextDirRef.current = 'RIGHT';
    setSnake(init);
    setFood(randomFood(init));
    setScore(0);
    setGameOver(false);
    setRunning(true);
  }, []);

  const changeDir = useCallback((d: Dir) => {
    const cur = dirRef.current;
    if (
      (d === 'UP' && cur === 'DOWN') ||
      (d === 'DOWN' && cur === 'UP') ||
      (d === 'LEFT' && cur === 'RIGHT') ||
      (d === 'RIGHT' && cur === 'LEFT')
    ) {
      return;
    }
    nextDirRef.current = d;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') changeDir('UP');
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') changeDir('DOWN');
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') changeDir('LEFT');
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') changeDir('RIGHT');
      if (e.key === ' ' && !gameOver) setRunning((r) => !r);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [changeDir, gameOver]);

  useEffect(() => {
    if (!running || gameOver) return;
    const speedMs = Math.max(75, 160 - Math.min(80, Math.floor(score / 2) * 8));
    const timer = window.setInterval(() => {
      setSnake((prev) => {
        dirRef.current = nextDirRef.current;
        const head = prev[0];
        const next: Point = {
          x: head.x + (dirRef.current === 'RIGHT' ? 1 : dirRef.current === 'LEFT' ? -1 : 0),
          y: head.y + (dirRef.current === 'DOWN' ? 1 : dirRef.current === 'UP' ? -1 : 0),
        };

        if (
          next.x < 0 ||
          next.x >= GRID ||
          next.y < 0 ||
          next.y >= GRID ||
          prev.some((s) => s.x === next.x && s.y === next.y)
        ) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }

        const grown = [next, ...prev];
        if (next.x === food.x && next.y === food.y) {
          setScore((sc) => {
            const ns = sc + 1;
            setBest((b) => {
              if (ns > b) {
                try {
                  localStorage.setItem(BEST_KEY, String(ns));
                } catch {
                  // ignore storage errors
                }
                return ns;
              }
              return b;
            });
            return ns;
          });
          setFood(randomFood(grown));
          return grown;
        }
        grown.pop();
        return grown;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [running, gameOver, food, score]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, GRID * CELL, GRID * CELL);

    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, GRID * CELL);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(GRID * CELL, i * CELL);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#22c55e' : '#16a34a';
      ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }, [snake, food]);

  return (
    <div className="border border-neutral-200 bg-neutral-50 p-5 md:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        <div className="flex flex-col items-center">
          <div className="relative border-2 border-[#141414]">
            <canvas
              ref={canvasRef}
              width={GRID * CELL}
              height={GRID * CELL}
              className="block max-w-full h-auto"
            />
            {(gameOver || (!running && score === 0)) && (
              <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-white p-4 text-center">
                <p className="text-lg font-bold mb-1">
                  {gameOver ? 'खेल सकियो (Game Over)' : 'सर्प खेल (Snake)'}
                </p>
                {gameOver && <p className="text-sm text-neutral-300 mb-3">तपाईंको स्कोर: {score}</p>}
                <button
                  type="button"
                  onClick={reset}
                  className="bg-[#c81e1e] hover:bg-[#9b1616] text-white px-5 py-2 text-sm font-semibold cursor-pointer"
                >
                  {gameOver ? 'फेरि खेल्नुहोस्' : 'खेल सुरु गर्नुहोस्'}
                </button>
              </div>
            )}
          </div>

          {/* Mobile D-Pad */}
          <div className="grid grid-cols-3 gap-1.5 mt-4 w-36">
            <div />
            <button
              type="button"
              onClick={() => changeDir('UP')}
              aria-label="माथि"
              className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => changeDir('LEFT')}
              aria-label="बायाँ"
              className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => changeDir('DOWN')}
              aria-label="तल"
              className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => changeDir('RIGHT')}
              aria-label="दायाँ"
              className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#141414]">सर्प खेल (Classic Snake)</h2>
            <p className="text-sm text-neutral-600 mt-1">
              किबोर्डको Arrow Keys / WASD वा तलका बटन प्रयोग गरी रातो फल खानुहोस्। भित्ता वा आफ्नै शरीरमा ठोकिए खेल सकिन्छ।
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <div className="bg-white border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">स्कोर</div>
              <div className="text-2xl font-bold text-[#141414]">{score}</div>
            </div>
            <div className="bg-white border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-600" /> उच्च स्कोर
              </div>
              <div className="text-2xl font-bold text-[#c81e1e]">{best}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!gameOver && score > 0 && (
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 bg-[#141414] text-white px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{running ? 'रोक्नुहोस्' : 'जारी राख्नुहोस्'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white hover:bg-neutral-100 text-[#141414] px-4 py-2 text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>नयाँ खेल</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
