<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Advertisement;
use App\Models\Article;
use App\Models\Author;
use App\Models\Category;
use App\Models\Culture;
use App\Models\MediaItem;
use App\Models\SiteSetting;
use App\Models\Subscriber;
use App\Models\User;
use App\Services\LegacySqlImporter;
use App\Support\HtmlSanitizer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        return view('admin.dashboard', [
            'articles' => Article::with('categories')->latest()->paginate(20),
            'categories' => Category::orderBy('sort_order')->get(),
            'cultures' => Culture::orderBy('id')->get(),
            'ads' => Advertisement::orderByDesc('id')->get(),
            'authors' => Author::orderBy('id')->get(),
            'teamUsers' => User::where('role', '!=', 'reader')->orderBy('id')->get(),
            'mediaItems' => MediaItem::orderBy('sort_order')->latest()->get(),
            'subscribers' => Subscriber::latest()->take(100)->get(),
            'stats' => [
                'articles' => Article::count(),
                'published' => Article::published()->count(),
                'views' => Article::sum('views'),
                'categories' => Category::count(),
                'cultures' => Culture::count(),
                'media' => MediaItem::count(),
                'authors' => Author::count(),
            ],
            'settings' => SiteSetting::first(),
        ]);
    }

    public function createArticle()
    {
        return view('admin.articles.form', [
            'article' => new Article(),
            'categories' => Category::where('is_active', true)->orderBy('sort_order')->get(),
            'selectedCategoryIds' => [],
        ]);
    }

    public function storeArticle(Request $request)
    {
        $data = $this->validateArticle($request);
        $categoryIds = $data['category_ids'];
        unset($data['category_ids']);

        $data['slug'] = $data['slug'] ?: (Str::slug($data['title']) ?: 'news') . '-' . time();
        $data['image_url'] = $this->handleImageUpload($request, $data['image_url'] ?? null);
        unset($data['image_file']);
        $data['content'] = HtmlSanitizer::cleanArticleBody($data['content']);
        $data['tags'] = array_values(array_filter(array_map('trim', explode(',', (string) ($data['tags'] ?? '')))));
        $data['is_breaking'] = $request->boolean('is_breaking');
        $data['is_featured'] = $request->boolean('is_featured');
        $data['is_popular'] = $request->boolean('is_popular');
        $data['published_date_np'] = $data['published_date_np'] ?: now()->format('Y-m-d');

        $article = Article::create($data);
        $article->categories()->sync($categoryIds);

        return redirect()->route('admin.dashboard')->with('status', 'समाचार बहु–श्रेणीसहित सफलतापूर्वक प्रकाशित भयो।');
    }

    public function editArticle(Article $article)
    {
        return view('admin.articles.form', [
            'article' => $article->load('categories'),
            'categories' => Category::where('is_active', true)->orderBy('sort_order')->get(),
            'selectedCategoryIds' => $article->categories->pluck('id')->all(),
        ]);
    }

    public function updateArticle(Request $request, Article $article)
    {
        $data = $this->validateArticle($request, $article->id);
        $categoryIds = $data['category_ids'];
        unset($data['category_ids']);

        $data['image_url'] = $this->handleImageUpload($request, $data['image_url'] ?? $article->image_url);
        unset($data['image_file']);
        $data['content'] = HtmlSanitizer::cleanArticleBody($data['content']);
        $data['tags'] = array_values(array_filter(array_map('trim', explode(',', (string) ($data['tags'] ?? '')))));
        $data['is_breaking'] = $request->boolean('is_breaking');
        $data['is_featured'] = $request->boolean('is_featured');
        $data['is_popular'] = $request->boolean('is_popular');

        $article->update($data);
        $article->categories()->sync($categoryIds);

        return redirect()->route('admin.dashboard')->with('status', 'समाचार अद्यावधिक गरियो।');
    }

    public function destroyArticle(Article $article)
    {
        $article->delete();
        return back()->with('status', 'समाचार हटाइयो।');
    }

    public function storeCategory(Request $request)
    {
        $data = $request->validate([
            'name_np' => ['required', 'string', 'max:80'],
            'name_en' => ['required', 'string', 'max:80'],
            'sort_order' => ['nullable', 'integer'],
        ]);
        $slug = Str::slug($data['name_en']) ?: 'cat-' . time();
        Category::updateOrCreate(['slug' => $slug], [
            'name_np' => $data['name_np'],
            'name_en' => $data['name_en'],
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => true,
        ]);
        return back()->with('status', 'श्रेणी सुरक्षित गरियो।');
    }

    public function destroyCategory(Category $category)
    {
        $category->delete();
        return back()->with('status', 'श्रेणी हटाइयो।');
    }

    public function storeCulture(Request $request)
    {
        $data = $request->validate([
            'slug' => ['nullable', 'string', 'max:100'],
            'name_np' => ['required', 'string', 'max:120'],
            'name_en' => ['required', 'string', 'max:120'],
            'group_key' => ['required', 'in:janajati,khas_arya,madhesi,other'],
            'region_np' => ['required', 'string', 'max:200'],
            'region_en' => ['required', 'string', 'max:200'],
            'language_np' => ['required', 'string', 'max:200'],
            'language_en' => ['required', 'string', 'max:200'],
            'festivals_np' => ['required', 'string', 'max:300'],
            'festivals_en' => ['required', 'string', 'max:300'],
            'tradition_np' => ['required', 'string', 'max:400'],
            'tradition_en' => ['required', 'string', 'max:400'],
            'description_np' => ['required', 'string'],
            'description_en' => ['required', 'string'],
        ]);
        $slug = $data['slug'] ?: (Str::slug($data['name_en']) ?: 'cul-' . time());
        unset($data['slug']);
        Culture::updateOrCreate(['slug' => $slug], $data);
        return back()->with('status', 'जनजाति/संस्कृति विवरण अद्यावधिक भयो।');
    }

    public function storeAd(Request $request)
    {
        $data = $request->validate([
            'ad_id' => ['nullable', 'integer', 'exists:advertisements,id'],
            'title' => ['required', 'string', 'max:120'],
            'position' => ['required', 'string', 'max:60'],
            'size_label' => ['required', 'string', 'max:40'],
            'image_url' => ['nullable', 'string', 'max:600'],
            'image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:4096'],
            'target_url' => ['nullable', 'string', 'max:600'],
            'start_date' => ['nullable', 'date'],
            'expiry_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        if (!empty($data['image_url']) && !HtmlSanitizer::isSafeUrl($data['image_url'])) {
            return back()->with('error', 'मान्य विज्ञापन Image URL प्रयोग गर्नुहोस्।');
        }
        if (!empty($data['target_url']) && !HtmlSanitizer::isSafeUrl($data['target_url'])) {
            return back()->with('error', 'मान्य Target URL प्रयोग गर्नुहोस्।');
        }

        $existing = !empty($data['ad_id']) ? Advertisement::find($data['ad_id']) : null;
        $uploadedUrl = $this->handleImageUpload(
            $request,
            $data['image_url'] ?? $existing?->image_url,
            'ads',
            ''
        );

        $payload = [
            'title' => $data['title'],
            'position' => $data['position'],
            'size_label' => $data['size_label'],
            'image_url' => $uploadedUrl ?: null,
            'target_url' => $data['target_url'] ?: null,
            'start_date' => $data['start_date'] ?: null,
            'expiry_date' => $data['expiry_date'] ?: null,
            'is_active' => $request->boolean('is_active'),
        ];

        if ($existing) {
            $existing->update($payload);
            return back()->with('status', 'विज्ञापन अद्यावधिक गरियो।');
        }

        Advertisement::create($payload);
        return back()->with('status', 'नयाँ विज्ञापन सुरक्षित गरियो।');
    }

    public function destroyAd(Advertisement $ad)
    {
        $ad->delete();
        return back()->with('status', 'विज्ञापन हटाइयो।');
    }

    public function storeAuthor(Request $request)
    {
        $data = $request->validate([
            'author_id' => ['nullable', 'integer', 'exists:authors,id'],
            'name' => ['required', 'string', 'max:120'],
            'role' => ['required', 'string', 'max:100'],
            'initials' => ['nullable', 'string', 'max:8'],
            'bio' => ['nullable', 'string', 'max:600'],
            'login_email' => ['nullable', 'email', 'max:160'],
            'login_role' => ['nullable', 'in:author,reporter,editor,admin'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $initials = trim((string) ($data['initials'] ?? ''));
        if ($initials === '') {
            $initials = mb_substr(trim($data['name']), 0, 2);
        }

        $authorPayload = [
            'name' => $data['name'],
            'role' => $data['role'],
            'initials' => $initials,
            'bio' => $data['bio'] ?: null,
        ];

        if (!empty($data['author_id'])) {
            Author::where('id', $data['author_id'])->update($authorPayload);
            $message = 'लेखक / संवाददाता विवरण अद्यावधिक भयो।';
        } else {
            Author::create($authorPayload);
            $message = 'नयाँ लेखक / संवाददाता थपियो।';
        }

        if (!empty($data['login_email'])) {
            $existingUser = User::where('email', strtolower(trim($data['login_email'])))->first();
            if ($existingUser) {
                $userUpdate = [
                    'name' => $data['name'],
                    'role' => $existingUser->role === 'super_admin'
                        ? 'super_admin'
                        : ($data['login_role'] ?? $existingUser->role),
                ];
                if (!empty($data['password'])) {
                    $userUpdate['password'] = Hash::make($data['password']);
                }
                $existingUser->update($userUpdate);
                $message .= ' (लगइन खाता अद्यावधिक भयो।)';
            } elseif (!empty($data['password'])) {
                User::create([
                    'name' => $data['name'],
                    'email' => strtolower(trim($data['login_email'])),
                    'role' => $data['login_role'] ?? 'author',
                    'password' => Hash::make($data['password']),
                ]);
                $message .= ' (लगइन खाता सिर्जना भयो।)';
            } else {
                return back()->with('error', 'नयाँ लगइन खाता बनाउन कम्तीमा ८ अक्षरको पासवर्ड राख्नुहोस्।');
            }
        }

        return back()->with('status', $message);
    }

    public function destroyAuthor(Author $author)
    {
        $author->delete();
        return back()->with('status', 'लेखक / संवाददाता हटाइयो।');
    }

    public function resetUserPassword(Request $request, User $user)
    {
        $data = $request->validate([
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user->update([
            'password' => Hash::make($data['password']),
        ]);

        return back()->with('status', $user->name . ' को पासवर्ड सफलतापूर्वक रिसेट गरियो।');
    }

    public function storeMedia(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:220'],
            'kind' => ['required', 'in:video,short,podcast,playlist,gallery,audio'],
            'group_label_np' => ['required', 'string', 'max:80'],
            'thumbnail_url' => ['required', 'string', 'max:600'],
            'media_url' => ['nullable', 'string', 'max:600'],
            'duration' => ['nullable', 'string', 'max:20'],
            'published_date_np' => ['nullable', 'string', 'max:80'],
        ]);
        if (!HtmlSanitizer::isSafeUrl($data['thumbnail_url']) || (!empty($data['media_url']) && !HtmlSanitizer::isSafeUrl($data['media_url']))) {
            return back()->with('error', 'मान्य http/https वा /images/ URL प्रयोग गर्नुहोस्।');
        }
        MediaItem::create($data + [
            'group_key' => Str::slug($data['kind']),
            'published_date_np' => $data['published_date_np'] ?: now()->format('Y-m-d'),
            'is_active' => true,
        ]);
        return back()->with('status', 'मल्टिमिडिया सामग्री थपियो।');
    }

    public function destroyMedia(MediaItem $media)
    {
        $media->delete();
        return back()->with('status', 'मल्टिमिडिया सामग्री हटाइयो।');
    }

    public function importLegacySql(Request $request, LegacySqlImporter $importer)
    {
        $data = $request->validate([
            'sql_file' => ['required', 'file', 'max:25600'],
            'image_base' => ['nullable', 'string', 'max:300'],
        ]);

        $file = $request->file('sql_file');
        if (!$file || !$file->isValid()) {
            return back()->with('error', 'SQL फाइल अपलोड गर्न सकिएन।');
        }

        $ext = strtolower($file->getClientOriginalExtension());
        if ($ext !== 'sql') {
            return back()->with('error', 'कृपया मान्य .sql फाइल मात्र अपलोड गर्नुहोस्।');
        }

        $imageBase = trim((string) ($data['image_base'] ?? ''));
        if ($imageBase !== '' && !HtmlSanitizer::isSafeUrl($imageBase)) {
            return back()->with('error', 'मान्य http:// वा https:// Image Base URL मात्र प्रयोग गर्नुहोस्।');
        }

        $sql = (string) file_get_contents($file->getRealPath());
        if ($sql === '' || str_contains($sql, "\0")) {
            return back()->with('error', 'SQL फाइल खाली वा अमान्य छ।');
        }

        @set_time_limit(180);

        try {
            $result = $importer->importFromSql($sql, [
                'image_base' => $imageBase,
                'import_ads' => $request->boolean('import_ads'),
                'import_settings' => $request->boolean('import_settings'),
                'dry_run' => $request->boolean('dry_run'),
            ]);
        } catch (\Throwable $e) {
            return back()->with('error', 'SQL आयात गर्दा समस्या आयो: ' . $e->getMessage());
        }

        if ($result['found_articles'] === 0 && $result['found_ads'] === 0 && $result['found_settings'] === 0) {
            return back()->with('error', 'यस SQL फाइलमा news, posts वा articles टेबलको INSERT डाटा भेटिएन।');
        }

        if ($result['dry_run']) {
            return back()->with(
                'status',
                "जाँच (Dry Run) पूरा भयो — टेबल: {$result['source_table']} | समाचार: {$result['found_articles']} | विज्ञापन: {$result['found_ads']} | सेटिङ: {$result['found_settings']} (डाटाबेसमा कुनै परिवर्तन गरिएन)।"
            );
        }

        $msg = "सफल! {$result['imported_articles']} वटा पुराना समाचार आयात भए (टेबल: {$result['source_table']}, स्किप: {$result['skipped_articles']})";
        if ($request->boolean('import_ads')) {
            $msg .= " · विज्ञापन: {$result['imported_ads']}";
        }
        if ($result['settings_updated']) {
            $msg .= ' · साइट सेटिङ अद्यावधिक';
        }

        return back()->with('status', $msg);
    }

    public function updateSettings(Request $request)
    {
        $data = $request->validate([
            'site_name' => ['required', 'string', 'max:120'],
            'tagline' => ['nullable', 'string', 'max:280'],
            'address' => ['nullable', 'string', 'max:240'],
            'phone1' => ['nullable', 'string', 'max:60'],
            'phone2' => ['nullable', 'string', 'max:60'],
            'editorial_email' => ['nullable', 'email', 'max:160'],
            'ads_email' => ['nullable', 'email', 'max:160'],
            'director' => ['nullable', 'string', 'max:120'],
            'editor_in_chief' => ['nullable', 'string', 'max:120'],
            'registration_no' => ['nullable', 'string', 'max:120'],
        ]);
        SiteSetting::updateOrCreate(['id' => 1], $data);
        return back()->with('status', 'साइट सेटिङ अद्यावधिक भयो।');
    }

    private function validateArticle(Request $request, ?int $ignoreId = null): array
    {
        $uniqueRule = 'unique:articles,slug' . ($ignoreId ? ',' . $ignoreId : '');
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:240'],
            'subtitle' => ['nullable', 'string', 'max:320'],
            'slug' => ['nullable', 'string', 'max:160', $uniqueRule],
            'excerpt' => ['required', 'string', 'max:600'],
            'content' => ['required', 'string'],
            'category_ids' => ['required', 'array', 'min:1', 'max:10'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'province' => ['nullable', 'in:koshi,madhesh,bagmati,gandaki,lumbini,karnali,sudurpashchim'],
            'kicker' => ['nullable', 'string', 'max:80'],
            'author_name' => ['required', 'string', 'max:120'],
            'image_url' => ['nullable', 'string', 'max:600'],
            'image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:4096'],
            'image_caption' => ['nullable', 'string', 'max:300'],
            'video_url' => ['nullable', 'string', 'max:600'],
            'audio_url' => ['nullable', 'string', 'max:600'],
            'tags' => ['nullable', 'string'],
            'status' => ['required', 'in:published,draft,scheduled'],
            'section_placement' => ['required', 'string', 'max:60'],
            'published_date_np' => ['nullable', 'string', 'max:80'],
        ]);

        if (!empty($validated['image_url']) && !HtmlSanitizer::isSafeUrl($validated['image_url'])) {
            abort(422, 'Invalid image URL scheme.');
        }

        if (!$request->hasFile('image_file') && empty(trim((string) ($validated['image_url'] ?? '')))) {
            $validated['image_url'] = '/images/hero_mustang.jpg';
        }

        return $validated;
    }

    private function handleImageUpload(Request $request, ?string $fallbackUrl, string $subdir = 'articles', string $defaultUrl = '/images/hero_mustang.jpg'): string
    {
        if ($request->hasFile('image_file') && $request->file('image_file')->isValid()) {
            $file = $request->file('image_file');
            $ext = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension());
            if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) {
                abort(422, 'Only JPG, PNG, WebP, or GIF images are allowed.');
            }
            $safeSubdir = in_array($subdir, ['articles', 'ads'], true) ? $subdir : 'articles';
            $dir = public_path('uploads/' . $safeSubdir);
            if (!is_dir($dir)) {
                mkdir($dir, 0755, true);
            }
            $filename = Str::uuid()->toString() . '.' . $ext;
            $file->move($dir, $filename);
            return '/uploads/' . $safeSubdir . '/' . $filename;
        }

        return trim((string) ($fallbackUrl ?: $defaultUrl));
    }
}
