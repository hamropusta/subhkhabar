@extends('layouts.app')

@section('content')
<main class="py-3">
  <!-- Header Advertisement -->
  <div class="container mb-3">
    @include('partials.ad-slot', ['position' => 'header', 'sizeLabel' => '1320 × 90', 'class' => 'py-3'])
  </div>

  @if($needsSeed ?? false)
    <section class="container my-4">
      <div class="border border-danger bg-danger-subtle p-4">
        <h2 class="h5 fw-bold text-danger mb-2"><i class="fa-solid fa-triangle-exclamation me-2"></i>डाटाबेसमा समाचार अझै राखिएको छैन (Database Empty)</h2>
        <p class="small mb-2">तपाईंको Laravel पोर्टल चलिरहेको छ, तर MySQL डाटाबेसमा <code>categories</code>, <code>articles</code> र <code>media_items</code> खाली छन्। कृपया टर्मिनलमा यी कमान्ड चलाउनुहोस्:</p>
        <div class="bg-dark text-light p-3 small font-monospace mb-2">
          <div># १. सबै नमूना समाचार, प्रदेश, संस्कृति र विज्ञापन भर्न:</div>
          <div class="text-warning">php artisan migrate --seed</div>
          <div class="mt-2"># २. पुरानो Hamropusta SQL बाट ४३५+ वास्तविक समाचार आयात गर्न:</div>
          <div class="text-warning">php artisan portal:import-legacy database/sql/hamropustacom_pusta.sql --import-settings --image-base=https://hamropusta.com.np/storage/</div>
        </div>
        <p class="small text-muted mb-0">कमान्ड चलाएर यो पेज Refresh गर्नुहोस् — सबै समाचार, प्रदेश ट्याब, मल्टिमिडिया र मेनु स्वतः देखिनेछन्।</p>
      </div>
    </section>
  @endif

  <!-- 1. Hero Breaking News + Right Featured Stack -->
  @if($hero)
    <section class="container mb-4">
      <div class="row g-3">
        <div class="col-lg-8">
          <a href="{{ route('article.show', $hero->slug) }}" class="hero-card">
            <img src="{{ $hero->safeImageUrl() }}" alt="{{ $hero->title }}">
            <div class="hero-overlay">
              <div class="d-flex flex-wrap gap-2 mb-2">
                @if($hero->kicker)
                  <span class="kicker-tag"><i class="fa-solid fa-bolt me-1"></i>{{ $hero->kicker }}</span>
                @endif
                @foreach($hero->categories->take(2) as $c)
                  <span class="bg-dark bg-opacity-75 text-white px-2 py-1 small fw-semibold">{{ $c->name_np }}</span>
                @endforeach
              </div>
              <h1 class="fw-bold display-6 mb-2">{{ $hero->title }}</h1>
              <p class="text-white-50 small d-none d-md-block mb-2" style="max-width: 680px;">{{ Str::limit($hero->excerpt, 150) }}</p>
              <div class="small text-white-50">
                <span class="text-white fw-semibold">{{ $hero->author_name }}</span> · {{ $hero->published_date_np }} · {{ number_format($hero->views) }} views
              </div>
            </div>
          </a>
        </div>
        <div class="col-lg-4 d-flex flex-column gap-3">
          @foreach($heroRight as $item)
            <a href="{{ route('article.show', $item->slug) }}" class="article-card d-flex gap-3 border-bottom pb-3">
              <div class="thumb-wrap flex-shrink-0 position-relative" style="width: 120px; height: 84px;">
                <img src="{{ $item->safeImageUrl() }}" alt="{{ $item->title }}" class="w-100 h-100 object-fit-cover">
                @if($item->video_url)
                  <span class="play-badge" style="width: 30px; height: 30px; font-size: 11px;"><i class="fa-solid fa-play"></i></span>
                @endif
              </div>
              <div class="flex-grow-1">
                <div class="small text-danger fw-bold">{{ $item->categories->first()->name_np ?? 'समाचार' }}</div>
                <h3 class="h6 fw-bold card-title-link mb-1 lh-sm">{{ Str::limit($item->title, 72) }}</h3>
                <div class="text-muted" style="font-size: 11px;">{{ $item->published_date_np }}</div>
              </div>
            </a>
          @endforeach
          @include('partials.ad-slot', ['position' => 'hero_side', 'sizeLabel' => '360 × 120', 'class' => 'py-4 mt-auto'])
        </div>
      </div>
    </section>
  @endif

  <!-- Ad Banner A (1320 x 100) -->
  <div class="container mb-4">
    @include('partials.ad-slot', ['position' => 'banner_1320x100_a', 'sizeLabel' => '1320 × 100', 'class' => 'py-4'])
  </div>

  <!-- 2. Secondary Featured Full-Width Banner -->
  @if($banner && (!$hero || $banner->id !== $hero->id))
    <section class="container mb-4">
      <a href="{{ route('article.show', $banner->slug) }}" class="banner-card">
        <img src="{{ $banner->safeImageUrl() }}" alt="{{ $banner->title }}">
        <div class="hero-overlay text-center align-items-center">
          <span class="kicker-tag mb-2">{{ $banner->categories->first()->name_np ?? 'विशेष समाचार' }}</span>
          <h2 class="fw-bold h2 mb-2" style="max-width: 820px;">{{ $banner->title }}</h2>
          <div class="small text-white-50">{{ $banner->author_name }} · {{ $banner->published_date_np }}</div>
        </div>
      </a>
    </section>
  @endif

  <!-- Ad Banner B -->
  <div class="container mb-4">
    @include('partials.ad-slot', ['position' => 'banner_1320x100_b', 'sizeLabel' => '1320 × 100', 'class' => 'py-4'])
  </div>

  <!-- 3. Main News (समाचार) + Podcast/Popular Sidebar -->
  <section class="container my-5">
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="section-head">
          <h2 class="section-head-accent">समाचार</h2>
          <a href="{{ route('category.show', 'news') }}" class="section-more">सबै समाचार <i class="fa-solid fa-arrow-right ms-1"></i></a>
        </div>
        @if($mainNewsLead)
          <a href="{{ route('article.show', $mainNewsLead->slug) }}" class="article-card d-block mb-4 border-bottom pb-3">
            <div class="ratio ratio-16x9 thumb-wrap mb-3 position-relative">
              <img src="{{ $mainNewsLead->safeImageUrl() }}" alt="{{ $mainNewsLead->title }}" class="w-100 h-100 object-fit-cover">
            </div>
            <div class="small text-danger fw-bold">{{ $mainNewsLead->categories->pluck('name_np')->join(' · ') }}</div>
            <h3 class="h4 fw-bold card-title-link mt-1">{{ $mainNewsLead->title }}</h3>
            <p class="small text-muted mb-0">{{ Str::limit($mainNewsLead->excerpt, 170) }}</p>
          </a>
        @endif
        <div class="row g-3">
          @foreach($mainNewsList->skip(1)->take(4) as $art)
            <div class="col-md-6">
              <a href="{{ route('article.show', $art->slug) }}" class="article-card d-flex gap-3 border-bottom pb-3 h-100">
                <div class="thumb-wrap flex-shrink-0" style="width: 112px; height: 80px;">
                  <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="w-100 h-100 object-fit-cover">
                </div>
                <div>
                  <div class="small text-danger fw-semibold">{{ $art->categories->first()->name_np ?? 'समाचार' }}</div>
                  <h4 class="h6 fw-bold card-title-link mb-1 lh-sm">{{ Str::limit($art->title, 70) }}</h4>
                  <div class="text-muted" style="font-size: 11px;">{{ $art->published_date_np }}</div>
                </div>
              </a>
            </div>
          @endforeach
        </div>
      </div>

      <!-- Sidebar: Popular + Podcast -->
      <aside class="col-lg-4">
        <div class="section-head">
          <h2>लोकप्रिय समाचार</h2>
        </div>
        <div class="mb-4">
          @forelse($popularArticles as $idx => $pop)
            <a href="{{ route('article.show', $pop->slug) }}" class="article-card d-flex align-items-start gap-3 border-bottom py-2">
              <span class="fw-bold fs-4 text-danger opacity-75 lh-1" style="min-width: 24px;">{{ $idx + 1 }}</span>
              <div>
                <h4 class="small fw-bold card-title-link mb-1 lh-sm">{{ $pop->title }}</h4>
                <div class="text-muted" style="font-size: 11px;">{{ number_format($pop->views) }} views</div>
              </div>
            </a>
          @empty
            <div class="small text-muted">हाल लोकप्रिय समाचार उपलब्ध छैन।</div>
          @endforelse
        </div>

        @if(($podcasts ?? collect())->count() > 0)
          <div class="section-head mt-4">
            <h2 class="h5">पडकास्ट</h2>
          </div>
          <div class="d-flex flex-column gap-2">
            @foreach($podcasts->take(3) as $pod)
              <div class="border p-2 bg-light d-flex gap-2 align-items-center">
                <img src="{{ $pod->thumbnail_url }}" alt="{{ $pod->title }}" style="width: 64px; height: 64px;" class="object-fit-cover flex-shrink-0">
                <div class="small">
                  <div class="fw-bold lh-sm">{{ Str::limit($pod->title, 58) }}</div>
                  <div class="text-muted" style="font-size: 11px;"><i class="fa-solid fa-headphones text-danger me-1"></i>{{ $pod->duration }}</div>
                </div>
              </div>
            @endforeach
          </div>
        @endif
      </aside>
    </div>
  </section>

  <!-- 4. Province Tabs Section (प्रदेश — ७ प्रदेश) -->
  <section class="container my-5 py-4 bg-light border px-3 px-md-4">
    <div class="d-flex flex-wrap align-items-center justify-content-between border-bottom border-dark pb-2 mb-4 gap-3">
      <div>
        <h2 class="h4 fw-bold mb-0 section-head-accent">प्रदेश समाचार</h2>
        <div class="small text-muted">प्रदेश छान्नुहोस् र फरक–फरक प्रदेशका ताजा समाचार हेर्नुहोस्</div>
      </div>
      <ul class="nav nav-pills province-tabs gap-1" role="tablist">
        @foreach($provinces as $slug => $meta)
          <li class="nav-item" role="presentation">
            <button class="nav-link {{ $loop->first ? 'active' : '' }}"
                    data-bs-toggle="tab" data-bs-target="#prov-{{ $slug }}" type="button" role="tab">
              {{ str_replace(' प्रदेश', '', $meta['name']) }}
            </button>
          </li>
        @endforeach
      </ul>
    </div>
    <div class="tab-content">
      @foreach($provinces as $slug => $meta)
        <div class="tab-pane fade {{ $loop->first ? 'show active' : '' }}" id="prov-{{ $slug }}" role="tabpanel">
          <div class="d-flex justify-content-between align-items-center mb-3 small text-muted">
            <span><strong class="text-dark">{{ $meta['name'] }}</strong> · राजधानी: {{ $meta['capital'] }}</span>
            <a href="{{ route('local') }}" class="text-danger text-decoration-none fw-semibold">पालिका विवरण हेर्नुहोस् →</a>
          </div>
          <div class="row g-4">
            @forelse($provinceArticles->get($slug, collect())->take(6) as $art)
              <div class="col-md-6 col-lg-4">
                <a href="{{ route('article.show', $art->slug) }}" class="article-card bg-white border p-2 d-block h-100">
                  <div class="ratio ratio-16x9 thumb-wrap mb-2">
                    <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="object-fit-cover w-100 h-100">
                  </div>
                  <div class="small text-danger fw-semibold">{{ $art->categories->pluck('name_np')->join(' · ') }}</div>
                  <h3 class="h6 fw-bold card-title-link mt-1 mb-1">{{ $art->title }}</h3>
                  <div class="text-muted" style="font-size: 11px;">{{ $art->published_date_np }}</div>
                </a>
              </div>
            @empty
              <div class="col-12 text-muted small py-3 bg-white border text-center">
                {{ $meta['name'] }}मा हाल समाचार उपलब्ध छैन। Admin CMS बाट प्रदेश छनौट गरी पोस्ट गर्न वा <code>php artisan db:seed</code> चलाउन सक्नुहुन्छ।
              </div>
            @endforelse
          </div>
        </div>
      @endforeach
    </div>
  </section>

  <!-- 5. Dark Multimedia Band (मल्टिमिडिया) -->
  <section class="dark-band py-5 my-5">
    <div class="container">
      <div class="section-head">
        <h2 class="text-white section-head-accent">मल्टिमिडिया र भिडियो</h2>
        <span class="small text-white-50">बहस · भिडियो · फोटो फिचर</span>
      </div>
      <div class="row g-4">
        @forelse($mediaItems->take(8) as $m)
          <div class="col-md-6 col-lg-3">
            @php $mHref = !empty($m->media_url) && \App\Support\HtmlSanitizer::isSafeUrl($m->media_url) ? $m->media_url : '#'; @endphp
            <a href="{{ $mHref }}" @if($mHref !== '#') target="_blank" rel="noopener noreferrer" @endif class="media-card">
              <div class="ratio ratio-16x9 bg-black position-relative overflow-hidden">
                <img src="{{ $m->thumbnail_url }}" alt="{{ $m->title }}" class="object-fit-cover w-100 h-100">
                @if(in_array($m->kind, ['video', 'short', 'playlist']))
                  <span class="play-badge"><i class="fa-solid fa-play"></i></span>
                @endif
              </div>
              <div class="p-3">
                <div class="small text-danger fw-semibold">{{ $m->group_label_np }} @if($m->duration) · {{ $m->duration }} @endif</div>
                <h3 class="h6 fw-bold mt-1 mb-0 text-white lh-sm">{{ $m->title }}</h3>
              </div>
            </a>
          </div>
        @empty
          <div class="col-12 text-center text-white-50 small py-4">हाल मल्टिमिडिया सामग्री थपिएको छैन।</div>
        @endforelse
      </div>
    </div>
  </section>

  <!-- Ad Banner C -->
  <div class="container mb-4">
    @include('partials.ad-slot', ['position' => 'banner_1320x100_c', 'sizeLabel' => '1320 × 100', 'class' => 'py-4'])
  </div>

  <!-- 6. Science & Tech + 360x480 Sidebar Ad -->
  <section class="container my-5">
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="section-head">
          <h2 class="section-head-accent">विज्ञान तथा प्रविधि</h2>
          <a href="{{ route('category.show', 'tech') }}" class="section-more">थप समाचार →</a>
        </div>
        <div class="row g-3">
          @foreach($scienceArticles as $art)
            <div class="col-md-6">
              <a href="{{ route('article.show', $art->slug) }}" class="article-card d-block h-100 border-bottom pb-3">
                <div class="ratio ratio-16x9 thumb-wrap mb-2">
                  <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="w-100 h-100 object-fit-cover">
                </div>
                <div class="small text-danger fw-semibold">{{ $art->categories->first()->name_np ?? 'प्रविधि' }}</div>
                <h3 class="h6 fw-bold card-title-link mt-1">{{ $art->title }}</h3>
              </a>
            </div>
          @endforeach
        </div>
      </div>
      <div class="col-lg-4">
        @include('partials.ad-slot', ['position' => 'sidebar_360x480_science', 'sizeLabel' => '360 × 480', 'style' => 'min-height: 400px;', 'class' => 'h-100'])
      </div>
    </div>
  </section>

  <!-- 7. Dark Shorts Band (शर्ट्स) -->
  @if(($shorts ?? collect())->count() > 0)
    <section class="dark-band py-5 my-5">
      <div class="container">
        <div class="section-head">
          <h2 class="text-white section-head-accent">शर्ट्स (Shorts)</h2>
          <span class="small text-white-50">छोटा भिडियो समाचार</span>
        </div>
        <div class="row g-3">
          @foreach($shorts->take(4) as $sh)
            <div class="col-6 col-lg-3">
              @php $sHref = !empty($sh->media_url) && \App\Support\HtmlSanitizer::isSafeUrl($sh->media_url) ? $sh->media_url : '#'; @endphp
              <a href="{{ $sHref }}" @if($sHref !== '#') target="_blank" rel="noopener noreferrer" @endif class="media-card">
                <div class="position-relative overflow-hidden bg-black" style="aspect-ratio: 9/14;">
                  <img src="{{ $sh->thumbnail_url }}" alt="{{ $sh->title }}" class="w-100 h-100 object-fit-cover">
                  <span class="play-badge"><i class="fa-solid fa-play"></i></span>
                </div>
                <div class="p-2 small fw-semibold text-white">{{ $sh->title }}</div>
              </a>
            </div>
          @endforeach
        </div>
      </div>
    </section>
  @endif

  <!-- 8. Culture (संस्कृति र साहित्य) + 360x480 Ad -->
  <section class="container my-5">
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="section-head">
          <h2 class="section-head-accent">संस्कृति र साहित्य</h2>
          <a href="{{ route('cultures') }}" class="section-more">जनजाति/संस्कृति ज्ञानकोष →</a>
        </div>
        <div class="row g-3">
          @foreach($cultureArticles as $art)
            <div class="col-md-6">
              <a href="{{ route('article.show', $art->slug) }}" class="article-card d-block h-100 border-bottom pb-3">
                <div class="ratio ratio-16x9 thumb-wrap mb-2">
                  <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="w-100 h-100 object-fit-cover">
                </div>
                <div class="small text-danger fw-semibold">{{ $art->categories->first()->name_np ?? 'संस्कृति' }}</div>
                <h3 class="h6 fw-bold card-title-link mt-1">{{ $art->title }}</h3>
              </a>
            </div>
          @endforeach
        </div>
      </div>
      <div class="col-lg-4">
        @include('partials.ad-slot', ['position' => 'sidebar_360x480_culture', 'sizeLabel' => '360 × 480', 'style' => 'min-height: 400px;', 'class' => 'h-100'])
      </div>
    </div>
  </section>

  <!-- 9. Sports (खेलकुद) + 400x410 Ad -->
  <section class="container my-5">
    <div class="section-head">
      <h2 class="section-head-accent">खेलकुद</h2>
      <a href="{{ route('category.show', 'sports') }}" class="section-more">सबै खेलकुद →</a>
    </div>
    <div class="row g-4">
      @foreach($sportsArticles->take(3) as $art)
        <div class="col-md-4">
          <a href="{{ route('article.show', $art->slug) }}" class="article-card d-block h-100 border-bottom pb-3">
            <div class="ratio ratio-16x9 thumb-wrap mb-2">
              <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="w-100 h-100 object-fit-cover">
            </div>
            <h3 class="h6 fw-bold card-title-link">{{ $art->title }}</h3>
            <p class="small text-muted mb-0 mt-1">{{ Str::limit($art->excerpt, 90) }}</p>
          </a>
        </div>
      @endforeach
    </div>
    <div class="row g-3 mt-3">
      <div class="col-md-6">@include('partials.ad-slot', ['position' => 'square_400x410_sports_1', 'sizeLabel' => '400 × 410', 'style' => 'min-height: 220px;'])</div>
      <div class="col-md-6">@include('partials.ad-slot', ['position' => 'square_400x410_sports_2', 'sizeLabel' => '400 × 410', 'style' => 'min-height: 220px;'])</div>
    </div>
  </section>

  <!-- 10. Interviews & Opinion -->
  <section class="container my-5">
    <div class="section-head">
      <h2 class="section-head-accent">विचार तथा अन्तर्वार्ता</h2>
      <a href="{{ route('category.show', 'opinion') }}" class="section-more">सबै विचार →</a>
    </div>
    <div class="row g-4">
      @foreach($interviewArticles as $art)
        <div class="col-md-6 col-lg-3">
          <a href="{{ route('article.show', $art->slug) }}" class="article-card d-block h-100 border p-2">
            <div class="ratio ratio-16x9 thumb-wrap mb-2">
              <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="w-100 h-100 object-fit-cover">
            </div>
            <div class="small text-danger fw-semibold">{{ $art->author_name }}</div>
            <h3 class="h6 fw-bold card-title-link mt-1">{{ $art->title }}</h3>
          </a>
        </div>
      @endforeach
    </div>
  </section>

  <!-- 11. World & Latest News -->
  <section class="container my-5">
    <div class="section-head">
      <h2 class="section-head-accent">अन्तर्राष्ट्रिय / विश्व</h2>
      <a href="{{ route('category.show', 'world') }}" class="section-more">सबै विश्व समाचार →</a>
    </div>
    <div class="row g-4">
      @foreach($worldArticles as $art)
        <div class="col-md-6 col-lg-3">
          <a href="{{ route('article.show', $art->slug) }}" class="article-card d-block h-100 border-bottom pb-3">
            <div class="ratio ratio-16x9 thumb-wrap mb-2">
              <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="w-100 h-100 object-fit-cover">
            </div>
            <div class="small text-danger">{{ $art->categories->pluck('name_np')->join(', ') }}</div>
            <h3 class="h6 fw-bold card-title-link mt-1">{{ $art->title }}</h3>
            <p class="small text-muted mb-0 mt-1">{{ Str::limit($art->excerpt, 85) }}</p>
          </a>
        </div>
      @endforeach
    </div>
  </section>

  <!-- 12. Quick Utility Strip (Unicode, Calendar, Games, Local, Sunuwar Culture) -->
  <section class="container my-5">
    <div class="row g-3">
      <div class="col-6 col-md-3">
        <a href="{{ route('local') }}" class="d-block border p-3 bg-light text-decoration-none text-dark h-100">
          <i class="fa-solid fa-location-dot text-danger fs-4 mb-2"></i>
          <div class="fw-bold small">स्थानीय तह निर्देशिका</div>
          <div class="text-muted" style="font-size: 11px;">७ प्रदेश · ७७ जिल्ला · ७५३ पालिका</div>
        </a>
      </div>
      <div class="col-6 col-md-3">
        <a href="{{ route('cultures') }}" class="d-block border p-3 bg-light text-decoration-none text-dark h-100">
          <i class="fa-solid fa-people-group text-danger fs-4 mb-2"></i>
          <div class="fw-bold small">जनजाति र संस्कृति</div>
          <div class="text-muted" style="font-size: 11px;">सुनुवार (कोइँच) सहित द्विभाषी ज्ञानकोष</div>
        </a>
      </div>
      <div class="col-6 col-md-3">
        <a href="{{ route('unicode') }}" class="d-block border p-3 bg-light text-decoration-none text-dark h-100">
          <i class="fa-solid fa-font text-danger fs-4 mb-2"></i>
          <div class="fw-bold small">Unicode ↔ Preeti</div>
          <div class="text-muted" style="font-size: 11px;">द्रुत नेपाली फन्ट रूपान्तरण</div>
        </a>
      </div>
      <div class="col-6 col-md-3">
        <a href="{{ route('games') }}" class="d-block border p-3 bg-light text-decoration-none text-dark h-100">
          <i class="fa-solid fa-gamepad text-danger fs-4 mb-2"></i>
          <div class="fw-bold small">खेलकुद कक्ष (Games)</div>
          <div class="text-muted" style="font-size: 11px;">लुडो · बाघचाल · चेस</div>
        </a>
      </div>
    </div>
  </section>
</main>
@endsection
