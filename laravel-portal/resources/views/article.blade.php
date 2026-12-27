@extends('layouts.app')
@section('title', $article->seo_title ?? $article->title)
@section('meta_description', $article->seo_description ?? $article->excerpt)

@section('content')
<main class="container py-4">
  <!-- Multi-Category Breadcrumbs -->
  <nav class="small text-muted mb-3">
    <a href="{{ route('home') }}" class="text-decoration-none text-secondary">गृहपृष्ठ</a> /
    @foreach($article->categories as $cat)
      <a href="{{ route('category.show', $cat->slug) }}" class="text-decoration-none text-danger fw-semibold">{{ $cat->name_np }}</a>@if(!$loop->last), @endif
    @endforeach
    @if($article->province)
      <span class="ms-2 badge bg-dark rounded-0">{{ strtoupper($article->province) }}</span>
    @endif
  </nav>

  <div class="row g-5">
    <article class="col-lg-8">
      @if($article->kicker)
        <span class="kicker-tag mb-2">{{ $article->kicker }}</span>
      @endif
      <h1 class="fw-bold display-6 mb-2">{{ $article->title }}</h1>
      @if($article->subtitle)
        <p class="lead text-muted">{{ $article->subtitle }}</p>
      @endif

      <div class="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-3 mb-4 gap-2 small text-muted">
        <div>
          <strong class="text-dark">{{ $article->author_name }}</strong> · {{ $article->published_date_np }} · {{ number_format($article->views) }} views
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-sm btn-outline-secondary rounded-0" onclick="copyShareUrl(this)">
            <i class="fa-regular fa-copy me-1"></i>लिंक कपी
          </button>
          <a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/sharer/sharer.php?u={{ urlencode(url()->current()) }}" class="btn btn-sm btn-outline-primary rounded-0">
            <i class="fa-brands fa-facebook"></i>
          </a>
        </div>
      </div>

      @php $embed = $article->youtubeEmbedUrl(); @endphp
      @if($embed)
        <div class="ratio ratio-16x9 mb-4 bg-black">
          <iframe src="{{ $embed }}" title="{{ $article->title }}" allowfullscreen loading="lazy"></iframe>
        </div>
      @else
        <figure class="mb-4">
          <img src="{{ $article->safeImageUrl() }}" alt="{{ $article->title }}" class="img-fluid w-100">
          @if($article->image_caption)
            <figcaption class="small text-muted mt-1">{{ $article->image_caption }}</figcaption>
          @endif
        </figure>
      @endif

      <!-- Safely sanitized rich HTML (supports migrated Hamropusta HTML and plain text) -->
      <div class="article-body mb-4">{!! $article->safeBodyHtml() !!}</div>

      @if($article->audio_url && \App\Support\HtmlSanitizer::isSafeUrl($article->audio_url))
        <div class="p-3 bg-light border mb-4">
          <div class="small fw-bold mb-2"><i class="fa-solid fa-headphones text-danger me-1"></i>अडियो समाचार</div>
          <audio controls src="{{ $article->audio_url }}" class="w-100"></audio>
        </div>
      @endif

      @if(!empty($article->tags) && is_array($article->tags))
        <div class="d-flex flex-wrap gap-2 mb-4 pt-3 border-top">
          <span class="small fw-bold text-muted me-1">ट्यागहरू:</span>
          @foreach($article->tags as $tag)
            <a href="{{ route('search', ['q' => $tag]) }}" class="border px-2 py-1 small text-decoration-none text-dark bg-light">#{{ $tag }}</a>
          @endforeach
        </div>
      @endif

      <!-- Prev / Next Navigation -->
      <div class="row g-3 border-top border-bottom py-3 my-4 small">
        <div class="col-6">
          @if($prevArticle ?? null)
            <div class="text-muted">← अघिल्लो समाचार</div>
            <a href="{{ route('article.show', $prevArticle->slug) }}" class="fw-bold text-dark text-decoration-none">{{ Str::limit($prevArticle->title, 65) }}</a>
          @endif
        </div>
        <div class="col-6 text-end">
          @if($nextArticle ?? null)
            <div class="text-muted">अर्को समाचार →</div>
            <a href="{{ route('article.show', $nextArticle->slug) }}" class="fw-bold text-dark text-decoration-none">{{ Str::limit($nextArticle->title, 65) }}</a>
          @endif
        </div>
      </div>

      <!-- Related Articles -->
      @if($related->count() > 0)
        <section class="my-4">
          <div class="section-head"><h2 class="h5">सम्बन्धित समाचार</h2></div>
          <div class="row g-3">
            @foreach($related as $rel)
              <div class="col-md-6">
                <a href="{{ route('article.show', $rel->slug) }}" class="article-card d-flex gap-3 border p-2 h-100">
                  <img src="{{ $rel->safeImageUrl() }}" alt="{{ $rel->title }}" style="width: 96px; height: 68px;" class="object-fit-cover flex-shrink-0">
                  <div class="small fw-bold card-title-link lh-sm">{{ Str::limit($rel->title, 70) }}</div>
                </a>
              </div>
            @endforeach
          </div>
        </section>
      @endif

      <!-- Comments -->
      <section class="border-top pt-4 mt-4">
        <h3 class="h5 fw-bold mb-3">पाठक प्रतिक्रिया ({{ $article->comments->count() }})</h3>
        @auth
          <form method="POST" action="{{ route('comments.store', $article) }}" class="mb-4">
            @csrf
            <textarea name="body" rows="3" required class="form-control rounded-0 mb-2" placeholder="आफ्नो प्रतिक्रिया लेख्नुहोस्..."></textarea>
            <button type="submit" class="btn btn-sm btn-dark rounded-0">प्रतिक्रिया पठाउनुहोस्</button>
          </form>
        @else
          <p class="small text-muted">प्रतिक्रिया लेख्न <a href="{{ route('login') }}">लगइन</a> गर्नुहोस्।</p>
        @endauth

        @foreach($article->comments as $cmt)
          <div class="border p-3 mb-2 bg-light">
            <div class="small fw-bold">{{ $cmt->author_name }}</div>
            <p class="small mb-0 mt-1">{{ $cmt->body }}</p>
          </div>
        @endforeach
      </section>
    </article>

    <aside class="col-lg-4">
      <div class="mb-4">
        @include('partials.ad-slot', ['position' => 'sidebar_360x480_science', 'sizeLabel' => '360 × 480', 'style' => 'min-height: 360px;'])
      </div>
      <h4 class="h6 fw-bold border-bottom border-dark pb-2 mb-3">लोकप्रिय समाचार</h4>
      @foreach($popular as $idx => $p)
        <a href="{{ route('article.show', $p->slug) }}" class="article-card d-flex gap-3 border-bottom py-2">
          <span class="fw-bold text-danger">{{ $idx + 1 }}</span>
          <span class="small fw-semibold card-title-link">{{ $p->title }}</span>
        </a>
      @endforeach
    </aside>
  </div>
</main>
@push('scripts')
<script>
function copyShareUrl(btn) {
  navigator.clipboard.writeText(window.location.href).then(() => {
    const old = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-check me-1"></i>कपी भयो';
    setTimeout(() => { btn.innerHTML = old; }, 1600);
  });
}
</script>
@endpush
@endsection
