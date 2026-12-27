@extends('layouts.app')
@section('title', 'नेपाली / English क्यालेन्डर | ' . ((empty($settings->site_name) || $settings->site_name === 'News Design 11') ? 'Subhkhabar' : $settings->site_name))

@section('content')
<main class="container py-5">
  <div class="d-flex flex-wrap justify-content-between align-items-end border-bottom border-dark pb-3 mb-4 gap-3">
    <div>
      <h1 class="h3 fw-bold mb-1 section-head-accent">नेपाली / English क्यालेन्डर र रिमाइन्डर</h1>
      <p class="small text-muted mb-0">मासिक मिति हेर्नुहोस् र लगइन गरी व्यक्तिगत कार्यक्रम तथा रिमाइन्डर सुरक्षित गर्नुहोस्।</p>
    </div>
    <div class="d-flex align-items-center gap-2">
      <button type="button" class="btn btn-sm btn-outline-dark rounded-0" id="prevMonthBtn">← अघिल्लो</button>
      <span class="fw-bold small px-2" id="calMonthTitle"></span>
      <button type="button" class="btn btn-sm btn-outline-dark rounded-0" id="nextMonthBtn">अर्को →</button>
      <button type="button" class="btn btn-sm btn-danger rounded-0" id="todayBtn">आज</button>
    </div>
  </div>

  <div class="row g-4">
    <div class="col-lg-7">
      <div class="cal-grid text-center fw-bold small bg-dark text-white">
        <div class="py-2 bg-dark text-white">आइत</div>
        <div class="py-2 bg-dark text-white">सोम</div>
        <div class="py-2 bg-dark text-white">मंगल</div>
        <div class="py-2 bg-dark text-white">बुध</div>
        <div class="py-2 bg-dark text-white">बिहि</div>
        <div class="py-2 bg-dark text-white">शुक्र</div>
        <div class="py-2 bg-danger text-white">शनि</div>
      </div>
      <div id="calGridBody" class="cal-grid"></div>
      <div class="small text-muted mt-2">
        <i class="fa-solid fa-circle text-danger me-1" style="font-size: 8px;"></i>रातो धर्का भएको मितिमा तपाईंको इभेन्ट/रिमाइन्डर सुरक्षित छ। मिति क्लिक गर्दा फर्ममा त्यो मिति स्वतः छानिन्छ।
      </div>
    </div>

    <div class="col-lg-5">
      <div class="border p-4 bg-light mb-4">
        <h2 class="h6 fw-bold mb-3">नयाँ इभेन्ट / रिमाइन्डर थप्नुहोस्</h2>
        @auth
          <form method="POST" action="{{ route('calendar.events.store') }}" class="d-flex flex-column gap-2">
            @csrf
            <input type="text" name="title" required class="form-control form-control-sm rounded-0" placeholder="कार्यक्रम वा रिमाइन्डर शीर्षक...">
            <div class="row g-2">
              <div class="col-6"><input type="date" name="event_date" id="eventDateInput" required value="{{ date('Y-m-d') }}" class="form-control form-control-sm rounded-0"></div>
              <div class="col-6"><input type="time" name="event_time" value="09:00" class="form-control form-control-sm rounded-0"></div>
            </div>
            <select name="category" class="form-select form-select-sm rounded-0">
              <option value="reminder">रिमाइन्डर (Reminder)</option>
              <option value="personal">व्यक्तिगत (Personal)</option>
              <option value="meeting">बैठक (Meeting)</option>
              <option value="festival">चाडपर्व (Festival)</option>
            </select>
            <textarea name="note" rows="2" class="form-control form-control-sm rounded-0" placeholder="नोट (ऐच्छिक)..."></textarea>
            <button type="submit" class="btn btn-sm btn-danger rounded-0 fw-semibold">सुरक्षित गर्नुहोस्</button>
          </form>
        @else
          <p class="small text-muted mb-2">आफ्नो व्यक्तिगत इभेन्ट र रिमाइन्डर सुरक्षित राख्न कृपया लगइन वा दर्ता गर्नुहोस्।</p>
          <div class="d-flex gap-2">
            <a href="{{ route('login') }}" class="btn btn-sm btn-dark rounded-0">लगइन</a>
            <a href="{{ route('register') }}" class="btn btn-sm btn-outline-dark rounded-0">नयाँ खाता</a>
          </div>
        @endauth
      </div>

      <h2 class="h6 fw-bold border-bottom pb-2 mb-3">तपाईंका सुरक्षित कार्यक्रमहरू ({{ $events->count() }})</h2>
      @forelse($events as $ev)
        <div class="border p-3 mb-2 d-flex justify-content-between align-items-start gap-2">
          <div>
            <div class="fw-bold small {{ $ev->completed ? 'text-decoration-line-through text-muted' : '' }}">{{ $ev->title }}</div>
            <div class="small text-muted">{{ $ev->event_date->format('Y-m-d') }} {{ $ev->event_time }} · <span class="text-danger">{{ $ev->category }}</span></div>
            @if($ev->note)<div class="small text-secondary mt-1">{{ $ev->note }}</div>@endif
          </div>
          <div class="d-flex gap-1 flex-shrink-0">
            <form method="POST" action="{{ route('calendar.events.toggle', $ev) }}">@csrf @method('PATCH')
              <button class="btn btn-sm btn-outline-success rounded-0 py-0">{{ $ev->completed ? 'खोल्नु' : 'पूरा' }}</button>
            </form>
            <form method="POST" action="{{ route('calendar.events.destroy', $ev) }}">@csrf @method('DELETE')
              <button class="btn btn-sm btn-outline-danger rounded-0 py-0">×</button>
            </form>
          </div>
        </div>
      @empty
        <p class="small text-muted">अहिले कुनै रिमाइन्डर सुरक्षित छैन।</p>
      @endforelse
    </div>
  </div>
</main>

@push('scripts')
<script>
const userEvents = @json($events->map(fn ($e) => ['date' => $e->event_date->format('Y-m-d'), 'title' => $e->title])->values());
const eventDates = new Set(userEvents.map(e => e.date));
const monthsEn = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const toNpNum = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);

let cur = new Date();
const pad = n => String(n).padStart(2, '0');
const todayStr = `${cur.getFullYear()}-${pad(cur.getMonth()+1)}-${pad(cur.getDate())}`;

function renderCalendar() {
  const y = cur.getFullYear();
  const m = cur.getMonth();
  // Approximate BS month/year label alongside exact AD
  const approxBsYear = m >= 3 ? y + 57 : y + 56;
  document.getElementById('calMonthTitle').textContent = `${monthsEn[m]} ${y} · वि.सं. ~${toNpNum(approxBsYear)}`;

  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const prevDays = new Date(y, m, 0).getDate();
  const body = document.getElementById('calGridBody');
  body.innerHTML = '';

  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    let dNum, dYear = y, dMonth = m;
    if (i < firstDay) {
      dNum = prevDays - firstDay + i + 1;
      dMonth = m - 1;
      cell.classList.add('muted-day');
    } else if (i >= firstDay + daysInMonth) {
      dNum = i - firstDay - daysInMonth + 1;
      dMonth = m + 1;
      cell.classList.add('muted-day');
    } else {
      dNum = i - firstDay + 1;
    }
    const dt = new Date(dYear, dMonth, dNum);
    const iso = `${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}`;
    if (iso === todayStr) cell.classList.add('today');
    if (eventDates.has(iso)) cell.classList.add('has-event');
    const isSat = dt.getDay() === 6;

    const numSpan = document.createElement('div');
    numSpan.className = 'fw-bold ' + (isSat && !cell.classList.contains('muted-day') ? 'text-danger' : '');
    numSpan.textContent = toNpNum(dNum);
    cell.appendChild(numSpan);

    const sub = document.createElement('div');
    sub.style.fontSize = '10px';
    sub.className = 'text-muted';
    sub.textContent = dNum;
    cell.appendChild(sub);

    const matching = userEvents.filter(e => e.date === iso);
    if (matching.length > 0) {
      const dot = document.createElement('div');
      dot.className = 'small text-danger text-truncate fw-semibold';
      dot.style.fontSize = '10px';
      dot.textContent = matching[0].title;
      cell.appendChild(dot);
    }

    cell.onclick = () => {
      const inp = document.getElementById('eventDateInput');
      if (inp) inp.value = iso;
    };
    body.appendChild(cell);
  }
}

document.getElementById('prevMonthBtn').onclick = () => { cur = new Date(cur.getFullYear(), cur.getMonth() - 1, 1); renderCalendar(); };
document.getElementById('nextMonthBtn').onclick = () => { cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); renderCalendar(); };
document.getElementById('todayBtn').onclick = () => { cur = new Date(); renderCalendar(); };
renderCalendar();
</script>
@endpush
@endsection
