@extends('layouts.app')

@section('content')
<main class="container py-5" style="max-width: 420px;">
  <div class="border p-4">
    <h1 class="h4 fw-bold mb-3">लगइन गर्नुहोस्</h1>
    @if($errors->any())
      <div class="alert alert-danger py-2 small">{{ $errors->first() }}</div>
    @endif
    <form method="POST" action="{{ route('login') }}" class="d-flex flex-column gap-3">
      @csrf
      <div>
        <label class="form-label small fw-semibold">इमेल</label>
        <input type="email" name="email" required value="{{ old('email') }}" class="form-control form-control-sm">
      </div>
      <div>
        <label class="form-label small fw-semibold">पासवर्ड</label>
        <input type="password" name="password" required class="form-control form-control-sm">
      </div>
      <div class="form-check">
        <input class="form-check-input" type="checkbox" name="remember" id="remember">
        <label class="form-check-label small" for="remember">सम्झिराख्नुहोस्</label>
      </div>
      <button type="submit" class="btn btn-dark btn-sm">लगइन</button>
    </form>
    <p class="small text-muted mt-3 mb-0">खाता छैन? <a href="{{ route('register') }}">दर्ता गर्नुहोस्</a></p>
  </div>
</main>
@endsection
