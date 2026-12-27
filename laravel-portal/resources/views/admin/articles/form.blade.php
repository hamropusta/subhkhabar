@extends('layouts.app')

@section('content')
<main class="container py-4" style="max-width: 900px;">
  <h1 class="h4 fw-bold border-bottom border-dark pb-3 mb-4 section-head-accent">
    {{ $article->exists ? 'समाचार सम्पादन गर्नुहोस्' : 'नयाँ समाचार पोस्ट गर्नुहोस् (बहु–श्रेणी)' }}
  </h1>

  @if($errors->any())
    <div class="alert alert-danger rounded-0 small">{{ $errors->first() }}</div>
  @endif

  <form method="POST" enctype="multipart/form-data" action="{{ $article->exists ? route('admin.articles.update', $article) : route('admin.articles.store') }}" class="d-flex flex-column gap-3">
    @csrf
    @if($article->exists) @method('PUT') @endif

    <div>
      <label class="form-label small fw-bold">शीर्षक *</label>
      <input type="text" name="title" required value="{{ old('title', $article->title) }}" class="form-control rounded-0">
    </div>

    <!-- Multi-Category Selection Checkboxes -->
    <div>
      <label class="form-label small fw-bold">श्रेणीहरू छनौट गर्नुहोस् (Multi-Category: १ देखि १० सम्म) *</label>
      <div class="row g-2 border p-3 bg-light">
        @foreach($categories as $cat)
          @php $checked = in_array($cat->id, old('category_ids', $selectedCategoryIds)); @endphp
          <div class="col-6 col-sm-4 col-md-3">
            <div class="form-check">
              <input class="form-check-input" type="checkbox" name="category_ids[]" value="{{ $cat->id }}" id="cat-{{ $cat->id }}" {{ $checked ? 'checked' : '' }}>
              <label class="form-check-label small" for="cat-{{ $cat->id }}">{{ $cat->name_np }}</label>
            </div>
          </div>
        @endforeach
      </div>
    </div>

    <div class="row g-3">
      <div class="col-md-4">
        <label class="form-label small fw-bold">प्रदेश (ऐच्छिक)</label>
        <select name="province" class="form-select form-select-sm rounded-0">
          <option value="">कुनै प्रदेश होइन</option>
          @foreach(['koshi'=>'कोशी प्रदेश','madhesh'=>'मधेश प्रदेश','bagmati'=>'बागमती प्रदेश','gandaki'=>'गण्डकी प्रदेश','lumbini'=>'लुम्बिनी प्रदेश','karnali'=>'कर्णाली प्रदेश','sudurpashchim'=>'सुदूरपश्चिम प्रदेश'] as $k => $v)
            <option value="{{ $k }}" {{ old('province', $article->province) === $k ? 'selected' : '' }}>{{ $v }}</option>
          @endforeach
        </select>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-bold">होमपेज स्थान</label>
        <select name="section_placement" class="form-select form-select-sm rounded-0">
          @foreach(['hero'=>'Hero मुख्य','featured_banner'=>'Featured ब्यानर','news_lead'=>'समाचार Lead','news_list'=>'समाचार सूची','province'=>'प्रदेश समाचार','science'=>'विज्ञान','culture'=>'संस्कृति','sports_main'=>'खेलकुद','interview'=>'अन्तर्वार्ता','world'=>'विश्व'] as $k => $v)
            <option value="{{ $k }}" {{ old('section_placement', $article->section_placement ?? 'news_list') === $k ? 'selected' : '' }}>{{ $v }}</option>
          @endforeach
        </select>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-bold">स्थिति</label>
        <select name="status" class="form-select form-select-sm rounded-0">
          <option value="published" {{ old('status', $article->status) === 'published' ? 'selected' : '' }}>Published</option>
          <option value="draft" {{ old('status', $article->status) === 'draft' ? 'selected' : '' }}>Draft</option>
          <option value="scheduled" {{ old('status', $article->status) === 'scheduled' ? 'selected' : '' }}>Scheduled</option>
        </select>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-md-6">
        <label class="form-label small fw-bold">लेखक *</label>
        <input type="text" name="author_name" required value="{{ old('author_name', $article->author_name ?? auth()->user()->name) }}" class="form-control form-control-sm rounded-0">
      </div>
      <div class="col-md-6">
        <label class="form-label small fw-bold">मुख्य तस्बिर (फाइल अपलोड वा URL) *</label>
        <input type="file" name="image_file" id="imageFileInput" accept="image/jpeg,image/png,image/webp,image/gif" class="form-control form-control-sm rounded-0 mb-2">
        <input type="text" name="image_url" id="imageUrlInput" value="{{ old('image_url', $article->image_url ?? '/images/hero_mustang.jpg') }}" placeholder="वा यहाँ Image URL टाँस्नुहोस्..." class="form-control form-control-sm rounded-0">
        <div class="form-text small">JPG, PNG, WebP वा GIF (अधिकतम 4 MB) अपलोड गर्न सकिन्छ।</div>
        <img id="imagePreview" src="{{ old('image_url', $article->image_url ?? '/images/hero_mustang.jpg') }}" alt="Preview" class="img-thumbnail mt-2 rounded-0" style="max-height: 150px; object-fit: cover;">
      </div>
    </div>

    <div>
      <label class="form-label small fw-bold">सारांश (Excerpt) *</label>
      <textarea name="excerpt" rows="2" required class="form-control form-control-sm rounded-0">{{ old('excerpt', $article->excerpt) }}</textarea>
    </div>

    <div>
      <label class="form-label small fw-bold">पूरा समाचार सामग्री *</label>
      <textarea name="content" rows="8" required class="form-control rounded-0">{{ old('content', $article->content) }}</textarea>
    </div>

    <div class="d-flex gap-3 small">
      <div class="form-check"><input type="checkbox" name="is_breaking" class="form-check-input" id="chkB" {{ old('is_breaking', $article->is_breaking) ? 'checked' : '' }}><label for="chkB" class="form-check-label">ब्रेकिङ समाचार</label></div>
      <div class="form-check"><input type="checkbox" name="is_featured" class="form-check-input" id="chkF" {{ old('is_featured', $article->is_featured) ? 'checked' : '' }}><label for="chkF" class="form-check-label">प्रमुख (Featured)</label></div>
      <div class="form-check"><input type="checkbox" name="is_popular" class="form-check-input" id="chkP" {{ old('is_popular', $article->is_popular) ? 'checked' : '' }}><label for="chkP" class="form-check-label">लोकप्रिय</label></div>
    </div>

    <div class="d-flex gap-2">
      <button type="submit" class="btn btn-danger rounded-0">सुरक्षित / प्रकाशित गर्नुहोस्</button>
      <a href="{{ route('admin.dashboard') }}" class="btn btn-outline-dark rounded-0">रद्द गर्नुहोस्</a>
    </div>
  </form>
</main>
@push('scripts')
<script>
const fileInp = document.getElementById('imageFileInput');
const urlInp = document.getElementById('imageUrlInput');
const preview = document.getElementById('imagePreview');
if (fileInp) {
  fileInp.addEventListener('change', () => {
    const file = fileInp.files && fileInp.files[0];
    if (file) {
      preview.src = URL.createObjectURL(file);
    }
  });
}
if (urlInp) {
  urlInp.addEventListener('input', () => {
    if (urlInp.value.trim()) preview.src = urlInp.value.trim();
  });
}
</script>
@endpush
@endsection
