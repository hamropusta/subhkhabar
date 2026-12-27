import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import type { ActiveRoute, Article, Category } from '../types/portal';
import { MediaImage } from './MediaImage';

interface ArchiveViewProps {
  mode: 'category' | 'search' | 'author';
  value: string;
  articles: Article[];
  categories: Category[];
  onNavigate: (route: ActiveRoute) => void;
}

const PAGE_SIZE = 9;

export function ArchiveView({
  mode,
  value,
  articles,
  categories,
  onNavigate,
}: ArchiveViewProps) {
  const [queryText, setQueryText] = useState(mode === 'search' ? value : '');
  const [selectedCategory, setSelectedCategory] = useState(
    mode === 'category' ? value : 'all',
  );
  const [page, setPage] = useState(1);

  const published = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles],
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return published.filter((article) => {
      if (mode === 'author' && article.authorName !== value) return false;
      if (selectedCategory !== 'all') {
        const slugs = article.categorySlugs && article.categorySlugs.length > 0
          ? article.categorySlugs
          : [article.categorySlug];
        if (!slugs.includes(selectedCategory)) {
          return false;
        }
      }
      if (q) {
        const hay = `${article.title} ${article.excerpt} ${article.content} ${article.categoryNameNp} ${(article.categoryNamesNp || []).join(' ')} ${article.authorName} ${(article.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [published, mode, value, selectedCategory, queryText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const heading =
    mode === 'author'
      ? `लेखक: ${value}`
      : mode === 'search'
        ? `खोज नतिजा: “${queryText || value}”`
        : activeCategoryObj?.nameNp || 'सबै समाचार';

  return (
    <main className="portal-container py-8 sm:py-10 min-h-[60vh]">
      <div className="mb-8 border-b border-neutral-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="text-xs text-neutral-500 hover:text-[#141414] mb-2 inline-block cursor-pointer"
          >
            ← गृहपृष्ठमा फर्कनुहोस्
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141414]">{heading}</h1>
          <p className="mt-1 text-xs text-neutral-500 tabular-nums">
            जम्मा {filtered.length} समाचार सामग्री फेला परे
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                setPage(1);
              }}
              placeholder="शीर्षक वा विषय फिल्टर..."
              className="pl-9 pr-3 py-2 text-sm border border-neutral-300 bg-white outline-none focus:border-[#141414] w-56 sm:w-64"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-neutral-300 bg-white outline-none focus:border-[#141414]"
          >
            <option value="all">सबै श्रेणी</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.nameNp} ({cat.nameEn})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Category Tabs */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setPage(1);
          }}
          className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#141414] text-white border-[#141414]'
              : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
          }`}
        >
          सबै
        </button>
        {categories.filter((c) => c.isActive).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.slug);
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              selectedCategory === cat.slug
                ? 'bg-[#141414] text-white border-[#141414]'
                : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            {cat.nameNp}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {pageItems.length === 0 ? (
        <div className="py-16 text-center bg-neutral-50 border border-neutral-200">
          <p className="text-base font-medium text-neutral-700">
            यस श्रेणी वा खोजमा हाल समाचार उपलब्ध छैन।
          </p>
          <button
            type="button"
            onClick={() => {
              setQueryText('');
              setSelectedCategory('all');
              setPage(1);
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#141414] text-white cursor-pointer"
          >
            सबै समाचार देखाउनुहोस्
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {pageItems.map((article) => (
            <article
              key={article.id}
              onClick={() => onNavigate({ view: 'article', articleId: article.id })}
              className="group cursor-pointer flex flex-col border-b border-neutral-200 pb-5"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 mb-3">
                <MediaImage
                  src={article.imageUrl}
                  alt={article.title}
                  objectPosition={article.imagePosition}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="text-xs text-[#c81e1e] font-medium mb-1">
                {article.categoryNamesNp && article.categoryNamesNp.length > 0
                  ? article.categoryNamesNp.join(' · ')
                  : article.categoryNameNp}{' '}
                · {article.publishedDateNp}
              </div>
              <h2 className="text-lg font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                {article.title}
              </h2>
              <p className="mt-2 text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                {article.excerpt}
              </p>
              <div className="mt-auto pt-3 text-xs text-neutral-500">
                {article.authorName}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-2 border border-neutral-300 disabled:opacity-40 cursor-pointer"
            aria-label="अघिल्लो पृष्ठ"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-4 text-sm font-medium tabular-nums">
            पृष्ठ {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-2 border border-neutral-300 disabled:opacity-40 cursor-pointer"
            aria-label="अर्को पृष्ठ"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </main>
  );
}
