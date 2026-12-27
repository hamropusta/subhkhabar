import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';

type Piece = 'T' | 'G' | null;
type GameMode = 'goat_vs_ai' | 'tiger_vs_ai' | 'local';

interface Move {
  from?: number; // undefined during goat placement phase
  to: number;
  capture?: number;
}

const TOTAL_GOATS = 20;

// Build valid Bagh-Chal adjacency edges on 5x5 grid (0..24)
function buildAdjacency(): Map<number, number[]> {
  const adj = new Map<number, number[]>();
  const addEdge = (a: number, b: number) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    if (!adj.get(a)!.includes(b)) adj.get(a)!.push(b);
    if (!adj.get(b)!.includes(a)) adj.get(b)!.push(a);
  };

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const idx = r * 5 + c;
      if (c + 1 < 5) addEdge(idx, r * 5 + (c + 1));
      if (r + 1 < 5) addEdge(idx, (r + 1) * 5 + c);
      // Classic Bagh-Chal diagonals only exist on points where (r + c) is even
      if ((r + c) % 2 === 0) {
        if (r + 1 < 5 && c + 1 < 5) addEdge(idx, (r + 1) * 5 + (c + 1));
        if (r + 1 < 5 && c - 1 >= 0) addEdge(idx, (r + 1) * 5 + (c - 1));
      }
    }
  }
  return adj;
}

const ADJACENCY = buildAdjacency();

function initialBoard(): Piece[] {
  const b: Piece[] = Array(25).fill(null);
  // 4 tigers start on the four corners
  b[0] = 'T';
  b[4] = 'T';
  b[20] = 'T';
  b[24] = 'T';
  return b;
}

function getValidMoves(board: Piece[], turn: 'G' | 'T', goatsPlaced: number): Move[] {
  const moves: Move[] = [];
  if (turn === 'G') {
    if (goatsPlaced < TOTAL_GOATS) {
      for (let i = 0; i < 25; i++) {
        if (board[i] === null) moves.push({ to: i });
      }
    } else {
      for (let from = 0; from < 25; from++) {
        if (board[from] !== 'G') continue;
        for (const to of ADJACENCY.get(from) || []) {
          if (board[to] === null) moves.push({ from, to });
        }
      }
    }
    return moves;
  }

  // Tiger moves (step or jump-capture)
  for (let from = 0; from < 25; from++) {
    if (board[from] !== 'T') continue;
    const fr = Math.floor(from / 5);
    const fc = from % 5;
    for (const mid of ADJACENCY.get(from) || []) {
      if (board[mid] === null) {
        moves.push({ from, to: mid });
      } else if (board[mid] === 'G') {
        const mr = Math.floor(mid / 5);
        const mc = mid % 5;
        const tr = mr + (mr - fr);
        const tc = mc + (mc - fc);
        if (tr >= 0 && tr < 5 && tc >= 0 && tc < 5) {
          const to = tr * 5 + tc;
          // Ensure the diagonal/orthogonal continuation edge exists
          if (board[to] === null && (ADJACENCY.get(mid) || []).includes(to)) {
            moves.push({ from, to, capture: mid });
          }
        }
      }
    }
  }
  return moves;
}

function evaluateBoard(board: Piece[], captured: number): number {
  const tigerMoves = getValidMoves(board, 'T', TOTAL_GOATS);
  const mobility = tigerMoves.length;
  const captureThreats = tigerMoves.filter((m) => m.capture !== undefined).length;
  return captured * 120 + mobility * 4 + captureThreats * 25;
}

function pickAiMove(board: Piece[], turn: 'T' | 'G', goatsPlaced: number, captured: number): Move | null {
  const moves = getValidMoves(board, turn, goatsPlaced);
  if (moves.length === 0) return null;

  let bestMoves: Move[] = [];
  let bestScore = turn === 'T' ? -Infinity : Infinity;

  for (const m of moves) {
    const next = [...board];
    let nextCap = captured;
    if (m.from !== undefined) next[m.from] = null;
    next[m.to] = turn;
    if (m.capture !== undefined) {
      next[m.capture] = null;
      nextCap += 1;
    }

    // Check immediate tiger win
    if (nextCap >= 5) return m;

    let score = evaluateBoard(next, nextCap);
    // Add slight positional preference for center control
    const r = Math.floor(m.to / 5);
    const c = m.to % 5;
    const centerDist = Math.abs(r - 2) + Math.abs(c - 2);
    score += (turn === 'T' ? -centerDist : centerDist * 0.5) + Math.random() * 6;

    // Slight lookahead for goat safety
    if (turn === 'G') {
      const oppCaptures = getValidMoves(next, 'T', goatsPlaced + (m.from === undefined ? 1 : 0)).filter(
        (om) => om.capture !== undefined,
      ).length;
      score += oppCaptures * 90;
    }

    if (turn === 'T' ? score > bestScore : score < bestScore) {
      bestScore = score;
      bestMoves = [m];
    } else if (score === bestScore) {
      bestMoves.push(m);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
}

export function BaghChalGame() {
  const [mode, setMode] = useState<GameMode>('goat_vs_ai');
  const [board, setBoard] = useState<Piece[]>(initialBoard);
  const [turn, setTurn] = useState<'G' | 'T'>('G'); // Goats always move first
  const [goatsPlaced, setGoatsPlaced] = useState(0);
  const [goatsCaptured, setGoatsCaptured] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [winner, setWinner] = useState<'T' | 'G' | null>(null);
  const [lastMove, setLastMove] = useState<Move | null>(null);

  const isHumanTurn =
    !winner &&
    (mode === 'local' ||
      (mode === 'goat_vs_ai' && turn === 'G') ||
      (mode === 'tiger_vs_ai' && turn === 'T'));

  const validMoves = useMemo(
    () => (winner ? [] : getValidMoves(board, turn, goatsPlaced)),
    [board, turn, goatsPlaced, winner],
  );

  const highlightedTargets = useMemo(() => {
    const targets = new Set<number>();
    if (!isHumanTurn) return targets;
    if (turn === 'G' && goatsPlaced < TOTAL_GOATS) return targets;
    if (selected === null) return targets;
    for (const m of validMoves) {
      if (m.from === selected) targets.add(m.to);
    }
    return targets;
  }, [isHumanTurn, turn, goatsPlaced, selected, validMoves]);

  const resetGame = (nextMode: GameMode = mode) => {
    setMode(nextMode);
    setBoard(initialBoard());
    setTurn('G');
    setGoatsPlaced(0);
    setGoatsCaptured(0);
    setSelected(null);
    setWinner(null);
    setLastMove(null);
  };

  const applyMove = (move: Move) => {
    const next = [...board];
    let nextPlaced = goatsPlaced;
    let nextCaptured = goatsCaptured;

    if (move.from !== undefined) {
      next[move.from] = null;
    } else if (turn === 'G') {
      nextPlaced += 1;
    }

    next[move.to] = turn;
    if (move.capture !== undefined) {
      next[move.capture] = null;
      nextCaptured += 1;
    }

    setBoard(next);
    setGoatsPlaced(nextPlaced);
    setGoatsCaptured(nextCaptured);
    setSelected(null);
    setLastMove(move);

    if (nextCaptured >= 5) {
      setWinner('T');
      return;
    }

    const nextTurn: 'G' | 'T' = turn === 'G' ? 'T' : 'G';
    if (nextTurn === 'T' && getValidMoves(next, 'T', nextPlaced).length === 0) {
      setWinner('G');
      return;
    }
    if (nextTurn === 'G' && getValidMoves(next, 'G', nextPlaced).length === 0) {
      setWinner('T');
      return;
    }
    setTurn(nextTurn);
  };

  // AI move trigger
  useEffect(() => {
    if (winner || isHumanTurn) return;
    const timer = setTimeout(() => {
      const m = pickAiMove(board, turn, goatsPlaced, goatsCaptured);
      if (m) applyMove(m);
      else setWinner(turn === 'T' ? 'G' : 'T');
    }, 450);
    return () => clearTimeout(timer);
  }, [winner, isHumanTurn, board, turn, goatsPlaced, goatsCaptured]);

  const handlePointClick = (idx: number) => {
    if (!isHumanTurn || winner) return;

    // Goat placement phase
    if (turn === 'G' && goatsPlaced < TOTAL_GOATS) {
      if (board[idx] === null) {
        applyMove({ to: idx });
      }
      return;
    }

    // Selecting own piece
    if (board[idx] === turn) {
      setSelected(selected === idx ? null : idx);
      return;
    }

    // Moving selected piece
    if (selected !== null && board[idx] === null) {
      const match = validMoves.find((m) => m.from === selected && m.to === idx);
      if (match) applyMove(match);
    }
  };

  // Build SVG lines without duplicates
  const lines = useMemo(() => {
    const out: [number, number][] = [];
    const seen = new Set<string>();
    ADJACENCY.forEach((neighbors, a) => {
      for (const b of neighbors) {
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!seen.has(key)) {
          seen.add(key);
          out.push([a, b]);
        }
      }
    });
    return out;
  }, []);

  const pad = 42;
  const gap = 84;
  const size = pad * 2 + gap * 4;
  const coords = (idx: number) => ({
    x: pad + (idx % 5) * gap,
    y: pad + Math.floor(idx / 5) * gap,
  });

  const trappedTigers = useMemo(() => {
    let count = 0;
    const tMoves = getValidMoves(board, 'T', TOTAL_GOATS);
    for (let i = 0; i < 25; i++) {
      if (board[i] === 'T' && !tMoves.some((m) => m.from === i)) count++;
    }
    return count;
  }, [board]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 flex flex-col items-center">
        <div className="w-full max-w-[500px] border-2 border-[#5c3d22] bg-[#f4e4c7] p-3 shadow-sm">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-auto block select-none">
            {/* Outer carved border */}
            <rect
              x={pad - 12}
              y={pad - 12}
              width={gap * 4 + 24}
              height={gap * 4 + 24}
              fill="#ebd5ad"
              stroke="#6d4726"
              strokeWidth={3}
            />

            {/* Grid & Diagonal Lines */}
            {lines.map(([a, b]) => {
              const p1 = coords(a);
              const p2 = coords(b);
              return (
                <line
                  key={`${a}-${b}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#5c3d22"
                  strokeWidth={2.5}
                />
              );
            })}

            {/* Last move indicator */}
            {lastMove && (
              <circle
                cx={coords(lastMove.to).x}
                cy={coords(lastMove.to).y}
                r={26}
                fill="none"
                stroke="#c81e1e"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
            )}

            {/* Intersections & Pieces */}
            {Array.from({ length: 25 }).map((_, idx) => {
              const { x, y } = coords(idx);
              const piece = board[idx];
              const isSelected = selected === idx;
              const isTarget = highlightedTargets.has(idx);
              const canPlace = isHumanTurn && turn === 'G' && goatsPlaced < TOTAL_GOATS && piece === null;

              return (
                <g
                  key={idx}
                  onClick={() => handlePointClick(idx)}
                  className={isHumanTurn ? 'cursor-pointer' : ''}
                >
                  {/* Large hit area */}
                  <circle cx={x} cy={y} r={30} fill="transparent" />

                  {/* Node dot */}
                  <circle cx={x} cy={y} r={4.5} fill="#5c3d22" />

                  {/* Valid move highlight */}
                  {isTarget && (
                    <circle
                      cx={x}
                      cy={y}
                      r={14}
                      fill="#15803d"
                      fillOpacity={0.28}
                      stroke="#15803d"
                      strokeWidth={2}
                    />
                  )}
                  {canPlace && (
                    <circle
                      cx={x}
                      cy={y}
                      r={10}
                      fill="#141414"
                      fillOpacity={0.08}
                    />
                  )}

                  {/* Tiger piece */}
                  {piece === 'T' && (
                    <g>
                      {isSelected && (
                        <circle cx={x} cy={y} r={25} fill="none" stroke="#c81e1e" strokeWidth={3} />
                      )}
                      <circle cx={x} cy={y} r={21} fill="#b91c1c" stroke="#3f0c0c" strokeWidth={2.5} />
                      <text
                        x={x}
                        y={y + 6}
                        textAnchor="middle"
                        fontSize={16}
                        fontWeight={700}
                        fill="#fff8eb"
                      >
                        बा
                      </text>
                    </g>
                  )}

                  {/* Goat piece */}
                  {piece === 'G' && (
                    <g>
                      {isSelected && (
                        <circle cx={x} cy={y} r={22} fill="none" stroke="#15803d" strokeWidth={3} />
                      )}
                      <circle cx={x} cy={y} r={17} fill="#ffffff" stroke="#1f2937" strokeWidth={2.5} />
                      <text
                        x={x}
                        y={y + 5}
                        textAnchor="middle"
                        fontSize={14}
                        fontWeight={700}
                        fill="#141414"
                      >
                        बाख्रा
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-4 space-y-4">
        <div className="border border-neutral-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#141414]">बाघचाल (Bagh-Chal)</h3>
            <button
              type="button"
              onClick={() => resetGame()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-[#141414] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              नयाँ खेल
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {(
              [
                ['goat_vs_ai', 'बाख्रा (AI)'],
                ['tiger_vs_ai', 'बाघ (AI)'],
                ['local', '२ खेलाडी'],
              ] as [GameMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => resetGame(m)}
                className={`py-1.5 px-2 font-semibold border transition-colors cursor-pointer ${
                  mode === m
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="border border-neutral-200 bg-neutral-50 p-4 text-center space-y-2">
            {winner ? (
              <div className="space-y-1.5">
                <Trophy className="w-8 h-8 mx-auto text-amber-600" />
                <p className="text-base font-bold text-[#141414]">
                  {winner === 'T' ? 'बाघ विजयी भयो!' : 'बाख्रा विजयी भए — सबै बाघ थुनिए!'}
                </p>
              </div>
            ) : (
              <>
                <div className="text-sm font-bold text-[#141414]">
                  पालो: {turn === 'G' ? 'बाख्रा (Goat)' : 'बाघ (Tiger)'}
                </div>
                <p className="text-xs text-neutral-600">
                  {turn === 'G'
                    ? goatsPlaced < TOTAL_GOATS
                      ? 'खाली बिन्दुमा बाख्रा राख्नुहोस्।'
                      : 'सार्नको लागि बाख्रा छान्नुहोस्।'
                    : 'बाघ छान्नुहोस् र सार्नुहोस् वा बाख्रा नाघेर खानुहोस्।'}
                </p>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">राखिएका बाख्रा</div>
              <div className="text-xl font-bold tabular-nums text-[#141414]">
                {goatsPlaced}/{TOTAL_GOATS}
              </div>
            </div>
            <div className="border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">बाघले खाएका</div>
              <div className="text-xl font-bold tabular-nums text-[#c81e1e]">
                {goatsCaptured}/5
              </div>
            </div>
            <div className="border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">बाँकी हातमा</div>
              <div className="text-xl font-bold tabular-nums text-[#141414]">
                {TOTAL_GOATS - goatsPlaced}
              </div>
            </div>
            <div className="border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">थुनिएका बाघ</div>
              <div className="text-xl font-bold tabular-nums text-[#15803d]">
                {trappedTigers}/4
              </div>
            </div>
          </div>

          <p className="text-[11px] text-neutral-500 leading-relaxed">
            नेपालको मौलिक खेल: ४ बाघ र २० बाख्रा। बाघले ५ बाख्रा खाएमा बाघ जित्छ; बाख्राले ४ वटै बाघलाई चाल रोक्न (थुन्न) सके बाख्रा जित्छ।
          </p>
        </div>
      </div>
    </div>
  );
}
