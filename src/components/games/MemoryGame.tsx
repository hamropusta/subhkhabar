import { useEffect, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';

const BEST_KEY = 'nd11_memory_best';
const SYMBOLS = ['🏔️', '🇳🇵', '🐘', '🦏', '🥁', '🌸', '⚽', '📚'];

interface Card {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

function createDeck(): Card[] {
  const doubled = [...SYMBOLS, ...SYMBOLS]
    .sort(() => Math.random() - 0.5)
    .map((symbol, idx) => ({ id: idx, symbol, flipped: false, matched: false }));
  return doubled;
}

export function MemoryGame() {
  const [cards, setCards] = useState<Card[]>(() => createDeck());
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [bestMoves, setBestMoves] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(BEST_KEY) || '0');
    } catch {
      return 0;
    }
  });

  const allMatched = cards.every((c) => c.matched);

  useEffect(() => {
    if (allMatched && moves > 0) {
      setBestMoves((b) => {
        if (b === 0 || moves < b) {
          try {
            localStorage.setItem(BEST_KEY, String(moves));
          } catch {
            // ignore
          }
          return moves;
        }
        return b;
      });
    }
  }, [allMatched, moves]);

  const flipCard = (idx: number) => {
    if (locked || cards[idx].flipped || cards[idx].matched) return;
    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextSel = [...selected, idx];
    setCards(nextCards);
    setSelected(nextSel);

    if (nextSel.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [a, b] = nextSel;
      if (nextCards[a].symbol === nextCards[b].symbol) {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 300);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const reset = () => {
    setCards(createDeck());
    setSelected([]);
    setMoves(0);
    setLocked(false);
  };

  return (
    <div className="border border-neutral-200 bg-neutral-50 p-5 md:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        <div className="grid grid-cols-4 gap-2 w-[300px] sm:w-[340px] mx-auto">
          {cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => flipCard(idx)}
              className={`aspect-square text-3xl flex items-center justify-center border-2 transition-all cursor-pointer select-none ${
                card.matched
                  ? 'bg-emerald-50 border-emerald-500'
                  : card.flipped
                  ? 'bg-white border-[#c81e1e]'
                  : 'bg-[#141414] border-[#141414] text-white hover:bg-neutral-800'
              }`}
            >
              {card.flipped || card.matched ? card.symbol : '?'}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#141414]">मेमोरी म्याच (Memory Match)</h2>
            <p className="text-sm text-neutral-600 mt-1">
              नेपाल चिनाउने जोडी कार्डहरू सम्झिएर मिलाउनुहोस्। कम चालमा पूरा गर्ने प्रयास गर्नुहोस्!
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <div className="bg-white border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">चाल संख्या</div>
              <div className="text-2xl font-bold">{moves}</div>
            </div>
            <div className="bg-white border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500 flex items-center gap-1"><Trophy className="w-3.5 h-3.5 text-amber-600" /> उत्कृष्ट</div>
              <div className="text-2xl font-bold text-[#c81e1e]">{bestMoves > 0 ? bestMoves : '—'}</div>
            </div>
          </div>
          {allMatched && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-3 py-2 text-sm font-semibold">
              बधाई छ! तपाईंले {moves} चालमा सबै जोडी मिलाउनुभयो!
            </div>
          )}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 bg-[#141414] text-white px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>फेरि खेल्नुहोस्</span>
          </button>
        </div>
      </div>
    </div>
  );
}
