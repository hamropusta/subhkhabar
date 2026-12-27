import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';

type Side = 'w' | 'b';
type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
type GameMode = 'ai' | 'local';

interface ChessPiece {
  side: Side;
  type: PieceType;
  moved?: boolean;
}

interface ChessMove {
  fr: number;
  fc: number;
  tr: number;
  tc: number;
  castle?: 'K' | 'Q';
}

const PIECE_UNICODE: Record<Side, Record<PieceType, string>> = {
  w: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  b: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' },
};

const PIECE_VALUE: Record<PieceType, number> = {
  P: 100,
  N: 320,
  B: 330,
  R: 500,
  Q: 900,
  K: 20000,
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function initialChessBoard(): (ChessPiece | null)[][] {
  const empty = () => Array<ChessPiece | null>(8).fill(null);
  const b = Array.from({ length: 8 }, empty);
  const back: PieceType[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  for (let c = 0; c < 8; c++) {
    b[0][c] = { side: 'b', type: back[c], moved: false };
    b[1][c] = { side: 'b', type: 'P', moved: false };
    b[6][c] = { side: 'w', type: 'P', moved: false };
    b[7][c] = { side: 'w', type: back[c], moved: false };
  }
  return b;
}

function cloneBoard(b: (ChessPiece | null)[][]): (ChessPiece | null)[][] {
  return b.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inBounds(r: number, c: number) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function applyRawMove(b: (ChessPiece | null)[][], m: ChessMove): (ChessPiece | null)[][] {
  const nb = cloneBoard(b);
  const piece = nb[m.fr][m.fc];
  if (!piece) return nb;
  nb[m.fr][m.fc] = null;
  // Auto-promote pawns to Queen
  const promoted: PieceType =
    piece.type === 'P' && (m.tr === 0 || m.tr === 7) ? 'Q' : piece.type;
  nb[m.tr][m.tc] = { ...piece, type: promoted, moved: true };

  if (m.castle === 'K') {
    const rook = nb[m.fr][7];
    nb[m.fr][7] = null;
    if (rook) nb[m.fr][5] = { ...rook, moved: true };
  } else if (m.castle === 'Q') {
    const rook = nb[m.fr][0];
    nb[m.fr][0] = null;
    if (rook) nb[m.fr][3] = { ...rook, moved: true };
  }
  return nb;
}

function isSquareAttacked(b: (ChessPiece | null)[][], tr: number, tc: number, bySide: Side): boolean {
  const pawnDir = bySide === 'w' ? 1 : -1; // look backwards from target
  for (const dc of [-1, 1]) {
    const pr = tr + pawnDir;
    const pc = tc + dc;
    if (inBounds(pr, pc)) {
      const p = b[pr][pc];
      if (p && p.side === bySide && p.type === 'P') return true;
    }
  }
  for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
    const r = tr + dr;
    const c = tc + dc;
    if (inBounds(r, c)) {
      const p = b[r][c];
      if (p && p.side === bySide && p.type === 'N') return true;
    }
  }
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = tr + dr;
      const c = tc + dc;
      if (inBounds(r, c)) {
        const p = b[r][c];
        if (p && p.side === bySide && p.type === 'K') return true;
      }
    }
  }
  const orth = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orth) {
    let r = tr + dr;
    let c = tc + dc;
    while (inBounds(r, c)) {
      const p = b[r][c];
      if (p) {
        if (p.side === bySide && (p.type === 'R' || p.type === 'Q')) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }
  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let r = tr + dr;
    let c = tc + dc;
    while (inBounds(r, c)) {
      const p = b[r][c];
      if (p) {
        if (p.side === bySide && (p.type === 'B' || p.type === 'Q')) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return false;
}

function findKing(b: (ChessPiece | null)[][], side: Side): [number, number] | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (p && p.side === side && p.type === 'K') return [r, c];
    }
  }
  return null;
}

function isInCheck(b: (ChessPiece | null)[][], side: Side): boolean {
  const kp = findKing(b, side);
  if (!kp) return false;
  return isSquareAttacked(b, kp[0], kp[1], side === 'w' ? 'b' : 'w');
}

function generateLegalMoves(b: (ChessPiece | null)[][], side: Side): ChessMove[] {
  const pseudo: ChessMove[] = [];
  const opp: Side = side === 'w' ? 'b' : 'w';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p || p.side !== side) continue;

      if (p.type === 'P') {
        const dir = side === 'w' ? -1 : 1;
        const startRow = side === 'w' ? 6 : 1;
        if (inBounds(r + dir, c) && !b[r + dir][c]) {
          pseudo.push({ fr: r, fc: c, tr: r + dir, tc: c });
          if (r === startRow && !b[r + dir * 2][c]) {
            pseudo.push({ fr: r, fc: c, tr: r + dir * 2, tc: c });
          }
        }
        for (const dc of [-1, 1]) {
          const nr = r + dir;
          const nc = c + dc;
          if (inBounds(nr, nc) && b[nr][nc]?.side === opp) {
            pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
          }
        }
      } else if (p.type === 'N') {
        for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && b[nr][nc]?.side !== side) {
            pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
          }
        }
      } else if (p.type === 'B' || p.type === 'R' || p.type === 'Q') {
        const dirs =
          p.type === 'B'
            ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
            : p.type === 'R'
              ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
              : [[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]];
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            if (!b[nr][nc]) {
              pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
            } else {
              if (b[nr][nc]!.side === opp) pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (p.type === 'K') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (inBounds(nr, nc) && b[nr][nc]?.side !== side) {
              pseudo.push({ fr: r, fc: c, tr: nr, tc: nc });
            }
          }
        }
        // Castling
        if (!p.moved && !isInCheck(b, side)) {
          const kRook = b[r][7];
          if (
            kRook &&
            kRook.type === 'R' &&
            kRook.side === side &&
            !kRook.moved &&
            !b[r][5] &&
            !b[r][6] &&
            !isSquareAttacked(b, r, 5, opp) &&
            !isSquareAttacked(b, r, 6, opp)
          ) {
            pseudo.push({ fr: r, fc: c, tr: r, tc: 6, castle: 'K' });
          }
          const qRook = b[r][0];
          if (
            qRook &&
            qRook.type === 'R' &&
            qRook.side === side &&
            !qRook.moved &&
            !b[r][1] &&
            !b[r][2] &&
            !b[r][3] &&
            !isSquareAttacked(b, r, 3, opp) &&
            !isSquareAttacked(b, r, 2, opp)
          ) {
            pseudo.push({ fr: r, fc: c, tr: r, tc: 2, castle: 'Q' });
          }
        }
      }
    }
  }

  return pseudo.filter((m) => !isInCheck(applyRawMove(b, m), side));
}

function evalMaterial(b: (ChessPiece | null)[][]): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p) continue;
      const centerBonus = (3.5 - Math.abs(r - 3.5)) + (3.5 - Math.abs(c - 3.5));
      const val = PIECE_VALUE[p.type] + (p.type !== 'K' ? centerBonus * 4 : 0);
      score += p.side === 'b' ? val : -val;
    }
  }
  return score;
}

function pickChessAiMove(b: (ChessPiece | null)[][]): ChessMove | null {
  const moves = generateLegalMoves(b, 'b');
  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const nb = applyRawMove(b, m);
    // 1-ply opponent reply search
    const replies = generateLegalMoves(nb, 'w');
    let score: number;
    if (replies.length === 0) {
      score = isInCheck(nb, 'w') ? 100000 : 0;
    } else {
      let minReply = Infinity;
      for (const r of replies) {
        const rb = applyRawMove(nb, r);
        const s = evalMaterial(rb);
        if (s < minReply) minReply = s;
      }
      score = minReply + Math.random() * 8;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }
  return bestMove;
}

export function ChessGame() {
  const [mode, setMode] = useState<GameMode>('ai');
  const [board, setBoard] = useState<(ChessPiece | null)[][]>(initialChessBoard);
  const [turn, setTurn] = useState<Side>('w');
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [capturedByW, setCapturedByW] = useState<string[]>([]);
  const [capturedByB, setCapturedByB] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<ChessMove | null>(null);

  const legalMoves = useMemo(() => generateLegalMoves(board, turn), [board, turn]);
  const inCheck = useMemo(() => isInCheck(board, turn), [board, turn]);

  const gameState = useMemo(() => {
    if (legalMoves.length === 0) {
      return inCheck ? 'checkmate' : 'stalemate';
    }
    return inCheck ? 'check' : 'playing';
  }, [legalMoves, inCheck]);

  const isHumanTurn =
    (gameState === 'playing' || gameState === 'check') && (mode === 'local' || turn === 'w');

  const selectedMoves = useMemo(() => {
    if (!selected || !isHumanTurn) return [];
    return legalMoves.filter((m) => m.fr === selected[0] && m.fc === selected[1]);
  }, [selected, isHumanTurn, legalMoves]);

  const resetGame = (nextMode: GameMode = mode) => {
    setMode(nextMode);
    setBoard(initialChessBoard());
    setTurn('w');
    setSelected(null);
    setHistory([]);
    setCapturedByW([]);
    setCapturedByB([]);
    setLastMove(null);
  };

  const executeMove = (m: ChessMove) => {
    const moving = board[m.fr][m.fc];
    const target = board[m.tr][m.tc];
    if (!moving) return;

    const notation = `${PIECE_UNICODE[moving.side][moving.type]} ${FILES[m.fc]}${8 - m.fr}→${FILES[m.tc]}${8 - m.tr}${target ? '×' : ''}`;
    if (target) {
      if (turn === 'w') setCapturedByW((prev) => [...prev, PIECE_UNICODE[target.side][target.type]]);
      else setCapturedByB((prev) => [...prev, PIECE_UNICODE[target.side][target.type]]);
    }

    setBoard(applyRawMove(board, m));
    setHistory((prev) => [...prev, notation]);
    setLastMove(m);
    setSelected(null);
    setTurn(turn === 'w' ? 'b' : 'w');
  };

  // AI move
  useEffect(() => {
    if (mode !== 'ai' || turn !== 'b' || gameState === 'checkmate' || gameState === 'stalemate') {
      return;
    }
    const timer = setTimeout(() => {
      const m = pickChessAiMove(board);
      if (m) executeMove(m);
    }, 350);
    return () => clearTimeout(timer);
  }, [mode, turn, board, gameState]);

  const handleSquareClick = (r: number, c: number) => {
    if (!isHumanTurn) return;
    const match = selectedMoves.find((m) => m.tr === r && m.tc === c);
    if (match) {
      executeMove(match);
      return;
    }
    const piece = board[r][c];
    if (piece && piece.side === turn) {
      setSelected(selected && selected[0] === r && selected[1] === c ? null : [r, c]);
    } else {
      setSelected(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Board */}
      <div className="lg:col-span-8 flex flex-col items-center">
        <div className="w-full max-w-[540px] border-2 border-[#3b2a1a] bg-[#3b2a1a] p-2 shadow-sm">
          <div className="grid grid-cols-8 aspect-square w-full select-none">
            {board.map((row, r) =>
              row.map((piece, c) => {
                const isLight = (r + c) % 2 === 0;
                const isSelected = selected && selected[0] === r && selected[1] === c;
                const isTarget = selectedMoves.some((m) => m.tr === r && m.tc === c);
                const isLast = lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c));
                const isKingInCheck = piece?.type === 'K' && piece.side === turn && inCheck;

                let bg = isLight ? 'bg-[#f0e4d0]' : 'bg-[#8d6748]';
                if (isLast) bg = isLight ? 'bg-[#f6e59d]' : 'bg-[#b59c3f]';
                if (isSelected) bg = 'bg-[#65a30d]';
                if (isKingInCheck) bg = 'bg-[#dc2626]';

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleSquareClick(r, c)}
                    className={`relative flex items-center justify-center ${bg} transition-colors cursor-pointer`}
                    aria-label={`${FILES[c]}${8 - r}`}
                  >
                    {c === 0 && (
                      <span className={`absolute top-0.5 left-1 text-[9px] font-bold ${isLight ? 'text-[#8d6748]' : 'text-[#f0e4d0]'}`}>
                        {8 - r}
                      </span>
                    )}
                    {r === 7 && (
                      <span className={`absolute bottom-0.5 right-1 text-[9px] font-bold ${isLight ? 'text-[#8d6748]' : 'text-[#f0e4d0]'}`}>
                        {FILES[c]}
                      </span>
                    )}

                    {isTarget && !piece && (
                      <span className="w-3.5 h-3.5 rounded-full bg-black/25" />
                    )}
                    {isTarget && piece && (
                      <span className="absolute inset-1 rounded-full border-4 border-black/30 pointer-events-none" />
                    )}

                    {piece && (
                      <span
                        className={`text-3xl sm:text-5xl leading-none drop-shadow-xs ${
                          piece.side === 'w' ? 'text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)]' : 'text-[#141414]'
                        }`}
                      >
                        {PIECE_UNICODE[piece.side][piece.type]}
                      </span>
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-4 space-y-4">
        <div className="border border-neutral-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#141414]">चेस (Chess)</h3>
            <button
              type="button"
              onClick={() => resetGame()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-[#141414] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              नयाँ खेल
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {(
              [
                ['ai', 'कम्प्युटर (AI) सँग'],
                ['local', '२ खेलाडी'],
              ] as [GameMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => resetGame(m)}
                className={`py-2 px-2 font-semibold border transition-colors cursor-pointer ${
                  mode === m
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="border border-neutral-200 bg-neutral-50 p-4 text-center space-y-1.5">
            {gameState === 'checkmate' ? (
              <div className="space-y-1.5">
                <Trophy className="w-8 h-8 mx-auto text-amber-600" />
                <p className="text-base font-bold text-[#141414]">
                  चेकमेट! {turn === 'w' ? 'कालो (Black)' : 'सेतो (White)'} विजयी!
                </p>
              </div>
            ) : gameState === 'stalemate' ? (
              <p className="text-base font-bold text-[#141414]">स्टेलमेट — खेल बराबरी भयो।</p>
            ) : (
              <>
                <div className="text-sm font-bold text-[#141414]">
                  पालो: {turn === 'w' ? 'सेतो (White)' : 'कालो (Black)'}
                </div>
                {gameState === 'check' && (
                  <div className="text-xs font-bold text-[#c81e1e]">चेक (Check)! राजालाई सुरक्षित गर्नुहोस्।</div>
                )}
                {!isHumanTurn && mode === 'ai' && (
                  <div className="text-xs text-neutral-500">कम्प्युटर चाल सोच्दै...</div>
                )}
              </>
            )}
          </div>

          {/* Captured Strips */}
          <div className="space-y-2 text-xs">
            <div className="border border-neutral-200 px-3 py-2 min-h-[36px] flex items-center justify-between">
              <span className="text-neutral-500">सेतोले मारेका:</span>
              <span className="text-lg leading-none">{capturedByW.join(' ') || '—'}</span>
            </div>
            <div className="border border-neutral-200 px-3 py-2 min-h-[36px] flex items-center justify-between">
              <span className="text-neutral-500">कालोले मारेका:</span>
              <span className="text-lg leading-none">{capturedByB.join(' ') || '—'}</span>
            </div>
          </div>

          {/* Move History */}
          <div>
            <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1.5">चाल इतिहास</h4>
            <div className="border border-neutral-200 bg-neutral-50 p-2.5 max-h-40 overflow-y-auto grid grid-cols-2 gap-x-3 gap-y-1 text-xs tabular-nums">
              {history.length === 0 ? (
                <span className="col-span-2 text-neutral-400">कुनै चाल चलिएको छैन।</span>
              ) : (
                history.map((h, i) => (
                  <div key={`${h}-${i}`} className="text-neutral-700">
                    <span className="text-neutral-400 mr-1">{i + 1}.</span>
                    {h}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
