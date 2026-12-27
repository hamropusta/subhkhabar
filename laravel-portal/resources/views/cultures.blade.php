@extends('layouts.app')

@section('content')
<main class="container py-5">
  <div class="d-flex flex-wrap justify-content-between align-items-end border-bottom pb-3 mb-4 gap-3">
    <div>
      <h1 class="h3 fw-bold mb-1">
        {{ $lang === 'np' ? 'नेपालका जनजाति, भाषा र संस्कृति' : 'Ethnicities, Languages & Cultures of Nepal' }}
      </h1>
      <p class="small text-muted mb-0">
        {{ $lang === 'np' ? 'सुनुवार (कोइँच), नेवार, तामाङ, थारु लगायत समुदायको द्विभाषिक अभिलेख।' : 'Bilingual directory documenting Nepal’s indigenous communities, languages, and festivals.' }}
      </p>
    </div>
    <div class="btn-group btn-group-sm">
      <a href="{{ route('cultures', ['lang' => 'np', 'group' => $group, 'q' => $q]) }}" class="btn {{ $lang === 'np' ? 'btn-dark' : 'btn-outline-dark' }}">नेपाली</a>
      <a href="{{ route('cultures', ['lang' => 'en', 'group' => $group, 'q' => $q]) }}" class="btn {{ $lang === 'en' ? 'btn-dark' : 'btn-outline-dark' }}">English</a>
    </div>
  </div>

  <div class="row g-4">
    @foreach($cultures as $c)
      <div class="col-md-6">
        <article class="border p-4 h-100">
          <h2 class="h5 fw-bold mb-0">{{ $lang === 'np' ? $c->name_np : $c->name_en }}</h2>
          <div class="small text-danger mb-2">{{ $lang === 'np' ? $c->name_en : $c->name_np }}</div>
          <p class="small text-secondary">{{ $lang === 'np' ? $c->description_np : $c->description_en }}</p>
          <dl class="row small mb-0 border-top pt-2">
            <dt class="col-sm-4 text-muted">{{ $lang === 'np' ? 'बसोबास क्षेत्र' : 'Region' }}</dt>
            <dd class="col-sm-8">{{ $lang === 'np' ? $c->region_np : $c->region_en }}</dd>
            <dt class="col-sm-4 text-muted">{{ $lang === 'np' ? 'भाषा र लिपि' : 'Language' }}</dt>
            <dd class="col-sm-8">{{ $lang === 'np' ? $c->language_np : $c->language_en }}</dd>
            <dt class="col-sm-4 text-muted">{{ $lang === 'np' ? 'चाडपर्व' : 'Festivals' }}</dt>
            <dd class="col-sm-8">{{ $lang === 'np' ? $c->festivals_np : $c->festivals_en }}</dd>
            <dt class="col-sm-4 text-muted">{{ $lang === 'np' ? 'परम्परा' : 'Traditions' }}</dt>
            <dd class="col-sm-8 mb-0">{{ $lang === 'np' ? $c->tradition_np : $c->tradition_en }}</dd>
          </dl>
        </article>
      </div>
    @endforeach
  </div>
</main>
@endsection
