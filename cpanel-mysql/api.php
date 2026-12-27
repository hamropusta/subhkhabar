<?php
/**
 * Subhkhabar — Lightweight PHP + MySQL REST API for cPanel Hosting
 * Endpoints (via ?resource=... or .htaccess rewrite /api/<resource>):
 *   GET  /api.php?resource=articles
 *   POST /api.php?resource=articles   (Bearer ADMIN_API_TOKEN required, supports multi-category `categorySlugs`)
 *   GET  /api.php?resource=categories
 *   GET  /api.php?resource=cultures
 *   POST /api.php?resource=cultures   (Bearer ADMIN_API_TOKEN required)
 *   POST /api.php?resource=subscribe
 */

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    jsonOut(['ok' => true]);
}

$method = $_SERVER['REQUEST_METHOD'];
$resource = preg_replace('/[^a-z_]/', '', $_GET['resource'] ?? 'articles');
$id = preg_replace('/[^a-zA-Z0-9_-]/', '', $_GET['id'] ?? '');
$rawBody = file_get_contents('php://input');
$body = $rawBody ? (json_decode($rawBody, true) ?: []) : [];

try {
    $pdo = getPdo();

    if ($resource === 'categories' && $method === 'GET') {
        $stmt = $pdo->query('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC');
        jsonOut($stmt->fetchAll());
    }

    if ($resource === 'articles' && $method === 'GET') {
        $stmt = $pdo->query('SELECT * FROM articles WHERE status = "published" ORDER BY created_at DESC LIMIT 100');
        $articles = $stmt->fetchAll();
        $catStmt = $pdo->prepare('SELECT category_slug, category_name_np FROM article_categories WHERE article_id = ?');
        foreach ($articles as &$art) {
            $catStmt->execute([$art['id']]);
            $rows = $catStmt->fetchAll();
            $art['categorySlugs'] = $rows ? array_column($rows, 'category_slug') : [$art['primary_category_slug']];
            $art['categoryNamesNp'] = $rows ? array_column($rows, 'category_name_np') : [$art['primary_category_name_np']];
            $art['tags'] = $art['tags_json'] ? json_decode($art['tags_json'], true) : [];
        }
        jsonOut($articles);
    }

    if ($resource === 'articles' && $method === 'POST') {
        requireAdmin();
        $artId = preg_replace('/[^a-zA-Z0-9_-]/', '-', $body['id'] ?? ('art-' . time()));
        $title = mb_substr(trim($body['title'] ?? ''), 0, 240);
        if (!$title) {
            jsonOut(['error' => 'Title is required'], 400);
        }

        $slugs = array_slice(array_filter(array_map('strval', $body['categorySlugs'] ?? [])), 0, 10);
        if (empty($slugs)) {
            $slugs = [strval($body['categorySlug'] ?? 'news')];
        }
        $names = array_slice(array_map('strval', $body['categoryNamesNp'] ?? []), 0, 10);
        $primarySlug = $slugs[0];
        $primaryName = $names[0] ?? strval($body['categoryNameNp'] ?? 'समाचार');

        $pdo->beginTransaction();
        $sql = 'INSERT INTO articles
            (id, title, subtitle, slug, excerpt, content, primary_category_slug, primary_category_name_np,
             province, kicker, author_name, author_avatar, image_url, image_caption, video_url, audio_url,
             tags_json, status, section_placement, is_breaking, is_featured, is_popular, published_date_np,
             views, seo_title, seo_description)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            ON DUPLICATE KEY UPDATE
             title=VALUES(title), subtitle=VALUES(subtitle), excerpt=VALUES(excerpt), content=VALUES(content),
             primary_category_slug=VALUES(primary_category_slug), primary_category_name_np=VALUES(primary_category_name_np),
             province=VALUES(province), status=VALUES(status), section_placement=VALUES(section_placement),
             image_url=VALUES(image_url), tags_json=VALUES(tags_json)';
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $artId,
            $title,
            mb_substr($body['subtitle'] ?? '', 0, 320),
            mb_substr($body['slug'] ?? $artId, 0, 140),
            mb_substr($body['excerpt'] ?? '', 0, 600),
            $body['content'] ?? '',
            $primarySlug,
            $primaryName,
            mb_substr($body['province'] ?? '', 0, 40),
            mb_substr($body['kicker'] ?? '', 0, 80),
            mb_substr($body['authorName'] ?? 'सम्पादकीय', 0, 120),
            mb_substr($body['authorAvatar'] ?? '', 0, 600),
            mb_substr($body['imageUrl'] ?? '', 0, 600),
            mb_substr($body['imageCaption'] ?? '', 0, 300),
            mb_substr($body['videoUrl'] ?? '', 0, 600),
            mb_substr($body['audioUrl'] ?? '', 0, 600),
            json_encode(array_slice($body['tags'] ?? [], 0, 10), JSON_UNESCAPED_UNICODE),
            in_array($body['status'] ?? 'published', ['published','draft','scheduled'], true) ? $body['status'] : 'published',
            mb_substr($body['sectionPlacement'] ?? 'news_list', 0, 60),
            !empty($body['isBreaking']) ? 1 : 0,
            !empty($body['isFeatured']) ? 1 : 0,
            !empty($body['isPopular']) ? 1 : 0,
            mb_substr($body['publishedDateNp'] ?? '', 0, 80),
            max(0, intval($body['views'] ?? 0)),
            mb_substr($body['seoTitle'] ?? $title, 0, 180),
            mb_substr($body['seoDescription'] ?? ($body['excerpt'] ?? ''), 0, 360),
        ]);

        // Replace multi-category pivot rows
        $pdo->prepare('DELETE FROM article_categories WHERE article_id = ?')->execute([$artId]);
        $insCat = $pdo->prepare('INSERT IGNORE INTO article_categories (article_id, category_slug, category_name_np) VALUES (?,?,?)');
        foreach ($slugs as $idx => $s) {
            $insCat->execute([$artId, $s, $names[$idx] ?? $s]);
        }
        $pdo->commit();
        jsonOut(['ok' => true, 'id' => $artId, 'categories' => $slugs], 201);
    }

    if ($resource === 'cultures' && $method === 'GET') {
        $stmt = $pdo->query('SELECT * FROM cultures ORDER BY name_en ASC');
        jsonOut($stmt->fetchAll());
    }

    if ($resource === 'cultures' && $method === 'POST') {
        requireAdmin();
        $cid = preg_replace('/[^a-zA-Z0-9_-]/', '-', $body['id'] ?? ('cul-' . time()));
        $sql = 'INSERT INTO cultures
            (id, name_np, name_en, group_key, region_np, region_en, language_np, language_en,
             festivals_np, festivals_en, tradition_np, tradition_en, description_np, description_en)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            ON DUPLICATE KEY UPDATE
             name_np=VALUES(name_np), name_en=VALUES(name_en), group_key=VALUES(group_key),
             region_np=VALUES(region_np), region_en=VALUES(region_en),
             language_np=VALUES(language_np), language_en=VALUES(language_en),
             festivals_np=VALUES(festivals_np), festivals_en=VALUES(festivals_en),
             tradition_np=VALUES(tradition_np), tradition_en=VALUES(tradition_en),
             description_np=VALUES(description_np), description_en=VALUES(description_en)';
        $pdo->prepare($sql)->execute([
            $cid,
            mb_substr($body['nameNp'] ?? '', 0, 120),
            mb_substr($body['nameEn'] ?? '', 0, 120),
            in_array($body['group'] ?? 'janajati', ['janajati','khas_arya','madhesi','other'], true) ? $body['group'] : 'janajati',
            mb_substr($body['regionNp'] ?? '', 0, 200),
            mb_substr($body['regionEn'] ?? '', 0, 200),
            mb_substr($body['languageNp'] ?? '', 0, 200),
            mb_substr($body['languageEn'] ?? '', 0, 200),
            mb_substr($body['festivalsNp'] ?? '', 0, 300),
            mb_substr($body['festivalsEn'] ?? '', 0, 300),
            mb_substr($body['traditionNp'] ?? '', 0, 400),
            mb_substr($body['traditionEn'] ?? '', 0, 400),
            $body['descriptionNp'] ?? '',
            $body['descriptionEn'] ?? '',
        ]);
        jsonOut(['ok' => true, 'id' => $cid], 201);
    }

    if ($resource === 'subscribe' && $method === 'POST') {
        $email = strtolower(trim($body['email'] ?? ''));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonOut(['error' => 'Invalid email'], 400);
        }
        $subId = 'sub-' . substr(hash('sha256', $email), 0, 24);
        $pdo->prepare('INSERT IGNORE INTO subscribers (id, email) VALUES (?, ?)')->execute([$subId, $email]);
        jsonOut(['ok' => true], 201);
    }

    jsonOut(['error' => 'Not Found'], 404);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    jsonOut(['error' => 'Database error'], 500);
}
