import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AdminDashboard } from './components/AdminDashboard';
import { ArchiveView } from './components/ArchiveView';
import { ArticleDetailView } from './components/ArticleDetailView';
import { CalendarPage } from './components/CalendarPage';
import { CultureWikiPage } from './components/CultureWikiPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GamesPage } from './components/GamesPage';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { LocalBodiesPage } from './components/LocalBodiesPage';
import {
  AudioPlayerDock,
  GalleryLightboxModal,
  VideoPlayerModal,
} from './components/MediaPlayerModals';
import { MultimediaHub } from './components/MultimediaHub';
import { NewsTicker } from './components/NewsTicker';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PolicyPageView } from './components/PolicyPageView';
import { UnicodeConverterPage } from './components/UnicodeConverterPage';
import { SEED_CULTURES } from './data/cultureWikiData';
import {
  SEED_ADS,
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_CATEGORIES,
  SEED_MEDIA,
  SEED_SETTINGS,
} from './data/seedData';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  googleProvider,
  testConnection,
} from './lib/firebase';
import {
  fetchCultures,
  fetchPortalSnapshot,
  syncUserProfile,
  trackAdClick,
} from './lib/portalService';
import type {
  ActiveRoute,
  AdPosition,
  Advertisement,
  Article,
  Author,
  Category,
  CultureEntry,
  MediaItem,
  SiteSettings,
  UserProfile,
} from './types/portal';

function PortalApp() {
  const [route, setRoute] = useState<ActiveRoute>({ view: 'home' });
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [articles, setArticles] = useState<Article[]>(SEED_ARTICLES);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [authors, setAuthors] = useState<Author[]>(SEED_AUTHORS);
  const [media, setMedia] = useState<MediaItem[]>(SEED_MEDIA);
  const [ads, setAds] = useState<Advertisement[]>(SEED_ADS);
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [cultures, setCultures] = useState<CultureEntry[]>(SEED_CULTURES);
  const [syncedFromCloud, setSyncedFromCloud] = useState(false);

  const [activeVideo, setActiveVideo] = useState<MediaItem | null>(null);
  const [activeGallery, setActiveGallery] = useState<MediaItem | null>(null);
  const [activeAudio, setActiveAudio] = useState<MediaItem | null>(null);
  const [targetAdPos, setTargetAdPos] = useState<AdPosition | null>(null);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return (
      user.email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL ||
      user.role === 'admin' ||
      user.role === 'super_admin' ||
      user.role === 'editor'
    );
  }, [user]);

  const loadPortalData = useCallback(async (adminFlag: boolean) => {
    const [snap, cultureList] = await Promise.all([
      fetchPortalSnapshot(adminFlag),
      fetchCultures().catch(() => SEED_CULTURES),
    ]);
    setArticles(snap.articles);
    setCategories(snap.categories);
    setAuthors(snap.authors);
    setMedia(snap.media);
    setAds(snap.ads);
    setSettings(snap.settings);
    setCultures(cultureList);
    setSyncedFromCloud(snap.syncedFromCloud);
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const profile = await syncUserProfile({
          uid: fbUser.uid,
          displayName: fbUser.displayName,
          email: fbUser.email,
          photoURL: fbUser.photoURL,
          emailVerified: fbUser.emailVerified,
        });
        setUser(profile);
      } else {
        setUser(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadPortalData(isAdmin);
  }, [authReady, isAdmin, loadPortalData]);

  const handleNavigate = (next: ActiveRoute) => {
    setRoute(next);
    if (next.view !== 'admin') setTargetAdPos(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Sign-in cancelled or failed:', error);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setRoute({ view: 'home' });
  };

  const handlePlayMedia = (item: MediaItem) => {
    if (item.kind === 'gallery') {
      setActiveGallery(item);
    } else if (item.kind === 'podcast' || item.kind === 'audio') {
      setActiveAudio(item);
    } else {
      setActiveVideo(item);
    }
  };

  const handleTrackAdClick = (ad: Advertisement) => {
    setAds((prev) =>
      prev.map((item) =>
        item.id === ad.id ? { ...item, clicks: (item.clicks || 0) + 1 } : item,
      ),
    );
    if (ad.isFirestoreDoc) {
      trackAdClick(ad.id);
    }
  };

  const handleManageAd = (pos: AdPosition) => {
    setTargetAdPos(pos);
    setRoute({ view: 'admin' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeArticle =
    route.view === 'article'
      ? articles.find((a) => a.id === route.articleId) || articles[0]
      : null;

  const videoPlaylist = useMemo(
    () => media.filter((m) => m.kind === 'video' || m.kind === 'short' || m.kind === 'playlist'),
    [media],
  );

  return (
    <div className={`min-h-screen flex flex-col bg-white text-[#141414] ${activeAudio ? 'pb-20' : ''}`}>
      <Header
        settings={settings}
        categories={categories}
        articles={articles}
        route={route}
        user={user}
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <NewsTicker articles={articles} onNavigate={handleNavigate} />

      <div className="flex-1">
        {route.view === 'home' && (
          <HomePage
            articles={articles}
            media={media}
            ads={ads}
            isAdmin={isAdmin}
            onNavigate={handleNavigate}
            onPlayMedia={handlePlayMedia}
            onTrackAdClick={handleTrackAdClick}
            onManageAd={handleManageAd}
          />
        )}

        {route.view === 'article' && activeArticle && (
          <ArticleDetailView
            article={activeArticle}
            allArticles={articles}
            ads={ads}
            user={user}
            isAdmin={isAdmin}
            onNavigate={handleNavigate}
            onTrackAdClick={handleTrackAdClick}
            onManageAd={handleManageAd}
            onSignIn={handleSignIn}
          />
        )}

        {route.view === 'category' && (
          <ArchiveView
            mode="category"
            value={route.slug}
            articles={articles}
            categories={categories}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'search' && (
          <ArchiveView
            mode="search"
            value={route.query}
            articles={articles}
            categories={categories}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'author' && (
          <ArchiveView
            mode="author"
            value={route.authorName}
            articles={articles}
            categories={categories}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'multimedia' && (
          <MultimediaHub
            media={media}
            initialTab={route.tab}
            onPlayMedia={handlePlayMedia}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'policy' && (
          <PolicyPageView
            slug={route.slug}
            settings={settings}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'local' && (
          <LocalBodiesPage onNavigate={handleNavigate} />
        )}

        {route.view === 'culture_wiki' && (
          <CultureWikiPage
            cultures={cultures}
            user={user}
            isAdmin={isAdmin}
            onRefresh={() => loadPortalData(isAdmin)}
            onNavigate={handleNavigate}
            onSignIn={handleSignIn}
          />
        )}

        {route.view === 'unicode' && (
          <UnicodeConverterPage onNavigate={handleNavigate} />
        )}

        {route.view === 'calendar' && (
          <CalendarPage
            user={user}
            onNavigate={handleNavigate}
            onSignIn={handleSignIn}
          />
        )}

        {route.view === 'games' && (
          <GamesPage initialGame={route.game} onNavigate={handleNavigate} />
        )}

        {route.view === 'admin' && (
          <AdminDashboard
            user={user}
            isAdmin={isAdmin}
            initialAdPosition={targetAdPos}
            articles={articles}
            categories={categories}
            authors={authors}
            media={media}
            ads={ads}
            settings={settings}
            cultures={cultures}
            syncedFromCloud={syncedFromCloud}
            onRefresh={() => loadPortalData(isAdmin)}
            onNavigate={handleNavigate}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
          />
        )}
      </div>

      <Footer settings={settings} onNavigate={handleNavigate} />

      {/* Interactive Modals & Persistent Audio Player */}
      {activeVideo && (
        <VideoPlayerModal
          item={activeVideo}
          playlist={videoPlaylist}
          onSelect={(item) => setActiveVideo(item)}
          onClose={() => setActiveVideo(null)}
        />
      )}

      {activeGallery && (
        <GalleryLightboxModal
          item={activeGallery}
          onClose={() => setActiveGallery(null)}
        />
      )}

      {activeAudio && (
        <AudioPlayerDock
          item={activeAudio}
          onClose={() => setActiveAudio(null)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalApp />
    </ErrorBoundary>
  );
}
