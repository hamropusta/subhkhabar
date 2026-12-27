import { Zap } from 'lucide-react';
import type { ActiveRoute, Article } from '../types/portal';

interface NewsTickerProps {
  articles: Article[];
  onNavigate: (route: ActiveRoute) => void;
}

export function NewsTicker({ articles, onNavigate }: NewsTickerProps) {
  const tickerItems = articles
    .filter((a) => a.status === 'published')
    .slice(0, 10);

  if (tickerItems.length === 0) return null;

  const doubled = [...tickerItems, ...tickerItems];

  return (
    <div className="bg-[#141414] text-white border-b border-neutral-800 h-12 flex items-center overflow-hidden">
      <div className="bg-[#c81e1e] text-white h-full px-3.5 sm:px-5 flex items-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 z-10">
        <Zap className="w-4 h-4 fill-white" />
        <span>ताजा समाचार</span>
      </div>

      <div className="ticker-viewport flex-1 overflow-hidden h-full flex items-center">
        <div className="animate-ticker-ltr items-center">
          {doubled.map((art, idx) => (
            <button
              key={`${art.id}-${idx}`}
              type="button"
              onClick={() => onNavigate({ view: 'article', articleId: art.id })}
              className="inline-flex items-center gap-2.5 mx-7 text-[15px] sm:text-[17px] font-medium text-neutral-100 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="text-red-400 font-bold">{art.categoryNameNp}:</span>
              <span>{art.title}</span>
              <span className="text-neutral-500 pl-4" aria-hidden="true">•</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
