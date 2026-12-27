@extends('layouts.app')

@section('content')
<main class="container py-5" style="max-width: 820px;">
  <div class="d-flex gap-2 mb-4 pb-3 border-bottom">
    <a href="{{ route('policy.show', 'about') }}" class="btn btn-sm {{ $slug === 'about' ? 'btn-dark' : 'btn-outline-dark' }}">हाम्रो बारेमा र नीति</a>
    <a href="{{ route('policy.show', 'privacy') }}" class="btn btn-sm {{ $slug === 'privacy' ? 'btn-dark' : 'btn-outline-dark' }}">गोपनीयता नीति</a>
    <a href="{{ route('policy.show', 'editorial') }}" class="btn btn-sm {{ $slug === 'editorial' ? 'btn-dark' : 'btn-outline-dark' }}">सम्पादकीय आचारसंहिता</a>
  </div>

  @if($slug === 'about')
    <h1 class="fw-bold mb-3">हाम्रो बारेमा र नीति</h1>
    <p class="lh-lg"><strong>{{ (empty($settings->site_name) || $settings->site_name === 'News Design 11') ? 'Subhkhabar' : $settings->site_name }}</strong> सत्य, निष्पक्ष, सन्तुलित र जनउत्तरदायी मल्टिमिडिया पत्रकारितामा समर्पित स्वतन्त्र नेपाली अनलाइन समाचार पोर्टल हो। हामी सातै प्रदेश, स्थानीय तह, भाषा, संस्कृति र नागरिक जीवनका विषयलाई प्राथमिकताका साथ प्रकाशन गर्दछौं।</p>
  @elseif($slug === 'privacy')
    <h1 class="fw-bold mb-3">गोपनीयता नीति</h1>
    <p class="lh-lg">हामी पाठकहरूको व्यक्तिगत विवरण (इमेल, नाम र पात्रोका निजी रिमाइन्डरहरू) सुरक्षित राख्न प्रतिबद्ध छौं। पाठकको अनुमति बिना कुनै पनि व्यक्तिगत जानकारी तेस्रो पक्षलाई बिक्री वा वितरण गरिँदैन।</p>
  @else
    <h1 class="fw-bold mb-3">सम्पादकीय आचारसंहिता</h1>
    <p class="lh-lg">हाम्रो सम्पादकीय टिम तथ्य–जाँच (Fact-checking), बहुपक्षीय सन्तुलन, स्रोतको गोपनीयता संरक्षण र गल्ती सच्याउने पारदर्शी नीतिप्रति प्रतिबद्ध छ। प्रायोजित सामग्रीलाई स्पष्ट रूपमा चिन्हित गरिन्छ।</p>
  @endif
</main>
@endsection
