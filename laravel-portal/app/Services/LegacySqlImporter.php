<?php

namespace App\Services;

use App\Models\Advertisement;
use App\Models\Article;
use App\Models\Category;
use App\Models\SiteSetting;
use App\Support\HtmlSanitizer;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Safely parses INSERT statements from a legacy Laravel/cPanel MySQL (.sql) dump
 * purely in PHP (never executes raw SQL) and imports records via Eloquent.
 *
 * Intentionally skips user password hashes and personal newsletter emails for security.
 */
class LegacySqlImporter
{
    /** @var array<string, array{slug: string, name_np: string, name_en: string}> */
    private const LEGACY_CAT_MAP = [
        '1' => ['slug' => 'politics', 'name_np' => 'राजनीति', 'name_en' => 'Politics'],
        '2' => ['slug' => 'economy', 'name_np' => 'अर्थतन्त्र', 'name_en' => 'Economy'],
        '3' => ['slug' => 'sports', 'name_np' => 'खेलकुद', 'name_en' => 'Sports'],
        '4' => ['slug' => 'opinion', 'name_np' => 'विचार', 'name_en' => 'Opinion'],
        '5' => ['slug' => 'news', 'name_np' => 'समाचार', 'name_en' => 'News'],
        '6' => ['slug' => 'literature', 'name_np' => 'साहित्य', 'name_en' => 'Literature'],
        '7' => ['slug' => 'opinion', 'name_np' => 'विचार', 'name_en' => 'Opinion'],
        '8' => ['slug' => 'opinion', 'name_np' => 'विचार', 'name_en' => 'Opinion'],
        '9' => ['slug' => 'world', 'name_np' => 'विश्व', 'name_en' => 'World'],
        '10' => ['slug' => 'entertainment', 'name_np' => 'मनोरञ्जन', 'name_en' => 'Entertainment'],
        '11' => ['slug' => 'province', 'name_np' => 'प्रदेश', 'name_en' => 'Provinces'],
        '13' => ['slug' => 'tech', 'name_np' => 'प्रविधि', 'name_en' => 'Technology'],
        '14' => ['slug' => 'politics', 'name_np' => 'राजनीति', 'name_en' => 'Politics'],
        '15' => ['slug' => 'health', 'name_np' => 'स्वास्थ्य', 'name_en' => 'Health'],
        '16' => ['slug' => 'sports', 'name_np' => 'खेलकुद', 'name_en' => 'Sports'],
    ];

    /** @var array<string, array{province?: string, cat?: string}> */
    private const LEGACY_SUBCAT_MAP = [
        '1' => ['cat' => 'news'],
        '2' => ['cat' => 'world'],
        '3' => ['cat' => 'opinion'],
        '4' => ['cat' => 'society'],
        '5' => ['province' => 'koshi', 'cat' => 'province'],
        '6' => ['province' => 'madhesh', 'cat' => 'province'],
        '7' => ['province' => 'bagmati', 'cat' => 'province'],
        '8' => ['province' => 'lumbini', 'cat' => 'province'],
        '9' => ['province' => 'gandaki', 'cat' => 'province'],
        '10' => ['province' => 'sudurpashchim', 'cat' => 'province'],
        '11' => ['province' => 'karnali', 'cat' => 'province'],
        '12' => ['cat' => 'society'],
        '13' => ['cat' => 'province'],
        '14' => ['cat' => 'economy'],
        '15' => ['cat' => 'economy'],
    ];

    /** @var array<string, string> */
    private const LEGACY_PROVINCE_ID_MAP = [
        '1' => 'koshi',
        '2' => 'madhesh',
        '3' => 'bagmati',
        '4' => 'gandaki',
        '5' => 'lumbini',
        '6' => 'karnali',
        '7' => 'sudurpashchim',
    ];

    /**
     * @param  array{image_base?: string, import_settings?: bool, import_ads?: bool, dry_run?: bool}  $options
     * @param  null|callable(int, int): void  $onProgress
     * @return array{
     *   source_table: string,
     *   found_articles: int,
     *   found_ads: int,
     *   found_settings: int,
     *   imported_articles: int,
     *   skipped_articles: int,
     *   imported_ads: int,
     *   settings_updated: bool,
     *   dry_run: bool
     * }
     */
    public function importFromSql(string $sql, array $options = [], ?callable $onProgress = null): array
    {
        $imageBase = trim((string) ($options['image_base'] ?? ''));
        $importSettings = (bool) ($options['import_settings'] ?? false);
        $importAds = (bool) ($options['import_ads'] ?? false);
        $dryRun = (bool) ($options['dry_run'] ?? false);

        if ($imageBase !== '' && !HtmlSanitizer::isSafeUrl($imageBase)) {
            throw new \InvalidArgumentException('मान्य http:// वा https:// Image Base URL मात्र प्रयोग गर्नुहोस्।');
        }

        // Detect legacy article table in priority order: news (Hamropusta), posts (Voyager), articles
        $sourceTable = 'news';
        $newsRows = $this->parseTableInserts($sql, 'news');
        if (empty($newsRows)) {
            $postsRows = $this->parseTableInserts($sql, 'posts');
            if (!empty($postsRows)) {
                $newsRows = $postsRows;
                $sourceTable = 'posts';
            } else {
                $articleRows = $this->parseTableInserts($sql, 'articles');
                if (!empty($articleRows)) {
                    $newsRows = $articleRows;
                    $sourceTable = 'articles';
                }
            }
        }

        $adRows = $this->parseTableInserts($sql, 'advertisements');
        $settingRows = $this->parseTableInserts($sql, 'settings');

        $result = [
            'source_table' => $sourceTable,
            'found_articles' => count($newsRows),
            'found_ads' => count($adRows),
            'found_settings' => count($settingRows),
            'imported_articles' => 0,
            'skipped_articles' => 0,
            'imported_ads' => 0,
            'settings_updated' => false,
            'dry_run' => $dryRun,
        ];

        if ($dryRun || empty($newsRows)) {
            if (!$dryRun && $importSettings && !empty($settingRows)) {
                $this->importSettings($settingRows);
                $result['settings_updated'] = true;
            }
            if (!$dryRun && $importAds && !empty($adRows)) {
                $result['imported_ads'] = $this->importAds($adRows, $imageBase);
            }
            return $result;
        }

        $categoryCache = $this->ensureBaseCategories();
        $imported = 0;
        $skipped = 0;
        $total = count($newsRows);

        DB::transaction(function () use (
            $newsRows,
            $sourceTable,
            $imageBase,
            $total,
            $onProgress,
            &$categoryCache,
            &$imported,
            &$skipped
        ) {
            foreach ($newsRows as $index => $row) {
                $legacyId = trim((string) ($row['id'] ?? ''));
                $title = trim((string) ($row['title'] ?? ''));
                if ($legacyId === '' || $title === '') {
                    $skipped++;
                    if ($onProgress) {
                        $onProgress($index + 1, $total);
                    }
                    continue;
                }

                $rawDesc = (string) ($row['description'] ?? $row['body'] ?? $row['content'] ?? '');
                $cleanBody = HtmlSanitizer::cleanArticleBody($rawDesc);
                if ($cleanBody === '') {
                    $cleanBody = '<p>' . e($title) . '</p>';
                }

                $excerpt = trim((string) ($row['meta_description'] ?? $row['excerpt'] ?? $row['summary'] ?? ''));
                if ($excerpt === '' || mb_strlen($excerpt) < 20) {
                    $excerpt = HtmlSanitizer::excerpt($rawDesc, 220);
                }
                if ($excerpt === '') {
                    $excerpt = mb_strimwidth($title, 0, 220, '…', 'UTF-8');
                }
                $excerpt = mb_strimwidth($excerpt, 0, 580, '…', 'UTF-8');

                $catId = (string) ($row['category_id'] ?? '');
                $subCatId = (string) ($row['sub_category_id'] ?? '');
                $provinceField = (string) ($row['province'] ?? '');

                $catSlugs = [];
                if (isset(self::LEGACY_CAT_MAP[$catId])) {
                    $catSlugs[] = self::LEGACY_CAT_MAP[$catId]['slug'];
                } else {
                    $catSlugs[] = 'news';
                }

                $province = null;
                if (isset(self::LEGACY_PROVINCE_ID_MAP[$provinceField])) {
                    $province = self::LEGACY_PROVINCE_ID_MAP[$provinceField];
                } elseif (in_array($provinceField, ['koshi', 'madhesh', 'bagmati', 'gandaki', 'lumbini', 'karnali', 'sudurpashchim'], true)) {
                    $province = $provinceField;
                }
                if (isset(self::LEGACY_SUBCAT_MAP[$subCatId])) {
                    $subMeta = self::LEGACY_SUBCAT_MAP[$subCatId];
                    if (isset($subMeta['cat'])) {
                        $catSlugs[] = $subMeta['cat'];
                    }
                    if (!$province && isset($subMeta['province'])) {
                        $province = $subMeta['province'];
                    }
                }
                if ($province) {
                    $catSlugs[] = 'province';
                }
                $catSlugs = array_values(array_unique($catSlugs));

                $isHeadline = ($row['headline'] ?? $row['featured'] ?? $row['is_featured'] ?? '0') === '1';
                $isFresh = ($row['fresh_news'] ?? $row['is_breaking'] ?? '0') === '1';
                $isTrending = ($row['trending_news'] ?? $row['is_popular'] ?? '0') === '1';

                $placement = match (true) {
                    $imported === 0 && $isHeadline => 'hero',
                    $imported === 1 && $isHeadline => 'featured_banner',
                    $province !== null => 'province',
                    in_array('sports', $catSlugs, true) => 'sports_main',
                    in_array('tech', $catSlugs, true) => 'science',
                    in_array('literature', $catSlugs, true) => 'culture',
                    in_array('world', $catSlugs, true) => 'world',
                    $isHeadline => 'news_lead',
                    default => 'news_list',
                };

                $createdAt = $this->parseDate($row['created_at'] ?? null);
                $updatedAt = $this->parseDate($row['updated_at'] ?? null) ?? $createdAt;
                $rawStatus = strtolower((string) ($row['status'] ?? 'published'));
                $status = ($rawStatus === 'draft' || $rawStatus === 'pending') ? 'draft' : 'published';

                $tagsRaw = trim((string) ($row['meta_keyword'] ?? $row['meta_keywords'] ?? ''));
                $tags = array_values(array_filter(array_map('trim', explode(',', $tagsRaw))));
                if (empty($tags)) {
                    $tags = ['नेपाल', 'समाचार'];
                }

                $thumbRaw = $row['thumbnail'] ?? $row['image'] ?? $row['image_url'] ?? null;
                $imageUrl = $this->normalizeThumbnail($thumbRaw, $imageBase);
                $slugPrefix = $sourceTable === 'news' ? 'hamropusta-' : ('legacy-' . $sourceTable . '-');
                $slug = $slugPrefix . $legacyId;
                $views = max(0, (int) ($row['views'] ?? 0));
                $authorName = trim((string) ($row['author_name'] ?? 'संवाददाता'));
                if ($authorName === '') {
                    $authorName = 'संवाददाता';
                }

                $article = Article::updateOrCreate(
                    ['slug' => $slug],
                    [
                        'title' => mb_strimwidth($title, 0, 235, '', 'UTF-8'),
                        'excerpt' => $excerpt,
                        'content' => $cleanBody,
                        'province' => $province,
                        'kicker' => $isFresh ? 'ताजा अपडेट' : ($isHeadline ? 'मुख्य समाचार' : null),
                        'author_name' => mb_strimwidth($authorName, 0, 115, '', 'UTF-8'),
                        'image_url' => $imageUrl,
                        'tags' => array_slice($tags, 0, 10),
                        'status' => $status,
                        'section_placement' => $placement,
                        'is_breaking' => $isFresh,
                        'is_featured' => $isHeadline,
                        'is_popular' => $isTrending || $views >= 50,
                        'published_date_np' => $createdAt ? $createdAt->format('Y-m-d') : now()->format('Y-m-d'),
                        'views' => $views,
                        'seo_title' => mb_strimwidth($title, 0, 175, '', 'UTF-8'),
                        'seo_description' => mb_strimwidth($excerpt, 0, 355, '…', 'UTF-8'),
                    ]
                );

                if ($createdAt) {
                    $article->timestamps = false;
                    $article->created_at = $createdAt;
                    $article->updated_at = $updatedAt ?? $createdAt;
                    $article->save();
                }

                $catIds = [];
                foreach ($catSlugs as $cs) {
                    if (isset($categoryCache[$cs])) {
                        $catIds[] = $categoryCache[$cs]->id;
                    }
                }
                if (!empty($catIds)) {
                    $article->categories()->sync($catIds);
                }

                $imported++;
                if ($onProgress) {
                    $onProgress($index + 1, $total);
                }
            }
        });

        $result['imported_articles'] = $imported;
        $result['skipped_articles'] = $skipped;

        if ($importSettings && !empty($settingRows)) {
            $this->importSettings($settingRows);
            $result['settings_updated'] = true;
        }

        if ($importAds && !empty($adRows)) {
            $result['imported_ads'] = $this->importAds($adRows, $imageBase);
        }

        return $result;
    }

    /** @return array<string, Category> */
    private function ensureBaseCategories(): array
    {
        $defaults = [
            'politics' => ['राजनीति', 'Politics', 1],
            'province' => ['प्रदेश', 'Provinces', 2],
            'society' => ['समाज', 'Society', 3],
            'economy' => ['अर्थतन्त्र', 'Economy', 4],
            'news' => ['समाचार', 'News', 5],
            'international' => ['अन्तर्राष्ट्रिय', 'International', 6],
            'sports' => ['खेलकुद', 'Sports', 7],
            'entertainment' => ['मनोरञ्जन', 'Entertainment', 8],
            'tech' => ['प्रविधि', 'Technology', 9],
            'health' => ['स्वास्थ्य', 'Health', 10],
            'education' => ['शिक्षा', 'Education', 11],
            'tourism' => ['पर्यटन', 'Tourism', 12],
            'opinion' => ['विचार', 'Opinion', 13],
            'literature' => ['साहित्य', 'Literature', 14],
            'diaspora' => ['प्रवास', 'Diaspora', 15],
            'culture' => ['संस्कृति', 'Culture', 16],
            'interview' => ['अन्तर्वार्ता', 'Interview', 17],
            'world' => ['विश्व', 'World', 18],
        ];

        $map = [];
        foreach ($defaults as $slug => [$np, $en, $order]) {
            $map[$slug] = Category::firstOrCreate(
                ['slug' => $slug],
                ['name_np' => $np, 'name_en' => $en, 'sort_order' => $order, 'is_active' => true]
            );
        }
        return $map;
    }

    private function normalizeThumbnail(?string $thumb, string $imageBase): string
    {
        $clean = trim(str_replace('\\', '/', (string) ($thumb ?? '')));
        $clean = ltrim($clean, '/');

        if ($clean === '') {
            return '/images/featured_kathmandu.jpg';
        }
        if (str_starts_with(strtolower($clean), 'http://') || str_starts_with(strtolower($clean), 'https://')) {
            return HtmlSanitizer::isSafeUrl($clean) ? $clean : '/images/featured_kathmandu.jpg';
        }
        if ($imageBase !== '') {
            return rtrim($imageBase, '/') . '/' . $clean;
        }
        return '/storage/' . $clean;
    }

    private function parseDate(?string $value): ?Carbon
    {
        if (!$value || $value === '0000-00-00 00:00:00') {
            return null;
        }
        try {
            return Carbon::parse($value);
        } catch (\Throwable) {
            return null;
        }
    }

    /** @param array<int, array<string, ?string>> $rows */
    private function importSettings(array $rows): void
    {
        $kv = [];
        foreach ($rows as $r) {
            if (!empty($r['key'])) {
                $kv[$r['key']] = trim((string) ($r['value'] ?? ''));
            }
        }

        $setting = SiteSetting::firstOrNew(['id' => 1]);
        if (!empty($kv['site.title'])) {
            $setting->site_name = Str::limit(strip_tags($kv['site.title']), 120, '');
        }
        if (!empty($kv['site.description'])) {
            $setting->tagline = Str::limit(strip_tags($kv['site.description']), 280, '');
        }
        if (!empty($kv['information.address'])) {
            $setting->address = trim(preg_replace('/\s+/u', ' ', $kv['information.address']) ?? '');
        }
        if (!empty($kv['information.primary_contact'])) {
            $setting->phone1 = $kv['information.primary_contact'];
        }
        if (!empty($kv['information.secondary_contact'])) {
            $setting->phone2 = $kv['information.secondary_contact'];
        }
        if (!empty($kv['information.primary_email'])) {
            $setting->editorial_email = $kv['information.primary_email'];
        }
        if (!empty($kv['information.secondary_email'])) {
            $setting->ads_email = $kv['information.secondary_email'];
        }
        if (!empty($kv['information.chairman_and_managing_director'])) {
            $setting->director = $kv['information.chairman_and_managing_director'];
        }
        if (!empty($kv['information.editor_in_chief'])) {
            $setting->editor_in_chief = $kv['information.editor_in_chief'];
        }
        if (!empty($kv['information.information_department_registration_no'])) {
            $setting->registration_no = trim(preg_replace('/\s+/u', ' ', $kv['information.information_department_registration_no']) ?? '');
        }
        $setting->save();
    }

    /** @param array<int, array<string, ?string>> $rows */
    private function importAds(array $rows, string $imageBase): int
    {
        $slots = ['header', 'banner_1320x100_a', 'banner_1320x100_b', 'sidebar_360x480_science', 'sidebar_360x480_culture', 'square_400x410_sports_1', 'footer'];
        $idx = 0;
        foreach ($rows as $r) {
            $status = strtolower((string) ($r['status'] ?? ''));
            if ($status !== '' && $status !== 'published' && $status !== '1') {
                continue;
            }
            $pos = $slots[$idx % count($slots)];
            $target = trim((string) ($r['url'] ?? $r['target_url'] ?? ''));
            $banner = $this->normalizeThumbnail($r['banner'] ?? $r['image_url'] ?? null, $imageBase);

            $adTitle = Str::limit((string) ($r['title'] ?? 'विज्ञापन'), 110, '');

            Advertisement::updateOrCreate(
                ['position' => $pos, 'title' => $adTitle],
                [
                    'size_label' => str_contains($pos, '360x480') ? '360 × 480' : (str_contains($pos, '400x410') ? '400 × 410' : '1320 × 100'),
                    'image_url' => $banner,
                    'target_url' => HtmlSanitizer::isSafeUrl($target) ? $target : null,
                    'is_active' => true,
                ]
            );
            $idx++;
        }
        return $idx;
    }

    /**
     * Memory-safe SQL INSERT tuple parser handling escaped quotes, newlines, and semicolons inside HTML strings.
     * @return array<int, array<string, ?string>>
     */
    private function parseTableInserts(string $sql, string $table): array
    {
        $rows = [];
        $pattern = '/INSERT\s+(?:IGNORE\s+)?INTO\s+`' . preg_quote($table, '/') . '`\s*\(([^)]+)\)\s*VALUES\s*/i';
        $len = strlen($sql);
        $offset = 0;

        while (preg_match($pattern, $sql, $match, PREG_OFFSET_CAPTURE, $offset)) {
            $cols = array_map(
                fn (string $c) => trim($c, " \t\r\n`"),
                explode(',', $match[1][0])
            );
            $pos = $match[0][1] + strlen($match[0][0]);

            while ($pos < $len) {
                while ($pos < $len && str_contains(" \r\n\t,", $sql[$pos])) {
                    $pos++;
                }
                if ($pos >= $len || $sql[$pos] === ';') {
                    break;
                }
                if ($sql[$pos] !== '(') {
                    break;
                }
                $pos++;
                $vals = [];

                while ($pos < $len) {
                    while ($pos < $len && str_contains(" \r\n\t", $sql[$pos])) {
                        $pos++;
                    }
                    if ($pos >= $len) {
                        break;
                    }

                    if ($sql[$pos] === "'") {
                        $pos++;
                        $buf = '';
                        while ($pos < $len) {
                            $ch = $sql[$pos];
                            if ($ch === '\\' && $pos + 1 < $len) {
                                $nxt = $sql[$pos + 1];
                                $buf .= match ($nxt) {
                                    'n' => "\n",
                                    'r' => "\r",
                                    't' => "\t",
                                    '0' => "\0",
                                    default => $nxt,
                                };
                                $pos += 2;
                                continue;
                            }
                            if ($ch === "'") {
                                if ($pos + 1 < $len && $sql[$pos + 1] === "'") {
                                    $buf .= "'";
                                    $pos += 2;
                                    continue;
                                }
                                $pos++;
                                break;
                            }
                            $buf .= $ch;
                            $pos++;
                        }
                        $vals[] = $buf;
                    } else {
                        $start = $pos;
                        while ($pos < $len && $sql[$pos] !== ',' && $sql[$pos] !== ')') {
                            $pos++;
                        }
                        $tok = trim(substr($sql, $start, $pos - $start));
                        $vals[] = strtoupper($tok) === 'NULL' ? null : $tok;
                    }

                    while ($pos < $len && str_contains(" \r\n\t", $sql[$pos])) {
                        $pos++;
                    }
                    if ($pos < $len && $sql[$pos] === ',') {
                        $pos++;
                    } elseif ($pos < $len && $sql[$pos] === ')') {
                        $pos++;
                        break;
                    }
                }

                if (count($vals) === count($cols)) {
                    $rows[] = array_combine($cols, $vals);
                }
            }

            $offset = $pos;
        }

        return $rows;
    }
}
