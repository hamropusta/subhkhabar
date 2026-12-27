@extends('layouts.app')
@section('title', 'अनलाइन खेलकुद कक्ष (8 Games) | ' . ((empty($settings->site_name) || $settings->site_name === 'News Design 11') ? 'Subhkhabar' : $settings->site_name))

@section('content')
@php
  $gameList = [
    ['id' => 'ludo', 'np' => 'लुडो', 'en' => 'Ludo', 'tag' => 'बोर्ड'],
    ['id' => 'baghchal', 'np' => 'बाघचाल', 'en' => 'Bagh-Chal', 'tag' => 'रणनीति'],
    ['id' => 'chess', 'np' => 'चेस', 'en' => 'Chess', 'tag' => 'रणनीति'],
    ['id' => 'snake', 'np' => 'सर्प खेल', 'en' => 'Snake', 'tag' => 'आर्केड'],
    ['id' => '2048', 'np' => '२०४८', 'en' => '2048', 'tag' => 'पजल'],
    ['id' => 'tictactoe', 'np' => 'टिक–ट्याक–टो', 'en' => 'Tic-Tac-Toe', 'tag' => 'बोर्ड'],
    ['id' => 'memory', 'np' => 'मेमोरी म्याच', 'en' => 'Memory', 'tag' => 'पजल'],
    ['id' => 'quiz', 'np' => 'सामान्य ज्ञान क्विज', 'en' => 'GK Quiz', 'tag' => 'क्विज'],
  ];
@endphp
<main class="container py-5">
  <div class="border-bottom border-dark pb-3 mb-4">
    <h1 class="h3 fw-bold mb-1 section-head-accent">अनलाइन खेलकुद कक्ष (Online Games)</h1>
    <p class="small text-muted mb-0">लुडो, बाघचाल, चेस, सर्प खेल, २०४८, टिक–ट्याक–टो, मेमोरी म्याच र नेपाल सामान्य ज्ञान क्विज सिधै ब्राउजरमा खेल्नुहोस्।</p>
  </div>

  <!-- 8-Game Selector Grid -->
  <div class="row g-2 mb-4">
    @foreach($gameList as $g)
      <div class="col-6 col-md-3">
        <a href="{{ route('games', ['game' => $g['id']]) }}"
           class="d-block text-decoration-none p-3 border h-100 {{ $game === $g['id'] ? 'bg-dark text-white border-dark' : 'bg-white text-dark' }}">
          <div class="d-flex justify-content-between align-items-baseline gap-1">
            <span class="fw-bold small">{{ $g['np'] }}</span>
            <span style="font-size: 10px;" class="{{ $game === $g['id'] ? 'text-warning' : 'text-danger' }} fw-semibold">{{ $g['tag'] }}</span>
          </div>
          <div style="font-size: 11px;" class="{{ $game === $g['id'] ? 'text-white-50' : 'text-muted' }}">{{ $g['en'] }}</div>
        </a>
      </div>
    @endforeach
  </div>

  <div class="border p-3 p-md-4 bg-light">
    @if($game === 'baghchal')
      <div class="row g-4 align-items-center">
        <div class="col-md-7 text-center">
          <canvas id="baghchalCanvas" width="380" height="380" class="border border-dark bg-warning-subtle mx-auto d-block" style="max-width: 100%; cursor: pointer;"></canvas>
        </div>
        <div class="col-md-5">
          <h2 class="h5 fw-bold mb-2">बाघचाल (४ बाघ vs २० बाख्रा)</h2>
          <p class="small text-muted">पहिलो २० चरणसम्म बाख्राले खाली स्थानमा राख्नेछन्। त्यसपछि सार्न मिल्छ। बाघले ५ बाख्रा खाए बाघ जित्छ; ४ बाघ घेरे बाख्रा जित्छ।</p>
          <div class="bg-white border p-3 mb-3 small">
            <div><strong>पालो:</strong> <span id="bcTurn" class="text-danger fw-bold">बाख्रा (राख्नुहोस्)</span></div>
            <div><strong>बाख्रा बाँकी:</strong> <span id="bcGoatsLeft">20</span></div>
            <div><strong>बाघले खाएका:</strong> <span id="bcCaptured">0</span> / 5</div>
            <div id="bcStatus" class="text-success fw-bold mt-2"></div>
          </div>
          <button type="button" id="bcResetBtn" class="btn btn-sm btn-dark rounded-0">नयाँ खेल सुरु गर्नुहोस्</button>
        </div>
      </div>

    @elseif($game === 'chess')
      <div class="row g-4 align-items-center">
        <div class="col-md-7 text-center">
          <div id="chessBoard" class="d-inline-grid border border-2 border-dark" style="grid-template-columns: repeat(8, auto);"></div>
        </div>
        <div class="col-md-5">
          <h2 class="h5 fw-bold mb-2">चेस (Chess — 8×8)</h2>
          <p class="small text-muted">आफ्नो गोटीमा क्लिक गरी हरियो घेरा देखिएको वैध कोठामा सार्नुहोस्।</p>
          <div class="bg-white border p-3 mb-3 small">
            <div><strong>पालो:</strong> <span id="chTurn" class="text-danger fw-bold">सेतो (White)</span></div>
            <div><strong>चाल संख्या:</strong> <span id="chMoves">0</span></div>
            <div id="chCaptured" class="mt-1 text-muted"></div>
            <div id="chStatus" class="text-success fw-bold mt-2"></div>
          </div>
          <button type="button" id="chResetBtn" class="btn btn-sm btn-dark rounded-0">नयाँ खेल सुरु गर्नुहोस्</button>
        </div>
      </div>

    @elseif($game === 'snake')
      <div class="row g-4 align-items-center">
        <div class="col-md-6 text-center">
          <canvas id="snakeCanvas" width="360" height="360" class="border border-2 border-dark bg-dark mx-auto d-block" style="max-width: 100%;"></canvas>
          <div class="d-grid gap-1 mx-auto mt-3" style="grid-template-columns: repeat(3, 44px); width: 140px;">
            <div></div><button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="snakeSetDir('UP')">▲</button><div></div>
            <button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="snakeSetDir('LEFT')">◀</button>
            <button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="snakeSetDir('DOWN')">▼</button>
            <button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="snakeSetDir('RIGHT')">▶</button>
          </div>
        </div>
        <div class="col-md-6">
          <h2 class="h5 fw-bold mb-2">सर्प खेल (Classic Snake)</h2>
          <p class="small text-muted">Arrow Keys / WASD वा बटन प्रयोग गरी रातो फल खानुहोस्।</p>
          <div class="row g-2 mb-3" style="max-width: 280px;">
            <div class="col-6"><div class="bg-white border p-2 small">स्कोर<div class="h4 fw-bold mb-0" id="snakeScore">0</div></div></div>
            <div class="col-6"><div class="bg-white border p-2 small">उच्च स्कोर<div class="h4 fw-bold text-danger mb-0" id="snakeBest">0</div></div></div>
          </div>
          <div id="snakeMsg" class="small text-danger fw-bold mb-2"></div>
          <button type="button" class="btn btn-danger btn-sm rounded-0 fw-bold" id="snakeStartBtn">खेल सुरु / रिसेट</button>
        </div>
      </div>

    @elseif($game === '2048')
      <div class="row g-4 align-items-center">
        <div class="col-md-6 text-center">
          <div id="grid2048" class="d-inline-grid gap-2 p-2 bg-secondary" style="grid-template-columns: repeat(4, 68px);"></div>
          <div class="d-grid gap-1 mx-auto mt-3" style="grid-template-columns: repeat(3, 44px); width: 140px;">
            <div></div><button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="move2048('UP')">▲</button><div></div>
            <button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="move2048('LEFT')">◀</button>
            <button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="move2048('DOWN')">▼</button>
            <button type="button" class="btn btn-sm btn-outline-dark rounded-0" onclick="move2048('RIGHT')">▶</button>
          </div>
        </div>
        <div class="col-md-6">
          <h2 class="h5 fw-bold mb-2">२०४८ (2048 Puzzle)</h2>
          <p class="small text-muted">समान नम्बर जोड्दै २०४८ सम्म पुर्‍याउनुहोस्। Arrow Keys वा बटन प्रयोग गर्नुहोस्।</p>
          <div class="row g-2 mb-3" style="max-width: 280px;">
            <div class="col-6"><div class="bg-white border p-2 small">स्कोर<div class="h4 fw-bold mb-0" id="score2048">0</div></div></div>
            <div class="col-6"><div class="bg-white border p-2 small">उच्च स्कोर<div class="h4 fw-bold text-danger mb-0" id="best2048">0</div></div></div>
          </div>
          <div id="msg2048" class="small text-success fw-bold mb-2"></div>
          <button type="button" class="btn btn-dark btn-sm rounded-0" id="reset2048Btn">नयाँ खेल</button>
        </div>
      </div>

    @elseif($game === 'tictactoe')
      <div class="row g-4 align-items-center">
        <div class="col-md-6 text-center">
          <div id="tttBoard" class="d-inline-grid gap-2" style="grid-template-columns: repeat(3, 86px);"></div>
        </div>
        <div class="col-md-6">
          <h2 class="h5 fw-bold mb-2">टिक–ट्याक–टो (Tic-Tac-Toe)</h2>
          <div class="btn-group btn-group-sm mb-3">
            <button type="button" class="btn btn-dark rounded-0" id="tttAiBtn">AI सँग (Solo)</button>
            <button type="button" class="btn btn-outline-dark rounded-0" id="tttPvpBtn">२ खेलाडी</button>
          </div>
          <div class="fw-bold small mb-2" id="tttStatus">पालो: X</div>
          <div class="small text-muted mb-3" id="tttScore">X: 0 | बराबरी: 0 | O: 0</div>
          <button type="button" class="btn btn-danger btn-sm rounded-0" id="tttResetBtn">फेरि खेल्नुहोस्</button>
        </div>
      </div>

    @elseif($game === 'memory')
      <div class="row g-4 align-items-center">
        <div class="col-md-6 text-center">
          <div id="memBoard" class="d-inline-grid gap-2" style="grid-template-columns: repeat(4, 68px);"></div>
        </div>
        <div class="col-md-6">
          <h2 class="h5 fw-bold mb-2">मेमोरी म्याच (Memory Match)</h2>
          <p class="small text-muted">नेपाल चिनाउने जोडी कार्ड सम्झिएर मिलाउनुहोस्।</p>
          <div class="row g-2 mb-3" style="max-width: 280px;">
            <div class="col-6"><div class="bg-white border p-2 small">चाल<div class="h4 fw-bold mb-0" id="memMoves">0</div></div></div>
            <div class="col-6"><div class="bg-white border p-2 small">उत्कृष्ट<div class="h4 fw-bold text-danger mb-0" id="memBest">—</div></div></div>
          </div>
          <div id="memMsg" class="small text-success fw-bold mb-2"></div>
          <button type="button" class="btn btn-dark btn-sm rounded-0" id="memResetBtn">फेरि खेल्नुहोस्</button>
        </div>
      </div>

    @elseif($game === 'quiz')
      <div class="bg-white border p-4 mx-auto" style="max-width: 680px;">
        <div class="d-flex justify-content-between small text-muted border-bottom pb-2 mb-3">
          <span id="qzProgress">प्रश्न 1 / 8</span>
          <span class="text-danger fw-bold" id="qzScore">स्कोर: 0</span>
        </div>
        <h2 class="h5 fw-bold mb-3" id="qzQuestion"></h2>
        <div class="row g-2 mb-3" id="qzOptions"></div>
        <div id="qzFeedback" class="small text-muted mb-3"></div>
        <button type="button" class="btn btn-danger btn-sm rounded-0 d-none" id="qzNextBtn">अर्को प्रश्न →</button>
        <button type="button" class="btn btn-dark btn-sm rounded-0 d-none" id="qzRestartBtn">फेरि खेल्नुहोस्</button>
      </div>

    @else
      <div class="row g-4 align-items-center">
        <div class="col-md-7 text-center">
          <div id="ludoBoard" class="mx-auto bg-white border border-2 border-dark p-3" style="max-width: 440px;">
            <div id="ludoStatus" class="fw-bold small mb-2">रातोको पालो — पासा घुमाउनुहोस्!</div>
            <div id="ludoTracks" class="d-flex flex-column gap-2 text-start"></div>
          </div>
        </div>
        <div class="col-md-5 text-center">
          <h2 class="h5 fw-bold mb-2">लुडो (Ludo — ४ खेलाडी)</h2>
          <p class="small text-muted">४ खेलाडी पासा घुमाउँदै ५० घर पार गरी घर पुग्नुहोस्। ६ आए फेरि पालो!</p>
          <div class="display-2 fw-bold my-3 bg-white border d-inline-flex align-items-center justify-content-center" style="width: 96px; height: 96px;" id="ludoDice">🎲</div>
          <div class="d-flex justify-content-center gap-2 mt-2">
            <button type="button" id="ludoRollBtn" class="btn btn-danger rounded-0 fw-bold px-4">पासा घुमाउनुहोस्</button>
            <button type="button" id="ludoResetBtn" class="btn btn-outline-dark rounded-0">रिसेट</button>
          </div>
          <div id="ludoLog" class="small text-muted mt-3"></div>
        </div>
      </div>
    @endif
  </div>
</main>

@push('scripts')
<script>
// ─── LUDO ───
const ludoTracks = document.getElementById('ludoTracks');
if (ludoTracks) {
  const players = [
    { name: 'रातो', color: '#dc2626', pos: 0 },
    { name: 'हरियो', color: '#16a34a', pos: 0 },
    { name: 'पहेंलो', color: '#ca8a04', pos: 0 },
    { name: 'निलो', color: '#2563eb', pos: 0 },
  ];
  let turn = 0, winner = null;
  const diceFaces = ['⚀','⚁','⚂','⚃','⚄','⚅'];
  function renderLudo() {
    ludoTracks.innerHTML = '';
    players.forEach((p, idx) => {
      const pct = Math.min(100, (p.pos / 50) * 100);
      const row = document.createElement('div');
      row.className = 'p-2 border ' + (idx === turn && !winner ? 'border-dark bg-warning-subtle' : 'bg-light');
      const header = document.createElement('div');
      header.className = 'd-flex justify-content-between small fw-bold mb-1';
      const nm = document.createElement('span'); nm.style.color = p.color; nm.textContent = p.name + ' खेलाडी' + (idx === turn && !winner ? ' ◀' : '');
      const sc = document.createElement('span'); sc.textContent = p.pos + ' / 50';
      header.appendChild(nm); header.appendChild(sc);
      const prog = document.createElement('div'); prog.className = 'progress rounded-0'; prog.style.height = '14px';
      const bar = document.createElement('div'); bar.className = 'progress-bar'; bar.style.width = pct + '%'; bar.style.background = p.color;
      prog.appendChild(bar); row.appendChild(header); row.appendChild(prog); ludoTracks.appendChild(row);
    });
    document.getElementById('ludoStatus').textContent = winner ? `विजेता: ${winner} खेलाडी!` : `${players[turn].name} खेलाडीको पालो — पासा घुमाउनुहोस्!`;
  }
  document.getElementById('ludoRollBtn').onclick = () => {
    if (winner) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    document.getElementById('ludoDice').textContent = diceFaces[roll - 1];
    const p = players[turn];
    if (p.pos + roll <= 50) p.pos += roll;
    document.getElementById('ludoLog').textContent = `${p.name} ले ${roll} ल्यायो (${p.pos}/50)।`;
    if (p.pos === 50) winner = p.name;
    else if (roll !== 6) turn = (turn + 1) % players.length;
    renderLudo();
  };
  document.getElementById('ludoResetBtn').onclick = () => { players.forEach(p => p.pos = 0); turn = 0; winner = null; document.getElementById('ludoLog').textContent = ''; renderLudo(); };
  renderLudo();
}

// ─── BAGH-CHAL ───
const bcCanvas = document.getElementById('baghchalCanvas');
if (bcCanvas) {
  const ctx = bcCanvas.getContext('2d'); const P = 34, G = 78;
  let board, turn, goatsLeft, captured, selected, gameOver;
  function resetBC() {
    board = Array.from({ length: 5 }, () => Array(5).fill(null));
    [[0,0],[4,0],[0,4],[4,4]].forEach(([x,y]) => board[y][x] = 'T');
    turn = 'G'; goatsLeft = 20; captured = 0; selected = null; gameOver = null; drawBC();
  }
  const hasDiag = (x, y) => (x + y) % 2 === 0;
  const isAdj = (x1, y1, x2, y2) => {
    const dx = Math.abs(x1 - x2), dy = Math.abs(y1 - y2);
    return dx + dy === 1 || (dx === 1 && dy === 1 && hasDiag(x1, y1) && hasDiag(x2, y2));
  };
  function isValidMove(piece, x1, y1, x2, y2) {
    if (x2 < 0 || x2 > 4 || y2 < 0 || y2 > 4 || board[y2][x2] !== null) return false;
    if (isAdj(x1, y1, x2, y2)) return { type: 'move' };
    if (piece === 'T') {
      const dx = x2 - x1, dy = y2 - y1;
      if ((Math.abs(dx) === 2 && dy === 0) || (dx === 0 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 2 && hasDiag(x1, y1))) {
        const mx = x1 + dx / 2, my = y1 + dy / 2;
        if (board[my][mx] === 'G') return { type: 'jump', mx, my };
      }
    }
    return false;
  }
  function tigersBlocked() {
    for (let y=0;y<5;y++) for (let x=0;x<5;x++) if (board[y][x]==='T')
      for (let ty=0;ty<5;ty++) for (let tx=0;tx<5;tx++) if (isValidMove('T',x,y,tx,ty)) return false;
    return true;
  }
  function drawBC() {
    ctx.clearRect(0, 0, bcCanvas.width, bcCanvas.height); ctx.fillStyle = '#fef3c7'; ctx.fillRect(0, 0, 380, 380);
    ctx.strokeStyle = '#5c3d22'; ctx.lineWidth = 2;
    for (let i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(P,P+i*G); ctx.lineTo(P+4*G,P+i*G); ctx.stroke(); ctx.beginPath(); ctx.moveTo(P+i*G,P); ctx.lineTo(P+i*G,P+4*G); ctx.stroke(); }
    [[[0,0],[4,4]],[[4,0],[0,4]],[[2,0],[4,2]],[[4,2],[2,4]],[[2,4],[0,2]],[[0,2],[2,0]]].forEach(([[a,b],[c,d]])=>{ ctx.beginPath(); ctx.moveTo(P+a*G,P+b*G); ctx.lineTo(P+c*G,P+d*G); ctx.stroke(); });
    for (let y=0;y<5;y++) for (let x=0;x<5;x++){
      const cx=P+x*G, cy=P+y*G;
      if (selected && selected.x===x && selected.y===y){ ctx.strokeStyle='#dc2626'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(cx,cy,22,0,Math.PI*2); ctx.stroke(); }
      if (board[y][x]==='T'){ ctx.fillStyle='#b91c1c'; ctx.beginPath(); ctx.arc(cx,cy,17,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 14px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('बाघ',cx,cy); }
      else if (board[y][x]==='G'){ ctx.fillStyle='#15803d'; ctx.beginPath(); ctx.arc(cx,cy,14,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('बा',cx,cy); }
    }
    document.getElementById('bcGoatsLeft').textContent = goatsLeft;
    document.getElementById('bcCaptured').textContent = captured;
    document.getElementById('bcTurn').textContent = turn === 'G' ? (goatsLeft > 0 ? 'बाख्रा (राख्नुहोस्)' : 'बाख्रा (सार्नुहोस्)') : 'बाघ';
    document.getElementById('bcStatus').textContent = gameOver || '';
  }
  bcCanvas.addEventListener('click', (e) => {
    if (gameOver) return;
    const rect = bcCanvas.getBoundingClientRect(); const sc = bcCanvas.width / rect.width;
    const x = Math.round(((e.clientX - rect.left) * sc - P) / G);
    const y = Math.round(((e.clientY - rect.top) * sc - P) / G);
    if (x<0||x>4||y<0||y>4) return;
    if (turn==='G' && goatsLeft>0) {
      if (board[y][x]===null) { board[y][x]='G'; goatsLeft--; turn='T'; if (tigersBlocked()) gameOver='बाख्राले जित्यो!'; }
      drawBC(); return;
    }
    if (selected) {
      const mv = isValidMove(turn, selected.x, selected.y, x, y);
      if (mv) {
        board[y][x]=turn; board[selected.y][selected.x]=null;
        if (mv.type==='jump'){ board[mv.my][mv.mx]=null; captured++; }
        selected=null;
        if (captured>=5) gameOver='बाघले जित्यो!'; else { turn = turn==='G'?'T':'G'; if (tigersBlocked()) gameOver='बाख्राले जित्यो!'; }
        drawBC(); return;
      }
    }
    selected = board[y][x]===turn ? {x,y} : null; drawBC();
  });
  document.getElementById('bcResetBtn').onclick = resetBC; resetBC();
}

// ─── CHESS ───
const chBoard = document.getElementById('chessBoard');
if (chBoard) {
  const glyphs = { K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙', k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟' };
  let grid, turn, sel, moves, capturedList;
  const isWhite = p => p && p === p.toUpperCase();
  const clearPath = (r1,c1,r2,c2) => {
    const dr=Math.sign(r2-r1), dc=Math.sign(c2-c1); let r=r1+dr, c=c1+dc;
    while (r!==r2 || c!==c2){ if (grid[r][c]) return false; r+=dr; c+=dc; } return true;
  };
  function canMove(r1,c1,r2,c2) {
    const p=grid[r1][c1], t=grid[r2][c2]; if (!p||(r1===r2&&c1===c2)) return false;
    if (t && isWhite(t)===isWhite(p)) return false;
    const dr=r2-r1, dc=c2-c1, ar=Math.abs(dr), ac=Math.abs(dc);
    switch(p.toLowerCase()){
      case 'p': { const dir=isWhite(p)?-1:1, st=isWhite(p)?6:1; if(dc===0&&dr===dir&&!t) return true; if(dc===0&&r1===st&&dr===2*dir&&!t&&!grid[r1+dir][c1]) return true; if(ac===1&&dr===dir&&t) return true; return false; }
      case 'r': return (dr===0||dc===0)&&clearPath(r1,c1,r2,c2);
      case 'b': return ar===ac&&clearPath(r1,c1,r2,c2);
      case 'q': return (dr===0||dc===0||ar===ac)&&clearPath(r1,c1,r2,c2);
      case 'n': return (ar===2&&ac===1)||(ar===1&&ac===2);
      case 'k': return ar<=1&&ac<=1;
    } return false;
  }
  function resetChess(){
    grid=[['r','n','b','q','k','b','n','r'],['p','p','p','p','p','p','p','p'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],['P','P','P','P','P','P','P','P'],['R','N','B','Q','K','B','N','R']];
    turn='w'; sel=null; moves=0; capturedList=[]; document.getElementById('chStatus').textContent=''; renderChess();
  }
  function renderChess(){
    chBoard.innerHTML='';
    for (let r=0;r<8;r++) for (let c=0;c<8;c++){
      const sq=document.createElement('div'); sq.className='chess-square'; sq.style.background=(r+c)%2===0?'#f0e4d0':'#8d6748';
      if (sel&&sel.r===r&&sel.c===c) sq.classList.add('selected');
      else if (sel&&canMove(sel.r,sel.c,r,c)) sq.classList.add('valid-target');
      sq.textContent = grid[r][c] ? glyphs[grid[r][c]] : '';
      sq.onclick = () => {
        if (sel&&canMove(sel.r,sel.c,r,c)){
          const t=grid[r][c]; if(t){ capturedList.push(glyphs[t]); if(t.toLowerCase()==='k') document.getElementById('chStatus').textContent=(turn==='w'?'सेतो':'कालो')+' ले जित्यो!'; }
          grid[r][c]=grid[sel.r][sel.c]; grid[sel.r][sel.c]=null;
          if(grid[r][c]==='P'&&r===0) grid[r][c]='Q'; if(grid[r][c]==='p'&&r===7) grid[r][c]='q';
          sel=null; moves++; turn=turn==='w'?'b':'w'; renderChess(); return;
        }
        const p=grid[r][c]; sel = (p && isWhite(p)===(turn==='w')) ? {r,c} : null; renderChess();
      };
      chBoard.appendChild(sq);
    }
    document.getElementById('chTurn').textContent = turn==='w'?'सेतो (White)':'कालो (Black)';
    document.getElementById('chMoves').textContent = moves;
    document.getElementById('chCaptured').textContent = capturedList.length ? 'काटिएका: '+capturedList.join(' ') : '';
  }
  document.getElementById('chResetBtn').onclick = resetChess; resetChess();
}

// ─── SNAKE ───
const scCanvas = document.getElementById('snakeCanvas');
let snakeSetDir = () => {};
if (scCanvas) {
  const ctx = scCanvas.getContext('2d'); const G = 18, C = 20;
  let snake, food, dir, nextDir, score, timer = null, best = Number(localStorage.getItem('nd11_snake_best') || 0);
  document.getElementById('snakeBest').textContent = best;
  const spawnFood = () => { while (true) { const f = { x: Math.floor(Math.random()*G), y: Math.floor(Math.random()*G) }; if (!snake.some(s => s.x===f.x && s.y===f.y)) return f; } };
  snakeSetDir = d => {
    if ((d==='UP'&&dir==='DOWN')||(d==='DOWN'&&dir==='UP')||(d==='LEFT'&&dir==='RIGHT')||(d==='RIGHT'&&dir==='LEFT')) return;
    nextDir = d;
  };
  function drawSnake() {
    ctx.fillStyle = '#141414'; ctx.fillRect(0,0,360,360);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(food.x*C+10, food.y*C+10, 8, 0, Math.PI*2); ctx.fill();
    snake.forEach((s,i) => { ctx.fillStyle = i===0 ? '#22c55e' : '#16a34a'; ctx.fillRect(s.x*C+1, s.y*C+1, C-2, C-2); });
  }
  function startSnake() {
    if (timer) clearInterval(timer);
    snake = [{x:6,y:9},{x:5,y:9},{x:4,y:9}]; dir='RIGHT'; nextDir='RIGHT'; score=0;
    food = spawnFood(); document.getElementById('snakeScore').textContent = 0; document.getElementById('snakeMsg').textContent = '';
    drawSnake();
    timer = setInterval(() => {
      dir = nextDir;
      const h = snake[0];
      const nh = { x: h.x + (dir==='RIGHT'?1:dir==='LEFT'?-1:0), y: h.y + (dir==='DOWN'?1:dir==='UP'?-1:0) };
      if (nh.x<0||nh.x>=G||nh.y<0||nh.y>=G||snake.some(s=>s.x===nh.x&&s.y===nh.y)) {
        clearInterval(timer); timer = null; document.getElementById('snakeMsg').textContent = 'खेल सकियो! स्कोर: ' + score; return;
      }
      snake.unshift(nh);
      if (nh.x===food.x && nh.y===food.y) {
        score++; document.getElementById('snakeScore').textContent = score;
        if (score > best) { best = score; localStorage.setItem('nd11_snake_best', String(best)); document.getElementById('snakeBest').textContent = best; }
        food = spawnFood();
      } else snake.pop();
      drawSnake();
    }, 145);
  }
  window.addEventListener('keydown', e => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
    if (e.key==='ArrowUp'||e.key==='w') snakeSetDir('UP');
    if (e.key==='ArrowDown'||e.key==='s') snakeSetDir('DOWN');
    if (e.key==='ArrowLeft'||e.key==='a') snakeSetDir('LEFT');
    if (e.key==='ArrowRight'||e.key==='d') snakeSetDir('RIGHT');
  });
  document.getElementById('snakeStartBtn').onclick = startSnake;
  snake = [{x:6,y:9},{x:5,y:9},{x:4,y:9}]; dir='RIGHT'; nextDir='RIGHT'; food={x:12,y:9}; drawSnake();
}

// ─── 2048 ───
const g2048 = document.getElementById('grid2048');
let move2048 = () => {};
if (g2048) {
  let board, score, best = Number(localStorage.getItem('nd11_2048_best') || 0);
  document.getElementById('best2048').textContent = best;
  const addRand = () => {
    const e = []; for (let r=0;r<4;r++) for (let c=0;c<4;c++) if (!board[r][c]) e.push([r,c]);
    if (e.length) { const [r,c] = e[Math.floor(Math.random()*e.length)]; board[r][c] = Math.random()<0.9?2:4; }
  };
  const slide = row => {
    const n = row.filter(Boolean); const out = []; let g = 0;
    for (let i=0;i<n.length;i++) { if (n[i]===n[i+1]) { out.push(n[i]*2); g += n[i]*2; i++; } else out.push(n[i]); }
    while (out.length < 4) out.push(0); return { out, g };
  };
  const colors = { 0:'#d4d4d4',2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#c81e1e',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#141414',2048:'#16a34a' };
  function render2048() {
    g2048.innerHTML = '';
    board.flat().forEach(v => {
      const d = document.createElement('div');
      d.style.cssText = `width:68px;height:68px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;background:${colors[v]||'#141414'};color:${v<=4?'#141414':'#fff'}`;
      d.textContent = v || ''; g2048.appendChild(d);
    });
    document.getElementById('score2048').textContent = score;
    if (board.some(r => r.includes(2048))) document.getElementById('msg2048').textContent = 'बधाई छ! २०४८ बन्यो!';
  }
  const trans = b => [0,1,2,3].map(c => [0,1,2,3].map(r => b[r][c]));
  move2048 = d => {
    const prev = JSON.stringify(board);
    let w = (d==='UP'||d==='DOWN') ? trans(board) : board.map(r => [...r]);
    let gain = 0;
    w = w.map(row => {
      const line = (d==='RIGHT'||d==='DOWN') ? [...row].reverse() : row;
      const { out, g } = slide(line); gain += g;
      return (d==='RIGHT'||d==='DOWN') ? out.reverse() : out;
    });
    board = (d==='UP'||d==='DOWN') ? trans(w) : w;
    if (JSON.stringify(board) !== prev) {
      addRand(); score += gain;
      if (score > best) { best = score; localStorage.setItem('nd11_2048_best', String(best)); document.getElementById('best2048').textContent = best; }
      render2048();
    }
  };
  function reset2048() { board = Array.from({length:4},()=>[0,0,0,0]); score = 0; document.getElementById('msg2048').textContent = ''; addRand(); addRand(); render2048(); }
  window.addEventListener('keydown', e => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
    if (e.key==='ArrowLeft') move2048('LEFT'); if (e.key==='ArrowRight') move2048('RIGHT');
    if (e.key==='ArrowUp') move2048('UP'); if (e.key==='ArrowDown') move2048('DOWN');
  });
  document.getElementById('reset2048Btn').onclick = reset2048; reset2048();
}

// ─── TIC-TAC-TOE ───
const tttBoard = document.getElementById('tttBoard');
if (tttBoard) {
  let cells, turn, aiMode = true, scores = { x:0, o:0, d:0 };
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const checkW = b => { for (const [x,y,z] of wins) if (b[x]&&b[x]===b[y]&&b[x]===b[z]) return b[x]; return null; };
  function resetTTT() { cells = Array(9).fill(null); turn = 'X'; renderTTT(); }
  function renderTTT() {
    tttBoard.innerHTML = '';
    const w = checkW(cells); const draw = !w && cells.every(Boolean);
    cells.forEach((v, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn bg-white border-2 border-dark rounded-0 fw-bold fs-2';
      btn.style.cssText = `width:86px;height:86px;color:${v==='X'?'#c81e1e':'#141414'}`;
      btn.textContent = v || '';
      btn.onclick = () => {
        if (cells[i] || checkW(cells)) return;
        cells[i] = turn;
        let nw = checkW(cells);
        if (nw) { scores[nw==='X'?'x':'o']++; renderTTT(); return; }
        if (cells.every(Boolean)) { scores.d++; renderTTT(); return; }
        if (aiMode && turn === 'X') {
          const emp = cells.map((c,k)=>c? -1:k).filter(k=>k>=0);
          let pick = emp.find(k=>{const c=[...cells];c[k]='O';return checkW(c)==='O';})
            ?? emp.find(k=>{const c=[...cells];c[k]='X';return checkW(c)==='X';})
            ?? (emp.includes(4)?4:emp[0]);
          if (pick !== undefined) cells[pick] = 'O';
          nw = checkW(cells); if (nw) scores.o++; else if (cells.every(Boolean)) scores.d++;
        } else turn = turn === 'X' ? 'O' : 'X';
        renderTTT();
      };
      tttBoard.appendChild(btn);
    });
    document.getElementById('tttStatus').textContent = w ? `विजेता: ${w}!` : draw ? 'बराबरी (Draw)!' : `पालो: ${turn}`;
    document.getElementById('tttScore').textContent = `X: ${scores.x} | बराबरी: ${scores.d} | O: ${scores.o}`;
  }
  document.getElementById('tttAiBtn').onclick = () => { aiMode = true; resetTTT(); };
  document.getElementById('tttPvpBtn').onclick = () => { aiMode = false; resetTTT(); };
  document.getElementById('tttResetBtn').onclick = resetTTT; resetTTT();
}

// ─── MEMORY MATCH ───
const memBoard = document.getElementById('memBoard');
if (memBoard) {
  const syms = ['🏔️','🇳🇵','🐘','🦏','🥁','🌸','⚽','📚'];
  let deck, sel, moves, lock, best = Number(localStorage.getItem('nd11_memory_best') || 0);
  if (best > 0) document.getElementById('memBest').textContent = best;
  function resetMem() {
    deck = [...syms,...syms].sort(()=>Math.random()-0.5).map(s=>({s,f:false,m:false}));
    sel = []; moves = 0; lock = false; document.getElementById('memMsg').textContent = ''; renderMem();
  }
  function renderMem() {
    memBoard.innerHTML = '';
    deck.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn rounded-0 border-2 fs-3 ' + (c.m ? 'btn-success' : c.f ? 'btn-light border-danger' : 'btn-dark');
      b.style.cssText = 'width:68px;height:68px;';
      b.textContent = (c.f || c.m) ? c.s : '?';
      b.onclick = () => {
        if (lock || c.f || c.m) return;
        c.f = true; sel.push(i); renderMem();
        if (sel.length === 2) {
          moves++; lock = true; const [a, b2] = sel;
          setTimeout(() => {
            if (deck[a].s === deck[b2].s) { deck[a].m = deck[b2].m = true; }
            else { deck[a].f = deck[b2].f = false; }
            sel = []; lock = false;
            if (deck.every(x => x.m)) {
              document.getElementById('memMsg').textContent = `बधाई छ! ${moves} चालमा पूरा!`;
              if (best === 0 || moves < best) { best = moves; localStorage.setItem('nd11_memory_best', String(best)); document.getElementById('memBest').textContent = best; }
            }
            renderMem();
          }, 450);
        }
      };
      memBoard.appendChild(b);
    });
    document.getElementById('memMoves').textContent = moves;
  }
  document.getElementById('memResetBtn').onclick = resetMem; resetMem();
}

// ─── NEPAL GK QUIZ ───
const qzQ = document.getElementById('qzQuestion');
if (qzQ) {
  const qs = [
    { q: 'सुनुवार (कोइँच) समुदायको मुख्य मौलिक पर्व कुन हो?', o: ['श्याँदर पिदार','छठ पर्व','माघी','देउडा'], a: 0, n: 'उभौली र उधौलीमा श्याँदर पिदार मनाइन्छ।' },
    { q: 'नेपालमा जम्मा कति स्थानीय तह छन्?', o: ['७१७','७४४','७५३','७७०'], a: 2, n: '७५३ स्थानीय तह छन्।' },
    { q: 'कर्णाली प्रदेशको राजधानी कहाँ हो?', o: ['जुम्ला','वीरेन्द्रनगर (सुर्खेत)','दैलेख','डोल्पा'], a: 1, n: 'वीरेन्द्रनगर कर्णालीको राजधानी हो।' },
    { q: 'सगरमाथाको आधिकारिक उचाइ कति हो?', o: ['८,८४४.४३ मि.','८,८४८.८६ मि.','८,८५०.०२ मि.','८,८४२.०० मि.'], a: 1, n: '८,८४८.८६ मिटर।' },
    { q: 'सुनुवार (कोइँच) भाषाको मौलिक लिपि कुन हो?', o: ['रञ्जना','जेन्तिचा (कोइँच)','सिरिजंगा','ताम्यिग'], a: 1, n: 'जेन्तिचा (कोइँच) लिपि।' },
    { q: 'बाघचाल खेलमा कति बाघ र बाख्रा हुन्छन्?', o: ['२ बाघ, १६ बाख्रा','४ बाघ, २० बाख्रा','४ बाघ, १६ बाख्रा','५ बाघ, २० बाख्रा'], a: 1, n: '४ बाघ र २० बाख्रा।' },
    { q: 'नेपालको सबैभन्दा ठूलो ताल कुन हो?', o: ['फेवा','बेगनास','रारा','तिलिचो'], a: 2, n: 'मुगुको रारा ताल।' },
    { q: 'लुम्बिनी प्रदेशको स्थायी राजधानी कहाँ हो?', o: ['बुटवल','देउखुरी (दाङ)','भैरहवा','नेपालगञ्ज'], a: 1, n: 'देउखुरी, दाङ।' },
  ];
  let idx = 0, score = 0, locked = false;
  function renderQuiz() {
    const cur = qs[idx];
    document.getElementById('qzProgress').textContent = `प्रश्न ${idx+1} / ${qs.length}`;
    document.getElementById('qzScore').textContent = `स्कोर: ${score}`;
    qzQ.textContent = cur.q;
    const opts = document.getElementById('qzOptions'); opts.innerHTML = '';
    document.getElementById('qzFeedback').textContent = '';
    document.getElementById('qzNextBtn').classList.add('d-none');
    document.getElementById('qzRestartBtn').classList.add('d-none');
    locked = false;
    cur.o.forEach((txt, i) => {
      const col = document.createElement('div'); col.className = 'col-sm-6';
      const btn = document.createElement('button'); btn.type = 'button';
      btn.className = 'btn btn-outline-dark rounded-0 w-100 text-start fw-semibold small py-2';
      btn.textContent = txt;
      btn.onclick = () => {
        if (locked) return; locked = true;
        if (i === cur.a) { score++; btn.className = 'btn btn-success rounded-0 w-100 text-start fw-semibold small py-2'; }
        else { btn.className = 'btn btn-danger rounded-0 w-100 text-start fw-semibold small py-2'; }
        document.getElementById('qzScore').textContent = `स्कोर: ${score}`;
        document.getElementById('qzFeedback').textContent = cur.n;
        if (idx + 1 < qs.length) document.getElementById('qzNextBtn').classList.remove('d-none');
        else { document.getElementById('qzFeedback').textContent += ` — जम्मा स्कोर: ${score}/${qs.length}`; document.getElementById('qzRestartBtn').classList.remove('d-none'); }
      };
      col.appendChild(btn); opts.appendChild(col);
    });
  }
  document.getElementById('qzNextBtn').onclick = () => { idx++; renderQuiz(); };
  document.getElementById('qzRestartBtn').onclick = () => { idx = 0; score = 0; renderQuiz(); };
  renderQuiz();
}
</script>
@endpush
@endsection
