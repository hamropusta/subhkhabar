<!doctype html>
<html lang="ne">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#c81e1e">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="Subhkhabar">
  <link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
  <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('images/apple-touch-icon.png') }}">
  <link rel="icon" type="image/svg+xml" href="{{ asset('images/subhkhabar-mark.svg') }}">
  <link rel="icon" type="image/png" sizes="192x192" href="{{ asset('images/pwa-192x192.png') }}">
  <title>@yield('title', (($settings->site_name ?? '') && $settings->site_name !== 'News Design 11' ? $settings->site_name : 'Subhkhabar') . ' — शुभखबर · नेपाली मल्टिमिडिया समाचार पोर्टल')</title>
  <meta name="description" content="@yield('meta_description', $settings->tagline ?? 'Subhkhabar (शुभखबर): नेपाली ताजा समाचार र मल्टिमिडिया पोर्टल')">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" rel="stylesheet">
  <link href="{{ asset('css/portal.css') }}" rel="stylesheet">
</head>
<body>
  <!-- Top Masthead Bar -->
  <div class="bg-light border-bottom d-none d-md-block">
    <div class="container py-1 d-flex justify-content-between align-items-center small text-muted">
      <div class="d-flex align-items-center gap-3">
        <span id="nepaliLiveDate"><i class="fa-regular fa-clock me-1"></i>{{ now()->format('l, F j, Y') }}</span>
        <span class="text-secondary">|</span>
        <a href="{{ route('local') }}" class="text-decoration-none text-dark fw-semibold"><i class="fa-solid fa-location-dot text-danger me-1"></i>स्थानीय तह</a>
        <a href="{{ route('cultures') }}" class="text-decoration-none text-dark fw-semibold"><i class="fa-solid fa-people-group text-danger me-1"></i>जनजाति र संस्कृति</a>
      </div>
      <div class="d-flex align-items-center gap-3">
        <a href="{{ route('policy.show', 'about') }}" class="text-decoration-none text-secondary">हाम्रो बारेमा</a>
        <a href="{{ route('policy.show', 'privacy') }}" class="text-decoration-none text-secondary">गोपनीयता</a>
        <a href="{{ route('policy.show', 'editorial') }}" class="text-decoration-none text-secondary">आचारसंहिता</a>
        <span class="d-inline-flex gap-2 ms-2">
          <a href="#" class="text-secondary" aria-label="Facebook"><i class="fa-brands fa-facebook"></i></a>
          <a href="#" class="text-secondary" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
          <a href="#" class="text-secondary" aria-label="X"><i class="fa-brands fa-x-twitter"></i></a>
        </span>
      </div>
    </div>
  </div>

  <!-- Sticky Header -->
  <header class="sticky-top bg-white border-bottom shadow-sm">
    <div class="container py-2 d-flex align-items-center justify-content-between gap-2">
      <div class="d-flex align-items-center gap-3">
        <button class="btn btn-sm btn-outline-dark rounded-0" type="button" data-bs-toggle="offcanvas" data-bs-target="#sideDrawer" aria-label="मेनु">
          <i class="fa-solid fa-bars"></i>
        </button>
        <a href="{{ route('home') }}" class="masthead-brand text-decoration-none d-inline-flex align-items-center gap-2">
          <img src="{{ asset('images/subhkhabar-mark.svg') }}" alt="Subhkhabar" width="34" height="34" class="flex-shrink-0">
          <span class="d-flex flex-column lh-1">
            <span class="fs-4 fw-bold text-dark">
              @if(empty($settings->site_name) || $settings->site_name === 'News Design 11')
                Subh<span class="text-danger">khabar</span>
              @else
                {{ $settings->site_name }}
              @endif
            </span>
            <small class="text-muted fw-semibold d-none d-sm-inline" style="font-size:10px;letter-spacing:.3px;">शुभखबर · समाचार पोर्टल</small>
          </span>
        </a>
      </div>

      <!-- Inline Search (desktop) -->
      <form action="{{ route('search') }}" method="GET" class="d-none d-xl-flex flex-grow-1 mx-4" style="max-width: 340px;">
        <div class="input-group input-group-sm">
          <input type="search" name="q" value="{{ request('q') }}" class="form-control rounded-0" placeholder="समाचार खोज्नुहोस् (नेपाली/EN)...">
          <button class="btn btn-dark rounded-0" type="submit" aria-label="खोज्नुहोस्"><i class="fa-solid fa-magnifying-glass"></i></button>
        </div>
      </form>

      <!-- Right Utility Links: Unicode, Calendar, Games, Login/Admin -->
      <div class="d-flex align-items-center gap-2">
        <a href="{{ route('unicode') }}" class="top-utility-link d-none d-md-inline-flex">
          <i class="fa-solid fa-font"></i><span>Unicode</span>
        </a>
        <a href="{{ route('calendar') }}" class="top-utility-link d-none d-md-inline-flex">
          <i class="fa-regular fa-calendar"></i><span>Calendar</span>
        </a>
        <a href="{{ route('games') }}" class="top-utility-link games-link d-none d-sm-inline-flex">
          <i class="fa-solid fa-gamepad"></i><span>Games</span>
        </a>
        @auth
          @if(auth()->user()->isAdmin())
            <a href="{{ route('admin.dashboard') }}" class="btn btn-sm btn-danger rounded-0 fw-semibold">CMS</a>
          @endif
          <a href="{{ route('password.form') }}" class="btn btn-sm btn-outline-secondary rounded-0 d-none d-sm-inline-block" title="आफ्नो पासवर्ड बदल्नुहोस्"><i class="fa-solid fa-key me-1"></i>पासवर्ड</a>
          <form method="POST" action="{{ route('logout') }}" class="d-inline">
            @csrf
            <button type="submit" class="btn btn-sm btn-outline-dark rounded-0">लगआउट</button>
          </form>
        @else
          <a href="{{ route('login') }}" class="btn btn-sm btn-dark rounded-0 fw-semibold">लगइन</a>
        @endauth
      </div>
    </div>

    <!-- Category Navigation Bar -->
    <nav class="border-top bg-white">
      <div class="container cat-nav d-flex align-items-center gap-3 gap-lg-4 overflow-x-auto text-nowrap small fw-bold">
        <a href="{{ route('home') }}" class="{{ request()->routeIs('home') ? 'active-cat' : '' }}">गृहपृष्ठ</a>
        @forelse(($categories ?? collect())->take(15) as $cat)
          <a href="{{ route('category.show', $cat->slug) }}" class="{{ request()->is('category/'.$cat->slug) ? 'active-cat' : '' }}">
            {{ $cat->name_np }}
          </a>
        @empty
          <span class="text-danger small py-2">डाटाबेस रित्तो छ — कृपया टर्मिनलमा <code>php artisan db:seed</code> चलाउनुहोस्</span>
        @endforelse
      </div>
    </nav>
  </header>

  <!-- Left-to-Right Breaking News Ticker -->
  @if(isset($tickerArticles) && $tickerArticles->count() > 0)
    <div class="ticker-bar">
      <div class="ticker-label"><i class="fa-solid fa-bolt me-1"></i> ताजा समाचार</div>
      <div class="flex-grow-1 overflow-hidden">
        <div class="ticker-track">
          @foreach($tickerArticles->concat($tickerArticles) as $t)
            <a href="{{ route('article.show', $t->slug) }}" class="text-white text-decoration-none fs-6 fw-medium mx-5">
              <span class="text-warning fw-bold">{{ $t->categories->first()->name_np ?? 'समाचार' }}:</span>
              {{ $t->title }}
            </a>
          @endforeach
        </div>
      </div>
    </div>
  @endif

  <!-- Side Menu Drawer -->
  <div class="offcanvas offcanvas-start" tabindex="-1" id="sideDrawer">
    <div class="offcanvas-header border-bottom bg-dark text-white">
      <h5 class="offcanvas-title fw-bold d-inline-flex align-items-center gap-2">
        <img src="{{ asset('images/subhkhabar-mark.svg') }}" alt="Subhkhabar" width="28" height="28">
        <span>{{ (empty($settings->site_name) || $settings->site_name === 'News Design 11') ? 'Subhkhabar' : $settings->site_name }}</span>
      </h5>
      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
    </div>
    <div class="offcanvas-body d-flex flex-column gap-2">
      <form action="{{ route('search') }}" method="GET" class="mb-2">
        <div class="input-group input-group-sm">
          <input type="search" name="q" class="form-control rounded-0" placeholder="समाचार खोज्नुहोस्...">
          <button class="btn btn-dark rounded-0" type="submit"><i class="fa-solid fa-magnifying-glass"></i></button>
        </div>
      </form>

      <div class="small text-muted fw-bold text-uppercase mt-1">विशेष सेवाहरू</div>
      <button type="button" id="pwaInstallBtn" class="btn btn-sm btn-danger rounded-0 text-start d-none fw-bold"><i class="fa-solid fa-download me-2"></i>Subhkhabar एप राख्नुहोस् (App)</button>
      <a href="{{ route('local') }}" class="btn btn-sm btn-outline-dark rounded-0 text-start"><i class="fa-solid fa-location-dot text-danger me-2"></i>स्थानीय (७ प्रदेश, ७७ जिल्ला, ७५३ पालिका)</a>
      <a href="{{ route('cultures') }}" class="btn btn-sm btn-outline-dark rounded-0 text-start"><i class="fa-solid fa-people-group text-danger me-2"></i>जनजाति र संस्कृति (नेपाली/EN)</a>
      <a href="{{ route('unicode') }}" class="btn btn-sm btn-outline-dark rounded-0 text-start"><i class="fa-solid fa-font text-danger me-2"></i>Unicode ↔ Preeti</a>
      <a href="{{ route('calendar') }}" class="btn btn-sm btn-outline-dark rounded-0 text-start"><i class="fa-regular fa-calendar text-danger me-2"></i>क्यालेन्डर (नेपाली/EN)</a>
      <a href="{{ route('games') }}" class="btn btn-sm btn-outline-danger rounded-0 text-start"><i class="fa-solid fa-gamepad me-2"></i>Games (लुडो, बाघचाल, चेस)</a>

      @if(isset($categories) && $categories->count() > 0)
        <hr class="my-2">
        <div class="small text-muted fw-bold text-uppercase">समाचार श्रेणीहरू</div>
        <div class="row g-1">
          @foreach($categories as $cat)
            <div class="col-6">
              <a href="{{ route('category.show', $cat->slug) }}" class="d-block small text-decoration-none text-dark py-1 px-2 border-bottom">
                {{ $cat->name_np }}
              </a>
            </div>
          @endforeach
        </div>
      @endif

      <hr class="my-2">
      <div class="small text-muted fw-bold text-uppercase">संस्थागत र नीति पृष्ठहरू</div>
      <a href="{{ route('policy.show', 'about') }}" class="text-decoration-none text-dark small py-1">हाम्रो बारेमा र नीति</a>
      <a href="{{ route('policy.show', 'privacy') }}" class="text-decoration-none text-dark small py-1">गोपनीयता नीति</a>
      <a href="{{ route('policy.show', 'editorial') }}" class="text-decoration-none text-dark small py-1">सम्पादकीय आचारसंहिता</a>
    </div>
  </div>

  @if(session('status'))
    <div class="container mt-3">
      <div class="alert alert-success rounded-0 py-2 small mb-0">{{ session('status') }}</div>
    </div>
  @endif

  @if(session('error'))
    <div class="container mt-3">
      <div class="alert alert-danger rounded-0 py-2 small mb-0">{{ session('error') }}</div>
    </div>
  @endif

  @if($errors->any())
    <div class="container mt-3">
      <div class="alert alert-danger rounded-0 py-2 small mb-0">
        <ul class="mb-0 ps-3">
          @foreach($errors->all() as $err)
            <li>{{ $err }}</li>
          @endforeach
        </ul>
      </div>
    </div>
  @endif

  @yield('content')

  <!-- Footer Advertisement -->
  <div class="container mt-5">
    @include('partials.ad-slot', ['position' => 'footer', 'sizeLabel' => '1320 × 100', 'class' => 'py-4'])
  </div>

  <!-- Footer -->
  <footer class="bg-light border-top mt-4 py-5">
    <div class="container">
      <div class="row g-4">
        <div class="col-md-4">
          <h5 class="fw-bold fs-4 d-inline-flex align-items-center gap-2">
            <img src="{{ asset('images/subhkhabar-mark.svg') }}" alt="Subhkhabar" width="30" height="30">
            <span>
              @if(empty($settings->site_name) || $settings->site_name === 'News Design 11')
                Subh<span class="text-danger">khabar</span>
              @else
                {{ $settings->site_name }}
              @endif
            </span>
          </h5>
          <p class="small text-muted">{{ $settings->tagline ?? 'नेपाली मल्टिमिडिया समाचार, गहन विश्लेषण र भिडियो पत्रकारिता' }}</p>
          <p class="small mb-1"><i class="fa-solid fa-location-dot me-1 text-danger"></i>{{ $settings->address ?? 'सिनामंगल–९, काठमाडौं, नेपाल' }}</p>
          <p class="small mb-1"><i class="fa-solid fa-phone me-1 text-danger"></i>{{ $settings->phone1 ?? '' }} @if($settings->phone2 ?? false) | {{ $settings->phone2 }} @endif</p>
          <p class="small mb-1"><i class="fa-solid fa-envelope me-1 text-danger"></i>{{ $settings->editorial_email ?? '' }}</p>
          @if($settings->registration_no ?? false)
            <p class="small text-muted mt-2 mb-0">सूचना विभाग दर्ता नं.: {{ $settings->registration_no }}</p>
          @endif
        </div>
        <div class="col-md-2 col-6">
          <h6 class="fw-bold mb-2">संस्थागत टिम</h6>
          <div class="small text-muted d-flex flex-column gap-1">
            <div><span class="text-dark fw-semibold">अध्यक्ष/निर्देशक:</span><br>{{ $settings->director ?? '—' }}</div>
            <div class="mt-2"><span class="text-dark fw-semibold">प्रधान सम्पादक:</span><br>{{ $settings->editor_in_chief ?? '—' }}</div>
          </div>
        </div>
        <div class="col-md-3 col-6">
          <h6 class="fw-bold mb-2">विशेष लिंकहरू</h6>
          <ul class="list-unstyled small d-flex flex-column gap-1">
            <li><a href="{{ route('policy.show', 'about') }}" class="text-decoration-none text-secondary">हाम्रो बारेमा र नीति</a></li>
            <li><a href="{{ route('policy.show', 'privacy') }}" class="text-decoration-none text-secondary">गोपनीयता नीति</a></li>
            <li><a href="{{ route('policy.show', 'editorial') }}" class="text-decoration-none text-secondary">सम्पादकीय आचारसंहिता</a></li>
            <li><a href="{{ route('local') }}" class="text-decoration-none text-secondary">स्थानीय तह निर्देशिका</a></li>
            <li><a href="{{ route('cultures') }}" class="text-decoration-none text-secondary">जनजाति र संस्कृति</a></li>
            <li><a href="{{ route('unicode') }}" class="text-decoration-none text-secondary">Unicode ↔ Preeti</a></li>
            <li><a href="{{ route('calendar') }}" class="text-decoration-none text-secondary">क्यालेन्डर</a></li>
            <li><a href="{{ route('games') }}" class="text-decoration-none text-secondary">Games (लुडो, बाघचाल, चेस)</a></li>
          </ul>
        </div>
        <div class="col-md-3">
          <h6 class="fw-bold mb-2">न्यूजलेटर</h6>
          <p class="small text-muted">बिहानको मुख्य समाचार सीधै इमेलमा प्राप्त गर्नुहोस्।</p>
          <form method="POST" action="{{ route('subscribe') }}" class="d-flex gap-2">
            @csrf
            <input type="email" name="email" required class="form-control form-control-sm rounded-0" placeholder="तपाईंको इमेल...">
            <button type="submit" class="btn btn-sm btn-danger rounded-0 text-nowrap">सब्सक्राइब</button>
          </form>
        </div>
      </div>
      <div class="border-top mt-4 pt-3 d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted">
        <div>© {{ date('Y') }} {{ (empty($settings->site_name) || $settings->site_name === 'News Design 11') ? 'Subhkhabar (शुभखबर)' : $settings->site_name }} · सर्वाधिकार सुरक्षित।</div>
        <div>Laravel + MySQL News Portal</div>
      </div>
    </div>
  </footer>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <script>
    (function () {
      const el = document.getElementById('nepaliLiveDate');
      if (!el) return;
      const d = new Date();
      const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      const npDays = ['आइतबार','सोमबार','मंगलबार','बुधबार','बिहिबार','शुक्रबार','शनिबार'];
      const pad = n => String(n).padStart(2,'0');
      el.innerHTML = `<i class="fa-regular fa-clock me-1 text-danger"></i>${npDays[d.getDay()]} · ${d.toLocaleDateString('en-US', opts)} (${pad(d.getHours())}:${pad(d.getMinutes())})`;
    })();

    // Register Service Worker & handle Android/Chrome Install App prompt
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => undefined);
      });
    }
    let deferredInstallPrompt = null;
    const installBtn = document.getElementById('pwaInstallBtn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installBtn) installBtn.classList.remove('d-none');
    });
    installBtn?.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installBtn.classList.add('d-none');
    });
  </script>
  @stack('scripts')
</body>
</html>
