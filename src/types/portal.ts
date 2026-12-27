export type UserRole = 'reader' | 'author' | 'reporter' | 'editor' | 'admin' | 'super_admin';

export type ArticleStatus = 'published' | 'draft' | 'scheduled';

export type ProvinceSlug =
  | 'koshi'
  | 'madhesh'
  | 'bagmati'
  | 'gandaki'
  | 'lumbini'
  | 'karnali'
  | 'sudurpashchim';

export type SectionPlacement =
  | 'hero'
  | 'hero_short'
  | 'featured_banner'
  | 'news_lead'
  | 'news_list'
  | 'province'
  | 'science'
  | 'culture'
  | 'sports_side'
  | 'sports_main'
  | 'interview'
  | 'world'
  | 'general';

export type MediaKind = 'video' | 'short' | 'podcast' | 'playlist' | 'gallery' | 'audio';

export type AdPosition =
  | 'header'
  | 'banner_1320x100_a'
  | 'banner_1320x100_b'
  | 'banner_1320x100_c'
  | 'banner_1320x100_d'
  | 'banner_1320x100_e'
  | 'banner_1320x100_f'
  | 'banner_1320x100_g'
  | 'banner_1320x100_h'
  | 'sidebar_360x480_science'
  | 'sidebar_360x480_culture'
  | 'sidebar_360x480_world'
  | 'square_400x410_sports_1'
  | 'square_400x410_sports_2'
  | 'in_content'
  | 'footer';

export type PolicySlug = 'about' | 'privacy' | 'editorial';

export interface Category {
  id: string;
  slug: string;
  nameNp: string;
  nameEn: string;
  order: number;
  isActive: boolean;
  description?: string;
}

export interface Author {
  id: string;
  name: string;
  role: string;
  bio?: string;
  avatarUrl?: string;
  initials: string;
}

export interface Article {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  excerpt: string;
  content: string;
  categoryId?: string;
  categorySlug: string;
  categoryNameNp: string;
  categorySlugs?: string[];
  categoryNamesNp?: string[];
  province?: ProvinceSlug | '';
  kicker?: string;
  authorId?: string;
  authorName: string;
  authorAvatar?: string;
  imageUrl: string;
  imageCaption?: string;
  imagePosition?: string;
  videoUrl?: string;
  audioUrl?: string;
  tags?: string[];
  status: ArticleStatus;
  sectionPlacement: SectionPlacement;
  isBreaking?: boolean;
  isFeatured?: boolean;
  isPopular?: boolean;
  publishedDateNp: string;
  views: number;
  seoTitle?: string;
  seoDescription?: string;
  isFirestoreDoc?: boolean;
}

export interface GalleryImage {
  url: string;
  caption: string;
}

export interface MediaItem {
  id: string;
  title: string;
  kind: MediaKind;
  groupKey: string;
  groupLabelNp: string;
  description?: string;
  thumbnailUrl: string;
  mediaUrl?: string;
  duration?: string;
  publishedDateNp: string;
  order?: number;
  isActive: boolean;
  galleryImages?: GalleryImage[];
  imagePosition?: string;
  isFirestoreDoc?: boolean;
}

export interface Advertisement {
  id: string;
  title: string;
  position: AdPosition;
  sizeLabel: string;
  imageUrl?: string;
  targetUrl?: string;
  startDate?: string;
  expiryDate?: string;
  isActive: boolean;
  impressions: number;
  clicks: number;
  isFirestoreDoc?: boolean;
}

export interface CommentItem {
  id: string;
  articleId: string;
  authorUid: string;
  authorName: string;
  body: string;
  status: 'approved' | 'pending' | 'hidden';
  createdAtLabel: string;
}

export interface SubscriberItem {
  id: string;
  email: string;
  createdAtLabel: string;
}

export interface SiteSettings {
  siteName: string;
  tagline?: string;
  address?: string;
  phone1?: string;
  phone2?: string;
  editorialEmail: string;
  adsEmail?: string;
  director: string;
  editorInChief: string;
  registrationNo: string;
}

export interface CultureEntry {
  id: string;
  nameNp: string;
  nameEn: string;
  group: 'janajati' | 'khas_arya' | 'madhesi' | 'other';
  regionNp: string;
  regionEn: string;
  languageNp: string;
  languageEn: string;
  festivalsNp: string;
  festivalsEn: string;
  traditionNp: string;
  traditionEn: string;
  descriptionNp: string;
  descriptionEn: string;
  isFirestoreDoc?: boolean;
}

export interface CalendarEvent {
  id: string;
  ownerUid: string;
  title: string;
  dateStr: string; // YYYY-MM-DD (AD)
  timeStr?: string;
  note?: string;
  category: 'personal' | 'reminder' | 'meeting' | 'festival';
  completed: boolean;
  isFirestoreDoc?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
}

export type ActiveRoute =
  | { view: 'home' }
  | { view: 'article'; articleId: string }
  | { view: 'category'; slug: string }
  | { view: 'multimedia'; tab?: 'all' | 'video' | 'short' | 'podcast' | 'gallery' | 'audio' }
  | { view: 'search'; query: string }
  | { view: 'author'; authorName: string }
  | { view: 'policy'; slug: PolicySlug }
  | { view: 'local' }
  | { view: 'culture_wiki' }
  | { view: 'unicode' }
  | { view: 'calendar' }
  | { view: 'games'; game?: 'ludo' | 'baghchal' | 'chess' | 'snake' | '2048' | 'tictactoe' | 'memory' | 'quiz' }
  | { view: 'admin' };
