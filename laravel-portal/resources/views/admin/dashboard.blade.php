@extends('layouts.app')
@section('title', 'Admin CMS ड्यासबोर्ड')

@section('content')
<main class="container py-4">
  <div class="d-flex flex-wrap justify-content-between align-items-center border-bottom border-dark pb-3 mb-4 gap-2">
    <div>
      <h1 class="h4 fw-bold mb-0 section-head-accent">सम्पादकीय CMS ड्यासबोर्ड (Laravel + MySQL)</h1>
      <p class="small text-muted mb-0">स्वागत छ, {{ auth()->user()->name }}</p>
    </div>
    <a href="{{ route('admin.articles.create') }}" class="btn btn-danger btn-sm rounded-0 fw-bold">+ नयाँ समाचार पोस्ट गर्नुहोस्</a>
  </div>

  <!-- Stats -->
  <div class="row g-3 mb-4">
    <div class="col-6 col-md-2"><div class="border p-3 bg-light"><div class="small text-muted">कुल समाचार</div><div class="h4 fw-bold mb-0">{{ $stats['articles'] }}</div></div></div>
    <div class="col-6 col-md-2"><div class="border p-3 bg-light"><div class="small text-muted">प्रकाशित</div><div class="h4 fw-bold mb-0">{{ $stats['published'] }}</div></div></div>
    <div class="col-6 col-md-2"><div class="border p-3 bg-light"><div class="small text-muted">कुल भ्युज</div><div class="h4 fw-bold mb-0">{{ number_format($stats['views']) }}</div></div></div>
    <div class="col-6 col-md-2"><div class="border p-3 bg-light"><div class="small text-muted">श्रेणी</div><div class="h4 fw-bold mb-0">{{ $stats['categories'] }}</div></div></div>
    <div class="col-6 col-md-2"><div class="border p-3 bg-light"><div class="small text-muted">संस्कृति</div><div class="h4 fw-bold mb-0">{{ $stats['cultures'] }}</div></div></div>
    <div class="col-6 col-md-2"><div class="border p-3 bg-light"><div class="small text-muted">मल्टिमिडिया</div><div class="h4 fw-bold mb-0">{{ $stats['media'] }}</div></div></div>
  </div>

  <!-- CMS Tabs -->
  <ul class="nav nav-tabs mb-4 small fw-bold" role="tablist">
    <li class="nav-item"><button class="nav-link active rounded-0" data-bs-toggle="tab" data-bs-target="#tab-articles" type="button">समाचार</button></li>
    <li class="nav-item"><button class="nav-link rounded-0" data-bs-toggle="tab" data-bs-target="#tab-categories" type="button">श्रेणी</button></li>
    <li class="nav-item"><button class="nav-link rounded-0" data-bs-toggle="tab" data-bs-target="#tab-cultures" type="button">जनजाति/संस्कृति</button></li>
    <li class="nav-item"><button class="nav-link rounded-0" data-bs-toggle="tab" data-bs-target="#tab-ads" type="button">विज्ञापन</button></li>
    <li class="nav-item"><button class="nav-link rounded-0" data-bs-toggle="tab" data-bs-target="#tab-authors" type="button">लेखक / संवाददाता</button></li>
    <li class="nav-item"><button class="nav-link rounded-0" data-bs-toggle="tab" data-bs-target="#tab-media" type="button">मल्टिमिडिया</button></li>
    <li class="nav-item"><button class="nav-link rounded-0" data-bs-toggle="tab" data-bs-target="#tab-settings" type="button">सेटिङ</button></li>
    <li class="nav-item"><button class="nav-link rounded-0" data-bs-toggle="tab" data-bs-target="#tab-import" type="button">पुरानो SQL आयात</button></li>
  </ul>

  <div class="tab-content">
    <!-- Articles -->
    <div class="tab-pane fade show active" id="tab-articles">
      <div class="table-responsive border mb-3">
        <table class="table table-sm table-hover mb-0 align-middle small">
          <thead class="table-light">
            <tr><th>शीर्षक</th><th>बहु–श्रेणी</th><th>प्रदेश</th><th>स्थिति</th><th class="text-end">भ्युज</th><th class="text-end">कार्य</th></tr>
          </thead>
          <tbody>
            @forelse($articles as $art)
              <tr>
                <td class="fw-semibold">{{ Str::limit($art->title, 58) }}</td>
                <td>{{ $art->categories->pluck('name_np')->join(', ') }}</td>
                <td>{{ $art->province ?: '—' }}</td>
                <td>{{ $art->status }}</td>
                <td class="text-end">{{ number_format($art->views) }}</td>
                <td class="text-end text-nowrap">
                  <a href="{{ route('admin.articles.edit', $art) }}" class="btn btn-sm btn-outline-dark rounded-0 py-0">सम्पादन</a>
                  <form method="POST" action="{{ route('admin.articles.destroy', $art) }}" class="d-inline" onsubmit="return confirm('मेटाउने?');">
                    @csrf @method('DELETE')
                    <button class="btn btn-sm btn-outline-danger rounded-0 py-0" type="submit">मेटाउनु</button>
                  </form>
                </td>
              </tr>
            @empty
              <tr><td colspan="6" class="text-center text-muted py-4">समाचार छैन। माथि “+ नयाँ समाचार पोस्ट गर्नुहोस्” थिच्नुहोस् वा <code>php artisan db:seed</code> चलाउनुहोस्।</td></tr>
            @endforelse
          </tbody>
        </table>
      </div>
      {{ $articles->links() }}
    </div>

    <!-- Categories -->
    <div class="tab-pane fade" id="tab-categories">
      <form method="POST" action="{{ route('admin.categories.store') }}" class="row g-2 border p-3 bg-light mb-4">
        @csrf
        <div class="col-md-4"><input type="text" name="name_np" required class="form-control form-control-sm rounded-0" placeholder="नेपाली नाम (जस्तै: प्रदेश)"></div>
        <div class="col-md-4"><input type="text" name="name_en" required class="form-control form-control-sm rounded-0" placeholder="English Name (e.g. Provinces)"></div>
        <div class="col-md-2"><input type="number" name="sort_order" value="0" class="form-control form-control-sm rounded-0" placeholder="क्रम"></div>
        <div class="col-md-2"><button class="btn btn-sm btn-danger rounded-0 w-100" type="submit">थप्नुहोस्</button></div>
      </form>
      <div class="table-responsive border">
        <table class="table table-sm mb-0 small">
          <thead class="table-light"><tr><th>क्रम</th><th>नेपाली</th><th>English</th><th>Slug</th><th class="text-end">कार्य</th></tr></thead>
          <tbody>
            @foreach($categories as $c)
              <tr>
                <td>{{ $c->sort_order }}</td><td class="fw-bold">{{ $c->name_np }}</td><td>{{ $c->name_en }}</td><td><code>{{ $c->slug }}</code></td>
                <td class="text-end">
                  <form method="POST" action="{{ route('admin.categories.destroy', $c) }}" class="d-inline">@csrf @method('DELETE')
                    <button class="btn btn-sm btn-outline-danger rounded-0 py-0">हटाउनु</button>
                  </form>
                </td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    </div>

    <!-- Cultures -->
    <div class="tab-pane fade" id="tab-cultures">
      <form method="POST" action="{{ route('admin.cultures.store') }}" class="border p-3 bg-light mb-4">
        @csrf
        <h2 class="h6 fw-bold mb-2">जनजाति / संस्कृति थप्नुहोस् वा अद्यावधिक गर्नुहोस् (सुनुवार सहित)</h2>
        <div class="row g-2 small">
          <div class="col-md-3"><input name="slug" class="form-control form-control-sm rounded-0" placeholder="slug (जस्तै: sunuwar-koinch)"></div>
          <div class="col-md-3"><input name="name_np" required class="form-control form-control-sm rounded-0" placeholder="नाम (नेपाली)"></div>
          <div class="col-md-3"><input name="name_en" required class="form-control form-control-sm rounded-0" placeholder="Name (English)"></div>
          <div class="col-md-3">
            <select name="group_key" class="form-select form-select-sm rounded-0">
              <option value="janajati">आदिवासी जनजाति</option><option value="khas_arya">खस–आर्य</option><option value="madhesi">मधेशी/तराई</option><option value="other">अन्य</option>
            </select>
          </div>
          <div class="col-md-6"><input name="region_np" required class="form-control form-control-sm rounded-0" placeholder="बसोबास क्षेत्र (नेपाली)"></div>
          <div class="col-md-6"><input name="region_en" required class="form-control form-control-sm rounded-0" placeholder="Region (English)"></div>
          <div class="col-md-6"><input name="language_np" required class="form-control form-control-sm rounded-0" placeholder="भाषा/लिपि (नेपाली)"></div>
          <div class="col-md-6"><input name="language_en" required class="form-control form-control-sm rounded-0" placeholder="Language/Script (English)"></div>
          <div class="col-md-6"><input name="festivals_np" required class="form-control form-control-sm rounded-0" placeholder="चाडपर्व (नेपाली)"></div>
          <div class="col-md-6"><input name="festivals_en" required class="form-control form-control-sm rounded-0" placeholder="Festivals (English)"></div>
          <div class="col-md-6"><input name="tradition_np" required class="form-control form-control-sm rounded-0" placeholder="परम्परा/पहिचान (नेपाली)"></div>
          <div class="col-md-6"><input name="tradition_en" required class="form-control form-control-sm rounded-0" placeholder="Tradition (English)"></div>
          <div class="col-md-6"><textarea name="description_np" rows="3" required class="form-control form-control-sm rounded-0" placeholder="विस्तृत परिचय (नेपाली)"></textarea></div>
          <div class="col-md-6"><textarea name="description_en" rows="3" required class="form-control form-control-sm rounded-0" placeholder="Detailed description (English)"></textarea></div>
          <div class="col-12"><button type="submit" class="btn btn-sm btn-danger rounded-0">सुरक्षित / अद्यावधिक गर्नुहोस्</button></div>
        </div>
      </form>
      <div class="small fw-bold mb-2">दर्ता भएका संस्कृतिहरू ({{ $cultures->count() }}): {{ $cultures->pluck('name_np')->join(', ') }}</div>
    </div>

    <!-- Advertisements -->
    <div class="tab-pane fade" id="tab-ads">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h2 class="h6 fw-bold mb-0" id="adFormHeading">नयाँ विज्ञापन थप्नुहोस् (Auto-Expire सहित)</h2>
        <button type="button" id="adFormResetBtn" class="btn btn-sm btn-outline-dark rounded-0 d-none">रद्द / नयाँ</button>
      </div>
      <form id="adForm" method="POST" action="{{ route('admin.ads.store') }}" enctype="multipart/form-data" class="row g-2 border p-3 bg-light mb-4 small">
        @csrf
        <input type="hidden" name="ad_id" id="ad_id" value="">
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">विज्ञापन शीर्षक</label>
          <input id="ad_title" name="title" required class="form-control form-control-sm rounded-0" placeholder="विज्ञापन शीर्षक">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">विज्ञापन स्थान</label>
          <select id="ad_position" name="position" class="form-select form-select-sm rounded-0">
            <option value="header">header (1320×90)</option>
            <option value="banner_1320x100_a">banner_1320x100_a</option>
            <option value="banner_1320x100_b">banner_1320x100_b</option>
            <option value="banner_1320x100_c">banner_1320x100_c</option>
            <option value="sidebar_360x480_science">sidebar_360x480_science</option>
            <option value="sidebar_360x480_culture">sidebar_360x480_culture</option>
            <option value="square_400x410_sports_1">square_400x410_sports_1</option>
            <option value="square_400x410_sports_2">square_400x410_sports_2</option>
            <option value="footer">footer (1320×100)</option>
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">साइज लेबल</label>
          <input id="ad_size_label" name="size_label" value="1320 × 100" required class="form-control form-control-sm rounded-0">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">ब्यानर फोटो अपलोड (JPG/PNG/WebP/GIF)</label>
          <input id="ad_image_file" type="file" name="image_file" accept="image/jpeg,image/png,image/webp,image/gif" class="form-control form-control-sm rounded-0">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">वा Image URL</label>
          <input id="ad_image_url" name="image_url" class="form-control form-control-sm rounded-0" placeholder="/uploads/ads/... वा https://...">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">Target Link URL</label>
          <input id="ad_target_url" name="target_url" class="form-control form-control-sm rounded-0" placeholder="https://...">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">सुरु हुने मिति (Start Date)</label>
          <input id="ad_start_date" type="date" name="start_date" class="form-control form-control-sm rounded-0">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">समाप्त हुने मिति (Auto-Expiry Date)</label>
          <input id="ad_expiry_date" type="date" name="expiry_date" class="form-control form-control-sm rounded-0">
        </div>
        <div class="col-md-4 d-flex align-items-end justify-content-between gap-2">
          <label class="form-check small mb-1"><input id="ad_is_active" type="checkbox" name="is_active" value="1" checked class="form-check-input"> सक्रिय (Active)</label>
          <button type="submit" class="btn btn-sm btn-danger rounded-0 fw-bold" id="adSubmitBtn">विज्ञापन सुरक्षित</button>
        </div>
      </form>
      <div class="table-responsive border">
        <table class="table table-sm table-hover mb-0 small align-middle">
          <thead class="table-light">
            <tr><th>प्रिभ्यु</th><th>शीर्षक / स्थान</th><th>अवधि (Auto-Expire)</th><th>स्थिति</th><th class="text-end">कार्य</th></tr>
          </thead>
          <tbody>
            @forelse($ads as $ad)
              @php
                $st = $ad->statusKey();
                $badgeCls = match ($st) {
                  'active' => 'bg-success-subtle text-success border border-success',
                  'expired' => 'bg-danger-subtle text-danger border border-danger',
                  'scheduled' => 'bg-warning-subtle text-dark border border-warning',
                  default => 'bg-secondary-subtle text-dark border border-secondary',
                };
              @endphp
              <tr>
                <td style="width:92px;">
                  @if($ad->image_url)
                    <img src="{{ $ad->image_url }}" alt="{{ $ad->title }}" class="border object-fit-cover" style="width:84px;height:44px;">
                  @else
                    <div class="border bg-light text-muted text-center d-flex align-items-center justify-content-center" style="width:84px;height:44px;font-size:10px;">{{ $ad->size_label }}</div>
                  @endif
                </td>
                <td>
                  <div class="fw-bold">{{ $ad->title }}</div>
                  <div class="text-muted"><code>{{ $ad->position }}</code> · {{ $ad->size_label }}</div>
                </td>
                <td>
                  <div>सुरु: {{ $ad->start_date ? $ad->start_date->format('Y-m-d') : 'तुरुन्तै' }}</div>
                  <div>समाप्त: {{ $ad->expiry_date ? $ad->expiry_date->format('Y-m-d') : 'निरन्तर' }}</div>
                </td>
                <td><span class="px-2 py-1 d-inline-block fw-semibold {{ $badgeCls }}">{{ $ad->statusLabelNp() }}</span></td>
                <td class="text-end text-nowrap">
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-dark rounded-0 py-0 js-edit-ad"
                    data-id="{{ $ad->id }}"
                    data-title="{{ $ad->title }}"
                    data-position="{{ $ad->position }}"
                    data-size="{{ $ad->size_label }}"
                    data-image="{{ $ad->image_url ?? '' }}"
                    data-target="{{ $ad->target_url ?? '' }}"
                    data-start="{{ $ad->start_date ? $ad->start_date->format('Y-m-d') : '' }}"
                    data-expiry="{{ $ad->expiry_date ? $ad->expiry_date->format('Y-m-d') : '' }}"
                    data-active="{{ $ad->is_active ? '1' : '0' }}"
                  >सम्पादन</button>
                  <form method="POST" action="{{ route('admin.ads.destroy', $ad) }}" class="d-inline" onsubmit="return confirm('यो विज्ञापन हटाउने?');">
                    @csrf @method('DELETE')
                    <button class="btn btn-sm btn-outline-danger rounded-0 py-0" type="submit">हटाउनु</button>
                  </form>
                </td>
              </tr>
            @empty
              <tr><td colspan="5" class="text-center text-muted py-4">कुनै विज्ञापन थपिएको छैन।</td></tr>
            @endforelse
          </tbody>
        </table>
      </div>
    </div>

    <!-- Authors / Reporters & Password Management -->
    <div class="tab-pane fade" id="tab-authors">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <h2 class="h6 fw-bold mb-0" id="authorFormHeading">लेखक / संवाददाता व्यवस्थापन</h2>
          <p class="small text-muted mb-0">पासवर्ड सुरक्षित रूपमा bcrypt ह्यास (Hash::make) गरेर भण्डारण हुन्छ।</p>
        </div>
        <div class="d-flex gap-2">
          <button type="button" id="authorFormResetBtn" class="btn btn-sm btn-outline-dark rounded-0 d-none">रद्द / नयाँ</button>
          <a href="{{ route('password.form') }}" class="btn btn-sm btn-outline-danger rounded-0 fw-semibold"><i class="fa-solid fa-key me-1"></i>आफ्नो पासवर्ड बदल्नुहोस्</a>
        </div>
      </div>

      <form id="authorForm" method="POST" action="{{ route('admin.authors.store') }}" class="row g-2 border p-3 bg-light mb-4 small">
        @csrf
        <input type="hidden" name="author_id" id="author_id" value="">
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">पूरा नाम</label>
          <input id="author_name" name="name" required class="form-control form-control-sm rounded-0" placeholder="जस्तै: सुमन राई">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">पद / भूमिका</label>
          <input id="author_role" name="role" required class="form-control form-control-sm rounded-0" placeholder="जस्तै: वरिष्ठ संवाददाता">
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold mb-1">छोटो अक्षर (Initials)</label>
          <input id="author_initials" name="initials" maxlength="8" class="form-control form-control-sm rounded-0" placeholder="जस्तै: सुरा">
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold mb-1">संक्षिप्त परिचय (Bio)</label>
          <textarea id="author_bio" name="bio" rows="2" class="form-control form-control-sm rounded-0" placeholder="लेखकको परिचय..."></textarea>
        </div>
        <div class="col-12 border-top pt-2 mt-2">
          <div class="fw-bold mb-1">ऐच्छिक: लगइन खाता र पासवर्ड सेट / अद्यावधिक गर्नुहोस्</div>
          <div class="row g-2">
            <div class="col-md-4">
              <input id="author_login_email" type="email" name="login_email" class="form-control form-control-sm rounded-0" placeholder="लगइन इमेल (जस्तै: suman@site.com)">
            </div>
            <div class="col-md-3">
              <select id="author_login_role" name="login_role" class="form-select form-select-sm rounded-0">
                <option value="author">author</option>
                <option value="reporter">reporter</option>
                <option value="editor">editor</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div class="col-md-3">
              <input id="author_password" type="password" name="password" minlength="8" autocomplete="new-password" class="form-control form-control-sm rounded-0" placeholder="नयाँ पासवर्ड (min 8)">
            </div>
            <div class="col-md-2">
              <button type="submit" class="btn btn-sm btn-danger rounded-0 w-100 fw-bold" id="authorSubmitBtn">सुरक्षित गर्नुहोस्</button>
            </div>
          </div>
        </div>
      </form>

      <h3 class="h6 fw-bold mb-2">दर्ता भएका लेखक / संवाददाता ({{ $authors->count() }})</h3>
      <div class="table-responsive border mb-4">
        <table class="table table-sm table-hover mb-0 small align-middle">
          <thead class="table-light"><tr><th>अक्षर</th><th>नाम</th><th>पद</th><th>परिचय</th><th class="text-end">कार्य</th></tr></thead>
          <tbody>
            @forelse($authors as $au)
              <tr>
                <td style="width:60px;"><span class="d-inline-flex align-items-center justify-content-center bg-dark text-white fw-bold" style="width:32px;height:32px;">{{ $au->initials ?: mb_substr($au->name, 0, 2) }}</span></td>
                <td class="fw-bold">{{ $au->name }}</td>
                <td>{{ $au->role }}</td>
                <td class="text-muted">{{ Str::limit($au->bio ?? '—', 70) }}</td>
                <td class="text-end text-nowrap">
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-dark rounded-0 py-0 js-edit-author"
                    data-id="{{ $au->id }}"
                    data-name="{{ $au->name }}"
                    data-role="{{ $au->role }}"
                    data-initials="{{ $au->initials ?? '' }}"
                    data-bio="{{ $au->bio ?? '' }}"
                  >सम्पादन</button>
                  <form method="POST" action="{{ route('admin.authors.destroy', $au) }}" class="d-inline" onsubmit="return confirm('यो लेखकलाई हटाउने?');">
                    @csrf @method('DELETE')
                    <button class="btn btn-sm btn-outline-danger rounded-0 py-0" type="submit">हटाउनु</button>
                  </form>
                </td>
              </tr>
            @empty
              <tr><td colspan="5" class="text-center text-muted py-3">कुनै लेखक दर्ता छैन।</td></tr>
            @endforelse
          </tbody>
        </table>
      </div>

      <h3 class="h6 fw-bold mb-2">टिम लगइन खाताहरू र पासवर्ड रिसेट ({{ $teamUsers->count() }})</h3>
      <div class="table-responsive border">
        <table class="table table-sm mb-0 small align-middle">
          <thead class="table-light"><tr><th>नाम</th><th>इमेल</th><th>भूमिका</th><th class="text-end">पासवर्ड रिसेट</th></tr></thead>
          <tbody>
            @forelse($teamUsers as $u)
              <tr>
                <td class="fw-bold">{{ $u->name }}</td>
                <td>{{ $u->email }}</td>
                <td><code>{{ $u->role }}</code></td>
                <td class="text-end" style="min-width:260px;">
                  <form method="POST" action="{{ route('admin.users.password', $u) }}" class="d-inline-flex gap-1 align-items-center">
                    @csrf
                    <input type="password" name="password" required minlength="8" autocomplete="new-password" class="form-control form-control-sm rounded-0" style="width:155px;" placeholder="नयाँ पासवर्ड (min 8)">
                    <button type="submit" class="btn btn-sm btn-dark rounded-0 py-0 text-nowrap">अपडेट</button>
                  </form>
                </td>
              </tr>
            @empty
              <tr><td colspan="4" class="text-center text-muted py-3">टिम लगइन खाता छैन। माथिको फारमबाट बनाउनुहोस्।</td></tr>
            @endforelse
          </tbody>
        </table>
      </div>
    </div>

    <!-- Media -->
    <div class="tab-pane fade" id="tab-media">
      <form method="POST" action="{{ route('admin.media.store') }}" class="row g-2 border p-3 bg-light mb-4 small">
        @csrf
        <div class="col-md-4"><input name="title" required class="form-control form-control-sm rounded-0" placeholder="भिडियो / पडकास्ट शीर्षक"></div>
        <div class="col-md-2">
          <select name="kind" class="form-select form-select-sm rounded-0">
            <option value="video">video</option><option value="short">short</option><option value="podcast">podcast</option><option value="playlist">playlist</option><option value="gallery">gallery</option>
          </select>
        </div>
        <div class="col-md-2"><input name="group_label_np" required class="form-control form-control-sm rounded-0" placeholder="लेबल (जस्तै: खुला बहस)"></div>
        <div class="col-md-2"><input name="duration" class="form-control form-control-sm rounded-0" placeholder="12:30"></div>
        <div class="col-md-6"><input name="thumbnail_url" required class="form-control form-control-sm rounded-0" placeholder="Thumbnail URL (/images/...)"></div>
        <div class="col-md-6"><input name="media_url" class="form-control form-control-sm rounded-0" placeholder="YouTube/Audio URL"></div>
        <div class="col-12"><button type="submit" class="btn btn-sm btn-danger rounded-0">मल्टिमिडिया थप्नुहोस्</button></div>
      </form>
      <div class="table-responsive border">
        <table class="table table-sm mb-0 small">
          <thead class="table-light"><tr><th>प्रकार</th><th>शीर्षक</th><th>लेबल</th><th class="text-end">कार्य</th></tr></thead>
          <tbody>
            @foreach($mediaItems as $m)
              <tr>
                <td>{{ $m->kind }}</td><td>{{ $m->title }}</td><td>{{ $m->group_label_np }}</td>
                <td class="text-end">
                  <form method="POST" action="{{ route('admin.media.destroy', $m) }}" class="d-inline">@csrf @method('DELETE')
                    <button class="btn btn-sm btn-outline-danger rounded-0 py-0">हटाउनु</button>
                  </form>
                </td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    </div>

    <!-- Settings -->
    <div class="tab-pane fade" id="tab-settings">
      <form method="POST" action="{{ route('admin.settings.update') }}" class="border p-4 bg-light row g-3 small">
        @csrf
        <div class="col-md-6"><label class="form-label fw-bold">साइट नाम</label><input name="site_name" value="{{ (empty($settings->site_name) || $settings->site_name === 'News Design 11') ? 'Subhkhabar' : $settings->site_name }}" required class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-6"><label class="form-label fw-bold">ट्यागलाइन</label><input name="tagline" value="{{ $settings->tagline ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-6"><label class="form-label fw-bold">ठेगाना</label><input name="address" value="{{ $settings->address ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-6"><label class="form-label fw-bold">सूचना विभाग दर्ता नं.</label><input name="registration_no" value="{{ $settings->registration_no ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-4"><label class="form-label fw-bold">फोन १</label><input name="phone1" value="{{ $settings->phone1 ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-4"><label class="form-label fw-bold">फोन २</label><input name="phone2" value="{{ $settings->phone2 ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-4"><label class="form-label fw-bold">सम्पादकीय इमेल</label><input type="email" name="editorial_email" value="{{ $settings->editorial_email ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-6"><label class="form-label fw-bold">अध्यक्ष / निर्देशक</label><input name="director" value="{{ $settings->director ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-md-6"><label class="form-label fw-bold">प्रधान सम्पादक</label><input name="editor_in_chief" value="{{ $settings->editor_in_chief ?? '' }}" class="form-control form-control-sm rounded-0"></div>
        <div class="col-12"><button type="submit" class="btn btn-sm btn-danger rounded-0">सेटिङ सुरक्षित गर्नुहोस्</button></div>
      </form>
      <div class="mt-4 small">
        <strong>न्यूजलेटर सब्स्क्राइबर ({{ $subscribers->count() }}):</strong>
        <div class="text-muted mt-1">{{ $subscribers->pluck('email')->join(', ') ?: 'हाल सब्स्क्राइबर छैनन्।' }}</div>
      </div>
    </div>

    <!-- Legacy SQL Import (Direct Upload + CLI Guide) -->
    <div class="tab-pane fade" id="tab-import">
      <div class="border p-4 bg-white mb-4 small">
        <h2 class="h6 fw-bold mb-1 section-head-accent">सिधै Admin बाट पुरानो cPanel (.sql) डाटा आयात गर्नुहोस्</h2>
        <p class="text-muted mb-3">
          तपाईंको पुरानो cPanel → phpMyAdmin बाट Export गरिएको <code>.sql</code> फाइल (<code>news</code>, <code>posts</code> वा <code>articles</code> टेबल) यहाँबाट सिधै अपलोड गर्न सक्नुहुन्छ।
          <strong>कुनै raw SQL चलाइँदैन</strong> — सबै समाचार सुरक्षित रूपमा Eloquent र HTML सफाइ (<code>HtmlSanitizer</code>) मार्फत मात्र आयात हुन्छन्।
        </p>

        <form method="POST" action="{{ route('admin.import.legacy') }}" enctype="multipart/form-data" class="row g-3 bg-light border p-3">
          @csrf
          <div class="col-md-6">
            <label class="form-label fw-bold mb-1" for="sql_file">पुरानो MySQL फाइल (.sql, अधिकतम 25 MB)</label>
            <input id="sql_file" type="file" name="sql_file" accept=".sql,text/plain" required class="form-control form-control-sm rounded-0">
          </div>
          <div class="col-md-6">
            <label class="form-label fw-bold mb-1" for="import_image_base">पुरानो फोटो Base URL (ऐच्छिक)</label>
            <input id="import_image_base" type="url" name="image_base" class="form-control form-control-sm rounded-0" placeholder="उदाहरण: https://hamropusta.com.np/storage/">
            <div class="form-text">फोटो आफ्नै सर्भरमा <code>public/storage/news/</code> मा राख्नुभएको भए खाली छोड्नुहोस्।</div>
          </div>

          <div class="col-12 d-flex flex-wrap gap-4">
            <label class="form-check">
              <input type="checkbox" name="dry_run" value="1" checked class="form-check-input">
              <span class="fw-semibold">पहिले जाँच मात्र गर्ने (Dry Run / Preview)</span>
            </label>
            <label class="form-check">
              <input type="checkbox" name="import_ads" value="1" class="form-check-input">
              <span>पुराना विज्ञापन पनि आयात गर्ने</span>
            </label>
            <label class="form-check">
              <input type="checkbox" name="import_settings" value="1" class="form-check-input">
              <span>पुरानो साइट नाम/सेटिङ आयात गर्ने (नराखेमा <strong>Subhkhabar</strong> नै रहनेछ)</span>
            </label>
          </div>

          <div class="col-12">
            <button type="submit" class="btn btn-sm btn-danger rounded-0 fw-bold">
              <i class="fa-solid fa-database me-1"></i> SQL फाइल अपलोड / आयात गर्नुहोस्
            </button>
          </div>
        </form>
      </div>

      <div class="border p-4 bg-light small">
        <h3 class="h6 fw-bold mb-2">विकल्प २: ठूलो .sql फाइलको लागि Terminal (SSH) कमान्ड</h3>
        <ol class="mb-3">
          <li>तपाईंको पुरानो <code>hamropustacom_pusta.sql</code> फाइललाई <code>laravel-portal/database/sql/hamropustacom_pusta.sql</code> मा राख्नुहोस्।</li>
          <li>पहिले ड्राई–रन चेक गर्नुहोस्:</li>
        </ol>
        <div class="bg-dark text-warning p-3 font-monospace mb-3">
          php artisan portal:import-legacy database/sql/hamropustacom_pusta.sql --dry-run
        </div>
        <div class="mb-2">त्यसपछि वास्तविक आयात चलाउनुहोस् (Subhkhabar नाम जोगाउन <code>--import-settings</code> नहाली):</div>
        <div class="bg-dark text-warning p-3 font-monospace mb-3">
          php artisan portal:import-legacy database/sql/hamropustacom_pusta.sql --import-ads --image-base=https://hamropusta.com.np/storage/
        </div>
        <p class="text-muted mb-0">नोट: सुरक्षाका लागि पुरानो <code>users</code> पासवर्ड ह्यास र व्यक्तिगत <code>newsletters</code> इमेल स्वतः स्किप हुन्छन्।</p>
      </div>
    </div>
  </div>
</main>

@push('scripts')
<script>
(function () {
  // Ad edit helper (safe data-* attributes, no innerHTML)
  const adId = document.getElementById('ad_id');
  const adHeading = document.getElementById('adFormHeading');
  const adReset = document.getElementById('adFormResetBtn');
  const adSubmit = document.getElementById('adSubmitBtn');

  function resetAdForm() {
    document.getElementById('adForm')?.reset();
    if (adId) adId.value = '';
    if (adHeading) adHeading.textContent = 'नयाँ विज्ञापन थप्नुहोस् (Auto-Expire सहित)';
    if (adSubmit) adSubmit.textContent = 'विज्ञापन सुरक्षित';
    adReset?.classList.add('d-none');
  }

  document.querySelectorAll('.js-edit-ad').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (adId) adId.value = btn.dataset.id || '';
      document.getElementById('ad_title').value = btn.dataset.title || '';
      document.getElementById('ad_position').value = btn.dataset.position || 'header';
      document.getElementById('ad_size_label').value = btn.dataset.size || '1320 × 100';
      document.getElementById('ad_image_url').value = btn.dataset.image || '';
      document.getElementById('ad_target_url').value = btn.dataset.target || '';
      document.getElementById('ad_start_date').value = btn.dataset.start || '';
      document.getElementById('ad_expiry_date').value = btn.dataset.expiry || '';
      document.getElementById('ad_is_active').checked = btn.dataset.active === '1';
      if (adHeading) adHeading.textContent = 'विज्ञापन सम्पादन गर्दै: ' + (btn.dataset.title || '');
      if (adSubmit) adSubmit.textContent = 'अद्यावधिक गर्नुहोस्';
      adReset?.classList.remove('d-none');
      document.getElementById('adForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  adReset?.addEventListener('click', resetAdForm);

  // Author edit helper
  const authorId = document.getElementById('author_id');
  const authorHeading = document.getElementById('authorFormHeading');
  const authorReset = document.getElementById('authorFormResetBtn');
  const authorSubmit = document.getElementById('authorSubmitBtn');

  function resetAuthorForm() {
    document.getElementById('authorForm')?.reset();
    if (authorId) authorId.value = '';
    if (authorHeading) authorHeading.textContent = 'लेखक / संवाददाता व्यवस्थापन';
    if (authorSubmit) authorSubmit.textContent = 'सुरक्षित गर्नुहोस्';
    authorReset?.classList.add('d-none');
  }

  document.querySelectorAll('.js-edit-author').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (authorId) authorId.value = btn.dataset.id || '';
      document.getElementById('author_name').value = btn.dataset.name || '';
      document.getElementById('author_role').value = btn.dataset.role || '';
      document.getElementById('author_initials').value = btn.dataset.initials || '';
      document.getElementById('author_bio').value = btn.dataset.bio || '';
      document.getElementById('author_password').value = '';
      if (authorHeading) authorHeading.textContent = 'लेखक सम्पादन गर्दै: ' + (btn.dataset.name || '');
      if (authorSubmit) authorSubmit.textContent = 'अद्यावधिक गर्नुहोस्';
      authorReset?.classList.remove('d-none');
      document.getElementById('authorForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  authorReset?.addEventListener('click', resetAuthorForm);
})();
</script>
@endpush
@endsection
