import { useEffect, useState } from 'react';
import { ArrowLeft, Gamepad2 } from 'lucide-react';
import { BaghChalGame } from './games/BaghChalGame';
import { ChessGame } from './games/ChessGame';
import { Game2048 } from './games/Game2048';
import { LudoGame } from './games/LudoGame';
import { MemoryGame } from './games/MemoryGame';
import { NepaliQuizGame } from './games/NepaliQuizGame';
import { SnakeGame } from './games/SnakeGame';
import { TicTacToeGame } from './games/TicTacToeGame';
import type { ActiveRoute } from '../types/portal';

type GameId = 'ludo' | 'baghchal' | 'chess' | 'snake' | '2048' | 'tictactoe' | 'memory' | 'quiz';
type CategoryFilter = 'all' | 'board' | 'arcade' | 'puzzle';

interface GamesPageProps {
  initialGame?: GameId;
  onNavigate: (route: ActiveRoute) => void;
}

const GAME_TABS: {
  id: GameId;
  titleNp: string;
  titleEn: string;
  category: Exclude<CategoryFilter, 'all'>;
  categoryNp: string;
  desc: string;
}[] = [
  {
    id: 'ludo',
    titleNp: 'लुडो',
    titleEn: 'Ludo',
    category: 'board',
    categoryNp: 'बोर्ड',
    desc: 'क्लासिक ४-रङ्ग पासा खेल (AI वा २/४ खेलाडी)',
  },
  {
    id: 'baghchal',
    titleNp: 'बाघचाल',
    titleEn: 'Bagh-Chal',
    category: 'board',
    categoryNp: 'रणनीति',
    desc: 'नेपालको मौलिक ४ बाघ र २० बाख्राको खेल',
  },
  {
    id: 'chess',
    titleNp: 'चेस',
    titleEn: 'Chess',
    category: 'board',
    categoryNp: 'रणनीति',
    desc: 'बुद्धिचाल — कम्प्युटर AI वा २ खेलाडीसँग',
  },
  {
    id: 'snake',
    titleNp: 'सर्प खेल',
    titleEn: 'Snake',
    category: 'arcade',
    categoryNp: 'आर्केड',
    desc: 'क्लासिक सर्प खेल — उच्च स्कोर रेकर्डसहित',
  },
  {
    id: '2048',
    titleNp: '२०४८',
    titleEn: '2048',
    category: 'puzzle',
    categoryNp: 'पजल',
    desc: 'नम्बर जोड्दै २०४८ पुर्‍याउने मस्तिष्क पजल',
  },
  {
    id: 'tictactoe',
    titleNp: 'टिक–ट्याक–टो',
    titleEn: 'Tic-Tac-Toe',
    category: 'board',
    categoryNp: 'बोर्ड',
    desc: 'स्मार्ट AI वा साथीसँग द्रुत X/O खेल',
  },
  {
    id: 'memory',
    titleNp: 'मेमोरी म्याच',
    titleEn: 'Memory',
    category: 'puzzle',
    categoryNp: 'पजल',
    desc: 'नेपाल चिनाउने जोडी कार्ड सम्झेर मिलाउनुहोस्',
  },
  {
    id: 'quiz',
    titleNp: 'सामान्य ज्ञान क्विज',
    titleEn: 'Nepal GK Quiz',
    category: 'puzzle',
    categoryNp: 'क्विज',
    desc: 'नेपाल, प्रदेश र सुनुवार लगायत संस्कृति प्रश्नोत्तर',
  },
];

const FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'सबै खेल (८)' },
  { id: 'board', label: 'बोर्ड / रणनीति' },
  { id: 'arcade', label: 'आर्केड' },
  { id: 'puzzle', label: 'पजल / क्विज' },
];

export function GamesPage({ initialGame = 'ludo', onNavigate }: GamesPageProps) {
  const [activeGame, setActiveGame] = useState<GameId>(initialGame);
  const [filter, setFilter] = useState<CategoryFilter>('all');

  useEffect(() => {
    setActiveGame(initialGame);
  }, [initialGame]);

  const visibleGames = filter === 'all' ? GAME_TABS : GAME_TABS.filter((g) => g.category === filter);

  return (
    <main className="portal-container py-8 md:py-10 min-h-[75vh]">
      {/* Header */}
      <div className="border-b border-neutral-200 pb-5 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-[#141414] mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>गृहपृष्ठमा फर्कनुहोस्</span>
          </button>
          <div className="flex items-center gap-2.5">
            <Gamepad2 className="w-7 h-7 text-[#c81e1e]" />
            <h1 className="text-2xl md:text-3xl font-bold text-[#141414]">
              अनलाइन खेलकुद कक्ष (Online Games)
            </h1>
          </div>
          <p className="text-sm text-neutral-600 mt-1">
            लुडो, बाघचाल, चेस, सर्प खेल, २०४८, टिक–ट्याक–टो, मेमोरी म्याच र नेपाल सामान्य ज्ञान क्विज सिधै ब्राउजरमा खेल्नुहोस्।
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                filter === f.id
                  ? 'bg-[#c81e1e] border-[#c81e1e] text-white'
                  : 'bg-white border-neutral-300 text-[#141414] hover:border-[#141414]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Game Switcher Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {visibleGames.map((game) => {
          const active = activeGame === game.id;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => setActiveGame(game.id)}
              className={`text-left p-4 border transition-colors cursor-pointer ${
                active
                  ? 'border-[#141414] bg-[#141414] text-white'
                  : 'border-neutral-200 bg-white text-[#141414] hover:border-[#c81e1e]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base font-bold">{game.titleNp}</span>
                <span className={`text-[11px] font-semibold ${active ? 'text-[#f87171]' : 'text-[#c81e1e]'}`}>
                  {game.categoryNp}
                </span>
              </div>
              <div className={`text-[11px] font-medium mt-0.5 ${active ? 'text-neutral-300' : 'text-neutral-500'}`}>
                {game.titleEn}
              </div>
              <p className={`text-xs mt-1.5 leading-snug ${active ? 'text-neutral-300' : 'text-neutral-600'}`}>
                {game.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Game Board */}
      <section>
        {activeGame === 'ludo' && <LudoGame />}
        {activeGame === 'baghchal' && <BaghChalGame />}
        {activeGame === 'chess' && <ChessGame />}
        {activeGame === 'snake' && <SnakeGame />}
        {activeGame === '2048' && <Game2048 />}
        {activeGame === 'tictactoe' && <TicTacToeGame />}
        {activeGame === 'memory' && <MemoryGame />}
        {activeGame === 'quiz' && <NepaliQuizGame />}
      </section>
    </main>
  );
}
