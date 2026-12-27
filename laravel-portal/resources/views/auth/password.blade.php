@extends('layouts.app')
@section('title', 'पासवर्ड परिवर्तन')

@section('content')
<main class="container py-5" style="max-width: 520px;">
  <div class="border p-4 bg-white">
    <h1 class="h5 fw-bold mb-1 section-head-accent">आफ्नो पासवर्ड परिवर्तन गर्नुहोस्</h1>
    <p class="small text-muted mb-4">खाता: <strong>{{ auth()->user()->name }}</strong> ({{ auth()->user()->email }})</p>

    <form method="POST" action="{{ route('password.update') }}" class="d-flex flex-column gap-3 small">
      @csrf
      <div>
        <label class="form-label fw-bold mb-1" for="current_password">हालको पासवर्ड</label>
        <input id="current_password" type="password" name="current_password" required autocomplete="current-password" class="form-control form-control-sm rounded-0 @error('current_password') is-invalid @enderror">
        @error('current_password')
          <div class="invalid-feedback">{{ $message }}</div>
        @enderror
      </div>

      <div>
        <label class="form-label fw-bold mb-1" for="password">नयाँ पासवर्ड (कम्तीमा ८ अक्षर)</label>
        <input id="password" type="password" name="password" required minlength="8" autocomplete="new-password" class="form-control form-control-sm rounded-0 @error('password') is-invalid @enderror">
        @error('password')
          <div class="invalid-feedback">{{ $message }}</div>
        @enderror
      </div>

      <div>
        <label class="form-label fw-bold mb-1" for="password_confirmation">नयाँ पासवर्ड पुन: लेख्नुहोस्</label>
        <input id="password_confirmation" type="password" name="password_confirmation" required minlength="8" autocomplete="new-password" class="form-control form-control-sm rounded-0">
      </div>

      <div class="d-flex gap-2 mt-2">
        <button type="submit" class="btn btn-sm btn-danger rounded-0 fw-bold">पासवर्ड सुरक्षित गर्नुहोस्</button>
        <a href="{{ auth()->user()->isAdmin() ? route('admin.dashboard') : route('home') }}" class="btn btn-sm btn-outline-dark rounded-0">फर्कनुहोस्</a>
      </div>
    </form>
  </div>
</main>
@endsection
