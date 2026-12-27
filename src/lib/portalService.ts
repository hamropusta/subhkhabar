import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  SEED_ADS,
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_CATEGORIES,
  SEED_MEDIA,
  SEED_SETTINGS,
} from '../data/seedData';
import { SEED_CULTURES } from '../data/cultureWikiData';
import type {
  Advertisement,
  Article,
  Author,
  CalendarEvent,
  Category,
  CommentItem,
  CultureEntry,
  MediaItem,
  SiteSettings,
  SubscriberItem,
  UserProfile,
} from '../types/portal';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';

export async function syncUserProfile(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const isBootstrapAdmin =
    user.emailVerified && user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      return {
        ...data,
        role: isBootstrapAdmin ? 'super_admin' : data.role,
      };
    }

    const profilePayload = {
      uid: user.uid,
      displayName: (user.displayName || user.email || 'Reader').slice(0, 120),
      email: (user.email || '').slice(0, 200),
      photoURL: (user.photoURL || '').slice(0, 600),
      role: isBootstrapAdmin ? 'super_admin' : 'reader',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (user.emailVerified) {
      await setDoc(userRef, profilePayload);
    }

    return {
      uid: profilePayload.uid,
      displayName: profilePayload.displayName,
      email: profilePayload.email,
      photoURL: profilePayload.photoURL,
      role: profilePayload.role as UserProfile['role'],
    };
  } catch {
    return {
      uid: user.uid,
      displayName: user.displayName || 'Reader',
      email: user.email || '',
      photoURL: user.photoURL || '',
      role: isBootstrapAdmin ? 'super_admin' : 'reader',
    };
  }
}

export async function fetchPortalSnapshot(isAdmin: boolean): Promise<{
  articles: Article[];
  categories: Category[];
  authors: Author[];
  media: MediaItem[];
  ads: Advertisement[];
  settings: SiteSettings;
  syncedFromCloud: boolean;
}> {
  try {
    const articlesQuery = isAdmin
      ? query(collection(db, 'articles'), limit(100))
      : query(collection(db, 'articles'), where('status', '==', 'published'), limit(100));
    const catsQuery = isAdmin
      ? query(collection(db, 'categories'), limit(50))
      : query(collection(db, 'categories'), where('isActive', '==', true), limit(50));
    const authorsQuery = query(collection(db, 'authors'), limit(40));
    const mediaQuery = isAdmin
      ? query(collection(db, 'media'), limit(80))
      : query(collection(db, 'media'), where('isActive', '==', true), limit(80));
    const adsQuery = isAdmin
      ? query(collection(db, 'advertisements'), limit(40))
      : query(collection(db, 'advertisements'), where('isActive', '==', true), limit(40));

    const [articlesSnap, catsSnap, authorsSnap, mediaSnap, adsSnap, settingsSnap] =
      await Promise.all([
        getDocs(articlesQuery),
        getDocs(catsQuery),
        getDocs(authorsQuery),
        getDocs(mediaQuery),
        getDocs(adsQuery),
        getDoc(doc(db, 'settings', 'site')),
      ]);

    const articles: Article[] = articlesSnap.empty
      ? SEED_ARTICLES
      : articlesSnap.docs.map((d) => ({
          ...(d.data() as Omit<Article, 'id'>),
          id: d.id,
          isFirestoreDoc: true,
        }));

    const categories: Category[] = catsSnap.empty
      ? SEED_CATEGORIES
      : (catsSnap.docs
          .map((d) => ({ ...(d.data() as Omit<Category, 'id'>), id: d.id }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) as Category[]);

    const authors: Author[] = authorsSnap.empty
      ? SEED_AUTHORS
      : authorsSnap.docs.map((d) => ({ ...(d.data() as Omit<Author, 'id'>), id: d.id }));

    const media: MediaItem[] = mediaSnap.empty
      ? SEED_MEDIA
      : mediaSnap.docs
          .map((d) => ({
            ...(d.data() as Omit<MediaItem, 'id'>),
            id: d.id,
            isFirestoreDoc: true,
          }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const ads: Advertisement[] = adsSnap.empty
      ? SEED_ADS
      : adsSnap.docs.map((d) => ({
          ...(d.data() as Omit<Advertisement, 'id'>),
          id: d.id,
          isFirestoreDoc: true,
        }));

    const settings: SiteSettings = settingsSnap.exists()
      ? (settingsSnap.data() as SiteSettings)
      : SEED_SETTINGS;

    return {
      articles,
      categories,
      authors,
      media,
      ads,
      settings,
      syncedFromCloud: !articlesSnap.empty,
    };
  } catch (error) {
    console.warn('Loading default editorial snapshot:', error);
    return {
      articles: SEED_ARTICLES,
      categories: SEED_CATEGORIES,
      authors: SEED_AUTHORS,
      media: SEED_MEDIA,
      ads: SEED_ADS,
      settings: SEED_SETTINGS,
      syncedFromCloud: false,
    };
  }
}

export async function seedAllToFirestore(): Promise<void> {
  // Batch in safe chunks to stay well under Firestore batch limits
  const batch1 = writeBatch(db);
  for (const cat of SEED_CATEGORIES) {
    batch1.set(doc(db, 'categories', cat.id), {
      slug: cat.slug,
      nameNp: cat.nameNp,
      nameEn: cat.nameEn,
      order: cat.order,
      isActive: cat.isActive,
      description: cat.description || '',
      updatedAt: serverTimestamp(),
    });
  }
  for (const author of SEED_AUTHORS) {
    batch1.set(doc(db, 'authors', author.id), {
      name: author.name,
      role: author.role,
      bio: author.bio || '',
      avatarUrl: author.avatarUrl || '',
      initials: author.initials,
      updatedAt: serverTimestamp(),
    });
  }
  batch1.set(doc(db, 'settings', 'site'), {
    ...SEED_SETTINGS,
    updatedAt: serverTimestamp(),
  });
  await batch1.commit();

  const batch2 = writeBatch(db);
  for (const art of SEED_ARTICLES) {
    batch2.set(doc(db, 'articles', art.id), {
      title: art.title.slice(0, 240),
      subtitle: (art.subtitle || '').slice(0, 320),
      slug: art.slug.slice(0, 140),
      excerpt: art.excerpt.slice(0, 600),
      content: art.content.slice(0, 20000),
      categoryId: art.categoryId || '',
      categorySlug: art.categorySlug.slice(0, 80),
      categoryNameNp: art.categoryNameNp.slice(0, 80),
      categorySlugs: (art.categorySlugs && art.categorySlugs.length > 0 ? art.categorySlugs : [art.categorySlug]).slice(0, 10),
      categoryNamesNp: (art.categoryNamesNp && art.categoryNamesNp.length > 0 ? art.categoryNamesNp : [art.categoryNameNp]).slice(0, 10),
      province: (art.province || '').slice(0, 40),
      kicker: (art.kicker || '').slice(0, 80),
      authorId: art.authorId || '',
      authorName: art.authorName.slice(0, 120),
      authorAvatar: (art.authorAvatar || '').slice(0, 600),
      imageUrl: art.imageUrl.slice(0, 600),
      imageCaption: (art.imageCaption || '').slice(0, 300),
      videoUrl: (art.videoUrl || '').slice(0, 600),
      audioUrl: (art.audioUrl || '').slice(0, 600),
      tags: (art.tags || []).slice(0, 10),
      status: art.status,
      sectionPlacement: art.sectionPlacement,
      isBreaking: Boolean(art.isBreaking),
      isFeatured: Boolean(art.isFeatured),
      isPopular: Boolean(art.isPopular),
      publishedDateNp: art.publishedDateNp.slice(0, 80),
      views: Math.max(0, Math.floor(art.views)),
      seoTitle: (art.seoTitle || art.title).slice(0, 180),
      seoDescription: (art.seoDescription || art.excerpt).slice(0, 360),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await batch2.commit();

  const batch3 = writeBatch(db);
  for (const m of SEED_MEDIA) {
    batch3.set(doc(db, 'media', m.id), {
      title: m.title.slice(0, 220),
      kind: m.kind,
      groupKey: m.groupKey.slice(0, 60),
      groupLabelNp: m.groupLabelNp.slice(0, 80),
      description: (m.description || '').slice(0, 1200),
      thumbnailUrl: m.thumbnailUrl.slice(0, 600),
      mediaUrl: (m.mediaUrl || '').slice(0, 600),
      duration: (m.duration || '').slice(0, 20),
      publishedDateNp: m.publishedDateNp.slice(0, 80),
      order: m.order ?? 0,
      isActive: m.isActive,
      ...(m.galleryImages ? { galleryImages: m.galleryImages.slice(0, 12) } : {}),
      updatedAt: serverTimestamp(),
    });
  }
  for (const ad of SEED_ADS) {
    batch3.set(doc(db, 'advertisements', ad.id), {
      title: ad.title.slice(0, 120),
      position: ad.position.slice(0, 60),
      sizeLabel: ad.sizeLabel.slice(0, 40),
      imageUrl: (ad.imageUrl || '').slice(0, 600),
      targetUrl: (ad.targetUrl || '').slice(0, 600),
      startDate: ad.startDate || '',
      expiryDate: ad.expiryDate || '',
      isActive: ad.isActive,
      impressions: ad.impressions,
      clicks: ad.clicks,
      updatedAt: serverTimestamp(),
    });
  }
  await batch3.commit();
}

export async function saveArticle(article: Article, isNew: boolean): Promise<void> {
  const safeId = article.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  const path = `articles/${safeId}`;
  try {
    const payload = {
      title: article.title.slice(0, 240),
      subtitle: (article.subtitle || '').slice(0, 320),
      slug: article.slug.slice(0, 140),
      excerpt: article.excerpt.slice(0, 600),
      content: article.content.slice(0, 20000),
      categoryId: article.categoryId || '',
      categorySlug: article.categorySlug.slice(0, 80),
      categoryNameNp: article.categoryNameNp.slice(0, 80),
      categorySlugs: (article.categorySlugs && article.categorySlugs.length > 0 ? article.categorySlugs : [article.categorySlug]).slice(0, 10),
      categoryNamesNp: (article.categoryNamesNp && article.categoryNamesNp.length > 0 ? article.categoryNamesNp : [article.categoryNameNp]).slice(0, 10),
      province: (article.province || '').slice(0, 40),
      kicker: (article.kicker || '').slice(0, 80),
      authorId: article.authorId || '',
      authorName: article.authorName.slice(0, 120),
      authorAvatar: (article.authorAvatar || '').slice(0, 600),
      imageUrl: article.imageUrl.slice(0, 600),
      imageCaption: (article.imageCaption || '').slice(0, 300),
      videoUrl: (article.videoUrl || '').slice(0, 600),
      audioUrl: (article.audioUrl || '').slice(0, 600),
      tags: (article.tags || []).slice(0, 10),
      status: article.status,
      sectionPlacement: article.sectionPlacement,
      isBreaking: Boolean(article.isBreaking),
      isFeatured: Boolean(article.isFeatured),
      isPopular: Boolean(article.isPopular),
      publishedDateNp: article.publishedDateNp.slice(0, 80),
      views: Math.max(0, Math.floor(article.views || 0)),
      seoTitle: (article.seoTitle || article.title).slice(0, 180),
      seoDescription: (article.seoDescription || article.excerpt).slice(0, 360),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'articles', safeId), payload);
    } else {
      await updateDoc(doc(db, 'articles', safeId), payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeArticle(articleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${articleId}`);
  }
}

export async function incrementArticleView(articleId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'articles', articleId), {
      views: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal for unauthenticated visitors or unseeded docs
  }
}

export async function saveCategory(cat: Category): Promise<void> {
  const safeId = cat.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  try {
    await setDoc(doc(db, 'categories', safeId), {
      slug: cat.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80),
      nameNp: cat.nameNp.slice(0, 80),
      nameEn: cat.nameEn.slice(0, 80),
      order: Math.max(0, Math.min(999, Math.floor(cat.order))),
      isActive: cat.isActive,
      description: (cat.description || '').slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${safeId}`);
  }
}

export async function removeCategory(catId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', catId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${catId}`);
  }
}

export async function saveAuthor(author: Author): Promise<void> {
  const safeId = author.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  try {
    await setDoc(doc(db, 'authors', safeId), {
      name: author.name.slice(0, 120),
      role: author.role.slice(0, 80),
      bio: (author.bio || '').slice(0, 600),
      avatarUrl: (author.avatarUrl || '').slice(0, 600),
      initials: (author.initials || author.name.slice(0, 2)).slice(0, 4),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `authors/${safeId}`);
  }
}

export async function removeAuthor(authorId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'authors', authorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `authors/${authorId}`);
  }
}

export async function saveMediaItem(item: MediaItem): Promise<void> {
  const safeId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  try {
    await setDoc(doc(db, 'media', safeId), {
      title: item.title.slice(0, 220),
      kind: item.kind,
      groupKey: item.groupKey.slice(0, 60),
      groupLabelNp: item.groupLabelNp.slice(0, 80),
      description: (item.description || '').slice(0, 1200),
      thumbnailUrl: item.thumbnailUrl.slice(0, 600),
      mediaUrl: (item.mediaUrl || '').slice(0, 600),
      duration: (item.duration || '').slice(0, 20),
      publishedDateNp: item.publishedDateNp.slice(0, 80),
      order: item.order ?? 0,
      isActive: item.isActive,
      ...(item.galleryImages ? { galleryImages: item.galleryImages.slice(0, 12) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `media/${safeId}`);
  }
}

export async function removeMediaItem(mediaId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'media', mediaId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${mediaId}`);
  }
}

export async function saveAd(ad: Advertisement): Promise<void> {
  const safeId = ad.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  try {
    await setDoc(doc(db, 'advertisements', safeId), {
      title: ad.title.slice(0, 120),
      position: ad.position.slice(0, 60),
      sizeLabel: ad.sizeLabel.slice(0, 40),
      imageUrl: (ad.imageUrl || '').slice(0, 600),
      targetUrl: (ad.targetUrl || '').slice(0, 600),
      startDate: (ad.startDate || '').slice(0, 40),
      expiryDate: (ad.expiryDate || '').slice(0, 40),
      isActive: ad.isActive,
      impressions: Math.max(0, Math.floor(ad.impressions || 0)),
      clicks: Math.max(0, Math.floor(ad.clicks || 0)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `advertisements/${safeId}`);
  }
}

export async function removeAd(adId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'advertisements', adId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `advertisements/${adId}`);
  }
}

export async function trackAdClick(adId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'advertisements', adId), {
      clicks: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal for unauthenticated visitors
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      siteName: settings.siteName.slice(0, 120),
      tagline: (settings.tagline || '').slice(0, 220),
      address: (settings.address || '').slice(0, 220),
      phone1: (settings.phone1 || '').slice(0, 60),
      phone2: (settings.phone2 || '').slice(0, 60),
      editorialEmail: settings.editorialEmail.slice(0, 160),
      adsEmail: (settings.adsEmail || '').slice(0, 160),
      director: settings.director.slice(0, 120),
      editorInChief: settings.editorInChief.slice(0, 120),
      registrationNo: settings.registrationNo.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}

export async function addSubscriber(email: string): Promise<void> {
  const clean = email.trim().toLowerCase().slice(0, 200);
  const subId = `sub-${clean.replace(/[^a-z0-9]/g, '-')}-${Date.now()}`.slice(0, 120);
  try {
    await setDoc(doc(db, 'subscribers', subId), {
      email: clean,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `subscribers/${subId}`);
  }
}

export async function fetchSubscribers(): Promise<SubscriberItem[]> {
  try {
    const q = query(collection(db, 'subscribers'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as { email: string; createdAt?: { toDate?: () => Date } };
      return {
        id: d.id,
        email: data.email,
        createdAtLabel: data.createdAt?.toDate?.()?.toLocaleDateString('en-US') || 'Recently',
      };
    });
  } catch {
    return [];
  }
}

export async function fetchComments(articleId: string): Promise<CommentItem[]> {
  try {
    const q = query(
      collection(db, 'comments'),
      where('articleId', '==', articleId),
      where('status', '==', 'approved'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as {
        articleId: string;
        authorUid: string;
        authorName: string;
        body: string;
        status: 'approved' | 'pending' | 'hidden';
        createdAt?: { toDate?: () => Date };
      };
      return {
        id: d.id,
        articleId: data.articleId,
        authorUid: data.authorUid,
        authorName: data.authorName,
        body: data.body,
        status: data.status,
        createdAtLabel: data.createdAt?.toDate?.()?.toLocaleDateString('en-US') || 'Just now',
      };
    });
  } catch {
    return [];
  }
}

export async function postComment(params: {
  articleId: string;
  authorUid: string;
  authorName: string;
  body: string;
}): Promise<CommentItem> {
  const commentId = `cmt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  try {
    await setDoc(doc(db, 'comments', commentId), {
      articleId: params.articleId,
      authorUid: params.authorUid,
      authorName: params.authorName.slice(0, 120),
      body: params.body.slice(0, 1200),
      status: 'approved',
      createdAt: serverTimestamp(),
    });
    return {
      id: commentId,
      articleId: params.articleId,
      authorUid: params.authorUid,
      authorName: params.authorName,
      body: params.body,
      status: 'approved',
      createdAtLabel: 'Just now',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `comments/${commentId}`);
  }
}

// --- Cultures Directory (जनजाति र संस्कृति) ---

export async function fetchCultures(): Promise<CultureEntry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'cultures'), limit(100)));
    if (snap.empty) return SEED_CULTURES;
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<CultureEntry, 'id'>),
      id: d.id,
      isFirestoreDoc: true,
    }));
  } catch {
    return SEED_CULTURES;
  }
}

export async function saveCultureEntry(entry: CultureEntry): Promise<void> {
  const safeId = (entry.id || `cul-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  try {
    await setDoc(doc(db, 'cultures', safeId), {
      nameNp: entry.nameNp.slice(0, 120),
      nameEn: entry.nameEn.slice(0, 120),
      group: entry.group,
      regionNp: entry.regionNp.slice(0, 200),
      regionEn: entry.regionEn.slice(0, 200),
      languageNp: entry.languageNp.slice(0, 200),
      languageEn: entry.languageEn.slice(0, 200),
      festivalsNp: entry.festivalsNp.slice(0, 300),
      festivalsEn: entry.festivalsEn.slice(0, 300),
      traditionNp: entry.traditionNp.slice(0, 400),
      traditionEn: entry.traditionEn.slice(0, 400),
      descriptionNp: entry.descriptionNp.slice(0, 4000),
      descriptionEn: entry.descriptionEn.slice(0, 4000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cultures/${safeId}`);
  }
}

export async function removeCultureEntry(cultureId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cultures', cultureId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cultures/${cultureId}`);
  }
}

// --- Personal Calendar Events & Reminders ---
export async function fetchUserEvents(ownerUid: string): Promise<CalendarEvent[]> {
  try {
    const q = query(
      collection(db, 'events'),
      where('ownerUid', '==', ownerUid),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        ...(d.data() as Omit<CalendarEvent, 'id'>),
        id: d.id,
        isFirestoreDoc: true,
      }))
      .sort((a, b) => a.dateStr.localeCompare(b.dateStr));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'events');
  }
}

export async function saveUserEvent(event: CalendarEvent, isNew: boolean): Promise<void> {
  const safeId = (event.id || `evt-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  try {
    const base = {
      ownerUid: event.ownerUid,
      title: event.title.slice(0, 180),
      dateStr: event.dateStr,
      timeStr: (event.timeStr || '').slice(0, 20),
      note: (event.note || '').slice(0, 600),
      category: event.category,
      completed: Boolean(event.completed),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'events', safeId), {
        ...base,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'events', safeId), base);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `events/${safeId}`);
  }
}

export async function removeUserEvent(eventId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'events', eventId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `events/${eventId}`);
  }
}

