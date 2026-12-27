import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

type Cell = 'X' | 'O' | null;
type Mode = 'ai' | 'pvp';

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(cells: Cell[]): { winner: Cell; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { winner: cells[a], line };
    }
  }
  return { winner: null, line: [] };
}

function pickAiMove(cells: Cell[]): number {
  const empties = cells.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  // 1. Try winning move
  for (const i of empties) {
    const copy = [...cells]; copy[i] = 'O';
    if (checkWinner(copy).winner === 'O') return i;
  }
  // 2. Block X winning move
  for (const i of empties) {
    const copy = [...cells]; copy[i] = 'X';
    if (checkWinner(copy).winner === 'X') return i;
  }
  // 3. Center, corners, then any
  if (empties.includes(4)) return 4;
  const corners = [0, 2, 6, 8].filter((c) => empties.includes(c));
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empties[0] ?? -1;
}

export function TicTacToeGame() {
  const [cells, setCells] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<Mode>('ai');
  const [scores, setScores] = useState({ x: 0, o: 0, draw: 0 });

  const { winner, line } = checkWinner(cells);
  const isDraw = !winner && cells.every(Boolean);

  const applyOutcome = (board: Cell[]) => {
    const res = checkWinner(board);
    if (res.winner === 'X') setScores((s) => ({ ...s, x: s.x + 1 }));
    else if (res.winner === 'O') setScores((s) => ({ ...s, o: s.o + 1 }));
    else if (board.every(Boolean)) setScores((s) => ({ ...s, draw: s.draw + 1 }));
    return res.winner || board.every(Boolean);
  };

  const handleClick = (idx: number) => {
    if (cells[idx] || winner || isDraw) return;
    const next = [...cells];
    next[idx] = turn;
    setCells(next);

    if (applyOutcome(next)) return;

    if (mode === 'ai' && turn === 'X') {
      const aiIdx = pickAiMove(next);
      if (aiIdx >= 0) {
        const afterAi = [...next];
        afterAi[aiIdx] = 'O';
        setCells(afterAi);
        applyOutcome(afterAi);
      }
      setTurn('X');
    } else {
      setTurn((t) => (t === 'X' ? 'O' : 'X'));
    }
  };

  const resetBoard = () => {
    setCells(Array(9).fill(null));
    setTurn('X');
  };

  return (
    <div className="border border-neutral-200 bg-neutral-50 p-5 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-center">
        <div className="grid grid-cols-3 gap-2 w-[270px] sm:w-[300px] mx-auto">
          {cells.map((val, idx) => {
            const isWin = line.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleClick(idx)}
                className={`aspect-square text-4xl font-extrabold border-2 transition-colors cursor-pointer ${
                  isWin
                    ? 'border-[#c81e1e] bg-red-50'
                    : 'border-neutral-300 bg-white hover:border-[#141414]'
                } ${val === 'X' ? 'text-[#c81e1e]' : 'text-[#141414]'}`}
              >
                {val || ''}
              </button>
            );
          })}
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#141414]">टिक–ट्याक–टो (Tic-Tac-Toe)</h2>
            <p className="text-sm text-neutral-600 mt-1">
              कम्प्युटर AI वा साथीसँग २ खेलाडी मोडमा तुरुन्त खेल्नुहोस्।
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setMode('ai'); resetBoard(); }}
              className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${mode === 'ai' ? 'bg-[#141414] text-white border-[#141414]' : 'bg-white text-[#141414] border-neutral-300'}`}
            >
              AI सँग (Solo)
            </button>
            <button
              type="button"
              onClick={() => { setMode('pvp'); resetBoard(); }}
              className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${mode === 'pvp' ? 'bg-[#141414] text-white border-[#141414]' : 'bg-white text-[#141414] border-neutral-300'}`}
            >
              २ खेलाडी (Local)
            </button>
          </div>

          <div className="text-sm font-bold">
            {winner
              ? `विजेता: ${winner === 'X' ? 'X (रातो)' : mode === 'ai' ? 'O (AI)' : 'O (कालो)'}!`
              : isDraw
              ? 'खेल बराबरीमा सकियो (Draw)!'
              : `पालो: ${turn === 'X' ? 'X' : 'O'}`}
          </div>

          <div className="grid grid-cols-3 gap-2 max-w-xs text-center text-xs">
            <div className="bg-white border border-neutral-200 p-2"><div className="text-neutral-500">X जित</div><div className="text-lg font-bold text-[#c81e1e]">{scores.x}</div></div>
            <div className="bg-white border border-neutral-200 p-2"><div className="text-neutral-500">बराबरी</div><div className="text-lg font-bold">{scores.draw}</div></div>
            <div className="bg-white border border-neutral-200 p-2"><div className="text-neutral-500">{mode === 'ai' ? 'AI' : 'O'} जित</div><div className="text-lg font-bold">{scores.o}</div></div>
          </div>

          <button
            type="button"
            onClick={resetBoard}
            className="inline-flex items-center gap-1.5 bg-[#c81e1e] hover:bg-[#9b1616] text-white px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>फेरि खेल्नुहोस्</span>
          </button>
        </div>
      </div>
    </div>
  );
}
