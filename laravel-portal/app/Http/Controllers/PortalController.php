<?php

namespace App\Http\Controllers;

use App\Models\Advertisement;
use App\Models\Article;
use App\Models\CalendarEvent;
use App\Models\Category;
use App\Models\Comment;
use App\Models\Culture;
use App\Models\MediaItem;
use App\Models\SiteSetting;
use App\Models\Subscriber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class PortalController extends Controller
{
    private function sharedData(): array
    {
        $categories = Category::where('is_active', true)->orderBy('sort_order')->get();
        $tickerArticles = Article::published()->with('categories')->latest()->take(10)->get();

        return [
            'settings' => SiteSetting::first(),
            'categories' => $categories,
            'tickerArticles' => $tickerArticles,
            'ads' => Advertisement::currentlyActive()->orderBy('id')->get()->keyBy('position'),
        ];
    }

    public function home()
    {
        $published = Article::published()->with('categories')->latest()->take(80)->get();

        $provinces = [
            'koshi' => ['name' => 'कोशी प्रदेश', 'capital' => 'विराटनगर'],
            'madhesh' => ['name' => 'मधेश प्रदेश', 'capital' => 'जनकपुरधाम'],
            'bagmati' => ['name' => 'बागमती प्रदेश', 'capital' => 'हेटौंडा'],
            'gandaki' => ['name' => 'गण्डकी प्रदेश', 'capital' => 'पोखरा'],
            'lumbini' => ['name' => 'लुम्बिनी प्रदेश', 'capital' => 'देउखुरी'],
            'karnali' => ['name' => 'कर्णाली प्रदेश', 'capital' => 'वीरेन्द्रनगर'],
            'sudurpashchim' => ['name' => 'सुदूरपश्चिम प्रदेश', 'capital' => 'गोदावरी'],
        ];

        $byCat = fn (string $slug, int $limit = 4) => $published
            ->filter(fn (Article $a) => $a->categories->contains('slug', $slug))
            ->take($limit)
            ->values();

        $hero = $published->firstWhere('section_placement', 'hero') ?? $published->first();
        $remaining = $published->reject(fn (Article $a) => $hero && $a->id === $hero->id)->values();

        $banner = $remaining->firstWhere('section_placement', 'featured_banner') ?? $remaining->first();
        $afterBanner = $remaining->reject(fn (Article $a) => $banner && $a->id === $banner->id)->values();

        $mediaItems = MediaItem::where('is_active', true)->orderBy('sort_order')->get();
        $videos = $mediaItems->where('kind', 'video')->values();
        $podcasts = $mediaItems->where('kind', 'podcast')->values();
        $shorts = $mediaItems->where('kind', 'short')->values();
        $playlists = $mediaItems->where('kind', 'playlist')->values();
        $galleries = $mediaItems->where('kind', 'gallery')->values();

        $science = $byCat('tech', 4);
        if ($science->isEmpty()) {
            $science = $afterBanner->where('section_placement', 'science')->take(4)->values();
        }
        $culture = $byCat('culture', 4);
        if ($culture->isEmpty()) {
            $culture = $byCat('literature', 4);
        }
        $sports = $byCat('sports', 5);
        $interviews = $byCat('interview', 4);
        if ($interviews->isEmpty()) {
            $interviews = $byCat('opinion', 4);
        }
        $world = $byCat('world', 4);
        if ($world->isEmpty()) {
            $world = $byCat('international', 4);
        }

        // Group province articles strictly by province slug; allow multi-cat articles too
        $provinceArticles = $published
            ->filter(fn (Article $a) => !empty($a->province))
            ->groupBy('province');

        $popularArticles = Article::published()
            ->with('categories')
            ->orderByDesc('views')
            ->take(6)
            ->get();

        return view('home', array_merge($this->sharedData(), [
            'needsSeed' => $published->isEmpty(),
            'hero' => $hero,
            'heroRight' => $afterBanner->take(3),
            'banner' => $banner,
            'mainNewsLead' => $afterBanner->firstWhere('section_placement', 'news_lead') ?? $afterBanner->first(),
            'mainNewsList' => $afterBanner->take(6),
            'latestNews' => $published->take(8),
            'popularArticles' => $popularArticles,
            'provinces' => $provinces,
            'provinceArticles' => $provinceArticles,
            'scienceArticles' => $science->isNotEmpty() ? $science : $afterBanner->skip(2)->take(4),
            'cultureArticles' => $culture->isNotEmpty() ? $culture : $afterBanner->skip(4)->take(4),
            'sportsArticles' => $sports->isNotEmpty() ? $sports : $afterBanner->skip(1)->take(5),
            'interviewArticles' => $interviews->isNotEmpty() ? $interviews : $afterBanner->skip(3)->take(4),
            'worldArticles' => $world->isNotEmpty() ? $world : $afterBanner->skip(5)->take(4),
            'mediaItems' => $mediaItems,
            'videos' => $videos,
            'podcasts' => $podcasts,
            'shorts' => $shorts,
            'playlists' => $playlists,
            'galleries' => $galleries,
        ]));
    }

    public function article(string $slug)
    {
        $article = Article::published()->with(['categories', 'comments'])->where('slug', $slug)->firstOrFail();
        $article->increment('views');

        $catIds = $article->categories->pluck('id')->all();
        $related = Article::published()
            ->with('categories')
            ->where('id', '!=', $article->id)
            ->when(!empty($catIds), fn ($q) => $q->whereHas('categories', fn ($c) => $c->whereIn('categories.id', $catIds)))
            ->latest()
            ->take(4)
            ->get();

        $popular = Article::published()->with('categories')->where('id', '!=', $article->id)->orderByDesc('views')->take(6)->get();
        $prevArticle = Article::published()->where('id', '<', $article->id)->orderByDesc('id')->first();
        $nextArticle = Article::published()->where('id', '>', $article->id)->orderBy('id')->first();

        return view('article', array_merge($this->sharedData(), compact('article', 'related', 'popular', 'prevArticle', 'nextArticle')));
    }

    public function category(string $slug)
    {
        $category = Category::where('slug', $slug)->firstOrFail();
        // Multi-category aware query using article_category pivot table
        $articles = $category->articles()->published()->with('categories')->latest()->paginate(12);

        return view('archive', array_merge($this->sharedData(), [
            'heading' => $category->name_np,
            'subtitle' => $category->description ?? $category->name_en,
            'articles' => $articles,
        ]));
    }

    public function search(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $articles = Article::published()
            ->with('categories')
            ->when($q !== '', function ($query) use ($q) {
                $like = '%' . $q . '%';
                $query->where(function ($sub) use ($like) {
                    $sub->where('title', 'like', $like)
                        ->orWhere('excerpt', 'like', $like)
                        ->orWhere('content', 'like', $like);
                });
            })
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return view('archive', array_merge($this->sharedData(), [
            'heading' => $q ? "खोज नतिजा: “{$q}”" : 'सबै समाचार',
            'subtitle' => 'नेपाली तथा English Unicode खोज',
            'articles' => $articles,
            'query' => $q,
        ]));
    }

    public function policy(string $slug)
    {
        abort_unless(in_array($slug, ['about', 'privacy', 'editorial'], true), 404);
        return view('policy', array_merge($this->sharedData(), compact('slug')));
    }

    public function localBodies()
    {
        return view('local', $this->sharedData());
    }

    public function cultures(Request $request)
    {
        $lang = $request->query('lang') === 'en' ? 'en' : 'np';
        $group = $request->query('group', 'all');
        $q = trim((string) $request->query('q', ''));

        $cultures = Culture::query()
            ->when($group !== 'all', fn ($query) => $query->where('group_key', $group))
            ->when($q !== '', function ($query) use ($q) {
                $like = '%' . $q . '%';
                $query->where(function ($sub) use ($like) {
                    $sub->where('name_np', 'like', $like)
                        ->orWhere('name_en', 'like', $like)
                        ->orWhere('language_np', 'like', $like)
                        ->orWhere('description_np', 'like', $like)
                        ->orWhere('description_en', 'like', $like);
                });
            })
            ->orderBy('id')
            ->get();

        return view('cultures', array_merge($this->sharedData(), compact('cultures', 'lang', 'group', 'q')));
    }

    public function unicode()
    {
        return view('unicode', $this->sharedData());
    }

    public function calendar(Request $request)
    {
        $events = $request->user()
            ? $request->user()->calendarEvents()->orderBy('event_date')->get()
            : collect();

        return view('calendar', array_merge($this->sharedData(), compact('events')));
    }

    public function storeEvent(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'event_date' => ['required', 'date'],
            'event_time' => ['nullable', 'string', 'max:20'],
            'note' => ['nullable', 'string', 'max:600'],
            'category' => ['required', 'in:personal,reminder,meeting,festival'],
        ]);
        $request->user()->calendarEvents()->create($data);
        return back()->with('status', 'इभेन्ट र रिमाइन्डर सुरक्षित भयो।');
    }

    public function toggleEvent(Request $request, CalendarEvent $event)
    {
        abort_unless($event->user_id === $request->user()->id, 403);
        $event->update(['completed' => !$event->completed]);
        return back();
    }

    public function destroyEvent(Request $request, CalendarEvent $event)
    {
        abort_unless($event->user_id === $request->user()->id, 403);
        $event->delete();
        return back()->with('status', 'रिमाइन्डर हटाइयो।');
    }

    public function games(Request $request)
    {
        $allowed = ['ludo', 'baghchal', 'chess', 'snake', '2048', 'tictactoe', 'memory', 'quiz'];
        $game = in_array($request->query('game'), $allowed, true)
            ? $request->query('game')
            : 'ludo';
        return view('games', array_merge($this->sharedData(), compact('game')));
    }

    public function storeComment(Request $request, Article $article)
    {
        $data = $request->validate(['body' => ['required', 'string', 'max:1200']]);
        Comment::create([
            'article_id' => $article->id,
            'user_id' => $request->user()->id,
            'author_name' => $request->user()->name,
            'body' => $data['body'],
            'status' => 'approved',
        ]);
        return back()->with('status', 'तपाईंको प्रतिक्रिया प्रकाशित भयो।');
    }

    public function subscribe(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:200']]);
        Subscriber::firstOrCreate(['email' => strtolower(trim($data['email']))]);
        return back()->with('status', 'न्यूजलेटर सफलतापूर्वक सब्सक्राइब भयो।');
    }

    public function showPasswordForm()
    {
        return view('auth.password', $this->sharedData());
    }

    public function updatePassword(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $request->user()->update([
            'password' => Hash::make($data['password']),
        ]);

        return back()->with('status', 'तपाईंको पासवर्ड सुरक्षित रूपमा परिवर्तन गरियो।');
    }
}
