@extends('layouts.app')
@section('title', 'Unicode ↔ Preeti रूपान्तरक | ' . ((empty($settings->site_name) || $settings->site_name === 'News Design 11') ? 'Subhkhabar' : $settings->site_name))

@section('content')
<main class="container py-5">
  <div class="d-flex flex-wrap justify-content-between align-items-end border-bottom border-dark pb-3 mb-4 gap-3">
    <div>
      <h1 class="h3 fw-bold mb-1 section-head-accent">Unicode ↔ Preeti रूपान्तरक</h1>
      <p class="small text-muted mb-0">नेपाली युनिकोड र प्रिति (Preeti) फन्टबीच ह्रस्व इकार (ि), रेफ (र्) र संयुक्त अक्षरसहित सही रूपान्तरण।</p>
    </div>
    <div class="d-flex flex-wrap gap-2">
      <div class="btn-group btn-group-sm">
        <button type="button" id="btnU2P" class="btn btn-dark rounded-0">Unicode → Preeti</button>
        <button type="button" id="btnP2U" class="btn btn-outline-dark rounded-0">Preeti → Unicode</button>
      </div>
      <button type="button" id="btnSwap" class="btn btn-sm btn-outline-secondary rounded-0"><i class="fa-solid fa-right-left me-1"></i>Swap</button>
      <button type="button" id="btnClear" class="btn btn-sm btn-outline-danger rounded-0">खाली गर्नुहोस्</button>
    </div>
  </div>

  <div class="row g-4">
    <div class="col-md-6">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <label class="form-label fw-bold small mb-0" id="srcLabel">युनिकोड पाठ (Unicode Input)</label>
        <span class="small text-muted" id="srcCount">0 अक्षर</span>
      </div>
      <textarea id="srcText" rows="10" class="form-control rounded-0">नेपाल एक सुन्दर, शान्त र विविध भाषा–संस्कृतिले भरिपूर्ण देश हो। सुनुवार (कोइँच) लगायत सबै जातजातिको पहिचान हाम्रो साझा सम्पत्ति हो।</textarea>
      <div class="d-flex flex-wrap gap-1 mt-2">
        <button type="button" class="btn btn-sm btn-light border rounded-0 sample-btn" data-mode="u2p" data-text="नेपाल सरकार, शिक्षा तथा स्वास्थ्य मन्त्रालय">नमूना १</button>
        <button type="button" class="btn btn-sm btn-light border rounded-0 sample-btn" data-mode="u2p" data-text="किर्तिपुर, विराटनगर र पोखरामा विकास निर्माण तीव्र">नमूना २ (ि/र्)</button>
        <button type="button" class="btn btn-sm btn-light border rounded-0 sample-btn" data-mode="p2u" data-text="g]kfn Ps ;'Gb/ b]z xf].">Preeti नमूना</button>
      </div>
    </div>
    <div class="col-md-6">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <label class="form-label fw-bold small mb-0" id="outLabel">प्रिति नतिजा (Preeti Output)</label>
        <button type="button" id="copyBtn" class="btn btn-sm btn-danger rounded-0"><i class="fa-regular fa-copy me-1"></i>कपी गर्नुहोस्</button>
      </div>
      <textarea id="outText" rows="10" readonly class="form-control rounded-0 bg-light"></textarea>
      <div class="small text-muted mt-2" id="copyHint"></div>
    </div>
  </div>
</main>

@push('scripts')
<script>
const UNICODE_TO_PREETI_MAP = [
  ['क्ष','If'],['त्र','q'],['ज्ञ','1'],['श्र','>'],['क्त','Qm'],['द्ध','4'],['ट्ट','§'],['द्द','2'],['द्य','B'],
  ['रु','?'],['रू','?'],['ॐ','ç'],['।','.'],
  ['०',')'],['१','!'],['२','@'],['३','#'],['४','$'],['५','%'],['६','^'],['७','&'],['८','*'],['९','('],
  ['अ','c'],['आ','cf'],['इ','O'],['ई','O{'],['उ','p'],['ऊ','pm'],['ऋ','C'],['ए','P'],['ऐ','P]'],['ओ','cf]'],['औ','cf}'],
  ['क्','S'],['ख्','V'],['ग्','U'],['घ्','£'],['च्','R'],['ज्','H'],['ञ्','¥'],['ण्','0'],['त्','T'],['थ्','Y'],
  ['ध्','W'],['न्','G'],['प्','K'],['फ्','km'],['ब्','A'],['भ्','E'],['म्','D'],['ल्','N'],['व्','J'],['श्','Z'],
  ['ष्','i'],['स्',':'],
  ['क','s'],['ख','v'],['ग','u'],['घ','3'],['ङ','ª'],['च','r'],['छ','5'],['ज','h'],['झ','´'],['ञ','`'],
  ['ट','6'],['ठ','7'],['ड','8'],['ढ','9'],['ण','0f'],['त','t'],['थ','y'],['द','b'],['ध','w'],['न','g'],
  ['प','k'],['फ','km'],['ब','a'],['भ','e'],['म','d'],['य','o'],['र','/'],['ल','n'],['व','j'],['श','z'],
  ['ष','if'],['स',';'],['ह','x'],
  ['ा','f'],['ी','L'],['ु',"'"],['ू','"'],['ृ','['],['े',']'],['ै','}'],['ो','f]'],['ौ','f}'],
  ['ं','+'],['ँ','F'],['ः','M'],['्','\\']
];

const PREETI_TO_UNICODE_MAP = [
  ['cf}','औ'],['cf]','ओ'],['cf','आ'],['O{','ई'],['P]','ऐ'],['km','फ'],['If','क्ष'],['Qm','क्त'],['0f','ण'],['if','ष'],
  ['f}','ौ'],['f]','ो'],['pm','ऊ'],['c','अ'],['O','इ'],['p','उ'],['C','ऋ'],['P','ए'],
  ['q','त्र'],['1','ज्ञ'],['>','श्र'],['§','ट्ट'],['2','द्द'],['4','द्ध'],['B','द्य'],
  ['S','क्'],['V','ख्'],['U','ग्'],['£','घ्'],['R','च्'],['H','ज्'],['¥','ञ्'],
  ['T','त्'],['Y','थ्'],['W','ध्'],['G','न्'],['K','प्'],['A','ब्'],['E','भ्'],['D','म्'],['N','ल्'],['J','व्'],['Z','श्'],[':','स्'],
  ['s','क'],['v','ख'],['u','ग'],['3','घ'],['ª','ङ'],['r','च'],['5','छ'],['h','ज'],['´','झ'],['`','ञ'],
  ['6','ट'],['7','ठ'],['8','ड'],['9','ढ'],['t','त'],['y','थ'],['b','द'],['w','ध'],['g','न'],
  ['k','प'],['a','ब'],['e','भ'],['d','म'],['o','य'],['/','र'],['n','ल'],['j','व'],['z','श'],[';','स'],['x','ह'],
  ['f','ा'],['L','ी'],["'",'ु'],['"','ू'],['[','ृ'],[']','े'],['}','ै'],['+','ं'],['F','ँ'],['M','ः'],['\\','्'],
  ['?','रु'],['!','१'],['@','२'],['#','३'],['$','४'],['%','५'],['^','६'],['&','७'],['*','८'],['(','९'],[')','०'],['.','।']
];

function unicodeToPreeti(input) {
  if (!input) return '';
  let text = input;
  text = text.replace(/([क-हक़-य़क्षत्रज्ञ](?:्[क-हक़-य़])*?)ि/g, 'l$1');
  text = text.replace(/र्([क-हक़-य़क्षत्रज्ञ])([ाीुूृेैोौंँः]*)/g, '$1$2{');
  for (const [uni, pre] of UNICODE_TO_PREETI_MAP) text = text.split(uni).join(pre);
  return text;
}

function preetiToUnicode(input) {
  if (!input) return '';
  let text = input;
  for (const [pre, uni] of PREETI_TO_UNICODE_MAP) text = text.split(pre).join(uni);
  text = text.replace(/l([क-ह](?:्[क-ह])*)/g, '$1ि');
  text = text.replace(/([क-ह][ािीुूृेैोौंँः]*)\{/g, 'र्$1');
  return text;
}

let mode = 'u2p';
const src = document.getElementById('srcText');
const out = document.getElementById('outText');
const srcLabel = document.getElementById('srcLabel');
const outLabel = document.getElementById('outLabel');
const btnU2P = document.getElementById('btnU2P');
const btnP2U = document.getElementById('btnP2U');

function setMode(m) {
  mode = m;
  if (m === 'u2p') {
    btnU2P.className = 'btn btn-dark rounded-0';
    btnP2U.className = 'btn btn-outline-dark rounded-0';
    srcLabel.textContent = 'युनिकोड पाठ (Unicode Input)';
    outLabel.textContent = 'प्रिति नतिजा (Preeti Output)';
  } else {
    btnP2U.className = 'btn btn-dark rounded-0';
    btnU2P.className = 'btn btn-outline-dark rounded-0';
    srcLabel.textContent = 'प्रिति पाठ (Preeti Input)';
    outLabel.textContent = 'युनिकोड नतिजा (Unicode Output)';
  }
  convert();
}

function convert() {
  out.value = mode === 'u2p' ? unicodeToPreeti(src.value) : preetiToUnicode(src.value);
  document.getElementById('srcCount').textContent = src.value.length + ' अक्षर';
}

src.addEventListener('input', convert);
btnU2P.onclick = () => setMode('u2p');
btnP2U.onclick = () => setMode('p2u');
document.getElementById('btnSwap').onclick = () => {
  src.value = out.value;
  setMode(mode === 'u2p' ? 'p2u' : 'u2p');
};
document.getElementById('btnClear').onclick = () => { src.value = ''; convert(); };
document.getElementById('copyBtn').onclick = () => {
  navigator.clipboard.writeText(out.value).then(() => {
    document.getElementById('copyHint').textContent = 'नतिजा क्लिपबोर्डमा कपी भयो!';
    setTimeout(() => document.getElementById('copyHint').textContent = '', 2000);
  });
};
document.querySelectorAll('.sample-btn').forEach(b => {
  b.onclick = () => {
    src.value = b.dataset.text;
    setMode(b.dataset.mode);
  };
});
convert();
</script>
@endpush
@endsection
