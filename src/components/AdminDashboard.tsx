import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Edit3,
  FileText,
  Film,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Plus,
  Settings as SettingsIcon,
  Trash2,
  Upload,
  Users,
  Mail,
} from 'lucide-react';
import { auth } from '../lib/firebase';
import {
  IMG_GLACIER,
  IMG_KATHMANDU,
  IMG_KHUMBU,
  IMG_MUSTANG,
  IMG_OCEAN,
  IMG_PARK_WALK,
} from '../data/seedData';
import { formatNumber, getBilingualDateTime, slugify } from '../lib/nepaliDate';
import {
  fetchSubscribers,
  removeAd,
  removeArticle,
  removeAuthor,
  removeCategory,
  removeMediaItem,
  saveAd,
  saveArticle,
  saveAuthor,
  saveCategory,
  saveMediaItem,
  saveSiteSettings,
  seedAllToFirestore,
} from '../lib/portalService';
import { getAdStatus } from './AdBanner';
import { SEED_CULTURES } from '../data/cultureWikiData';
import { buildMysqlDumpSql, downloadSqlFile } from '../lib/mysqlExport';
import type {
  ActiveRoute,
  AdPosition,
  Advertisement,
  Article,
  Author,
  Category,
  CultureEntry,
  MediaItem,
  MediaKind,
  ProvinceSlug,
  SectionPlacement,
  SiteSettings,
  SubscriberItem,
  UserProfile,
} from '../types/portal';

type AdminTab =
  | 'overview'
  | 'articles'
  | 'categories'
  | 'authors'
  | 'media'
  | 'ads'
  | 'subscribers'
  | 'settings';

const IMAGE_PRESETS = [
  { label: 'मुस्ताङ', url: IMG_MUSTANG },
  { label: 'काठमाडौं', url: IMG_KATHMANDU },
  { label: 'खुम्बु हिमाल', url: IMG_KHUMBU },
  { label: 'तातोपानी हिमपात', url: IMG_GLACIER },
  { label: 'सहरी मार्ग', url: IMG_PARK_WALK },
  { label: 'समुद्र क्षितिज', url: IMG_OCEAN },
];

const PLACEMENT_OPTIONS: { value: SectionPlacement; label: string }[] = [
  { value: 'hero', label: 'Hero मुख्य समाचार' },
  { value: 'featured_banner', label: 'Featured पूर्ण ब्यानर' },
  { value: 'news_lead', label: 'समाचार Lead कार्ड' },
  { value: 'news_list', label: 'समाचार सूची' },
  { value: 'province', label: 'प्रदेश समाचार' },
  { value: 'science', label: 'विज्ञान प्रविधि' },
  { value: 'culture', label: 'संस्कृति' },
  { value: 'sports_side', label: 'खेलकुद साइड कार्ड' },
  { value: 'sports_main', label: 'खेलकुद मुख्य कार्ड' },
  { value: 'interview', label: 'अन्तर्वार्ता' },
  { value: 'world', label: 'विश्व' },
  { value: 'general', label: 'सामान्य' },
];

const PROVINCE_OPTIONS: { value: ProvinceSlug | ''; label: string }[] = [
  { value: '', label: 'कुनै प्रदेश होइन' },
  { value: 'koshi', label: 'कोशी प्रदेश' },
  { value: 'madhesh', label: 'मधेश प्रदेश' },
  { value: 'bagmati', label: 'बागमती प्रदेश' },
  { value: 'gandaki', label: 'गण्डकी प्रदेश' },
  { value: 'lumbini', label: 'लुम्बिनी प्रदेश' },
  { value: 'karnali', label: 'कर्णाली प्रदेश' },
  { value: 'sudurpashchim', label: 'सुदूरपश्चिम प्रदेश' },
];

interface AdminDashboardProps {
  user: UserProfile | null;
  isAdmin: boolean;
  initialAdPosition?: AdPosition | null;
  articles: Article[];
  categories: Category[];
  authors: Author[];
  media: MediaItem[];
  ads: Advertisement[];
  settings: SiteSettings;
  cultures?: CultureEntry[];
  syncedFromCloud: boolean;
  onRefresh: () => Promise<void>;
  onNavigate: (route: ActiveRoute) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AdminDashboard({
  user,
  isAdmin,
  initialAdPosition,
  articles,
  categories,
  authors,
  media,
  ads,
  settings,
  cultures = SEED_CULTURES,
  syncedFromCloud,
  onRefresh,
  onNavigate,
  onSignIn,
  onSignOut,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>(initialAdPosition ? 'ads' : 'overview');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);

  // Article editor state
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [creatingArticle, setCreatingArticle] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const uploadImageFile = async (file: File): Promise<string | null> => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setToast('JPG, PNG, WebP वा GIF तस्बिर मात्र अपलोड गर्न मिल्छ।');
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      setToast('तस्बिरको साइज 5 MB भन्दा कम हुनुपर्छ।');
      return null;
    }
    setUploadingImage(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) {
        setToast('तस्बिर अपलोड गर्न कृपया पहिले Admin खाताबाट लगइन गर्नुहोस्।');
        return null;
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('File read failed'));
        reader.readAsDataURL(file);
      });
      const resp = await fetch('/api/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!resp.ok || !payload.url) {
        setToast(payload.error || 'तस्बिर अपलोड गर्न सकिएन।');
        return null;
      }
      setToast('तस्बिर सफलतापूर्वक अपलोड भयो!');
      return payload.url;
    } catch {
      setToast('तस्बिर अपलोड गर्दा समस्या आयो।');
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleArticleImageUpload = async (file: File | undefined) => {
    if (!file || !editingArticle) return;
    const url = await uploadImageFile(file);
    if (url) {
      setEditingArticle((prev) => (prev ? { ...prev, imageUrl: url } : prev));
    }
  };

  const handleAdImageUpload = async (file: File | undefined) => {
    if (!file || !editingAd) return;
    const url = await uploadImageFile(file);
    if (url) {
      setEditingAd((prev) => (prev ? { ...prev, imageUrl: url } : prev));
    }
  };

  // Category editor state
  const [catForm, setCatForm] = useState<Category>({
    id: '',
    slug: '',
    nameNp: '',
    nameEn: '',
    order: categories.length + 1,
    isActive: true,
    description: '',
  });

  // Author editor state
  const [authorForm, setAuthorForm] = useState<Author>({
    id: '',
    name: '',
    role: 'संवाददाता',
    bio: '',
    avatarUrl: IMG_MUSTANG,
    initials: 'सं',
  });

  // Media editor state
  const [mediaForm, setMediaForm] = useState<MediaItem>({
    id: '',
    title: '',
    kind: 'video',
    groupKey: 'khula_bahas',
    groupLabelNp: 'खुला बहस',
    description: '',
    thumbnailUrl: IMG_KHUMBU,
    mediaUrl: '',
    duration: '12:00',
    publishedDateNp: getBilingualDateTime().nepaliDate,
    order: 1,
    isActive: true,
  });

  // Ad editor state
  const [editingAd, setEditingAd] = useState<Advertisement | null>(() =>
    initialAdPosition ? ads.find((a) => a.position === initialAdPosition) || null : null,
  );

  // Settings form
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    if (isAdmin && tab === 'subscribers') {
      fetchSubscribers().then(setSubscribers);
    }
  }, [isAdmin, tab]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const stats = useMemo(() => {
    const publishedCount = articles.filter((a) => a.status === 'published').length;
    const draftCount = articles.filter((a) => a.status === 'draft').length;
    const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);
    const activeAds = ads.filter((a) => a.isActive).length;
    const videoCount = media.filter((m) => m.kind === 'video' || m.kind === 'short' || m.kind === 'playlist').length;
    const galleryCount = media.filter((m) => m.kind === 'gallery').length;
    return { publishedCount, draftCount, totalViews, activeAds, videoCount, galleryCount };
  }, [articles, ads, media]);

  if (!user) {
    return (
      <main className="portal-container py-20 max-w-md text-center">
        <h1 className="text-2xl font-bold text-[#141414]">एडमिन CMS लगइन</h1>
        <p className="mt-2 text-sm text-neutral-600">
          समाचार, मल्टिमिडिया, श्रेणी र विज्ञापन व्यवस्थापन गर्न कृपया Google मार्फत लगइन गर्नुहोस्।
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-6 px-6 py-2.5 text-sm font-semibold bg-[#141414] text-white hover:bg-neutral-800 cursor-pointer"
        >
          Google बाट लगइन गर्नुहोस्
        </button>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="portal-container py-16 max-w-lg">
        <div className="border border-neutral-200 p-8 bg-neutral-50 space-y-4">
          <h1 className="text-2xl font-bold text-[#141414]">खाता विवरण</h1>
          <div className="text-sm space-y-1 text-neutral-700">
            <p>नाम: <strong className="text-[#141414]">{user.displayName}</strong></p>
            <p>इमेल: {user.email}</p>
            <p>भूमिका: {user.role}</p>
          </div>
          <p className="text-xs text-neutral-600">
            सम्पादकीय CMS व्यवस्थापन अधिकार केवल प्रशासक (Admin/Editor) खातामा मात्र उपलब्ध छ।
          </p>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="px-4 py-2 text-xs font-semibold bg-[#141414] text-white cursor-pointer"
            >
              गृहपृष्ठमा जानुहोस्
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-xs font-semibold border border-neutral-300 bg-white cursor-pointer"
            >
              लगआउट
            </button>
          </div>
        </div>
      </main>
    );
  }

  const startNewArticle = () => {
    setCreatingArticle(true);
    setEditingArticle({
      id: `art-${Date.now()}`,
      title: '',
      subtitle: '',
      slug: '',
      excerpt: '',
      content: '',
      categorySlug: categories[0]?.slug || 'news',
      categoryNameNp: categories[0]?.nameNp || 'समाचार',
      categorySlugs: [categories[0]?.slug || 'news'],
      categoryNamesNp: [categories[0]?.nameNp || 'समाचार'],
      province: '',
      kicker: '',
      authorName: authors[0]?.name || user.displayName,
      authorAvatar: authors[0]?.avatarUrl || IMG_MUSTANG,
      imageUrl: IMG_MUSTANG,
      imageCaption: '',
      videoUrl: '',
      audioUrl: '',
      tags: [],
      status: 'published',
      sectionPlacement: 'news_list',
      isBreaking: false,
      isFeatured: false,
      isPopular: false,
      publishedDateNp: getBilingualDateTime().nepaliDate,
      views: 0,
      seoTitle: '',
      seoDescription: '',
    });
  };

  const handleSeedDatabase = async () => {
    setBusy(true);
    try {
      await seedAllToFirestore();
      await onRefresh();
      notify('सबै समाचार, श्रेणी, मल्टिमिडिया र विज्ञापन Firestore मा सुरक्षित भए।');
    } catch (err) {
      console.error(err);
      notify('डाटा सिंक गर्दा त्रुटि भयो। कृपया अनुमति जाँच गर्नुहोस्।');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title.trim()) return;
    setBusy(true);
    try {
      const selectedSlugs =
        editingArticle.categorySlugs && editingArticle.categorySlugs.length > 0
          ? editingArticle.categorySlugs.slice(0, 10)
          : [editingArticle.categorySlug || categories[0]?.slug || 'news'];
      const primarySlug = selectedSlugs[0];
      const catObj = categories.find((c) => c.slug === primarySlug);
      const selectedNames = selectedSlugs.map(
        (slug) => categories.find((c) => c.slug === slug)?.nameNp || slug,
      );
      const prepared: Article = {
        ...editingArticle,
        slug: editingArticle.slug || slugify(editingArticle.title),
        categorySlug: primarySlug,
        categoryNameNp: catObj?.nameNp || selectedNames[0] || editingArticle.categoryNameNp || 'समाचार',
        categorySlugs: selectedSlugs,
        categoryNamesNp: selectedNames,
        categoryId: catObj?.id || '',
      };
      await saveArticle(prepared, creatingArticle || !prepared.isFirestoreDoc);
      setEditingArticle(null);
      setCreatingArticle(false);
      await onRefresh();
      notify('समाचार सफलतापूर्वक सुरक्षित गरियो।');
    } catch {
      notify('समाचार सुरक्षित गर्न सकिएन। पहिले Firestore मा सिंक गर्नुहोस्।');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteArticle = async (art: Article) => {
    setBusy(true);
    try {
      if (art.isFirestoreDoc) {
        await removeArticle(art.id);
      }
      await onRefresh();
      notify('समाचार हटाइयो।');
    } catch {
      notify('हटाउन सकिएन।');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.nameNp.trim() || !catForm.nameEn.trim()) return;
    setBusy(true);
    try {
      const id = catForm.id || `cat-${slugify(catForm.nameEn)}`;
      await saveCategory({
        ...catForm,
        id,
        slug: catForm.slug || slugify(catForm.nameEn),
      });
      setCatForm({
        id: '',
        slug: '',
        nameNp: '',
        nameEn: '',
        order: categories.length + 2,
        isActive: true,
        description: '',
      });
      await onRefresh();
      notify('श्रेणी सुरक्षित गरियो।');
    } catch {
      notify('श्रेणी सुरक्षित गर्न सकिएन।');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorForm.name.trim()) return;
    setBusy(true);
    try {
      const id = authorForm.id || `auth-${Date.now()}`;
      await saveAuthor({
        ...authorForm,
        id,
        initials: authorForm.initials || authorForm.name.slice(0, 2),
      });
      setAuthorForm({
        id: '',
        name: '',
        role: 'संवाददाता',
        bio: '',
        avatarUrl: IMG_MUSTANG,
        initials: 'सं',
      });
      await onRefresh();
      notify('लेखक विवरण सुरक्षित गरियो।');
    } catch {
      notify('लेखक सुरक्षित गर्न सकिएन।');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaForm.title.trim()) return;
    setBusy(true);
    try {
      const id = mediaForm.id || `med-${Date.now()}`;
      await saveMediaItem({ ...mediaForm, id });
      setMediaForm({
        id: '',
        title: '',
        kind: 'video',
        groupKey: 'khula_bahas',
        groupLabelNp: 'खुला बहस',
        description: '',
        thumbnailUrl: IMG_KHUMBU,
        mediaUrl: '',
        duration: '12:00',
        publishedDateNp: getBilingualDateTime().nepaliDate,
        order: media.length + 1,
        isActive: true,
      });
      await onRefresh();
      notify('मल्टिमिडिया सामग्री सुरक्षित गरियो।');
    } catch {
      notify('मल्टिमिडिया सुरक्षित गर्न सकिएन।');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAd) return;
    setBusy(true);
    try {
      await saveAd(editingAd);
      setEditingAd(null);
      await onRefresh();
      notify('विज्ञापन अद्यावधिक गरियो।');
    } catch {
      notify('विज्ञापन अद्यावधिक गर्न सकिएन।');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveSiteSettings(settingsForm);
      await onRefresh();
      notify('साइट सेटिङ सुरक्षित गरियो।');
    } catch {
      notify('सेटिङ सुरक्षित गर्न सकिएन।');
    } finally {
      setBusy(false);
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'ड्यासबोर्ड', icon: LayoutDashboard },
    { id: 'articles', label: 'समाचारहरू', icon: FileText },
    { id: 'categories', label: 'श्रेणीहरू', icon: FolderOpen },
    { id: 'authors', label: 'लेखकहरू', icon: Users },
    { id: 'media', label: 'मल्टिमिडिया', icon: Film },
    { id: 'ads', label: 'विज्ञापन', icon: Megaphone },
    { id: 'subscribers', label: 'सब्स्क्राइबर', icon: Mail },
    { id: 'settings', label: 'सेटिङहरू', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-[80vh] bg-[#f6f6f6] py-6">
      <div className="portal-container">
        {/* Top CMS Toolbar */}
        <div className="bg-white border border-neutral-200 px-5 py-4 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-[#141414]">
              सम्पादकीय CMS ड्यासबोर्ड
            </h1>
            <p className="text-xs text-neutral-500 mt-0.5">
              {user.displayName} ({user.email}) · Super Admin
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {!syncedFromCloud && (
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedDatabase}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#c81e1e] text-white hover:bg-[#a91616] transition-colors cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{busy ? 'सिंक हुँदै...' : 'डाटाबेसमा सिंक गर्नुहोस्'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const sql = buildMysqlDumpSql({
                  articles,
                  categories,
                  authors,
                  media,
                  ads,
                  settings,
                  cultures,
                });
                downloadSqlFile('newsdesign11_cpanel_mysql.sql', sql);
                notify('MySQL SQL फाइल डाउनलोड भयो — cPanel phpMyAdmin मा Import गर्नुहोस्।');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#141414] bg-white text-[#141414] hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>MySQL SQL डाउनलोड</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white hover:bg-neutral-50 cursor-pointer"
            >
              पोर्टल हेर्नुहोस्
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-neutral-300 bg-white hover:bg-neutral-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>लगआउट</span>
            </button>
          </div>
        </div>

        {toast && (
          <div className="mb-5 px-4 py-3 bg-[#141414] text-white text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 bg-white border border-neutral-200 p-2">
            <nav className="flex lg:flex-col overflow-x-auto no-scrollbar gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      tab === item.id
                        ? 'bg-[#141414] text-white'
                        : 'text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Workspace */}
          <section className="lg:col-span-9 bg-white border border-neutral-200 p-5 sm:p-6">
            {/* OVERVIEW TAB */}
            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'जम्मा समाचार', value: articles.length },
                    { label: 'प्रकाशित', value: stats.publishedCount },
                    { label: 'ड्राफ्ट', value: stats.draftCount },
                    { label: 'कुल भ्युज', value: formatNumber(stats.totalViews) },
                    { label: 'जम्मा श्रेणी', value: categories.length },
                    { label: 'भिडियो / शर्ट्स', value: stats.videoCount },
                    { label: 'फोटो ग्यालरी', value: stats.galleryCount },
                    { label: 'सक्रिय विज्ञापन', value: stats.activeAds },
                  ].map((kpi) => (
                    <div key={kpi.label} className="p-4 border border-neutral-200 bg-[#fafafa]">
                      <div className="text-xs text-neutral-500">{kpi.label}</div>
                      <div className="text-2xl font-bold text-[#141414] mt-1 tabular-nums">
                        {kpi.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-bold text-[#141414]">सर्वाधिक पढिएका समाचार</h2>
                    <button
                      type="button"
                      onClick={handleSeedDatabase}
                      disabled={busy}
                      className="text-xs text-[#c81e1e] hover:underline cursor-pointer"
                    >
                      डिफल्ट सामग्री पुनः सिंक गर्नुहोस्
                    </button>
                  </div>
                  <div className="overflow-x-auto border border-neutral-200">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-neutral-50 text-xs text-neutral-600 border-b border-neutral-200">
                        <tr>
                          <th className="py-2.5 px-3">शीर्षक</th>
                          <th className="py-2.5 px-3">श्रेणी</th>
                          <th className="py-2.5 px-3">स्थिति</th>
                          <th className="py-2.5 px-3 text-right">भ्युज</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {[...articles]
                          .sort((a, b) => (b.views || 0) - (a.views || 0))
                          .slice(0, 8)
                          .map((art) => (
                            <tr key={art.id} className="hover:bg-neutral-50">
                              <td className="py-2.5 px-3 font-medium text-[#141414] max-w-[300px] truncate">
                                {art.title}
                              </td>
                              <td className="py-2.5 px-3 text-neutral-600">{art.categoryNameNp}</td>
                              <td className="py-2.5 px-3 text-xs text-neutral-600">{art.status}</td>
                              <td className="py-2.5 px-3 text-right tabular-nums">
                                {formatNumber(art.views || 0)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ARTICLES CRUD */}
            {tab === 'articles' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#141414]">समाचार व्यवस्थापन</h2>
                  <button
                    type="button"
                    onClick={startNewArticle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#141414] text-white hover:bg-neutral-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>नयाँ समाचार</span>
                  </button>
                </div>

                {editingArticle ? (
                  <form onSubmit={handleSaveArticle} className="space-y-4 border border-neutral-200 p-4 bg-neutral-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold mb-1">शीर्षक *</label>
                        <input
                          required
                          value={editingArticle.title}
                          onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-semibold">
                            श्रेणीहरू (बहु–श्रेणी छनौट गर्नुहोस् — अधिकतम १०)
                          </label>
                          <span className="text-[11px] text-neutral-500 tabular-nums">
                            छानिएका: {(editingArticle.categorySlugs?.length ? editingArticle.categorySlugs : [editingArticle.categorySlug]).length}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 p-3 border border-neutral-300 bg-white max-h-48 overflow-y-auto">
                          {categories.map((c) => {
                            const currentSlugs =
                              editingArticle.categorySlugs && editingArticle.categorySlugs.length > 0
                                ? editingArticle.categorySlugs
                                : [editingArticle.categorySlug];
                            const checked = currentSlugs.includes(c.slug);
                            return (
                              <label
                                key={c.id}
                                className={`inline-flex items-center gap-2 text-xs px-2.5 py-1.5 border cursor-pointer transition-colors ${
                                  checked
                                    ? 'bg-[#141414] text-white border-[#141414]'
                                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  className="sr-only"
                                  checked={checked}
                                  onChange={() => {
                                    let next: string[];
                                    if (checked) {
                                      // Ensure at least one category remains selected
                                      next = currentSlugs.length > 1 ? currentSlugs.filter((s) => s !== c.slug) : currentSlugs;
                                    } else {
                                      next = currentSlugs.length < 10 ? [...currentSlugs, c.slug] : currentSlugs;
                                    }
                                    const nextNames = next.map(
                                      (slug) => categories.find((cat) => cat.slug === slug)?.nameNp || slug,
                                    );
                                    setEditingArticle({
                                      ...editingArticle,
                                      categorySlug: next[0],
                                      categoryNameNp: nextNames[0],
                                      categorySlugs: next,
                                      categoryNamesNp: nextNames,
                                    });
                                  }}
                                />
                                <span className="truncate">{c.nameNp}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">होमपेज स्थान</label>
                        <select
                          value={editingArticle.sectionPlacement}
                          onChange={(e) => setEditingArticle({ ...editingArticle, sectionPlacement: e.target.value as SectionPlacement })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        >
                          {PLACEMENT_OPTIONS.map((p) => (
                            <option key={p.value} value={p.value}>{p.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">लेखक</label>
                        <input
                          value={editingArticle.authorName}
                          onChange={(e) => setEditingArticle({ ...editingArticle, authorName: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">स्थिति</label>
                        <select
                          value={editingArticle.status}
                          onChange={(e) => setEditingArticle({ ...editingArticle, status: e.target.value as Article['status'] })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        >
                          <option value="published">प्रकाशित (Published)</option>
                          <option value="draft">ड्राफ्ट (Draft)</option>
                          <option value="scheduled">तालिकाबद्ध (Scheduled)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">प्रदेश (ऐच्छिक)</label>
                        <select
                          value={editingArticle.province || ''}
                          onChange={(e) => setEditingArticle({ ...editingArticle, province: e.target.value as ProvinceSlug | '' })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        >
                          {PROVINCE_OPTIONS.map((pr) => (
                            <option key={pr.value || 'none'} value={pr.value}>{pr.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold mb-1">सारांश (Excerpt)</label>
                        <textarea
                          rows={2}
                          value={editingArticle.excerpt}
                          onChange={(e) => setEditingArticle({ ...editingArticle, excerpt: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold mb-1">पूरा समाचार सामग्री *</label>
                        <textarea
                          required
                          rows={6}
                          value={editingArticle.content}
                          onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold mb-1">मुख्य तस्बिर (फोटो अपलोड वा URL)</label>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <label className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#141414] bg-[#141414] text-white cursor-pointer ${uploadingImage ? 'opacity-60 pointer-events-none' : 'hover:bg-[#c81e1e] hover:border-[#c81e1e]'}`}>
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingImage ? 'अपलोड हुँदै...' : 'कम्प्युटर / मोबाइलबाट फोटो अपलोड'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="sr-only"
                              disabled={uploadingImage}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                void handleArticleImageUpload(f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <span className="text-[11px] text-neutral-500">JPG, PNG, WebP, GIF (अधिकतम 5 MB)</span>
                        </div>
                        <input
                          value={editingArticle.imageUrl}
                          onChange={(e) => setEditingArticle({ ...editingArticle, imageUrl: e.target.value })}
                          placeholder="वा यहाँ मुख्य तस्बिर URL राख्नुहोस्..."
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm mb-2"
                        />
                        {editingArticle.imageUrl && (
                          <div className="mb-2 border border-neutral-200 bg-white p-1.5 inline-block">
                            <img
                              src={editingArticle.imageUrl}
                              alt="मुख्य तस्बिर पूर्वावलोकन"
                              className="h-28 w-48 object-cover block"
                            />
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1.5">
                          {IMAGE_PRESETS.map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => setEditingArticle({ ...editingArticle, imageUrl: p.url })}
                              className="px-2 py-1 text-[11px] border border-neutral-300 bg-white hover:bg-neutral-100 cursor-pointer"
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">YouTube भिडियो URL (ऐच्छिक)</label>
                        <input
                          value={editingArticle.videoUrl || ''}
                          onChange={(e) => setEditingArticle({ ...editingArticle, videoUrl: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">ट्यागहरू (अल्पविरामले छुट्याइएको)</label>
                        <input
                          value={(editingArticle.tags || []).join(', ')}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              tags: e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean)
                                .slice(0, 10),
                            })
                          }
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingArticle.isBreaking)}
                          onChange={(e) => setEditingArticle({ ...editingArticle, isBreaking: e.target.checked })}
                        />
                        ब्रेकिङ समाचार
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingArticle.isFeatured)}
                          onChange={(e) => setEditingArticle({ ...editingArticle, isFeatured: e.target.checked })}
                        />
                        प्रमुख (Featured)
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingArticle.isPopular)}
                          onChange={(e) => setEditingArticle({ ...editingArticle, isPopular: e.target.checked })}
                        />
                        लोकप्रिय
                      </label>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-5 py-2 text-xs font-semibold bg-[#141414] text-white cursor-pointer"
                      >
                        {busy ? 'सुरक्षित हुँदै...' : 'सुरक्षित गर्नुहोस्'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingArticle(null);
                          setCreatingArticle(false);
                        }}
                        className="px-4 py-2 text-xs font-medium border border-neutral-300 bg-white cursor-pointer"
                      >
                        रद्द गर्नुहोस्
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="overflow-x-auto border border-neutral-200">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-neutral-50 text-xs text-neutral-600 border-b border-neutral-200">
                        <tr>
                          <th className="py-2.5 px-3">शीर्षक</th>
                          <th className="py-2.5 px-3">श्रेणी</th>
                          <th className="py-2.5 px-3">स्थान</th>
                          <th className="py-2.5 px-3">स्थिति</th>
                          <th className="py-2.5 px-3 text-right">कार्य</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {articles.map((art) => (
                          <tr key={art.id} className="hover:bg-neutral-50">
                            <td className="py-2.5 px-3 font-medium text-[#141414] max-w-[260px] truncate">
                              {art.title}
                            </td>
                            <td className="py-2.5 px-3 text-neutral-600 max-w-[180px] truncate">
                              {art.categoryNamesNp && art.categoryNamesNp.length > 0
                                ? art.categoryNamesNp.join(', ')
                                : art.categoryNameNp}
                            </td>
                            <td className="py-2.5 px-3 text-xs text-neutral-500">{art.sectionPlacement}</td>
                            <td className="py-2.5 px-3 text-xs text-neutral-700">{art.status}</td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setCreatingArticle(false);
                                  setEditingArticle(art);
                                }}
                                className="p-1.5 text-neutral-600 hover:text-black cursor-pointer"
                                aria-label="सम्पादन"
                              >
                                <Edit3 className="w-4 h-4 inline" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteArticle(art)}
                                className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                                aria-label="मेटाउनुहोस्"
                              >
                                <Trash2 className="w-4 h-4 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* CATEGORIES CRUD */}
            {tab === 'categories' && (
              <div className="space-y-6">
                <h2 className="text-lg font-bold text-[#141414]">श्रेणी व्यवस्थापन</h2>
                <form onSubmit={handleSaveCategory} className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 border border-neutral-200 bg-neutral-50">
                  <input
                    required
                    placeholder="नेपाली नाम (उदा. राजनीति)"
                    value={catForm.nameNp}
                    onChange={(e) => setCatForm({ ...catForm, nameNp: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="English Name (Politics)"
                    value={catForm.nameEn}
                    onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="क्रम"
                    value={catForm.order}
                    onChange={(e) => setCatForm({ ...catForm, order: Number(e.target.value) })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="bg-[#141414] text-white text-xs font-semibold py-2 px-4 cursor-pointer"
                  >
                    श्रेणी थप्नुहोस् / सेभ
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {categories.map((cat) => (
                    <div key={cat.id} className="p-3 border border-neutral-200 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-sm text-[#141414]">{cat.nameNp}</div>
                        <div className="text-xs text-neutral-500">
                          {cat.nameEn} · क्रम {cat.order}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await removeCategory(cat.id);
                          await onRefresh();
                          notify('श्रेणी हटाइयो।');
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="मेटाउनुहोस्"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AUTHORS CRUD */}
            {tab === 'authors' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#141414]">लेखक / संवाददाता व्यवस्थापन</h2>
                  {authorForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setAuthorForm({ id: '', name: '', role: 'संवाददाता', bio: '', avatarUrl: IMG_MUSTANG, initials: 'सं' })
                      }
                      className="text-xs border border-neutral-300 px-3 py-1 bg-white cursor-pointer"
                    >
                      सम्पादन रद्द
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveAuthor} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 border border-neutral-200 bg-neutral-50">
                  <input
                    required
                    placeholder="लेखकको नाम *"
                    value={authorForm.name}
                    onChange={(e) => setAuthorForm({ ...authorForm, name: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="पद (उदा. वरिष्ठ संवाददाता)"
                    value={authorForm.role}
                    onChange={(e) => setAuthorForm({ ...authorForm, role: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="संक्षिप्त अक्षर (उदा. प्रथा)"
                    maxLength={4}
                    value={authorForm.initials}
                    onChange={(e) => setAuthorForm({ ...authorForm, initials: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="bg-[#141414] text-white text-xs font-semibold py-2 px-4 cursor-pointer"
                  >
                    {authorForm.id ? 'विवरण अद्यावधिक' : '+ लेखक सुरक्षित गर्नुहोस्'}
                  </button>
                  <input
                    placeholder="संक्षिप्त परिचय (Bio — ऐच्छिक)"
                    value={authorForm.bio || ''}
                    onChange={(e) => setAuthorForm({ ...authorForm, bio: e.target.value })}
                    className="sm:col-span-2 lg:col-span-4 border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                </form>

                <div className="p-3.5 border border-amber-200 bg-amber-50 text-xs text-amber-900">
                  <strong>पासवर्ड सुरक्षा सूचना:</strong> लाइभ प्रिभ्यु Google Sign-In बाट चल्छ (त्यसैले Firestore मा पासवर्ड राखिँदैन)। तपाईंको <strong>Laravel + MySQL पोर्टल (`laravel-portal/`)</strong> मा प्रत्येक लेखक/संवाददाताले लगइन गरी <strong>आफ्नो पासवर्ड आफै सेट र परिवर्तन (Self-Password)</strong> गर्न मिल्ने सुरक्षित bcrypt प्रणाली तयार पारिएको छ।
                </div>

                <div className="divide-y divide-neutral-200 border border-neutral-200">
                  {authors.map((a) => (
                    <div key={a.id} className="p-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-[#141414] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {a.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#141414] truncate">{a.name}</div>
                          <div className="text-xs text-neutral-500">{a.role}{a.bio ? ` · ${a.bio}` : ''}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setAuthorForm(a)}
                          className="p-1.5 text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                          aria-label="सम्पादन"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await removeAuthor(a.id);
                            await onRefresh();
                            notify('लेखक हटाइयो।');
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="मेटाउनुहोस्"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MULTIMEDIA CRUD */}
            {tab === 'media' && (
              <div className="space-y-6">
                <h2 className="text-lg font-bold text-[#141414]">मल्टिमिडिया व्यवस्थापन</h2>
                <form onSubmit={handleSaveMedia} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 border border-neutral-200 bg-neutral-50">
                  <input
                    required
                    placeholder="शीर्षक"
                    value={mediaForm.title}
                    onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
                    className="sm:col-span-2 border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <select
                    value={mediaForm.kind}
                    onChange={(e) => setMediaForm({ ...mediaForm, kind: e.target.value as MediaKind })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="video">भिडियो</option>
                    <option value="short">शर्ट्स</option>
                    <option value="podcast">पोडकास्ट</option>
                    <option value="playlist">प्लेलिस्ट</option>
                    <option value="audio">अडियो समाचार</option>
                    <option value="gallery">फोटो ग्यालरी</option>
                  </select>
                  <select
                    value={mediaForm.groupKey}
                    onChange={(e) => {
                      const map: Record<string, string> = {
                        khula_bahas: 'खुला बहस',
                        samaj_darpan: 'समाज दर्पण',
                        bichar_manch: 'विचार मञ्च',
                        nepal_samvad: 'नेपाल संवाद',
                        hero_short: 'शर्ट्स',
                        shorts: 'शर्ट्स',
                        podcast: 'पोडकास्ट',
                        playlist: 'प्लेलिस्ट',
                        photo_gallery: 'फोटो ग्यालरी',
                      };
                      setMediaForm({
                        ...mediaForm,
                        groupKey: e.target.value,
                        groupLabelNp: map[e.target.value] || e.target.value,
                      });
                    }}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="khula_bahas">खुला बहस</option>
                    <option value="samaj_darpan">समाज दर्पण</option>
                    <option value="bichar_manch">विचार मञ्च</option>
                    <option value="nepal_samvad">नेपाल संवाद</option>
                    <option value="podcast">पोडकास्ट</option>
                    <option value="shorts">शर्ट्स</option>
                    <option value="playlist">प्लेलिस्ट</option>
                    <option value="photo_gallery">फोटो ग्यालरी</option>
                  </select>
                  <input
                    placeholder="YouTube वा MP3/MP4 URL"
                    value={mediaForm.mediaUrl || ''}
                    onChange={(e) => setMediaForm({ ...mediaForm, mediaUrl: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="अवधि (उदा. 12:30)"
                    value={mediaForm.duration || ''}
                    onChange={(e) => setMediaForm({ ...mediaForm, duration: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="bg-[#141414] text-white text-xs font-semibold py-2 px-5 cursor-pointer"
                    >
                      सामग्री सुरक्षित गर्नुहोस्
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-neutral-200 border border-neutral-200">
                  {media.map((m) => (
                    <div key={m.id} className="p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{m.title}</div>
                        <div className="text-xs text-neutral-500">
                          {m.kind} · {m.groupLabelNp} · {m.duration || '—'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await removeMediaItem(m.id);
                          await onRefresh();
                          notify('सामग्री हटाइयो।');
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                        aria-label="मेटाउनुहोस्"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ADVERTISEMENTS CRUD */}
            {tab === 'ads' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#141414]">विज्ञापन व्यवस्थापन (Auto-Expire सहित)</h2>
                    <p className="text-xs text-neutral-500">अन्तिम मिति (Expiry Date) सकिएपछि विज्ञापन स्वतः वेबसाइटबाट लुक्छ।</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingAd({
                        id: `ad-${Date.now()}`,
                        title: '',
                        position: 'banner_1320x100_a',
                        sizeLabel: '1320 × 100',
                        imageUrl: '',
                        targetUrl: '',
                        startDate: new Date().toISOString().slice(0, 10),
                        expiryDate: '',
                        isActive: true,
                        impressions: 0,
                        clicks: 0,
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-[#c81e1e] hover:bg-[#9b1616] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>नयाँ विज्ञापन थप्नुहोस्</span>
                  </button>
                </div>

                {editingAd && (
                  <form onSubmit={handleSaveAd} className="p-4 border border-neutral-300 bg-neutral-50 space-y-3">
                    <div className="text-sm font-bold text-[#141414]">
                      विज्ञापन फर्म: {editingAd.title || 'नयाँ विज्ञापन'} ({editingAd.sizeLabel})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="विज्ञापन शीर्षक *"
                        value={editingAd.title}
                        onChange={(e) => setEditingAd({ ...editingAd, title: e.target.value })}
                        className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                      />
                      <select
                        value={editingAd.position}
                        onChange={(e) => setEditingAd({ ...editingAd, position: e.target.value as AdPosition })}
                        className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="header">Header (1320×90)</option>
                        <option value="banner_1320x100_a">Banner A (1320×100)</option>
                        <option value="banner_1320x100_b">Banner B (1320×100)</option>
                        <option value="banner_1320x100_c">Banner C (1320×100)</option>
                        <option value="banner_1320x100_d">Banner D (1320×100)</option>
                        <option value="sidebar_360x480_science">Sidebar विज्ञान (360×480)</option>
                        <option value="sidebar_360x480_culture">Sidebar संस्कृति (360×480)</option>
                        <option value="sidebar_360x480_world">Sidebar विश्व (360×480)</option>
                        <option value="square_400x410_sports_1">Sports १ (400×410)</option>
                        <option value="square_400x410_sports_2">Sports २ (400×410)</option>
                        <option value="in_content">In-Content</option>
                        <option value="footer">Footer (1320×100)</option>
                      </select>
                      <input
                        placeholder="साइज (जस्तै: 1320 × 100)"
                        value={editingAd.sizeLabel}
                        onChange={(e) => setEditingAd({ ...editingAd, sizeLabel: e.target.value })}
                        className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        placeholder="लक्षित URL (https://...)"
                        value={editingAd.targetUrl || ''}
                        onChange={(e) => setEditingAd({ ...editingAd, targetUrl: e.target.value })}
                        className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                      />
                      <div className="sm:col-span-2 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#141414] text-white cursor-pointer ${uploadingImage ? 'opacity-60 pointer-events-none' : 'hover:bg-[#c81e1e]'}`}>
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingImage ? 'अपलोड हुँदै...' : 'ब्यानर फोटो अपलोड'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="sr-only"
                              disabled={uploadingImage}
                              onChange={(e) => {
                                void handleAdImageUpload(e.target.files?.[0]);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <span className="text-[11px] text-neutral-500">वा तल Image URL राख्नुहोस्</span>
                        </div>
                        <input
                          placeholder="विज्ञापन ब्यानर Image URL"
                          value={editingAd.imageUrl || ''}
                          onChange={(e) => setEditingAd({ ...editingAd, imageUrl: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                        {editingAd.imageUrl && (
                          <img src={editingAd.imageUrl} alt="Ad Preview" className="h-20 max-w-full object-cover border border-neutral-200 bg-white p-1" />
                        )}
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 mb-1">सुरु हुने मिति (Start Date)</label>
                        <input
                          type="date"
                          value={editingAd.startDate || ''}
                          onChange={(e) => setEditingAd({ ...editingAd, startDate: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 mb-1">सकिने मिति (Auto-Expire Date)</label>
                        <input
                          type="date"
                          value={editingAd.expiryDate || ''}
                          onChange={(e) => setEditingAd({ ...editingAd, expiryDate: e.target.value })}
                          className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={editingAd.isActive}
                        onChange={(e) => setEditingAd({ ...editingAd, isActive: e.target.checked })}
                      />
                      सक्रिय राख्नुहोस्
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold bg-[#141414] text-white cursor-pointer">
                        सुरक्षित गर्नुहोस्
                      </button>
                      <button type="button" onClick={() => setEditingAd(null)} className="px-4 py-2 text-xs border border-neutral-300 bg-white cursor-pointer">
                        रद्द
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto border border-neutral-200">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-neutral-50 text-xs text-neutral-600 border-b border-neutral-200">
                      <tr>
                        <th className="py-2.5 px-3">शीर्षक</th>
                        <th className="py-2.5 px-3">स्थान / साइज</th>
                        <th className="py-2.5 px-3">म्याद (Auto-Expire)</th>
                        <th className="py-2.5 px-3">स्थिति</th>
                        <th className="py-2.5 px-3 text-right">Clicks / CTR</th>
                        <th className="py-2.5 px-3 text-right">कार्य</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {ads.map((ad) => {
                        const ctr = ad.impressions > 0 ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : '0.00';
                        const status = getAdStatus(ad);
                        const statusUi = {
                          active: { label: 'सक्रिय', cls: 'bg-emerald-100 text-emerald-800' },
                          expired: { label: 'समाप्त (Expired)', cls: 'bg-red-100 text-red-800' },
                          scheduled: { label: 'आगामी', cls: 'bg-amber-100 text-amber-800' },
                          paused: { label: 'बन्द', cls: 'bg-neutral-200 text-neutral-700' },
                        }[status];
                        return (
                          <tr key={ad.id} className="hover:bg-neutral-50">
                            <td className="py-2.5 px-3 font-medium">{ad.title}</td>
                            <td className="py-2.5 px-3 text-xs tabular-nums">
                              <div>{ad.position}</div>
                              <div className="text-neutral-500">{ad.sizeLabel}</div>
                            </td>
                            <td className="py-2.5 px-3 text-xs tabular-nums">
                              <div>{ad.startDate || 'तुरन्त'} → {ad.expiryDate || 'असीमित'}</div>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 text-[11px] font-semibold ${statusUi.cls}`}>
                                {statusUi.label}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-xs text-right tabular-nums">
                              {formatNumber(ad.clicks)} ({ctr}%)
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                              <button
                                type="button"
                                onClick={() => setEditingAd(ad)}
                                className="text-xs font-semibold text-[#141414] hover:underline cursor-pointer"
                              >
                                सम्पादन
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await removeAd(ad.id);
                                  await onRefresh();
                                  notify('विज्ञापन हटाइयो।');
                                }}
                                className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                              >
                                हटाउनु
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SUBSCRIBERS */}
            {tab === 'subscribers' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#141414]">न्युजलेटर सब्सक्राइबरहरू</h2>
                {subscribers.length === 0 ? (
                  <p className="text-sm text-neutral-500">
                    अहिलेसम्म कुनै न्युजलेटर सब्सक्राइबर दर्ता भएका छैनन्।
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-200 border border-neutral-200">
                    {subscribers.map((s) => (
                      <div key={s.id} className="p-3 flex items-center justify-between text-sm">
                        <span>{s.email}</span>
                        <span className="text-xs text-neutral-500 tabular-nums">{s.createdAtLabel}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SETTINGS */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <h2 className="text-lg font-bold text-[#141414]">साइट तथा सम्पादकीय सेटिङ</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">पोर्टलको नाम</label>
                    <input
                      value={settingsForm.siteName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">ठेगाना</label>
                    <input
                      value={settingsForm.address || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">अध्यक्ष तथा प्रबन्ध निर्देशक</label>
                    <input
                      value={settingsForm.director}
                      onChange={(e) => setSettingsForm({ ...settingsForm, director: e.target.value })}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">प्रधान सम्पादक</label>
                    <input
                      value={settingsForm.editorInChief}
                      onChange={(e) => setSettingsForm({ ...settingsForm, editorInChief: e.target.value })}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">सूचना विभाग दर्ता नं.</label>
                    <input
                      value={settingsForm.registrationNo}
                      onChange={(e) => setSettingsForm({ ...settingsForm, registrationNo: e.target.value })}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">सम्पादकीय इमेल</label>
                    <input
                      value={settingsForm.editorialEmail}
                      onChange={(e) => setSettingsForm({ ...settingsForm, editorialEmail: e.target.value })}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-xs font-semibold bg-[#141414] text-white cursor-pointer"
                >
                  {busy ? 'सुरक्षित हुँदै...' : 'सेटिङ सुरक्षित गर्नुहोस्'}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
