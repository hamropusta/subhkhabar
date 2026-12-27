import { useEffect, useMemo, useState } from 'react';
import { Dices, RotateCcw, Trophy } from 'lucide-react';

type ColorKey = 'red' | 'green' | 'yellow' | 'blue';
type GameMode = 'ai' | 'local2' | 'local4';

interface TokenState {
  color: ColorKey;
  index: number; // 0..3
  step: number; // -1 = yard, 0..50 = main track relative, 51..55 = home col, 56 = finished
}

const COLOR_ORDER: ColorKey[] = ['red', 'green', 'yellow', 'blue'];

const COLOR_META: Record<
  ColorKey,
  { nameNp: string; nameEn: string; hex: string; dark: string; light: string; startIdx: number }
> = {
  red: { nameNp: 'रातो', nameEn: 'Red', hex: '#c81e1e', dark: '#8f1313', light: '#fef2f2', startIdx: 0 },
  green: { nameNp: 'हरियो', nameEn: 'Green', hex: '#15803d', dark: '#14532d', light: '#f0fdf4', startIdx: 13 },
  yellow: { nameNp: 'पहेँलो', nameEn: 'Yellow', hex: '#ca8a04', dark: '#854d0e', light: '#fefce8', startIdx: 26 },
  blue: { nameNp: 'निलो', nameEn: 'Blue', hex: '#1d4ed8', dark: '#1e3a8a', light: '#eff6ff', startIdx: 39 },
};

// Standard 52-cell clockwise outer loop coordinates [row, col] on 15x15 grid
const OUTER_TRACK: [number, number][] = [
  // Red start (0) going right then up
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7], [0, 8],
  // Green start (13) going down then right
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14], [8, 14],
  // Yellow start (26) going left then down
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7], [14, 6],
  // Blue start (39) going up then left
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0], [6, 0],
];

const HOME_COLS: Record<ColorKey, [number, number][]> = {
  red: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  green: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
  blue: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
};

const YARD_SLOTS: Record<ColorKey, [number, number][]> = {
  red: [[1.5, 1.5], [1.5, 3.5], [3.5, 1.5], [3.5, 3.5]],
  green: [[1.5, 10.5], [1.5, 12.5], [3.5, 10.5], [3.5, 12.5]],
  yellow: [[10.5, 10.5], [10.5, 12.5], [12.5, 10.5], [12.5, 12.5]],
  blue: [[10.5, 1.5], [10.5, 3.5], [12.5, 1.5], [12.5, 3.5]],
};

const SAFE_GLOBAL_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

function createInitialTokens(activeColors: ColorKey[]): TokenState[] {
  const list: TokenState[] = [];
  for (const color of activeColors) {
    for (let i = 0; i < 4; i++) {
      list.push({ color, index: i, step: -1 });
    }
  }
  return list;
}

function getGlobalTrackIndex(color: ColorKey, step: number): number | null {
  if (step < 0 || step > 50) return null;
  return (COLOR_META[color].startIdx + step) % 52;
}

function getTokenCoords(token: TokenState): [number, number] {
  if (token.step === -1) return YARD_SLOTS[token.color][token.index];
  if (token.step >= 0 && token.step <= 50) {
    const gIdx = getGlobalTrackIndex(token.color, token.step)!;
    return OUTER_TRACK[gIdx];
  }
  if (token.step >= 51 && token.step <= 55) {
    return HOME_COLS[token.color][token.step - 51];
  }
  // Finished inside center home triangle
  const offsets: Record<ColorKey, [number, number]> = {
    red: [7, 6.2],
    green: [6.2, 7],
    yellow: [7, 7.8],
    blue: [7.8, 7],
  };
  const [br, bc] = offsets[token.color];
  return [br + (token.index % 2) * 0.28 - 0.14, bc + Math.floor(token.index / 2) * 0.28 - 0.14];
}

function isHumanColor(color: ColorKey, mode: GameMode): boolean {
  if (mode === 'local4') return true;
  if (mode === 'local2') return color === 'red' || color === 'yellow';
  return color === 'red';
}

export function LudoGame() {
  const [mode, setMode] = useState<GameMode>('ai');
  const activeColors = useMemo<ColorKey[]>(
    () => (mode === 'local2' ? ['red', 'yellow'] : COLOR_ORDER),
    [mode],
  );
  const [tokens, setTokens] = useState<TokenState[]>(() => createInitialTokens(COLOR_ORDER));
  const [turnIdx, setTurnIdx] = useState(0);
  const [dice, setDice] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [awaitingMove, setAwaitingMove] = useState(false);
  const [winner, setWinner] = useState<ColorKey | null>(null);
  const [statusMsg, setStatusMsg] = useState('रातो खेलाडीको पालो — पासा घुमाउनुहोस्।');
  const [consecutiveSixes, setConsecutiveSixes] = useState(0);

  const currentColor = activeColors[turnIdx % activeColors.length];
  const isHumanTurn = !winner && isHumanColor(currentColor, mode);

  const resetGame = (nextMode: GameMode = mode) => {
    const colors = nextMode === 'local2' ? (['red', 'yellow'] as ColorKey[]) : COLOR_ORDER;
    setMode(nextMode);
    setTokens(createInitialTokens(colors));
    setTurnIdx(0);
    setDice(null);
    setRolling(false);
    setAwaitingMove(false);
    setWinner(null);
    setConsecutiveSixes(0);
    setStatusMsg(`${COLOR_META[colors[0]].nameNp} खेलाडीको पालो — पासा घुमाउनुहोस्।`);
  };

  const movableTokens = useMemo(() => {
    if (!awaitingMove || dice === null) return [];
    return tokens.filter((t) => {
      if (t.color !== currentColor) return false;
      if (t.step === 56) return false;
      if (t.step === -1) return dice === 6;
      return t.step + dice <= 56;
    });
  }, [awaitingMove, dice, tokens, currentColor]);

  const advanceTurn = (extraTurn: boolean, msgSuffix?: string) => {
    const nextIdx = extraTurn ? turnIdx : (turnIdx + 1) % activeColors.length;
    const nextColor = activeColors[nextIdx];
    setTurnIdx(nextIdx);
    setDice(null);
    setAwaitingMove(false);
    if (!extraTurn) setConsecutiveSixes(0);
    const base = extraTurn
      ? `${COLOR_META[nextColor].nameNp} ले फेरि पासा घुमाउने मौका पायो!`
      : `${COLOR_META[nextColor].nameNp} खेलाडीको पालो।`;
    setStatusMsg(msgSuffix ? `${msgSuffix} ${base}` : base);
  };

  const rollDice = () => {
    if (rolling || awaitingMove || winner) return;
    setRolling(true);
    setTimeout(() => {
      const value = Math.floor(Math.random() * 6) + 1;
      setDice(value);
      setRolling(false);

      if (value === 6 && consecutiveSixes >= 2) {
        setStatusMsg(`${COLOR_META[currentColor].nameNp}: लगातार तीन पटक ६ आयो, पालो सर्यो।`);
        setTimeout(() => advanceTurn(false), 600);
        return;
      }

      setConsecutiveSixes((prev) => (value === 6 ? prev + 1 : 0));

      const canMove = tokens.some((t) => {
        if (t.color !== currentColor || t.step === 56) return false;
        if (t.step === -1) return value === 6;
        return t.step + value <= 56;
      });

      if (!canMove) {
        setStatusMsg(`${COLOR_META[currentColor].nameNp} को पासा ${value} आयो — चल्न मिल्ने गोटी छैन।`);
        setTimeout(() => advanceTurn(false), 700);
      } else {
        setAwaitingMove(true);
        setStatusMsg(`${COLOR_META[currentColor].nameNp} को पासा ${value} आयो — गोटी छान्नुहोस्।`);
      }
    }, 260);
  };

  const executeMove = (target: TokenState) => {
    if (!awaitingMove || dice === null || winner) return;
    if (!movableTokens.some((m) => m.color === target.color && m.index === target.index)) return;

    const nextStep = target.step === -1 ? 0 : target.step + dice;
    let captured = false;
    const arrivedHome = nextStep === 56;

    const nextTokens = tokens.map((t) => {
      if (t.color === target.color && t.index === target.index) {
        return { ...t, step: nextStep };
      }
      return t;
    });

    // Check capture on outer track if not safe square
    const newGlobalIdx = getGlobalTrackIndex(target.color, nextStep);
    if (newGlobalIdx !== null && !SAFE_GLOBAL_INDICES.has(newGlobalIdx)) {
      for (let i = 0; i < nextTokens.length; i++) {
        const opp = nextTokens[i];
        if (opp.color === target.color) continue;
        const oppGlobalIdx = getGlobalTrackIndex(opp.color, opp.step);
        if (oppGlobalIdx === newGlobalIdx) {
          nextTokens[i] = { ...opp, step: -1 };
          captured = true;
        }
      }
    }

    setTokens(nextTokens);

    const finishedCount = nextTokens.filter((t) => t.color === target.color && t.step === 56).length;
    if (finishedCount === 4) {
      setWinner(target.color);
      setAwaitingMove(false);
      setStatusMsg(`${COLOR_META[target.color].nameNp} खेलाडी विजयी हुनुभयो!`);
      return;
    }

    const extraTurn = dice === 6 || captured || arrivedHome;
    const note = captured
      ? 'विपक्षीको गोटी काटियो!'
      : arrivedHome
        ? 'गोटी घर पुग्यो!'
        : '';
    advanceTurn(extraTurn, note);
  };

  // AI auto-play
  useEffect(() => {
    if (winner || isHumanTurn || rolling) return;
    if (!awaitingMove) {
      const timer = setTimeout(() => rollDice(), 550);
      return () => clearTimeout(timer);
    }
    if (movableTokens.length > 0 && dice !== null) {
      const timer = setTimeout(() => {
        // Simple heuristic: prefer capture > reach home > leave yard > advance furthest
        let best = movableTokens[0];
        let bestScore = -1;
        for (const t of movableTokens) {
          const ns = t.step === -1 ? 0 : t.step + dice;
          let score = ns;
          if (t.step === -1) score += 25;
          if (ns === 56) score += 100;
          const gIdx = getGlobalTrackIndex(t.color, ns);
          if (gIdx !== null && !SAFE_GLOBAL_INDICES.has(gIdx)) {
            const hitsOpp = tokens.some(
              (o) => o.color !== t.color && getGlobalTrackIndex(o.color, o.step) === gIdx,
            );
            if (hitsOpp) score += 80;
          }
          if (score > bestScore) {
            bestScore = score;
            best = t;
          }
        }
        executeMove(best);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [winner, isHumanTurn, rolling, awaitingMove, movableTokens, dice, tokens]);

  // Group tokens by coordinate for clean stacking
  const cellSize = 36;
  const boardSize = 15 * cellSize;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Board */}
      <div className="lg:col-span-8 flex flex-col items-center">
        <div className="w-full max-w-[560px] border-2 border-[#141414] bg-white shadow-sm">
          <svg viewBox={`0 0 ${boardSize} ${boardSize}`} className="w-full h-auto block select-none">
            {/* Yards */}
            <rect x={0} y={0} width={6 * cellSize} height={6 * cellSize} fill={COLOR_META.red.hex} />
            <rect x={0.75 * cellSize} y={0.75 * cellSize} width={4.5 * cellSize} height={4.5 * cellSize} fill="#fff" rx={6} />

            <rect x={9 * cellSize} y={0} width={6 * cellSize} height={6 * cellSize} fill={COLOR_META.green.hex} />
            <rect x={9.75 * cellSize} y={0.75 * cellSize} width={4.5 * cellSize} height={4.5 * cellSize} fill="#fff" rx={6} />

            <rect x={9 * cellSize} y={9 * cellSize} width={6 * cellSize} height={6 * cellSize} fill={COLOR_META.yellow.hex} />
            <rect x={9.75 * cellSize} y={9.75 * cellSize} width={4.5 * cellSize} height={4.5 * cellSize} fill="#fff" rx={6} />

            <rect x={0} y={9 * cellSize} width={6 * cellSize} height={6 * cellSize} fill={COLOR_META.blue.hex} />
            <rect x={0.75 * cellSize} y={9.75 * cellSize} width={4.5 * cellSize} height={4.5 * cellSize} fill="#fff" rx={6} />

            {/* Yard Circles */}
            {COLOR_ORDER.map((c) =>
              YARD_SLOTS[c].map(([r, col], i) => (
                <circle
                  key={`${c}-slot-${i}`}
                  cx={(col + 0.5) * cellSize}
                  cy={(r + 0.5) * cellSize}
                  r={cellSize * 0.42}
                  fill={COLOR_META[c].light}
                  stroke={COLOR_META[c].hex}
                  strokeWidth={2}
                />
              )),
            )}

            {/* Outer Track Cells */}
            {OUTER_TRACK.map(([r, c], idx) => {
              let fill = '#ffffff';
              if (idx === 0) fill = '#fee2e2';
              else if (idx === 13) fill = '#dcfce7';
              else if (idx === 26) fill = '#fef9c3';
              else if (idx === 39) fill = '#dbeafe';
              const isSafe = SAFE_GLOBAL_INDICES.has(idx);
              return (
                <g key={`track-${idx}`}>
                  <rect
                    x={c * cellSize}
                    y={r * cellSize}
                    width={cellSize}
                    height={cellSize}
                    fill={fill}
                    stroke="#d4d4d4"
                    strokeWidth={1}
                  />
                  {isSafe && (
                    <text
                      x={(c + 0.5) * cellSize}
                      y={(r + 0.65) * cellSize}
                      textAnchor="middle"
                      fontSize={16}
                      fill="#737373"
                    >
                      ★
                    </text>
                  )}
                </g>
              );
            })}

            {/* Home Columns */}
            {COLOR_ORDER.map((color) =>
              HOME_COLS[color].map(([r, c], i) => (
                <rect
                  key={`home-${color}-${i}`}
                  x={c * cellSize}
                  y={r * cellSize}
                  width={cellSize}
                  height={cellSize}
                  fill={COLOR_META[color].hex}
                  fillOpacity={0.28}
                  stroke="#d4d4d4"
                  strokeWidth={1}
                />
              )),
            )}

            {/* Center Home Triangles */}
            <polygon
              points={`${6 * cellSize},${6 * cellSize} ${6 * cellSize},${9 * cellSize} ${7.5 * cellSize},${7.5 * cellSize}`}
              fill={COLOR_META.red.hex}
              stroke="#fff"
              strokeWidth={1.5}
            />
            <polygon
              points={`${6 * cellSize},${6 * cellSize} ${9 * cellSize},${6 * cellSize} ${7.5 * cellSize},${7.5 * cellSize}`}
              fill={COLOR_META.green.hex}
              stroke="#fff"
              strokeWidth={1.5}
            />
            <polygon
              points={`${9 * cellSize},${6 * cellSize} ${9 * cellSize},${9 * cellSize} ${7.5 * cellSize},${7.5 * cellSize}`}
              fill={COLOR_META.yellow.hex}
              stroke="#fff"
              strokeWidth={1.5}
            />
            <polygon
              points={`${6 * cellSize},${9 * cellSize} ${9 * cellSize},${9 * cellSize} ${7.5 * cellSize},${7.5 * cellSize}`}
              fill={COLOR_META.blue.hex}
              stroke="#fff"
              strokeWidth={1.5}
            />

            {/* Tokens */}
            {tokens.map((token, idx) => {
              const [r, c] = getTokenCoords(token);
              const isMovable =
                isHumanTurn &&
                movableTokens.some((m) => m.color === token.color && m.index === token.index);
              // Slight spread if multiple tokens occupy exact same cell
              const peers = tokens.filter((other) => {
                if (other.step === -1 && token.step === -1) return false;
                const [or, oc] = getTokenCoords(other);
                return Math.abs(or - r) < 0.01 && Math.abs(oc - c) < 0.01;
              });
              const peerIdx = peers.findIndex((p) => p.color === token.color && p.index === token.index);
              const spreadX = peers.length > 1 ? ((peerIdx % 2) - 0.5) * 9 : 0;
              const spreadY = peers.length > 1 ? (Math.floor(peerIdx / 2) - 0.25) * 9 : 0;
              const cx = (c + 0.5) * cellSize + spreadX;
              const cy = (r + 0.5) * cellSize + spreadY;

              return (
                <g
                  key={`${token.color}-${token.index}-${idx}`}
                  onClick={() => isMovable && executeMove(token)}
                  className={isMovable ? 'cursor-pointer' : ''}
                >
                  {isMovable && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={cellSize * 0.44}
                      fill="none"
                      stroke="#141414"
                      strokeWidth={2.5}
                      strokeDasharray="4 2"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={peers.length > 1 ? cellSize * 0.26 : cellSize * 0.34}
                    fill={COLOR_META[token.color].hex}
                    stroke="#ffffff"
                    strokeWidth={2.5}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={peers.length > 1 ? cellSize * 0.1 : cellSize * 0.13}
                    fill={COLOR_META[token.color].dark}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Sidebar Controls */}
      <div className="lg:col-span-4 space-y-4">
        <div className="border border-neutral-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#141414]">लुडो (Ludo)</h3>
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
                ['ai', 'AI सँग'],
                ['local2', '२ खेलाडी'],
                ['local4', '४ खेलाडी'],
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

          {/* Current Turn & Dice */}
          <div className="border border-neutral-200 bg-neutral-50 p-4 text-center space-y-3">
            {winner ? (
              <div className="space-y-2 py-2">
                <Trophy className="w-8 h-8 mx-auto text-amber-600" />
                <p className="text-base font-bold text-[#141414]">
                  {COLOR_META[winner].nameNp} खेलाडी विजयी!
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#141414]">
                  <span
                    className="w-3.5 h-3.5 rounded-full inline-block"
                    style={{ backgroundColor: COLOR_META[currentColor].hex }}
                  />
                  <span>
                    {COLOR_META[currentColor].nameNp} ({COLOR_META[currentColor].nameEn}) को पालो
                  </span>
                </div>

                <div className="flex items-center justify-center">
                  <div className="w-16 h-16 border-2 border-[#141414] bg-white flex items-center justify-center text-3xl font-bold tabular-nums text-[#141414]">
                    {rolling ? '…' : dice ?? '–'}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isHumanTurn || rolling || awaitingMove}
                  onClick={rollDice}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold bg-[#c81e1e] text-white hover:bg-[#a91616] disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <Dices className="w-4 h-4" />
                  <span>{isHumanTurn ? (awaitingMove ? 'गोटी छान्नुहोस्' : 'पासा घुमाउनुहोस्') : 'कम्प्युटर खेल्दै...'}</span>
                </button>
              </>
            )}
            <p className="text-xs text-neutral-600 leading-relaxed">{statusMsg}</p>
          </div>

          {/* Scoreboard */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wide">गोटी अवस्था</h4>
            <div className="divide-y divide-neutral-100 border border-neutral-200">
              {activeColors.map((c) => {
                const finished = tokens.filter((t) => t.color === c && t.step === 56).length;
                const inYard = tokens.filter((t) => t.color === c && t.step === -1).length;
                return (
                  <div key={c} className="px-3 py-2 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#141414]">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: COLOR_META[c].hex }}
                      />
                      {COLOR_META[c].nameNp}
                      {!isHumanColor(c, mode) && <span className="text-neutral-400">(AI)</span>}
                    </span>
                    <span className="text-neutral-600 tabular-nums">
                      घर: {finished}/4 · बेस: {inYard}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-neutral-500 leading-relaxed">
            नियम: बेसबाट गोटी निकाल्न ६ आउनुपर्छ। ६ आउँदा वा विपक्षीको गोटी काट्दा अतिरिक्त पालो मिल्छ। ★ कोठा सुरक्षित हुन्छन्।
          </p>
        </div>
      </div>
    </div>
  );
}
