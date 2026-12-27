import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronRight,
  Film,
  Gamepad2,
  Headphones,
  Languages,
  LayoutGrid,
  LogIn,
  MapPin,
  Menu,
  PlaySquare,
  Search,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { getBilingualDateTime } from '../lib/nepaliDate';
import type { ActiveRoute, Article, Category, SiteSettings, UserProfile } from '../types/portal';
import { MediaImage } from './MediaImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  settings: SiteSettings;
  categories: Category[];
  articles: Article[];
  route: ActiveRoute;
  user: UserProfile | null;
  isAdmin: boolean;
  onNavigate: (route: ActiveRoute) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  settings,
  categories,
  articles,
  route,
  user,
  isAdmin,
  onNavigate,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [now, setNow] = useState(() => getBilingualDateTime());

  useEffect(() => {
    const id = window.setInterval(() => setNow(getBilingualDateTime()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return articles.slice(0, 5);
    return articles
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.categoryNameNp.toLowerCase().includes(q) ||
          a.authorName.toLowerCase().includes(q) ||
          (a.tags || []).some((t) => t.toLowerCase().includes(q)),
      )
      .slice(0, 6);
  }, [articles, searchInput]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive).sort((a, b) => a.order - b.order),
    [categories],
  );

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    onNavigate({ view: 'search', query: trimmed });
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-[#e5e5e5]">
        <div className="portal-container h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Zone 1: Menu + Podcast + Video */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 -ml-2 text-[#141414] hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
              aria-label="श्रेणी र मेनु खोल्नुहोस्"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'multimedia', tab: 'podcast' })}
              className={`hidden md:inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                route.view === 'multimedia' && route.tab === 'podcast'
                  ? 'text-[#c81e1e]'
                  : 'text-[#333333] hover:text-[#141414]'
              }`}
            >
              <Headphones className="w-4 h-4 text-neutral-500" />
              <span>पोडकास्ट</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'multimedia', tab: 'video' })}
              className={`hidden md:inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                route.view === 'multimedia' && route.tab === 'video'
                  ? 'text-[#c81e1e]'
                  : 'text-[#333333] hover:text-[#141414]'
              }`}
            >
              <PlaySquare className="w-4 h-4 text-neutral-500" />
              <span>भिडियो</span>
            </button>
          </div>

          {/* Zone 2: Centered Brand Logo & Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
            aria-label="Subhkhabar गृहपृष्ठ"
          >
            <img
              src="/images/subhkhabar-mark.svg"
              alt="Subhkhabar"
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
            />
            <span className="flex flex-col items-start leading-none text-left">
              <span className="font-masthead text-xl sm:text-[26px] font-extrabold tracking-tight text-[#141414]">
                {(!settings.siteName || settings.siteName === 'News Design 11') ? (
                  <>
                    Subh<span className="text-[#c81e1e]">khabar</span>
                  </>
                ) : (
                  settings.siteName
                )}
              </span>
              <span className="hidden sm:block text-[10px] font-semibold tracking-wider text-neutral-500 mt-0.5">
                शुभखबर · समाचार पोर्टल
              </span>
            </span>
          </button>

          {/* Zone 3: Unicode, Calendar, Games, Search, Multimedia & Account */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'unicode' })}
              className={`hidden xl:inline-flex items-center gap-1 text-xs font-semibold px-2 py-1.5 rounded hover:bg-neutral-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                route.view === 'unicode' ? 'text-[#c81e1e]' : 'text-neutral-700'
              }`}
              title="Unicode ↔ Preeti Converter"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Unicode</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'calendar' })}
              className={`hidden lg:inline-flex items-center gap-1 text-xs font-semibold px-2 py-1.5 rounded hover:bg-neutral-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                route.view === 'calendar' ? 'text-[#c81e1e]' : 'text-neutral-700'
              }`}
              title="नेपाली / English क्यालेन्डर"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'games' })}
              className={`hidden lg:inline-flex items-center gap-1 text-xs font-semibold px-2 py-1.5 rounded hover:bg-neutral-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                route.view === 'games' ? 'text-[#c81e1e]' : 'text-neutral-700'
              }`}
              title="Ludo, बाघचाल र Chess"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Games</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 text-[#141414] hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
              aria-label="समाचार खोज्नुहोस्"
            >
              <Search className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'multimedia', tab: 'all' })}
              className={`hidden 2xl:inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                route.view === 'multimedia' && (!route.tab || route.tab === 'all')
                  ? 'text-[#c81e1e]'
                  : 'text-[#333333] hover:text-[#141414]'
              }`}
            >
              <Film className="w-4 h-4 text-neutral-500" />
              <span>मल्टिमिडिया</span>
            </button>

            <div className="hidden sm:inline-flex shrink-0">
              <PWAInstallButton compact />
            </div>

            {isAdmin || user ? (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'admin' })}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  route.view === 'admin'
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-[#141414] border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAdmin ? 'ड्यासबोर्ड' : 'खाता'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-[#141414] border border-neutral-300 rounded hover:bg-neutral-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">लगइन</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Slide-out Editorial Category & Live Date Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[300px] sm:w-[340px] max-w-[90vw] bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
              <span className="inline-flex items-center gap-2">
                <img src="/images/subhkhabar-mark.svg" alt="Subhkhabar" className="w-7 h-7 shrink-0" />
                <span className="font-masthead text-xl font-bold text-[#141414]">
                  {(!settings.siteName || settings.siteName === 'News Design 11') ? (
                    <>Subh<span className="text-[#c81e1e]">khabar</span></>
                  ) : (
                    settings.siteName
                  )}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 text-neutral-600 hover:text-black hover:bg-neutral-100 rounded cursor-pointer"
                aria-label="बन्द गर्नुहोस्"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Nepali & English Date Strip */}
            <div className="px-5 py-3 bg-[#f7f7f7] border-b border-neutral-200 text-xs text-neutral-700 space-y-0.5">
              <div className="font-semibold text-[#141414] tabular-nums">{now.nepaliDate}</div>
              <div className="tabular-nums text-neutral-500">
                {now.englishDate} · {now.timeNp} NST
              </div>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'home' });
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded transition-colors cursor-pointer ${
                  route.view === 'home'
                    ? 'bg-neutral-100 text-[#c81e1e]'
                    : 'text-[#141414] hover:bg-neutral-50'
                }`}
              >
                <span>गृहपृष्ठ</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>

              <div className="px-3 pt-4 pb-1.5 text-xs font-semibold text-neutral-500">
                विशेष खण्ड र उपकरणहरू
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'local' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span className="inline-flex items-center gap-2"><MapPin className="w-4 h-4 text-[#c81e1e]" /> स्थानीय (सबै पालिका)</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'culture_wiki' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span className="inline-flex items-center gap-2"><Users className="w-4 h-4 text-[#c81e1e]" /> जनजाति र संस्कृति</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'unicode' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span className="inline-flex items-center gap-2"><Languages className="w-4 h-4 text-neutral-600" /> Unicode ↔ Preeti</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'calendar' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span className="inline-flex items-center gap-2"><CalendarDays className="w-4 h-4 text-neutral-600" /> क्यालेन्डर (नेपाली/EN)</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'games' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span className="inline-flex items-center gap-2"><Gamepad2 className="w-4 h-4 text-neutral-600" /> Games (लुडो, बाघचाल, चेस)</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>

              <div className="px-3 pt-4 pb-1.5 text-xs font-semibold text-neutral-500">
                समाचार श्रेणीहरू
              </div>

              <div className="grid grid-cols-2 gap-1 px-1">
                {activeCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onNavigate({ view: 'category', slug: cat.slug });
                    }}
                    className={`text-left px-2.5 py-2 text-sm rounded transition-colors cursor-pointer truncate ${
                      route.view === 'category' && route.slug === cat.slug
                        ? 'bg-neutral-900 text-white font-medium'
                        : 'text-neutral-800 hover:bg-neutral-100'
                    }`}
                  >
                    {cat.nameNp}
                  </button>
                ))}
              </div>

              <div className="px-3 pt-5 pb-1.5 text-xs font-semibold text-neutral-500">
                नीति तथा परिचय
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'policy', slug: 'about' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span>हाम्रो बारेमा र नीति</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'policy', slug: 'privacy' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span>गोपनीयता नीति</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'policy', slug: 'editorial' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span>सम्पादकीय आचारसंहिता</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>

              <div className="px-3 pt-5 pb-1.5 text-xs font-semibold text-neutral-500">
                मल्टिमिडिया
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'multimedia', tab: 'video' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span>भिडियो ग्यालरी</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate({ view: 'multimedia', tab: 'gallery' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100 rounded cursor-pointer"
              >
                <span>फोटो ग्यालरी</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
            </nav>

            <div className="p-4 border-t border-neutral-200 bg-neutral-50 space-y-2">
              <PWAInstallButton />
              {user ? (
                <>
                  <div className="text-xs text-neutral-600 truncate">
                    लगइन: <span className="font-semibold text-[#141414]">{user.displayName}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onNavigate({ view: 'admin' });
                      }}
                      className="flex-1 py-2 text-xs font-medium bg-[#141414] text-white rounded hover:bg-neutral-800 cursor-pointer"
                    >
                      एडमिन प्यानल
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onSignOut();
                      }}
                      className="px-3 py-2 text-xs font-medium border border-neutral-300 bg-white rounded hover:bg-neutral-100 cursor-pointer"
                    >
                      लगआउट
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onSignIn();
                  }}
                  className="w-full py-2.5 text-sm font-medium bg-[#141414] text-white rounded hover:bg-neutral-800 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Menu className="w-4 h-4" />
                  <span>एडमिन / Google लगइन</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Instant Search Overlay with Suggestions */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-white shadow-2xl border border-neutral-200 overflow-hidden">
            <form onSubmit={submitSearch} className="flex items-center border-b border-neutral-200 px-4">
              <Search className="w-5 h-5 text-neutral-400 shrink-0" />
              <input
                autoFocus
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="समाचार, लेखक, श्रेणी वा विषय खोज्नुहोस्..."
                className="flex-1 px-3 py-4 text-base outline-none bg-transparent text-[#141414]"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  aria-label="मेटाउनुहोस्"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="ml-2 p-2 text-neutral-500 hover:text-black cursor-pointer"
                aria-label="खोज बन्द गर्नुहोस्"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              <div className="px-2 py-1 text-xs font-medium text-neutral-500">
                {searchInput.trim() ? 'खोज सुझावहरू' : 'प्रमुख समाचार'}
              </div>
              {suggestions.length === 0 ? (
                <div className="py-10 text-center text-sm text-neutral-500">
                  “{searchInput}” सँग मिल्ने समाचार फेला परेन।
                </div>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {suggestions.map((article) => (
                    <button
                      key={article.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        onNavigate({ view: 'article', articleId: article.id });
                      }}
                      className="w-full flex items-center gap-3 p-2 hover:bg-neutral-50 text-left transition-colors cursor-pointer"
                    >
                      <div className="w-16 h-12 shrink-0 overflow-hidden bg-neutral-100">
                        <MediaImage src={article.imageUrl} alt={article.title} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] text-[#c81e1e] font-medium">
                          {article.categoryNameNp} · {article.publishedDateNp}
                        </div>
                        <div className="text-sm font-semibold text-[#141414] line-clamp-1">
                          {article.title}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {searchInput.trim() && (
              <div className="px-4 py-2.5 bg-neutral-50 border-t border-neutral-200 flex justify-between items-center text-xs">
                <span className="text-neutral-500">सबै नतिजा हेर्न Enter थिच्नुहोस्</span>
                <button
                  type="button"
                  onClick={submitSearch}
                  className="font-semibold text-[#141414] hover:text-[#c81e1e] cursor-pointer"
                >
                  सबै खोज्नुहोस् →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
