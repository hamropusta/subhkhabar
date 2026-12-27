@php
  $slotAd = ($ads ?? collect())->get($position ?? '');
  $label = $sizeLabel ?? ($slotAd->size_label ?? '1320 × 100');
  $boxClass = $class ?? 'py-4';
  $boxStyle = $style ?? '';
  $isVertical = str_contains($label, '360') || str_contains($label, '400');
@endphp
@if($slotAd && $slotAd->is_active && !empty($slotAd->image_url) && \App\Support\HtmlSanitizer::isSafeUrl($slotAd->image_url))
  @php
    $href = !empty($slotAd->target_url) && \App\Support\HtmlSanitizer::isSafeUrl($slotAd->target_url)
        ? $slotAd->target_url
        : '#';
  @endphp
  <a href="{{ $href }}" @if($href !== '#') target="_blank" rel="noopener noreferrer" @endif class="d-block text-decoration-none" title="{{ $slotAd->title }}">
    <img src="{{ $slotAd->image_url }}" alt="{{ $slotAd->title }}" class="{{ $isVertical ? 'ad-box-img' : 'ad-banner-img' }}" style="{{ $boxStyle }}" loading="lazy">
  </a>
@else
  <div class="ad-placeholder {{ $boxClass }}" style="{{ $boxStyle }}">
    <div>
      <div class="fw-semibold">विज्ञापन स्थान · {{ $label }}</div>
      @if($slotAd && $slotAd->title)
        <div class="small opacity-75">{{ $slotAd->title }}</div>
      @endif
    </div>
  </div>
@endif
