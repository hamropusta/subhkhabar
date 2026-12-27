@extends('layouts.app')
@section('title', 'स्थानीय तह निर्देशिका — ७ प्रदेश, ७७ जिल्ला, ७५३ पालिका')

@section('content')
<main class="container py-5">
  <div class="d-flex flex-wrap justify-content-between align-items-end border-bottom border-dark pb-3 mb-4 gap-3">
    <div>
      <h1 class="h3 fw-bold mb-1 section-head-accent">स्थानीय तह निर्देशिका (नेपाल)</h1>
      <p class="small text-muted mb-0">७ प्रदेश · ७७ जिल्ला · ७५३ स्थानीय तहको खोजमूलक विवरण, सदरमुकाम, वडा संख्या र विशेषता।</p>
    </div>
    <input type="search" id="localSearch" class="form-control form-control-sm rounded-0" style="max-width: 280px;" placeholder="प्रदेश, जिल्ला वा पालिका खोज्नुहोस्...">
  </div>

  <!-- Province Filter Tabs -->
  <ul class="nav nav-pills province-tabs gap-1 mb-4" id="localProvinceTabs"></ul>

  <div id="localSummary" class="border bg-light p-3 mb-4 small"></div>
  <div id="localGrid" class="row g-3"></div>
</main>

@push('scripts')
<script>
let allProvinces = [];
let activeSlug = 'all';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderTabs() {
  const tabs = document.getElementById('localProvinceTabs');
  tabs.innerHTML = '';
  const allBtn = el('button', 'nav-link ' + (activeSlug === 'all' ? 'active' : ''), 'सबै ७ प्रदेश');
  allBtn.type = 'button';
  allBtn.onclick = () => { activeSlug = 'all'; renderTabs(); renderGrid(); };
  const allLi = el('li', 'nav-item');
  allLi.appendChild(allBtn);
  tabs.appendChild(allLi);

  allProvinces.forEach(p => {
    const li = el('li', 'nav-item');
    const b = el('button', 'nav-link ' + (activeSlug === p.slug ? 'active' : ''), p.nameNp.replace(' प्रदेश', ''));
    b.type = 'button';
    b.onclick = () => { activeSlug = p.slug; renderTabs(); renderGrid(); };
    li.appendChild(b);
    tabs.appendChild(li);
  });
}

function renderGrid() {
  const q = document.getElementById('localSearch').value.trim().toLowerCase();
  const grid = document.getElementById('localGrid');
  const summary = document.getElementById('localSummary');
  grid.innerHTML = '';

  const filteredProvinces = activeSlug === 'all'
    ? allProvinces
    : allProvinces.filter(p => p.slug === activeSlug);

  let districtCount = 0;
  let palikaTotal = 0;

  filteredProvinces.forEach(p => {
    p.districts.forEach(d => {
      const matchingPalikas = (d.palikas || []).filter(pl => {
        if (!q) return true;
        return [p.nameNp, p.nameEn, d.nameNp, d.nameEn, d.hqNp, pl.nameNp, pl.nameEn, pl.typeNp, pl.highlightNp]
          .some(v => String(v || '').toLowerCase().includes(q));
      });
      const distMatch = !q || [p.nameNp, p.nameEn, d.nameNp, d.nameEn, d.hqNp].some(v => String(v || '').toLowerCase().includes(q));
      if (!distMatch && matchingPalikas.length === 0) return;

      districtCount++;
      palikaTotal += d.totalPalikas || 0;

      const col = el('div', 'col-md-6 col-lg-4');
      const card = el('div', 'border bg-white p-3 h-100 d-flex flex-column');
      const top = el('div', 'd-flex justify-content-between align-items-start border-bottom pb-2 mb-2 gap-2');
      const titleBox = el('div');
      titleBox.appendChild(el('div', 'small text-danger fw-semibold', p.nameNp));
      titleBox.appendChild(el('h2', 'h6 fw-bold mb-0', `${d.nameNp} (${d.nameEn})`));
      top.appendChild(titleBox);
      top.appendChild(el('span', 'badge bg-dark rounded-0', `${d.totalPalikas} पालिका`));
      card.appendChild(top);
      card.appendChild(el('div', 'small text-muted mb-2', `सदरमुकाम: ${d.hqNp}`));

      const list = el('div', 'd-flex flex-column gap-2 small');
      const shown = matchingPalikas.length > 0 ? matchingPalikas : (d.palikas || []);
      shown.slice(0, 6).forEach(pl => {
        const row = el('div', 'bg-light border-start border-2 border-danger ps-2 py-1');
        row.appendChild(el('div', 'fw-semibold', `${pl.nameNp} · ${pl.typeNp} (${pl.wards} वडा)`));
        if (pl.highlightNp) {
          row.appendChild(el('div', 'text-muted', pl.highlightNp));
        }
        list.appendChild(row);
      });
      if (shown.length > 6) {
        list.appendChild(el('div', 'text-muted fst-italic', `+ थप ${shown.length - 6} पालिका सूचीबद्ध छन्`));
      }
      card.appendChild(list);
      col.appendChild(card);
      grid.appendChild(col);
    });
  });

  if (filteredProvinces.length === 1) {
    const p = filteredProvinces[0];
    summary.textContent = `${p.nameNp} (${p.nameEn}) — राजधानी: ${p.capitalNp} | जिल्ला: ${districtCount} | जम्मा पालिका: ${p.palikasCount} — ${p.summaryNp}`;
  } else {
    summary.textContent = `देखिएका जिल्ला: ${districtCount} / 77 | जम्मा पालिका (देखिएका जिल्लामा): ${palikaTotal} / 753`;
  }

  if (districtCount === 0) {
    const empty = el('div', 'col-12 text-center text-muted py-5', 'खोज अनुसार कुनै जिल्ला वा पालिका भेटिएन।');
    grid.appendChild(empty);
  }
}

document.getElementById('localSearch').addEventListener('input', renderGrid);

fetch("{{ asset('data/nepal-local-bodies.json') }}")
  .then(r => r.json())
  .then(data => {
    allProvinces = Array.isArray(data) ? data : [];
    renderTabs();
    renderGrid();
  })
  .catch(() => {
    document.getElementById('localSummary').textContent = 'स्थानीय तह डाटा लोड गर्न सकिएन।';
  });
</script>
@endpush
@endsection
