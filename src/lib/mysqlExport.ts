import type {
  Advertisement,
  Article,
  Author,
  Category,
  CultureEntry,
  MediaItem,
  SiteSettings,
} from '../types/portal';

function esc(val: string | undefined | null): string {
  const s = String(val ?? '');
  return `'${s
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')}'`;
}

export function buildMysqlDumpSql(data: {
  articles: Article[];
  categories: Category[];
  authors: Author[];
  media: MediaItem[];
  ads: Advertisement[];
  settings: SiteSettings;
  cultures: CultureEntry[];
}): string {
  const lines: string[] = [
    '-- Subhkhabar — Live MySQL Dump Export (utf8mb4)',
    `-- Exported: ${new Date().toISOString()}`,
    '-- Import AFTER running cpanel-mysql/schema.sql in phpMyAdmin',
    '',
    'SET NAMES utf8mb4;',
    '',
  ];

  // Site settings
  const st = data.settings;
  lines.push(
    `REPLACE INTO \`site_settings\` (\`id\`,\`site_name\`,\`tagline\`,\`address\`,\`phone1\`,\`phone2\`,\`editorial_email\`,\`ads_email\`,\`director\`,\`editor_in_chief\`,\`registration_no\`) VALUES ('site',${esc(st.siteName)},${esc(st.tagline)},${esc(st.address)},${esc(st.phone1)},${esc(st.phone2)},${esc(st.editorialEmail)},${esc(st.adsEmail)},${esc(st.director)},${esc(st.editorInChief)},${esc(st.registrationNo)});`,
    '',
  );

  // Categories
  for (const c of data.categories) {
    lines.push(
      `REPLACE INTO \`categories\` (\`id\`,\`slug\`,\`name_np\`,\`name_en\`,\`sort_order\`,\`is_active\`,\`description\`) VALUES (${esc(c.id)},${esc(c.slug)},${esc(c.nameNp)},${esc(c.nameEn)},${Number(c.order || 0)},${c.isActive ? 1 : 0},${esc(c.description)});`,
    );
  }
  lines.push('');

  // Authors
  for (const a of data.authors) {
    lines.push(
      `REPLACE INTO \`authors\` (\`id\`,\`name\`,\`role\`,\`bio\`,\`avatar_url\`,\`initials\`) VALUES (${esc(a.id)},${esc(a.name)},${esc(a.role)},${esc(a.bio)},${esc(a.avatarUrl)},${esc(a.initials)});`,
    );
  }
  lines.push('');

  // Articles + Multi-category pivot table
  for (const art of data.articles) {
    const slugs =
      art.categorySlugs && art.categorySlugs.length > 0
        ? art.categorySlugs
        : [art.categorySlug];
    const names =
      art.categoryNamesNp && art.categoryNamesNp.length > 0
        ? art.categoryNamesNp
        : [art.categoryNameNp];
    lines.push(
      `REPLACE INTO \`articles\` (\`id\`,\`title\`,\`subtitle\`,\`slug\`,\`excerpt\`,\`content\`,\`primary_category_slug\`,\`primary_category_name_np\`,\`province\`,\`kicker\`,\`author_id\`,\`author_name\`,\`author_avatar\`,\`image_url\`,\`image_caption\`,\`video_url\`,\`audio_url\`,\`tags_json\`,\`status\`,\`section_placement\`,\`is_breaking\`,\`is_featured\`,\`is_popular\`,\`published_date_np\`,\`views\`,\`seo_title\`,\`seo_description\`) VALUES (${esc(art.id)},${esc(art.title)},${esc(art.subtitle)},${esc(art.slug)},${esc(art.excerpt)},${esc(art.content)},${esc(slugs[0])},${esc(names[0] || art.categoryNameNp)},${esc(art.province)},${esc(art.kicker)},${esc(art.authorId)},${esc(art.authorName)},${esc(art.authorAvatar)},${esc(art.imageUrl)},${esc(art.imageCaption)},${esc(art.videoUrl)},${esc(art.audioUrl)},${esc(JSON.stringify(art.tags || []))},${esc(art.status)},${esc(art.sectionPlacement)},${art.isBreaking ? 1 : 0},${art.isFeatured ? 1 : 0},${art.isPopular ? 1 : 0},${esc(art.publishedDateNp)},${Math.max(0, Math.floor(art.views || 0))},${esc(art.seoTitle)},${esc(art.seoDescription)});`,
    );
    lines.push(`DELETE FROM \`article_categories\` WHERE \`article_id\` = ${esc(art.id)};`);
    slugs.forEach((s, idx) => {
      lines.push(
        `INSERT IGNORE INTO \`article_categories\` (\`article_id\`,\`category_slug\`,\`category_name_np\`) VALUES (${esc(art.id)},${esc(s)},${esc(names[idx] || s)});`,
      );
    });
  }
  lines.push('');

  // Cultures (includes Sunuwar/Koinch)
  for (const cul of data.cultures) {
    lines.push(
      `REPLACE INTO \`cultures\` (\`id\`,\`name_np\`,\`name_en\`,\`group_key\`,\`region_np\`,\`region_en\`,\`language_np\`,\`language_en\`,\`festivals_np\`,\`festivals_en\`,\`tradition_np\`,\`tradition_en\`,\`description_np\`,\`description_en\`) VALUES (${esc(cul.id)},${esc(cul.nameNp)},${esc(cul.nameEn)},${esc(cul.group)},${esc(cul.regionNp)},${esc(cul.regionEn)},${esc(cul.languageNp)},${esc(cul.languageEn)},${esc(cul.festivalsNp)},${esc(cul.festivalsEn)},${esc(cul.traditionNp)},${esc(cul.traditionEn)},${esc(cul.descriptionNp)},${esc(cul.descriptionEn)});`,
    );
  }
  lines.push('');

  // Media
  for (const m of data.media) {
    lines.push(
      `REPLACE INTO \`media_items\` (\`id\`,\`title\`,\`kind\`,\`group_key\`,\`group_label_np\`,\`description\`,\`thumbnail_url\`,\`media_url\`,\`duration\`,\`published_date_np\`,\`sort_order\`,\`is_active\`,\`gallery_images_json\`) VALUES (${esc(m.id)},${esc(m.title)},${esc(m.kind)},${esc(m.groupKey)},${esc(m.groupLabelNp)},${esc(m.description)},${esc(m.thumbnailUrl)},${esc(m.mediaUrl)},${esc(m.duration)},${esc(m.publishedDateNp)},${Number(m.order || 0)},${m.isActive ? 1 : 0},${esc(JSON.stringify(m.galleryImages || []))});`,
    );
  }
  lines.push('');

  // Ads
  for (const ad of data.ads) {
    lines.push(
      `REPLACE INTO \`advertisements\` (\`id\`,\`title\`,\`position\`,\`size_label\`,\`image_url\`,\`target_url\`,\`start_date\`,\`expiry_date\`,\`is_active\`,\`impressions\`,\`clicks\`) VALUES (${esc(ad.id)},${esc(ad.title)},${esc(ad.position)},${esc(ad.sizeLabel)},${esc(ad.imageUrl)},${esc(ad.targetUrl)},${esc(ad.startDate)},${esc(ad.expiryDate)},${ad.isActive ? 1 : 0},${Number(ad.impressions || 0)},${Number(ad.clicks || 0)});`,
    );
  }

  return lines.join('\n') + '\n';
}

export function downloadSqlFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/sql;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
