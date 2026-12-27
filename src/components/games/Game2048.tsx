import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Trophy } from 'lucide-react';

const BEST_KEY = 'nd11_2048_best';

type Board = number[][];

function emptyBoard(): Board {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandom(board: Board): Board {
  const b = board.map((r) => [...r]);
  const empties: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (b[r][c] === 0) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return b;
  const [rr, cc] = empties[Math.floor(Math.random() * empties.length)];
  b[rr][cc] = Math.random() < 0.9 ? 2 : 4;
  return b;
}

function initBoard(): Board {
  return addRandom(addRandom(emptyBoard()));
}

function slideRow(row: number[]): { next: number[]; gained: number } {
  const nums = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { next: out, gained };
}

function transpose(b: Board): Board {
  return [0, 1, 2, 3].map((c) => [0, 1, 2, 3].map((r) => b[r][c]));
}

function moveBoard(board: Board, dir: 'LEFT' | 'RIGHT' | 'UP' | 'DOWN') {
  let work = board.map((r) => [...r]);
  if (dir === 'UP' || dir === 'DOWN') work = transpose(work);

  let gained = 0;
  const nextWork = work.map((row) => {
    const line = dir === 'RIGHT' || dir === 'DOWN' ? [...row].reverse() : row;
    const { next, gained: g } = slideRow(line);
    gained += g;
    return dir === 'RIGHT' || dir === 'DOWN' ? next.reverse() : next;
  });

  const finalBoard = dir === 'UP' || dir === 'DOWN' ? transpose(nextWork) : nextWork;
  const changed = JSON.stringify(finalBoard) !== JSON.stringify(board);
  return { board: changed ? addRandom(finalBoard) : board, gained, changed };
}

function isGameOver(b: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (b[r][c] === 0) return false;
      if (c < 3 && b[r][c] === b[r][c + 1]) return false;
      if (r < 3 && b[r][c] === b[r + 1][c]) return false;
    }
  }
  return true;
}

const TILE_STYLES: Record<number, string> = {
  0: 'bg-neutral-200 text-transparent',
  2: 'bg-[#eee4da] text-[#141414]',
  4: 'bg-[#ede0c8] text-[#141414]',
  8: 'bg-[#f2b179] text-white',
  16: 'bg-[#f59563] text-white',
  32: 'bg-[#f67c5f] text-white',
  64: 'bg-[#c81e1e] text-white',
  128: 'bg-[#edcf72] text-white',
  256: 'bg-[#edcc61] text-white',
  512: 'bg-[#edc850] text-white',
  1024: 'bg-[#141414] text-white',
  2048: 'bg-[#16a34a] text-white',
};

export function Game2048() {
  const [board, setBoard] = useState<Board>(() => initBoard());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(BEST_KEY) || '0');
    } catch {
      return 0;
    }
  });

  const handleMove = useCallback((dir: 'LEFT' | 'RIGHT' | 'UP' | 'DOWN') => {
    setBoard((prev) => {
      const { board: next, gained, changed } = moveBoard(prev, dir);
      if (!changed) return prev;
      if (gained > 0) {
        setScore((sc) => {
          const ns = sc + gained;
          setBest((b) => {
            if (ns > b) {
              try {
                localStorage.setItem(BEST_KEY, String(ns));
              } catch {
                // ignore
              }
              return ns;
            }
            return b;
          });
          return ns;
        });
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a') handleMove('LEFT');
      if (e.key === 'ArrowRight' || e.key === 'd') handleMove('RIGHT');
      if (e.key === 'ArrowUp' || e.key === 'w') handleMove('UP');
      if (e.key === 'ArrowDown' || e.key === 's') handleMove('DOWN');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  const over = isGameOver(board);
  const won = board.some((r) => r.includes(2048));

  const reset = () => {
    setBoard(initBoard());
    setScore(0);
  };

  return (
    <div className="border border-neutral-200 bg-neutral-50 p-5 md:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        <div className="flex flex-col items-center">
          <div className="bg-neutral-400 p-2.5 grid grid-cols-4 gap-2 w-[300px] sm:w-[340px]">
            {board.flat().map((val, idx) => (
              <div
                key={idx}
                className={`aspect-square flex items-center justify-center font-bold text-xl sm:text-2xl select-none transition-colors ${
                  TILE_STYLES[val] || 'bg-[#141414] text-white'
                }`}
              >
                {val > 0 ? val : ''}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1.5 mt-4 w-36">
            <div />
            <button type="button" onClick={() => handleMove('UP')} className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex justify-center cursor-pointer"><ArrowUp className="w-4 h-4" /></button>
            <div />
            <button type="button" onClick={() => handleMove('LEFT')} className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex justify-center cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
            <button type="button" onClick={() => handleMove('DOWN')} className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex justify-center cursor-pointer"><ArrowDown className="w-4 h-4" /></button>
            <button type="button" onClick={() => handleMove('RIGHT')} className="p-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 flex justify-center cursor-pointer"><ArrowRight className="w-4 h-4" /></button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#141414]">२०४८ (2048 Puzzle)</h2>
            <p className="text-sm text-neutral-600 mt-1">
              समान नम्बर भएका बक्सहरू जोड्दै २०४८ सम्म पुर्‍याउनुहोस्। Arrow keys वा बटन प्रयोग गर्नुहोस्।
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <div className="bg-white border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">स्कोर</div>
              <div className="text-2xl font-bold">{score}</div>
            </div>
            <div className="bg-white border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500 flex items-center gap-1"><Trophy className="w-3.5 h-3.5 text-amber-600" /> उच्च स्कोर</div>
              <div className="text-2xl font-bold text-[#c81e1e]">{best}</div>
            </div>
          </div>

          {won && <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-3 py-2 text-sm font-semibold">बधाई छ! तपाईंले २०४८ बनाउनुभयो!</div>}
          {over && <div className="bg-red-50 border border-red-300 text-red-800 px-3 py-2 text-sm font-semibold">कुनै चाल बाँकी छैन — फेरि प्रयास गर्नुहोस्!</div>}

          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 bg-[#141414] text-white px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>नयाँ खेल</span>
          </button>
        </div>
      </div>
    </div>
  );
}
