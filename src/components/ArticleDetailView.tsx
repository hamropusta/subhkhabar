import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  MessageSquare,
  Send,
  Share2,
} from 'lucide-react';
import { extractYouTubeId, formatNumber } from '../lib/nepaliDate';
import { fetchComments, incrementArticleView, postComment } from '../lib/portalService';
import type {
  ActiveRoute,
  AdPosition,
  Advertisement,
  Article,
  CommentItem,
  UserProfile,
} from '../types/portal';
import { AdBanner } from './AdBanner';
import { MediaImage } from './MediaImage';

interface ArticleDetailViewProps {
  article: Article;
  allArticles: Article[];
  ads: Advertisement[];
  user: UserProfile | null;
  isAdmin: boolean;
  onNavigate: (route: ActiveRoute) => void;
  onTrackAdClick: (ad: Advertisement) => void;
  onManageAd?: (position: AdPosition) => void;
  onSignIn: () => void;
}

export function ArticleDetailView({
  article,
  allArticles,
  ads,
  user,
  isAdmin,
  onNavigate,
  onTrackAdClick,
  onManageAd,
  onSignIn,
}: ArticleDetailViewProps) {
  const [copied, setCopied] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [commentNote, setCommentNote] = useState('');

  // Dynamic SEO tags + Schema.org NewsArticle JSON-LD
  useEffect(() => {
    const prevTitle = document.title;
    document.title = article.seoTitle || `${article.title} | Subhkhabar`;

    let metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';
    if (metaDesc) {
      metaDesc.setAttribute('content', article.seoDescription || article.excerpt);
    }

    const ldId = 'article-jsonld';
    document.getElementById(ldId)?.remove();
    const script = document.createElement('script');
    script.id = ldId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description: article.excerpt,
      author: { '@type': 'Person', name: article.authorName },
      publisher: { '@type': 'Organization', name: 'Subhkhabar' },
      image: article.imageUrl,
      articleSection: article.categoryNameNp,
    });
    document.head.appendChild(script);

    if (article.isFirestoreDoc) {
      incrementArticleView(article.id);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      document.title = prevTitle;
      if (metaDesc) metaDesc.setAttribute('content', prevDesc);
      document.getElementById(ldId)?.remove();
    };
  }, [article]);

  // Load comments when article changes
  useEffect(() => {
    let active = true;
    fetchComments(article.id).then((list) => {
      if (active) setComments(list);
    });
    return () => {
      active = false;
    };
  }, [article.id]);

  const published = useMemo(
    () => allArticles.filter((a) => a.status === 'published'),
    [allArticles],
  );

  const currentIdx = published.findIndex((a) => a.id === article.id);
  const prevArticle = currentIdx > 0 ? published[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < published.length - 1 ? published[currentIdx + 1] : null;

  const related = useMemo(() => {
    const mySlugs = new Set(
      article.categorySlugs && article.categorySlugs.length > 0
        ? article.categorySlugs
        : [article.categorySlug],
    );
    return published
      .filter((a) => {
        if (a.id === article.id) return false;
        const otherSlugs =
          a.categorySlugs && a.categorySlugs.length > 0
            ? a.categorySlugs
            : [a.categorySlug];
        return otherSlugs.some((s) => mySlugs.has(s));
      })
      .slice(0, 4);
  }, [published, article]);

  const popular = useMemo(
    () =>
      [...published]
        .filter((a) => a.id !== article.id)
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 5),
    [published, article.id],
  );

  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const ytId = extractYouTubeId(article.videoUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    const clean = commentText.trim();
    if (!clean) return;
    setSubmitting(true);
    setCommentNote('');

    try {
      if (article.isFirestoreDoc) {
        const added = await postComment({
          articleId: article.id,
          authorUid: user.uid,
          authorName: user.displayName,
          body: clean,
        });
        setComments((prev) => [added, ...prev]);
      } else {
        setComments((prev) => [
          {
            id: `local-${Date.now()}`,
            articleId: article.id,
            authorUid: user.uid,
            authorName: user.displayName,
            body: clean,
            status: 'approved',
            createdAtLabel: 'Just now',
          },
          ...prev,
        ]);
      }
      setCommentText('');
      setCommentNote('तपाईंको प्रतिक्रिया प्रकाशित भयो।');
    } catch {
      setCommentNote('प्रतिक्रिया पोस्ट गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="portal-container py-6 sm:py-10">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="hover:text-[#141414] cursor-pointer"
        >
          गृहपृष्ठ
        </button>
        <span aria-hidden="true">/</span>
        <div className="inline-flex flex-wrap items-center gap-1.5">
          {(article.categorySlugs && article.categorySlugs.length > 0
            ? article.categorySlugs.map((slug, idx) => ({
                slug,
                name: article.categoryNamesNp?.[idx] || slug,
              }))
            : [{ slug: article.categorySlug, name: article.categoryNameNp }]
          ).map((cat, idx, arr) => (
            <span key={cat.slug} className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'category', slug: cat.slug })}
                className="text-[#c81e1e] font-medium hover:underline cursor-pointer"
              >
                {cat.name}
              </button>
              {idx < arr.length - 1 && <span aria-hidden="true" className="text-neutral-300">·</span>}
            </span>
          ))}
        </div>
        <span aria-hidden="true">/</span>
        <span className="truncate max-w-[260px] text-neutral-700">{article.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Reading Column */}
        <article className="lg:col-span-8">
          {article.kicker && (
            <div className="text-xs font-semibold text-[#c81e1e] mb-2">{article.kicker}</div>
          )}

          <h1 className="text-2xl sm:text-4xl font-bold text-[#141414] leading-[1.25] tracking-tight">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="mt-3 text-base sm:text-lg text-neutral-600 leading-relaxed">
              {article.subtitle}
            </p>
          )}

          {/* Author & Metadata Bar */}
          <div className="mt-6 pb-5 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'author', authorName: article.authorName })}
              className="flex items-center gap-3 text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral-200 shrink-0">
                <MediaImage
                  src={article.authorAvatar || article.imageUrl}
                  alt={article.authorName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="text-sm font-bold text-[#141414] group-hover:text-[#c81e1e] transition-colors">
                  {article.authorName}
                </div>
                <div className="text-xs text-neutral-500 flex items-center gap-2">
                  <span>{article.publishedDateNp}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Eye className="w-3 h-3" />
                    {formatNumber(article.views || 0)}
                  </span>
                </div>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'कपी भयो' : 'लिंक कपी'}</span>
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:bg-neutral-50 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>सेयर</span>
              </a>
            </div>
          </div>

          {/* Featured Image */}
          <figure className="my-6">
            <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-100">
              <MediaImage
                src={article.imageUrl}
                alt={article.title}
                loading="eager"
                objectPosition={article.imagePosition}
                className="w-full h-full object-cover"
              />
            </div>
            {article.imageCaption && (
              <figcaption className="mt-2 text-xs text-neutral-500">
                {article.imageCaption}
              </figcaption>
            )}
          </figure>

          {/* Rich Prose Body */}
          <div className="max-w-prose space-y-5 text-[17px] leading-[1.85] text-[#222222]">
            {paragraphs.map((para, idx) => (
              <div key={idx}>
                <p>{para}</p>
                {idx === 1 && (
                  <div className="my-7">
                    <AdBanner
                      ads={ads}
                      position="in_content"
                      variant="in_content"
                      defaultLabel="728 × 90"
                      onTrackClick={onTrackAdClick}
                      isAdmin={isAdmin}
                      onManageAd={onManageAd}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Embedded YouTube Video */}
          {ytId && (
            <div className="my-8">
              <h3 className="text-base font-bold text-[#141414] mb-3">सम्बन्धित भिडियो</h3>
              <div className="aspect-video w-full bg-black overflow-hidden">
                <iframe
                  title={article.title}
                  src={`https://www.youtube.com/embed/${ytId}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Optional Direct Audio Player */}
          {article.audioUrl && (
            <div className="my-6 p-4 bg-neutral-100 border border-neutral-200">
              <div className="text-xs font-semibold text-neutral-700 mb-2">अडियो समाचार</div>
              <audio controls src={article.audioUrl} className="w-full" />
            </div>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="mt-8 pt-5 border-t border-neutral-200 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
              <span className="font-semibold text-[#141414]">ट्यागहरू:</span>
              {article.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onNavigate({ view: 'search', query: tag })}
                  className="px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded transition-colors cursor-pointer"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {/* Previous / Next Article Navigation */}
          <div className="mt-8 pt-6 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prevArticle ? (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'article', articleId: prevArticle.id })}
                className="text-left p-4 border border-neutral-200 hover:border-neutral-400 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 text-xs text-neutral-500 mb-1">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  अघिल्लो समाचार
                </span>
                <div className="text-sm font-bold text-[#141414] line-clamp-2">
                  {prevArticle.title}
                </div>
              </button>
            ) : (
              <div />
            )}
            {nextArticle && (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'article', articleId: nextArticle.id })}
                className="text-right p-4 border border-neutral-200 hover:border-neutral-400 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 text-xs text-neutral-500 mb-1">
                  अर्को समाचार
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <div className="text-sm font-bold text-[#141414] line-clamp-2">
                  {nextArticle.title}
                </div>
              </button>
            )}
          </div>

          {/* Reader Comments */}
          <section className="mt-10 pt-8 border-t border-neutral-200">
            <h2 className="text-lg font-bold text-[#141414] flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-neutral-500" />
              <span>पाठक प्रतिक्रिया ({comments.length})</span>
            </h2>

            <form onSubmit={handleCommentSubmit} className="mb-6 space-y-3">
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  user
                    ? 'आफ्नो सभ्य प्रतिक्रिया लेख्नुहोस्...'
                    : 'प्रतिक्रिया लेख्न पहिले Google लगइन गर्नुहोस्।'
                }
                className="w-full border border-neutral-300 p-3 text-sm outline-none focus:border-[#141414]"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-neutral-500">{commentNote}</span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#141414] text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{user ? (submitting ? 'पठाउँदै...' : 'प्रतिक्रिया पठाउनुहोस्') : 'लगइन गरी लेख्नुहोस्'}</span>
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  अहिलेसम्म कुनै प्रतिक्रिया छैन। पहिलो प्रतिक्रिया दिनुहोस्।
                </p>
              ) : (
                comments.map((cmt) => (
                  <div key={cmt.id} className="p-4 bg-neutral-50 border border-neutral-200">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold text-[#141414]">{cmt.authorName}</span>
                      <span className="text-neutral-500">{cmt.createdAtLabel}</span>
                    </div>
                    <p className="text-sm text-neutral-800 leading-relaxed">{cmt.body}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </article>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-20">
          <AdBanner
            ads={ads}
            position="sidebar_360x480_science"
            variant="sidebar"
            defaultLabel="360 × 480"
            onTrackClick={onTrackAdClick}
            isAdmin={isAdmin}
            onManageAd={onManageAd}
          />

          <div>
            <h3 className="text-lg font-bold text-[#141414] pb-2 mb-4 border-b border-[#141414]">
              लोकप्रिय समाचार
            </h3>
            <div className="divide-y divide-neutral-200">
              {popular.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate({ view: 'article', articleId: item.id })}
                  className="w-full py-3 flex items-start gap-3 text-left group cursor-pointer"
                >
                  <span className="text-2xl font-masthead font-bold text-neutral-300 group-hover:text-[#c81e1e] transition-colors tabular-nums leading-none">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                      {item.title}
                    </h4>
                    <div className="mt-1 text-[11px] text-neutral-500 tabular-nums">
                      {item.categoryNameNp} · {formatNumber(item.views || 0)} views
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {related.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-[#141414] pb-2 mb-4 border-b border-neutral-300">
                सम्बन्धित समाचार
              </h3>
              <div className="space-y-4">
                {related.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate({ view: 'article', articleId: item.id })}
                    className="w-full flex gap-3 text-left group cursor-pointer"
                  >
                    <div className="w-24 aspect-[16/10] shrink-0 overflow-hidden bg-neutral-100">
                      <MediaImage src={item.imageUrl} alt={item.title} />
                    </div>
                    <h4 className="text-sm font-semibold text-[#141414] leading-snug group-hover:text-[#c81e1e] line-clamp-2">
                      {item.title}
                    </h4>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
