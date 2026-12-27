import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { NEPAL_PROVINCES } from '../data/nepalLocalBodies';
import type {
  ActiveRoute,
  AdPosition,
  Advertisement,
  Article,
  MediaItem,
  ProvinceSlug,
} from '../types/portal';
import { AdBanner } from './AdBanner';
import { MediaImage } from './MediaImage';

interface HomePageProps {
  articles: Article[];
  media: MediaItem[];
  ads: Advertisement[];
  isAdmin: boolean;
  onNavigate: (route: ActiveRoute) => void;
  onPlayMedia: (item: MediaItem) => void;
  onTrackAdClick: (ad: Advertisement) => void;
  onManageAd?: (position: AdPosition) => void;
}

function SectionHeading({
  title,
  onMore,
  controls,
}: {
  title: string;
  onMore?: () => void;
  controls?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-5 border-b border-[#e5e5e5] pb-2.5">
      <h2 className="text-xl sm:text-2xl font-bold text-[#141414]">{title}</h2>
      {controls ? (
        controls
      ) : onMore ? (
        <button
          type="button"
          onClick={onMore}
          className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-black transition-colors cursor-pointer"
          aria-label={`${title} थप समाचार`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      ) : null}
    </div>
  );
}

function ThreeColumnCategoryBlock({
  title,
  slug,
  items,
  ads,
  adPosition,
  isAdmin,
  onNavigate,
  onTrackAdClick,
  onManageAd,
}: {
  title: string;
  slug: string;
  items: Article[];
  ads: Advertisement[];
  adPosition: AdPosition;
  isAdmin: boolean;
  onNavigate: (route: ActiveRoute) => void;
  onTrackAdClick: (ad: Advertisement) => void;
  onManageAd?: (position: AdPosition) => void;
}) {
  const lead = items[0];
  const sideList = items.slice(1, 4);

  if (!lead) return null;

  return (
    <section className="portal-container">
      <SectionHeading title={title} onMore={() => onNavigate({ view: 'category', slug })} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lead large card */}
        <article
          onClick={() => onNavigate({ view: 'article', articleId: lead.id })}
          className="lg:col-span-5 group cursor-pointer"
        >
          <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 mb-3">
            <MediaImage
              src={lead.imageUrl}
              alt={lead.title}
              objectPosition={lead.imagePosition}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
            {lead.title}
          </h3>
          <p className="mt-1.5 text-xs text-neutral-500">{lead.publishedDateNp}</p>
        </article>

        {/* Middle stacked horizontal items */}
        <div className="lg:col-span-4 flex flex-col divide-y divide-neutral-200">
          {sideList.map((article) => (
            <article
              key={article.id}
              onClick={() => onNavigate({ view: 'article', articleId: article.id })}
              className="group flex gap-3.5 py-4 first:pt-0 cursor-pointer"
            >
              <div className="w-[125px] sm:w-[140px] aspect-[16/10] shrink-0 overflow-hidden bg-neutral-100">
                <MediaImage
                  src={article.imageUrl}
                  alt={article.title}
                  objectPosition={article.imagePosition}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors line-clamp-3">
                  {article.title}
                </h4>
              </div>
            </article>
          ))}
        </div>

        {/* Right 360x480 Ad Slot */}
        <div className="lg:col-span-3">
          <AdBanner
            ads={ads}
            position={adPosition}
            variant="sidebar"
            defaultLabel="360 × 480"
            onTrackClick={onTrackAdClick}
            isAdmin={isAdmin}
            onManageAd={onManageAd}
          />
        </div>
      </div>
    </section>
  );
}

export function HomePage({
  articles,
  media,
  ads,
  isAdmin,
  onNavigate,
  onPlayMedia,
  onTrackAdClick,
  onManageAd,
}: HomePageProps) {
  const [heroShortIdx, setHeroShortIdx] = useState(0);
  const [shortsOffset, setShortsOffset] = useState(0);
  const [podcastIdx, setPodcastIdx] = useState(0);
  const [activeProvince, setActiveProvince] = useState<ProvinceSlug>('koshi');

  const published = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles],
  );

  const heroArticle = useMemo(
    () => published.find((a) => a.sectionPlacement === 'hero') || published[0],
    [published],
  );
  const bannerArticle = useMemo(
    () => published.find((a) => a.sectionPlacement === 'featured_banner') || published[1],
    [published],
  );
  const newsLead = useMemo(
    () => published.find((a) => a.sectionPlacement === 'news_lead') || published[2],
    [published],
  );
  const newsListAll = useMemo(
    () => published.filter((a) => a.sectionPlacement === 'news_list'),
    [published],
  );
  const newsUnderLead = newsListAll.slice(0, 2);
  const newsRightColumn = newsListAll.slice(2, 7);

  const scienceItems = useMemo(
    () => published.filter((a) => a.sectionPlacement === 'science'),
    [published],
  );
  const cultureItems = useMemo(
    () => published.filter((a) => a.sectionPlacement === 'culture'),
    [published],
  );
  const sportsSide = useMemo(
    () => published.filter((a) => a.sectionPlacement === 'sports_side').slice(0, 2),
    [published],
  );
  const sportsMain = useMemo(
    () => published.find((a) => a.sectionPlacement === 'sports_main'),
    [published],
  );
  const interviews = useMemo(
    () => published.filter((a) => a.sectionPlacement === 'interview').slice(0, 3),
    [published],
  );
  const worldItems = useMemo(
    () => published.filter((a) => a.sectionPlacement === 'world'),
    [published],
  );
  const provinceItems = useMemo(
    () => published.filter((a) => a.province === activeProvince),
    [published, activeProvince],
  );
  const activeProvMeta = NEPAL_PROVINCES.find((p) => p.slug === activeProvince);

  // Media lists
  const heroShorts = useMemo(
    () => media.filter((m) => m.groupKey === 'hero_short'),
    [media],
  );
  const podcasts = useMemo(() => media.filter((m) => m.kind === 'podcast'), [media]);
  const shortsBand = useMemo(
    () => media.filter((m) => m.groupKey === 'shorts'),
    [media],
  );
  const playlistBand = useMemo(
    () => media.filter((m) => m.groupKey === 'playlist').slice(0, 4),
    [media],
  );

  const multimediaGroups = useMemo(() => {
    const keys: { key: string; label: string }[] = [
      { key: 'khula_bahas', label: 'खुला बहस' },
      { key: 'samaj_darpan', label: 'समाज दर्पण' },
      { key: 'bichar_manch', label: 'विचार मञ्च' },
      { key: 'nepal_samvad', label: 'नेपाल संवाद' },
    ];
    return keys.map((g) => ({
      ...g,
      items: media.filter((m) => m.groupKey === g.key),
    }));
  }, [media]);

  const activeHeroShort = heroShorts[heroShortIdx % Math.max(1, heroShorts.length)];

  return (
    <main className="space-y-10 sm:space-y-12 pt-5 sm:pt-7">
      {/* 1. HERO BREAKING NEWS SECTION */}
      {heroArticle && (
        <section className="portal-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Main Large Hero Story Card */}
            <article
              onClick={() => onNavigate({ view: 'article', articleId: heroArticle.id })}
              className="lg:col-span-9 relative overflow-hidden bg-[#141414] min-h-[380px] sm:min-h-[480px] lg:min-h-[540px] flex flex-col justify-end group cursor-pointer"
            >
              <MediaImage
                src={heroArticle.imageUrl}
                alt={heroArticle.title}
                loading="eager"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />

              {/* Center YouTube Play Button */}
              {heroArticle.videoUrl && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="w-16 h-11 rounded-xl bg-[#e62117] text-white flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform">
                    <Play className="w-6 h-6 fill-white ml-0.5" />
                  </span>
                </div>
              )}

              {/* Bottom Overlaid Editorial Headline */}
              <div className="relative z-10 p-6 sm:p-10 text-center flex flex-col items-center">
                {heroArticle.kicker && (
                  <span className="mb-3 inline-block bg-[#9a3412] text-white text-xs font-semibold px-3 py-1">
                    {heroArticle.kicker}
                  </span>
                )}
                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.2] max-w-3xl">
                  {heroArticle.title}
                </h1>
                <div className="mt-4 flex items-center justify-center gap-2.5 text-xs sm:text-sm text-neutral-200">
                  <span className="font-medium text-white">{heroArticle.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{heroArticle.publishedDateNp}</span>
                </div>
              </div>
            </article>

            {/* Right Vertical Video Short Card */}
            {activeHeroShort && (
              <div className="lg:col-span-3 flex flex-col">
                <div
                  onClick={() => onPlayMedia(activeHeroShort)}
                  className="relative flex-1 min-h-[380px] lg:min-h-0 overflow-hidden bg-[#1a1a1a] group cursor-pointer"
                >
                  <MediaImage
                    src={activeHeroShort.thumbnailUrl}
                    alt={activeHeroShort.title}
                    loading="eager"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <h3 className="text-sm sm:text-base font-bold leading-snug mb-3">
                      {activeHeroShort.title}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/95">
                      <span className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center">
                        <Play className="w-3 h-3 fill-black ml-0.5" />
                      </span>
                      <span>Watch Video</span>
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroShortIdx((i) => (i - 1 + heroShorts.length) % heroShorts.length)
                    }
                    className="w-7 h-7 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                    aria-label="अघिल्लो भिडियो"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroShortIdx((i) => (i + 1) % heroShorts.length)}
                    className="w-7 h-7 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                    aria-label="अर्को भिडियो"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. AD BANNER A */}
      <div className="portal-container">
        <AdBanner
          ads={ads}
          position="banner_1320x100_a"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
      </div>

      {/* 3. SECONDARY FULL-WIDTH FEATURED BANNER STORY */}
      {bannerArticle && (
        <section className="portal-container">
          <article
            onClick={() => onNavigate({ view: 'article', articleId: bannerArticle.id })}
            className="relative overflow-hidden bg-[#141414] min-h-[320px] sm:min-h-[440px] flex flex-col justify-end group cursor-pointer"
          >
            <MediaImage
              src={bannerArticle.imageUrl}
              alt={bannerArticle.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="relative z-10 p-6 sm:p-10 text-center flex flex-col items-center">
              {bannerArticle.kicker && (
                <span className="mb-3 inline-block bg-[#1e40af] text-white text-xs font-semibold px-3 py-1">
                  {bannerArticle.kicker}
                </span>
              )}
              <h2 className="text-2xl sm:text-4xl font-bold text-white leading-tight max-w-3xl">
                {bannerArticle.title}
              </h2>
              <div className="mt-3 flex items-center gap-2 text-xs sm:text-sm text-neutral-200">
                <span className="font-medium text-white">{bannerArticle.authorName}</span>
                <span aria-hidden="true">·</span>
                <span>{bannerArticle.publishedDateNp}</span>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* 4. AD BANNER B */}
      <div className="portal-container">
        <AdBanner
          ads={ads}
          position="banner_1320x100_b"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
      </div>

      {/* 5. MAIN NEWS SECTION (समाचार) + PODCAST SIDEBAR (पोडकास्ट) */}
      <section className="portal-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 9 cols: समाचार */}
          <div className="lg:col-span-9">
            <SectionHeading
              title="समाचार"
              onMore={() => onNavigate({ view: 'category', slug: 'news' })}
            />
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Lead story + 2 horizontal cards */}
              <div className="md:col-span-7 space-y-5">
                {newsLead && (
                  <article
                    onClick={() => onNavigate({ view: 'article', articleId: newsLead.id })}
                    className="group cursor-pointer pb-4 border-b border-neutral-200"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 mb-3">
                      <MediaImage
                        src={newsLead.imageUrl}
                        alt={newsLead.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    {newsLead.kicker && (
                      <span className="inline-block text-[11px] font-semibold text-[#9a3412] mb-1">
                        {newsLead.kicker}
                      </span>
                    )}
                    <h3 className="text-xl sm:text-2xl font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                      {newsLead.title}
                    </h3>
                    <p className="mt-2 text-xs text-neutral-500">{newsLead.publishedDateNp}</p>
                  </article>
                )}

                <div className="divide-y divide-neutral-200">
                  {newsUnderLead.map((article) => (
                    <article
                      key={article.id}
                      onClick={() => onNavigate({ view: 'article', articleId: article.id })}
                      className="group flex gap-4 py-4 first:pt-0 cursor-pointer"
                    >
                      <div className="w-[120px] sm:w-[140px] aspect-[16/10] shrink-0 overflow-hidden bg-neutral-100">
                        <MediaImage
                          src={article.imageUrl}
                          alt={article.title}
                          objectPosition={article.imagePosition}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-medium text-neutral-500">
                          {article.categoryNameNp}
                        </span>
                        <h4 className="text-sm sm:text-[15px] font-bold text-[#141414] leading-snug mt-0.5 group-hover:text-[#c81e1e] transition-colors">
                          {article.title}
                        </h4>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Right 5 compact news rows */}
              <div className="md:col-span-5 divide-y divide-neutral-200">
                {newsRightColumn.map((article) => (
                  <article
                    key={article.id}
                    onClick={() => onNavigate({ view: 'article', articleId: article.id })}
                    className="group flex gap-3.5 py-3.5 first:pt-0 cursor-pointer"
                  >
                    <div className="w-[96px] sm:w-[110px] aspect-[4/3] shrink-0 overflow-hidden bg-neutral-100">
                      <MediaImage
                        src={article.imageUrl}
                        alt={article.title}
                        objectPosition={article.imagePosition}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-[#595959] mb-1">
                        {article.categoryNameNp}
                      </div>
                      <h4 className="text-sm font-semibold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors line-clamp-3">
                        {article.title}
                      </h4>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Right 3 cols: पोडकास्ट */}
          <aside className="lg:col-span-3">
            <SectionHeading
              title="पोडकास्ट"
              controls={
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPodcastIdx((i) => (i - 1 + podcasts.length) % Math.max(1, podcasts.length))
                    }
                    className="w-7 h-7 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                    aria-label="अघिल्लो पोडकास्ट"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPodcastIdx((i) => (i + 1) % Math.max(1, podcasts.length))
                    }
                    className="w-7 h-7 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                    aria-label="अर्को पोडकास्ट"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            />
            <div className="space-y-5">
              {podcasts.slice(0, 3).map((pod, idx) => (
                <article
                  key={pod.id}
                  onClick={() => onPlayMedia(pod)}
                  className={`group cursor-pointer pb-4 border-b border-neutral-200 last:border-b-0 ${
                    idx === podcastIdx % Math.max(1, podcasts.length) ? 'opacity-100' : 'opacity-95'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1a1a1a] mb-2.5">
                    <MediaImage
                      src={pod.thumbnailUrl}
                      alt={pod.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                      <span className="w-11 h-8 rounded-lg bg-[#e62117] text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                    {pod.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                    <Play className="w-3 h-3 fill-neutral-700" />
                    <span>Listen · {pod.duration || '20:00'}</span>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* 5B. INTERACTIVE PROVINCE NEWS SECTION (प्रदेश समाचार — ७ प्रदेश) */}
      <section className="portal-container">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 border-b border-[#e5e5e5] pb-3">
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-[#141414]">प्रदेश</h2>
            <span className="text-xs text-neutral-500">
              {activeProvMeta?.nameNp} · राजधानी: {activeProvMeta?.capitalNp}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {NEPAL_PROVINCES.map((prov) => (
              <button
                key={prov.slug}
                type="button"
                onClick={() => setActiveProvince(prov.slug)}
                className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  activeProvince === prov.slug
                    ? 'bg-[#c81e1e] text-white border-[#c81e1e]'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {prov.nameNp.replace(' प्रदेश', '')}
              </button>
            ))}
          </div>
        </div>

        {provinceItems.length === 0 ? (
          <div className="py-10 text-center bg-neutral-50 border border-neutral-200 text-sm text-neutral-600">
            यस प्रदेशमा हाल समाचार उपलब्ध छैन।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {provinceItems[0] && (
              <article
                onClick={() => onNavigate({ view: 'article', articleId: provinceItems[0].id })}
                className="md:col-span-6 group cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 mb-3">
                  <MediaImage
                    src={provinceItems[0].imageUrl}
                    alt={provinceItems[0].title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="text-xs text-[#c81e1e] font-semibold mb-1">
                  {activeProvMeta?.nameNp} · {provinceItems[0].publishedDateNp}
                </div>
                <h3 className="text-xl font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                  {provinceItems[0].title}
                </h3>
                <p className="mt-2 text-sm text-neutral-600 line-clamp-2">
                  {provinceItems[0].excerpt}
                </p>
              </article>
            )}
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
              {provinceItems.slice(1).map((item) => (
                <article
                  key={item.id}
                  onClick={() => onNavigate({ view: 'article', articleId: item.id })}
                  className="group cursor-pointer border-b border-neutral-200 pb-4"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 mb-2.5">
                    <MediaImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="text-[11px] text-neutral-500 mb-1">
                    {item.publishedDateNp}
                  </div>
                  <h4 className="text-sm font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                    {item.title}
                  </h4>
                </article>
              ))}
              <button
                type="button"
                onClick={() => onNavigate({ view: 'local' })}
                className="p-4 border border-dashed border-neutral-300 hover:border-[#141414] bg-neutral-50 text-left flex flex-col justify-center gap-1 transition-colors cursor-pointer"
              >
                <span className="text-xs font-semibold text-[#c81e1e]">स्थानीय तह निर्देशिका</span>
                <span className="text-sm font-bold text-[#141414]">
                  {activeProvMeta?.nameNp} का {activeProvMeta?.districtsCount} जिल्ला र {activeProvMeta?.palikasCount} पालिका हेर्नुहोस् →
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 6. DARK MULTIMEDIA SECTION (मल्टिमिडिया) */}
      <section className="w-full bg-[#1a1a1a] text-white py-12 sm:py-16">
        <div className="portal-container">
          <div className="text-center pb-5 mb-8 border-b border-neutral-700">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-wide text-white">
              मल्टिमिडिया
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-12">
            {multimediaGroups.map((group) => {
              const lead = group.items[0];
              const subs = group.items.slice(1, 3);
              if (!lead) return null;

              return (
                <div key={group.key} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'multimedia', tab: 'video' })}
                      className="inline-flex items-center gap-2 text-lg font-bold text-white hover:text-neutral-200 cursor-pointer"
                    >
                      <span>{group.label}</span>
                      <ChevronRight className="w-4 h-4 text-neutral-400" />
                    </button>
                  </div>

                  {/* Lead multimedia card with white bottom panel */}
                  <article
                    onClick={() => onPlayMedia(lead)}
                    className="group bg-white text-[#141414] overflow-hidden cursor-pointer"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-900">
                      <MediaImage
                        src={lead.thumbnailUrl}
                        alt={lead.title}
                        dark
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4 sm:p-5">
                      <div className="text-[11px] text-neutral-500 mb-1">
                        {lead.publishedDateNp}
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                        {lead.title}
                      </h3>
                      <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                        <Play className="w-3 h-3 fill-[#141414]" />
                        <span>Watch Video</span>
                      </div>
                    </div>
                  </article>

                  {/* 2 Smaller white-bottom cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {subs.map((item) => (
                      <article
                        key={item.id}
                        onClick={() => onPlayMedia(item)}
                        className="group bg-white text-[#141414] overflow-hidden cursor-pointer flex flex-col"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                          <MediaImage
                            src={item.thumbnailUrl}
                            alt={item.title}
                            dark
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="p-3.5 flex flex-col flex-1">
                          <div className="text-[10px] text-neutral-500 mb-1">
                            {item.publishedDateNp}
                          </div>
                          <h4 className="text-sm font-bold text-[#141414] leading-snug line-clamp-2 group-hover:text-[#c81e1e] transition-colors">
                            {item.title}
                          </h4>
                          <div className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                            <Play className="w-3 h-3 fill-[#141414]" />
                            <span>{item.kind === 'audio' ? 'Listen Audio' : 'Watch Video'}</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. AD BANNER C */}
      <div className="portal-container">
        <AdBanner
          ads={ads}
          position="banner_1320x100_c"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
      </div>

      {/* 8. SCIENCE & TECH (विज्ञान प्रविधि) */}
      <ThreeColumnCategoryBlock
        title="विज्ञान प्रविधि"
        slug="tech"
        items={scienceItems}
        ads={ads}
        adPosition="sidebar_360x480_science"
        isAdmin={isAdmin}
        onNavigate={onNavigate}
        onTrackAdClick={onTrackAdClick}
        onManageAd={onManageAd}
      />

      {/* 9. AD BANNER D */}
      <div className="portal-container">
        <AdBanner
          ads={ads}
          position="banner_1320x100_d"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
      </div>

      {/* 10. DARK SHORTS SECTION (शर्ट्स) */}
      {shortsBand.length > 0 && (
        <section className="w-full bg-[#1a1a1a] text-white py-12">
          <div className="portal-container">
            <div className="text-center pb-4 mb-7 border-b border-neutral-700">
              <h2 className="text-2xl font-bold text-white">शर्ट्स</h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {shortsBand.map((item, idx) => {
                const orderedItem = shortsBand[(idx + shortsOffset) % shortsBand.length];
                return (
                  <article
                    key={`${orderedItem.id}-${idx}`}
                    onClick={() => onPlayMedia(orderedItem)}
                    className="group relative aspect-[9/14] overflow-hidden bg-neutral-900 border border-neutral-700 p-1.5 cursor-pointer"
                  >
                    <div className="relative w-full h-full overflow-hidden">
                      <MediaImage
                        src={orderedItem.thumbnailUrl}
                        alt={orderedItem.title}
                        dark
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-3.5 text-center">
                        <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">
                          {orderedItem.title}
                        </h3>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setShortsOffset((i) => (i - 1 + shortsBand.length) % shortsBand.length)
                }
                className="w-8 h-8 rounded-full bg-white/90 text-black hover:bg-white flex items-center justify-center cursor-pointer"
                aria-label="अघिल्लो शर्ट्स"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShortsOffset((i) => (i + 1) % shortsBand.length)}
                className="w-8 h-8 rounded-full bg-white/90 text-black hover:bg-white flex items-center justify-center cursor-pointer"
                aria-label="अर्को शर्ट्स"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 11. AD BANNER E */}
      <div className="portal-container">
        <AdBanner
          ads={ads}
          position="banner_1320x100_e"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
      </div>

      {/* 12. CULTURE (संस्कृति) */}
      <ThreeColumnCategoryBlock
        title="संस्कृति"
        slug="culture"
        items={cultureItems}
        ads={ads}
        adPosition="sidebar_360x480_culture"
        isAdmin={isAdmin}
        onNavigate={onNavigate}
        onTrackAdClick={onTrackAdClick}
        onManageAd={onManageAd}
      />

      {/* 13. AD BANNER F */}
      <div className="portal-container">
        <AdBanner
          ads={ads}
          position="banner_1320x100_f"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
      </div>

      {/* 14. SPORTS (खेलकुद) */}
      <section className="portal-container">
        <SectionHeading
          title="खेलकुद"
          onMore={() => onNavigate({ view: 'category', slug: 'sports' })}
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 2 stacked small stories */}
          <div className="lg:col-span-3 space-y-5">
            {sportsSide.map((article) => (
              <article
                key={article.id}
                onClick={() => onNavigate({ view: 'article', articleId: article.id })}
                className="group cursor-pointer pb-4 border-b border-neutral-200 last:border-b-0"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 mb-2.5">
                  <MediaImage
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="text-sm font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                  {article.title}
                </h3>
              </article>
            ))}
          </div>

          {/* Center featured sports card */}
          {sportsMain && (
            <article
              onClick={() => onNavigate({ view: 'article', articleId: sportsMain.id })}
              className="lg:col-span-5 group cursor-pointer"
            >
              <div className="aspect-[16/11] w-full overflow-hidden bg-neutral-100 mb-4">
                <MediaImage
                  src={sportsMain.imageUrl}
                  alt={sportsMain.title}
                  objectPosition={sportsMain.imagePosition}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                {sportsMain.title}
              </h3>
              <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed line-clamp-3">
                {sportsMain.excerpt}
              </p>
              <p className="mt-2 text-xs text-neutral-500">{sportsMain.publishedDateNp}</p>
            </article>
          )}

          {/* Right stacked 400x410 ads */}
          <div className="lg:col-span-4 space-y-5">
            <AdBanner
              ads={ads}
              position="square_400x410_sports_1"
              variant="square"
              defaultLabel="400 × 410"
              onTrackClick={onTrackAdClick}
              isAdmin={isAdmin}
              onManageAd={onManageAd}
            />
            <AdBanner
              ads={ads}
              position="square_400x410_sports_2"
              variant="square"
              defaultLabel="400 × 410"
              onTrackClick={onTrackAdClick}
              isAdmin={isAdmin}
              onManageAd={onManageAd}
            />
          </div>
        </div>
      </section>

      {/* 15. INTERVIEWS (अन्तर्वार्ता) */}
      <section className="portal-container">
        <SectionHeading
          title="अन्तर्वार्ता"
          onMore={() => onNavigate({ view: 'category', slug: 'interview' })}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {interviews.map((article) => (
            <article
              key={article.id}
              onClick={() => onNavigate({ view: 'article', articleId: article.id })}
              className="group cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 mb-3">
                <MediaImage
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="text-base font-bold text-[#141414] leading-snug group-hover:text-[#c81e1e] transition-colors">
                {article.title}
              </h3>
            </article>
          ))}
        </div>
      </section>

      {/* 16. DARK PLAYLIST SECTION (प्लेलिस्ट) */}
      {playlistBand.length > 0 && (
        <section className="w-full bg-[#1a1a1a] text-white py-12">
          <div className="portal-container">
            <div className="text-center pb-4 mb-7 border-b border-neutral-700">
              <h2 className="text-2xl font-bold text-white">प्लेलिस्ट</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {playlistBand.map((item) => (
                <article
                  key={item.id}
                  onClick={() => onPlayMedia(item)}
                  className="group bg-white text-[#141414] overflow-hidden cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                    <MediaImage
                      src={item.thumbnailUrl}
                      alt={item.title}
                      dark
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <div className="text-[11px] text-neutral-500 mb-1">
                      {item.publishedDateNp}
                    </div>
                    <h3 className="text-sm font-bold text-[#141414] leading-snug line-clamp-2 group-hover:text-[#c81e1e] transition-colors">
                      {item.title}
                    </h3>
                    <div className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                      <Play className="w-3 h-3 fill-[#141414]" />
                      <span>Watch Video</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 17. DOUBLE AD BANNERS (G & H) */}
      <div className="portal-container space-y-5">
        <AdBanner
          ads={ads}
          position="banner_1320x100_g"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
        <AdBanner
          ads={ads}
          position="banner_1320x100_h"
          variant="horizontal"
          defaultLabel="1320 × 100"
          onTrackClick={onTrackAdClick}
          isAdmin={isAdmin}
          onManageAd={onManageAd}
        />
      </div>

      {/* 18. WORLD (विश्व) */}
      <ThreeColumnCategoryBlock
        title="विश्व"
        slug="world"
        items={worldItems}
        ads={ads}
        adPosition="sidebar_360x480_world"
        isAdmin={isAdmin}
        onNavigate={onNavigate}
        onTrackAdClick={onTrackAdClick}
        onManageAd={onManageAd}
      />
    </main>
  );
}
