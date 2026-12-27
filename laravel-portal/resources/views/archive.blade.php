@extends('layouts.app')

@section('content')
<main class="container py-4">
  <div class="border-bottom pb-3 mb-4">
    <h1 class="h3 fw-bold">{{ $heading }}</h1>
    @if(!empty($subtitle))<p class="small text-muted mb-0">{{ $subtitle }}</p>@endif
  </div>
  <div class="row g-4">
    @forelse($articles as $art)
      <div class="col-md-4">
        <a href="{{ route('article.show', $art->slug) }}" class="article-card d-block border-bottom pb-3 h-100">
          <div class="ratio ratio-16x9 thumb-wrap mb-2">
            <img src="{{ $art->safeImageUrl() }}" alt="{{ $art->title }}" class="object-fit-cover w-100 h-100">
          </div>
          <div class="small text-danger fw-semibold">{{ $art->categories->pluck('name_np')->join(' · ') }}</div>
          <h2 class="h6 fw-bold card-title-link mt-1">{{ $art->title }}</h2>
          <p class="small text-muted mb-0">{{ Str::limit($art->excerpt, 110) }}</p>
        </a>
      </div>
    @empty
      <div class="col-12 py-5 text-center text-muted">हाल यस श्रेणीमा समाचार उपलब्ध छैन।</div>
    @endforelse
  </div>
  <div class="mt-4">{{ $articles->links() }}</div>
</main>
@endsection
