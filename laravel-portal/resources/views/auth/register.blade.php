@extends('layouts.app')

@section('content')
<main class="container py-5" style="max-width: 440px;">
  <div class="border p-4">
    <h1 class="h4 fw-bold mb-3">नयाँ खाता दर्ता</h1>
    @if($errors->any())
      <div class="alert alert-danger py-2 small">{{ $errors->first() }}</div>
    @endif
    <form method="POST" action="{{ route('register') }}" class="d-flex flex-column gap-3">
      @csrf
      <div>
        <label class="form-label small fw-semibold">पुरा नाम</label>
        <input type="text" name="name" required value="{{ old('name') }}" class="form-control form-control-sm">
      </div>
      <div>
        <label class="form-label small fw-semibold">इमेल</label>
        <input type="email" name="email" required value="{{ old('email') }}" class="form-control form-control-sm">
      </div>
      <div>
        <label class="form-label small fw-semibold">पासवर्ड (कम्तीमा ८ अक्षर)</label>
        <input type="password" name="password" required class="form-control form-control-sm">
      </div>
      <div>
        <label class="form-label small fw-semibold">पासवर्ड पुष्टि</label>
        <input type="password" name="password_confirmation" required class="form-control form-control-sm">
      </div>
      <button type="submit" class="btn btn-danger btn-sm">खाता बनाउनुहोस्</button>
    </form>
  </div>
</main>
@endsection
