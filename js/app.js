/* =========================================================
   AI 뷰티 브랜드 마케팅 통합 플랫폼 — 프로토타입
   흐름: 수집 → 소재 채택 → AI 기획 → 검토·승인 → 제작 → 일정
   상태는 이 브라우저의 localStorage에만 저장돼요.
   ========================================================= */
(function () {
  const KEY = 'beautyPlatform.v1';
  const { ymd, addDays } = window.DU;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const today = () => ymd(new Date());
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtMD = s => { if (!s) return ''; const d = parseD(s); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + DOW[d.getDay()] + ')'; };
  const diffDays = s => Math.round((parseD(s) - parseD(today())) / 864e5);
  const rel = s => { const n = -diffDays(s); return n <= 0 ? '오늘' : n === 1 ? '어제' : n + '일 전'; };
  const dday = s => { if (!s) return ''; const n = diffDays(s); return n === 0 ? 'D-DAY' : n > 0 ? 'D-' + n : 'D+' + (-n); };

  const STAGES = [
    { id: 'plan', ko: '기획', en: 'PLAN' },
    { id: 'review', ko: '검토', en: 'REVIEW' },
    { id: 'approved', ko: '승인', en: 'APPROVED' },
    { id: 'production', ko: '제작', en: 'PRODUCTION' }
  ];
  const stageIdx = id => STAGES.findIndex(s => s.id === id);
  const TOPIC_ST = { review: '검토 중', adopted: '채택', hold: '보류' };

  const ROUTES = [
    { id: 'dashboard', en: 'Dashboard', ko: '대시보드', ic: '📊', desc: '브랜드의 마케팅 현황을 한눈에 확인해요.' },
    { id: 'market', en: 'Market Intelligence', ko: '시장 정보', ic: '🔎', desc: '뷰티 뉴스 · 신제품 · SNS 트렌드 · 검색 키워드 · 경쟁사 동향을 모아 봐요.' },
    { id: 'calendar', en: 'Marketing Calendar', ko: '마케팅 캘린더', ic: '🗓️', desc: '올리브영 세일 · 커머스 프로모션 · 발행 계획을 한 캘린더에서 관리해요.' },
    { id: 'inbox', en: 'Topic Inbox', ko: '소재함', ic: '📥', desc: '수집한 정보 중 실제로 쓸 소재를 팀이 채택하거나 보류해요.' },
    { id: 'studio', en: 'Content Studio', ko: '콘텐츠 스튜디오', ic: '✨', desc: '채택한 소재로 AI가 캐러셀 · 릴스 · 블로그 기획안을 만들어요.' },
    { id: 'board', en: 'Approval & Production', ko: '검토 · 제작', ic: '✅', desc: '기획 → 검토 → 승인 → 제작. 팀과 코멘트를 주고받으며 진행해요.' },
    { id: 'brand', en: 'Brand Workspace', ko: '브랜드 워크스페이스', ic: '💗', desc: '여기 저장한 브랜드 정보가 AI 기획에 그대로 반영돼요.' }
  ];

  /* ---------- 상태 ---------- */
  function seedState() {
    const s = window.SEED();
    s.contents = s.seedContents.map(c => {
      const topic = s.topics.find(t => t.id === c.topicId);
      const src = s.feed.find(f => f.id === topic.feedId);
      const plan = window.AI.generateSync({ topic, format: c.format, brand: s.brand, goal: window.AI.GOALS[c.format === 'carousel' ? 2 : 0], variant: c.id === 'c4' ? 1 : 0, source: src });
      return Object.assign({}, c, { title: plan.title + (c.id === 'c4' ? ' (릴스 버전)' : ''), plan, channel: c.format === 'blog' ? '블로그' : '인스타그램', published: false, createdAt: s.seededAt });
    });
    delete s.seedContents;
    return s;
  }
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) return s; } } catch (e) { /* 저장소를 못 쓰면 예시로 시작 */ }
    return seedState();
  }
  let saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }, 120); }
  let S = load(); save();

  const now = new Date();
  const ui = {
    mi: { type: 'all', tag: '', q: '', sort: 'new' },
    inbox: { tab: 'review' },
    studio: { topicId: null, format: 'carousel', goal: window.AI.GOALS[0], campaign: '', request: '', result: null, loading: false, variant: 0 },
    cal: { y: now.getFullYear(), m: now.getMonth(), sel: today(), hide: {} },
    drawer: null,
    route: null
  };

  const team = id => window.TEAM.find(t => t.id === id) || window.TEAM[0];
  const topicOf = id => S.topics.find(t => t.id === id);
  const feedOf = id => S.feed.find(f => f.id === id);
  const campOf = id => S.campaigns.find(c => c.id === id);
  const contentsOf = tid => S.contents.filter(c => c.topicId === tid);
  const avatar = id => { const m = team(id); return '<span class="av av-' + m.id + '" title="' + esc(m.name + ' · ' + m.role) + '">' + esc(m.name.slice(0, 1)) + '</span>'; };
  const fmtBadge = f => { const F = window.AI.FORMAT[f]; return '<span class="fmt">' + F.icon + ' ' + F.short + '</span>'; };
  const typeChip = t => { const T = window.FEED_TYPES[t]; return '<span class="chip ty-' + t + '">' + T.icon + ' ' + T.label + '</span>'; };

  /* ---------- 공통 UI ---------- */
  function toast(msg, href, label) {
    const box = $('#toast');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span>' + msg + '</span>' + (href ? '<a href="' + href + '">' + esc(label || '이동') + ' →</a>' : '');
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); }, 4800);
  }
  const empty = (ic, t, sub, link) => '<div class="empty"><div class="em-ic">' + ic + '</div><b>' + t + '</b><p>' + sub + '</p>' + (link || '') + '</div>';

  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const r = ROUTES.find(x => x.id === path) || ROUTES[0];
    return { r, p: new URLSearchParams(qs || '') };
  }

  function renderNav() {
    const cur = ui.route;
    const badge = {
      inbox: S.topics.filter(t => t.status === 'review').length,
      board: S.contents.filter(c => c.stage === 'review').length
    };
    $('#nav').innerHTML = ROUTES.map((r, i) =>
      '<a href="#/' + r.id + '" class="' + (cur === r.id ? 'on' : '') + '"' + (cur === r.id ? ' aria-current="page"' : '') + '>' +
      '<span class="n-ic">' + r.ic + '</span><span class="n-tx"><b>' + r.en + '</b><small>' + r.ko + '</small></span>' +
      (badge[r.id] ? '<em class="n-badge" title="확인이 필요한 항목">' + badge[r.id] + '</em>' : '') + '</a>').join('');
  }

  function render(keepScroll) {
    const { r, p } = parseHash();
    const changed = ui.route !== r.id;
    ui.route = r.id;
    if (r.id === 'studio' && p.get('topic')) {
      if (ui.studio.topicId !== p.get('topic')) { ui.studio.topicId = p.get('topic'); ui.studio.result = null; }
    }
    $('#topbar').innerHTML =
      '<button class="menu-btn" data-act="menu" aria-label="메뉴 열기">☰</button>' +
      '<div class="tb-title"><p class="tb-en display">' + r.en + '<span class="tb-sample">예시 데이터</span></p><h1>' + r.ic + ' ' + r.ko + '</h1><p class="tb-desc">' + r.desc + '</p></div>' +
      '<span class="sample-pill" title="모든 데이터는 프로토타입용 예시예요">예시 데이터 · PROTOTYPE</span>';
    $('#view').innerHTML = VIEWS[r.id]();
    renderNav();
    document.title = r.en + ' · AI Beauty Marketing Platform';
    document.body.classList.remove('nav-open');
    if (changed && !keepScroll) window.scrollTo(0, 0);
    if (AFTER[r.id]) AFTER[r.id]();
  }
  const rerender = () => render(true);

  /* ---------- 1. Dashboard ---------- */
  function flowCounts() {
    return [
      { k: '수집', ic: '🔎', to: 'market', n: S.feed.length, u: '건' },
      { k: '소재 채택', ic: '📥', to: 'inbox', n: S.topics.filter(t => t.status === 'adopted').length, u: '개' },
      { k: 'AI 기획', ic: '✨', to: 'studio', n: S.contents.length, u: '개' },
      { k: '검토 · 승인', ic: '✅', to: 'board', n: S.contents.filter(c => c.stage === 'review' || c.stage === 'approved').length, u: '개' },
      { k: '제작', ic: '🎨', to: 'board', n: S.contents.filter(c => c.stage === 'production' && !c.published).length, u: '개' },
      { k: '일정', ic: '🗓️', to: 'calendar', n: S.contents.filter(c => c.publishDate).length, u: '건' }
    ];
  }
  function campProgress(k) {
    const cs = S.contents.filter(c => c.campaign === k.id);
    if (!cs.length) return { pct: 0, n: 0 };
    const sum = cs.reduce((a, c) => a + (c.published ? 1 : (stageIdx(c.stage) + 1) / 5), 0);
    return { pct: Math.round(sum / cs.length * 100), n: cs.length, done: cs.filter(c => c.published).length };
  }
  function upcoming(days) {
    const t = today(), lim = ymd(addDays(new Date(), days));
    const ev = S.events.filter(e => e.end >= t && e.start <= lim).map(e => ({ date: e.start < t ? t : e.start, title: e.title, kind: e.kind, ongoing: e.start < t }));
    const pub = S.contents.filter(c => c.publishDate && c.publishDate >= t && c.publishDate <= lim).map(c => ({ date: c.publishDate, title: c.title, kind: 'publish', id: c.id }));
    return ev.concat(pub).sort((a, b) => a.date.localeCompare(b.date));
  }

  function viewDashboard() {
    const fc = flowCounts();
    const recent = S.feed.filter(f => diffDays(f.date) >= -3);
    const weekPub = S.contents.filter(c => c.publishDate && diffDays(c.publishDate) >= 0 && diffDays(c.publishDate) <= 7);
    const inProg = S.contents.filter(c => !c.published).sort((a, b) => stageIdx(b.stage) - stageIdx(a.stage));
    const issues = S.feed.slice().sort((a, b) => b.score - a.score).slice(0, 4);
    const sent = new Set(S.topics.map(t => t.feedId));
    const counts = STAGES.map(s => S.contents.filter(c => c.stage === s.id && !c.published).length);
    const tot = counts.reduce((a, b) => a + b, 0) || 1;

    return '' +
      '<section class="hello card">' +
        '<div><p class="kicker">TODAY · ' + fmtMD(today()) + '</p><h2>오늘의 마케팅 현황이에요</h2>' +
        '<p class="muted">시장 정보 수집부터 발행 일정까지, 6단계 흐름을 따라 눌러 보세요. 처음이라면 <b>① 수집</b>부터 시작해요.</p></div>' +
        '<a class="sel-btn" href="#/market"><i></i><i></i><i></i><i></i>흐름 따라 해보기 →</a>' +
      '</section>' +
      '<ol class="flow">' + fc.map((f, i) =>
        '<li><a href="#/' + f.to + '"><span class="fs-n">0' + (i + 1) + '</span><span class="fs-ic">' + f.ic + '</span><b>' + f.k + '</b><em>' + f.n + f.u + '</em></a></li>').join('') +
      '</ol>' +
      '<div class="kpis">' +
        kpi('새 시장 정보', recent.length, '최근 3일 수집', 'market') +
        kpi('검토 대기 소재', S.topics.filter(t => t.status === 'review').length, '소재함에서 채택 · 보류', 'inbox') +
        kpi('진행 중 콘텐츠', inProg.length, '기획 ~ 제작', 'board') +
        kpi('이번 주 발행', weekPub.length, '7일 안에 발행 예정', 'calendar') +
      '</div>' +
      '<div class="grid-2">' +
        '<section class="card"><div class="card-h"><h3>오늘의 이슈</h3><a href="#/market">전체 보기 →</a></div>' +
          '<ul class="issue-list">' + issues.map(f =>
            '<li>' + typeChip(f.type) + '<div><b>' + esc(f.title) + '</b><small>관심도 ' + f.score + ' · ' + rel(f.date) + '</small></div>' +
            (sent.has(f.id) ? '<span class="done-tag">담김 ✓</span>' : '<button class="btn sm" data-act="send" data-id="' + f.id + '">담기</button>') + '</li>').join('') +
          '</ul></section>' +
        '<section class="card"><div class="card-h"><h3>진행 중인 콘텐츠</h3><a href="#/board">보드 열기 →</a></div>' +
          '<div class="pipe">' + STAGES.map((s, i) => '<span class="pipe-' + s.id + '" style="flex:' + (counts[i] || 0.0001) + '" title="' + s.ko + ' ' + counts[i] + '개"></span>').join('') + '</div>' +
          '<div class="pipe-legend">' + STAGES.map((s, i) => '<span><i class="pipe-' + s.id + '"></i>' + s.ko + ' ' + counts[i] + '</span>').join('') + '</div>' +
          (inProg.length ? '<ul class="prog-list">' + inProg.slice(0, 5).map(c =>
            '<li data-act="open" data-id="' + c.id + '" tabindex="0">' + fmtBadge(c.format) + '<b>' + esc(c.title) + '</b><span class="st st-' + c.stage + '">' + STAGES[stageIdx(c.stage)].ko + '</span>' + avatar(c.assignee) + (c.publishDate ? '<em>' + dday(c.publishDate) + '</em>' : '') + '</li>').join('') + '</ul>'
            : empty('✨', '진행 중인 콘텐츠가 없어요', '콘텐츠 스튜디오에서 첫 기획안을 만들어 보세요.', '<a class="btn" href="#/studio">AI 기획하기</a>')) +
          '<p class="tiny muted">진행률 = 콘텐츠 단계(기획 20% → 제작 80% → 발행 100%) 평균 · 예시 계산</p>' +
        '</section>' +
        '<section class="card"><div class="card-h"><h3>캠페인 현황</h3><span class="tiny muted">예시 캠페인</span></div>' +
          S.campaigns.map(k => { const p = campProgress(k); return '<div class="camp"><div class="camp-h"><b>' + esc(k.name) + '</b><span>' + (p.n ? p.pct + '%' : '준비 중') + '</span></div>' +
            '<div class="bar"><i style="width:' + p.pct + '%"></i></div><small>' + fmtMD(k.start) + ' ~ ' + fmtMD(k.end) + ' · 목표: ' + esc(k.goal) + ' · 콘텐츠 ' + p.n + '개' + (p.done ? ' (발행 ' + p.done + ')' : '') + '</small></div>'; }).join('') +
        '</section>' +
        '<section class="card"><div class="card-h"><h3>다가오는 일정 (14일)</h3><a href="#/calendar">캘린더 →</a></div>' +
          '<ul class="up-list">' + (upcoming(14).slice(0, 7).map(u =>
            '<li' + (u.id ? ' data-act="open" data-id="' + u.id + '" tabindex="0"' : '') + '><span class="dot ' + window.EVENT_KINDS[u.kind].cls + '"></span><time>' + (u.ongoing ? '진행 중' : fmtMD(u.date)) + '</time><b>' + esc(u.title) + '</b><small>' + window.EVENT_KINDS[u.kind].label + '</small></li>').join('') || '<li class="muted">예정된 일정이 없어요.</li>') + '</ul>' +
        '</section>' +
      '</div>';
  }
  const kpi = (t, n, s, to) => '<a class="kpi card" href="#/' + to + '"><small>' + t + '</small><b class="display">' + n + '</b><span>' + s + '</span></a>';

  /* ---------- 2. Market Intelligence ---------- */
  function viewMarket() {
    const f = ui.mi;
    const sent = new Set(S.topics.map(t => t.feedId));
    let list = S.feed.filter(x => (f.type === 'all' || x.type === f.type) && (!f.tag || x.tags.includes(f.tag)) &&
      (!f.q || (x.title + x.summary + x.tags.join(' ')).toLowerCase().includes(f.q.toLowerCase())));
    list = list.slice().sort((a, b) => f.sort === 'score' ? b.score - a.score : b.date.localeCompare(a.date) || b.score - a.score);
    const tagScore = {};
    S.feed.forEach(x => x.tags.forEach(t => { tagScore[t] = (tagScore[t] || 0) + x.score; }));
    const hot = Object.entries(tagScore).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const typeCount = t => S.feed.filter(x => t === 'all' || x.type === t).length;

    return '' +
      '<div class="toolbar">' +
        '<div class="seg" role="group" aria-label="정보 종류">' +
          ['all'].concat(Object.keys(window.FEED_TYPES)).map(t => '<button data-act="mi-type" data-v="' + t + '" class="' + (f.type === t ? 'on' : '') + '">' +
            (t === 'all' ? '전체' : window.FEED_TYPES[t].icon + ' ' + window.FEED_TYPES[t].label) + ' <small>' + typeCount(t) + '</small></button>').join('') +
        '</div>' +
        '<div class="tool-r">' +
          '<input type="search" id="mi-q" placeholder="키워드 검색 (예: 보습)" value="' + esc(f.q) + '" aria-label="키워드 검색">' +
          '<select id="mi-sort" aria-label="정렬"><option value="new"' + (f.sort === 'new' ? ' selected' : '') + '>최신순</option><option value="score"' + (f.sort === 'score' ? ' selected' : '') + '>관심도순</option></select>' +
          '<button class="btn primary" data-act="collect" id="collect-btn">⟳ 새로 수집하기</button>' +
        '</div>' +
      '</div>' +
      (f.tag ? '<p class="filter-note">태그 <b>#' + esc(f.tag) + '</b> 로 보는 중 <button class="link" data-act="mi-tag" data-v="">필터 해제 ✕</button></p>' : '') +
      '<div class="mi-layout">' +
        '<div class="feed-list">' + (list.length ? list.map(x =>
          '<article class="feed-card' + (x.isNew ? ' is-new' : '') + '">' +
            '<header>' + typeChip(x.type) + (x.isNew ? '<span class="new">NEW</span>' : '') + '<time>' + rel(x.date) + '</time></header>' +
            '<h4>' + esc(x.title) + '</h4><p>' + esc(x.summary) + '</p>' +
            '<div class="tags">' + x.tags.map(t => '<button class="tag" data-act="mi-tag" data-v="' + esc(t) + '">#' + esc(t) + '</button>').join('') + '</div>' +
            '<footer><div class="score" title="관심도 (예시 지표)"><i style="width:' + x.score + '%"></i></div><span class="tiny">관심도 ' + x.score + '</span>' +
              '<span class="src tiny">출처: 예시 수집 데이터</span>' +
              (sent.has(x.id) ? '<a class="done-tag" href="#/inbox">소재함에 담김 ✓</a>' : '<button class="btn sm rose" data-act="send" data-id="' + x.id + '">＋ 소재함에 담기</button>') +
            '</footer></article>').join('')
          : empty('🔎', '조건에 맞는 정보가 없어요', '필터를 바꾸거나 새로 수집해 보세요.')) + '</div>' +
        '<aside class="mi-side">' +
          '<section class="card"><h3>🔥 급상승 키워드</h3><ol class="hot">' + hot.map(([t, s], i) =>
            '<li><button data-act="mi-tag" data-v="' + esc(t) + '" class="' + (f.tag === t ? 'on' : '') + '"><span>' + (i + 1) + '</span>#' + esc(t) + '<small>' + s + '</small></button></li>').join('') + '</ol>' +
            '<p class="tiny muted">수집된 정보의 태그별 관심도 합 · 예시</p></section>' +
          '<section class="card"><h3>📡 수집 소스</h3><ul class="srcs">' +
            ['뷰티 매체 뉴스', '커머스 신제품 페이지', 'SNS 해시태그 · 숏폼', '검색 트렌드', '경쟁 브랜드 채널'].map(s => '<li><i></i>' + s + '<small>예시</small></li>').join('') + '</ul>' +
            '<p class="tiny muted">마지막 수집: ' + (S.lastCollected || '오늘 오전 9:00 (자동 · 예시)') + '</p>' +
            '<p class="tiny muted">실제 서비스에서는 서버가 매일 자동으로 수집해요. 지금은 버튼을 누르면 예시 정보가 추가돼요.</p></section>' +
        '</aside>' +
      '</div>';
  }

  /* ---------- 3. Calendar ---------- */
  function dayItems(d) {
    const hide = ui.cal.hide;
    const ev = S.events.filter(e => e.start <= d && e.end >= d && !hide[e.kind]).map(e => ({ id: e.id, title: e.title, kind: e.kind, first: e.start === d, multi: e.start !== e.end }));
    const pub = hide.publish ? [] : S.contents.filter(c => c.publishDate === d).map(c => ({ id: c.id, title: (c.published ? '✓ ' : '') + c.title, kind: 'publish', content: true, first: true }));
    return ev.concat(pub);
  }
  function viewCalendar() {
    const { y, m, sel, hide } = ui.cal;
    const first = new Date(y, m, 1), startDow = first.getDay(), days = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(ymd(new Date(y, m, d)));
    while (cells.length % 7) cells.push(null);
    const t = today();
    const selItems = sel ? dayItems(sel) : [];
    const monthPubs = S.contents.filter(c => c.publishDate && parseD(c.publishDate).getMonth() === m && parseD(c.publishDate).getFullYear() === y).sort((a, b) => a.publishDate.localeCompare(b.publishDate));

    return '' +
      '<div class="toolbar">' +
        '<div class="cal-nav"><button class="btn icon" data-act="cal-move" data-v="-1" aria-label="이전 달">‹</button><h2 class="display">' + y + '. ' + String(m + 1).padStart(2, '0') + '</h2><button class="btn icon" data-act="cal-move" data-v="1" aria-label="다음 달">›</button><button class="btn sm" data-act="cal-today">오늘</button></div>' +
        '<div class="legend" role="group" aria-label="일정 종류 보기">' + Object.entries(window.EVENT_KINDS).map(([k, v]) =>
          '<button data-act="cal-kind" data-v="' + k + '" class="' + (hide[k] ? 'off' : '') + '" aria-pressed="' + !hide[k] + '"><i class="' + v.cls + '"></i>' + v.label + '</button>').join('') + '</div>' +
      '</div>' +
      '<div class="cal-layout">' +
        '<div class="card cal-card"><div class="cal-grid">' +
          DOW.map((d, i) => '<div class="cal-dow' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + d + '</div>').join('') +
          cells.map((d, i) => {
            if (!d) return '<div class="cal-cell blank"></div>';
            const it = dayItems(d);
            const weekStart = i % 7 === 0;
            return '<button class="cal-cell' + (d === t ? ' today' : '') + (d === sel ? ' sel' : '') + (i % 7 === 0 ? ' sun' : '') + '" data-act="cal-sel" data-v="' + d + '" aria-label="' + fmtMD(d) + ' 일정 ' + it.length + '개">' +
              '<span class="cd">' + parseD(d).getDate() + '</span>' +
              '<span class="evs">' + it.slice(0, 3).map(e => '<span class="ev ' + window.EVENT_KINDS[e.kind].cls + (e.first || weekStart ? '' : ' cont') + '" title="' + esc(e.title) + '">' + esc(e.title) + '</span>').join('') +
              (it.length > 3 ? '<span class="more">+' + (it.length - 3) + '</span>' : '') + '</span>' +
              '<span class="dots">' + it.slice(0, 4).map(e => '<i class="' + window.EVENT_KINDS[e.kind].cls + '"></i>').join('') + '</span>' +
            '</button>';
          }).join('') +
        '</div></div>' +
        '<aside class="cal-side">' +
          '<section class="card"><h3>' + (sel ? fmtMD(sel) : '날짜를 선택하세요') + '</h3>' +
            (selItems.length ? '<ul class="day-list">' + selItems.map(e =>
              '<li><span class="dot ' + window.EVENT_KINDS[e.kind].cls + '"></span><div><b>' + esc(e.title) + '</b><small>' + window.EVENT_KINDS[e.kind].label + '</small></div>' +
              (e.content ? '<button class="btn sm" data-act="open" data-id="' + e.id + '">열기</button>' : '<button class="btn sm ghost" data-act="ev-del" data-id="' + e.id + '" aria-label="일정 삭제">삭제</button>') + '</li>').join('') + '</ul>'
              : '<p class="muted">이 날은 일정이 없어요.</p>') +
            '<form class="ev-form" id="ev-form"><h4>＋ 일정 추가</h4>' +
              '<input name="title" placeholder="예: 브랜드 팝업 · 라이브 방송" required aria-label="일정 이름">' +
              '<div class="row"><select name="kind" aria-label="일정 종류">' + Object.entries(window.EVENT_KINDS).filter(([k]) => k !== 'publish').map(([k, v]) => '<option value="' + k + '">' + v.label + '</option>').join('') + '</select></div>' +
              '<div class="row"><label>시작<input type="date" name="start" value="' + (sel || t) + '" required></label><label>끝<input type="date" name="end" value="' + (sel || t) + '"></label></div>' +
              '<button class="btn primary" type="submit">추가</button>' +
              '<p class="tiny muted">발행 계획은 검토 · 제작 보드에서 콘텐츠의 발행일을 정하면 자동으로 올라와요.</p>' +
            '</form></section>' +
          '<section class="card"><h3>이번 달 발행 계획</h3>' + (monthPubs.length ? '<ul class="day-list">' + monthPubs.map(c =>
            '<li data-act="open" data-id="' + c.id + '" tabindex="0"><span class="dot k-pub"></span><div><b>' + esc(c.title) + '</b><small>' + fmtMD(c.publishDate) + ' · ' + window.AI.FORMAT[c.format].short + ' · ' + STAGES[stageIdx(c.stage)].ko + (c.published ? ' · 발행 완료' : '') + '</small></div></li>').join('') + '</ul>'
            : '<p class="muted">아직 발행일이 정해진 콘텐츠가 없어요.</p>') + '</section>' +
        '</aside>' +
      '</div>';
  }

  /* ---------- 4. Topic Inbox ---------- */
  function viewInbox() {
    const tab = ui.inbox.tab;
    const n = s => S.topics.filter(t => s === 'all' || t.status === s).length;
    const list = S.topics.filter(t => tab === 'all' || t.status === tab);
    return '' +
      '<div class="toolbar">' +
        '<div class="seg">' + [['review', '검토 중'], ['adopted', '채택'], ['hold', '보류'], ['all', '전체']].map(([k, l]) =>
          '<button data-act="inbox-tab" data-v="' + k + '" class="' + (tab === k ? 'on' : '') + '">' + l + ' <small>' + n(k) + '</small></button>').join('') + '</div>' +
        '<a class="btn" href="#/market">🔎 시장 정보에서 더 담기</a>' +
      '</div>' +
      '<details class="card add-topic"><summary>＋ 소재 직접 추가하기</summary>' +
        '<form id="topic-form"><input name="title" placeholder="소재 제목 (예: 겨울 핸드크림 향 비교)" required aria-label="소재 제목">' +
        '<input name="why" placeholder="왜 이 소재인가요? (선택)" aria-label="선정 이유">' +
        '<input name="tags" placeholder="태그, 쉼표로 구분 (예: 핸드크림, 향)" aria-label="태그">' +
        '<button class="btn primary" type="submit">소재 추가</button></form></details>' +
      '<div class="topic-grid">' + (list.length ? list.map(topicCard).join('') :
        empty('📥', tab === 'adopted' ? '아직 채택한 소재가 없어요' : '여기는 비어 있어요', tab === 'review' ? '시장 정보에서 마음에 드는 정보를 소재함에 담아 보세요.' : '검토 중인 소재를 채택하거나 보류해 보세요.', '<a class="btn" href="#/market">시장 정보 보기</a>')) + '</div>';
  }
  function topicCard(t) {
    const src = t.feedId ? feedOf(t.feedId) : null;
    const cs = contentsOf(t.id);
    const act = t.status === 'review'
      ? '<button class="btn primary" data-act="topic-st" data-id="' + t.id + '" data-v="adopted">✓ 채택</button><button class="btn ghost" data-act="topic-st" data-id="' + t.id + '" data-v="hold">보류</button>'
      : t.status === 'adopted'
        ? '<a class="btn rose" href="#/studio?topic=' + t.id + '">✨ AI 기획하기 →</a><button class="btn ghost" data-act="topic-st" data-id="' + t.id + '" data-v="hold">보류로</button>'
        : '<button class="btn" data-act="topic-st" data-id="' + t.id + '" data-v="review">다시 검토</button><button class="btn primary" data-act="topic-st" data-id="' + t.id + '" data-v="adopted">채택</button>';
    return '<article class="topic-card st-' + t.status + '">' +
      '<div class="tc-top"><span class="chip st-chip-' + t.status + '">' + TOPIC_ST[t.status] + '</span>' + (src ? typeChip(src.type) : '<span class="chip">✍️ 직접 추가</span>') + '</div>' +
      '<h4>' + esc(t.title) + '</h4>' + (t.why ? '<p>' + esc(t.why) + '</p>' : '') +
      (src ? '<p class="tc-src">근거: ' + esc(src.title) + '</p>' : '') +
      '<div class="tags">' + (t.tags || []).map(x => '<span class="tag">#' + esc(x) + '</span>').join('') + '</div>' +
      '<div class="tc-meta">' + avatar(t.by) + '<span>' + esc(team(t.by).name) + ' 제안 · ' + rel(t.createdAt) + '</span>' + (cs.length ? '<a href="#/board" class="tc-n">기획안 ' + cs.length + '개</a>' : '') + '</div>' +
      '<div class="tc-actions">' + act + '</div></article>';
  }

  /* ---------- 5. Content Studio ---------- */
  function viewStudio() {
    const st = ui.studio;
    const adopted = S.topics.filter(t => t.status === 'adopted');
    if (!adopted.length) return empty('📥', '채택한 소재가 없어요', 'AI 기획은 채택한 소재에서 시작해요. 소재함에서 하나를 채택해 보세요.', '<a class="btn primary" href="#/inbox">소재함으로 가기</a>');
    if (!st.topicId || !adopted.some(t => t.id === st.topicId)) st.topicId = adopted[0].id;
    const topic = topicOf(st.topicId);
    const src = topic.feedId ? feedOf(topic.feedId) : null;
    const b = S.brand;
    const F = window.AI.FORMAT;

    let right;
    if (st.loading) {
      right = '<div class="ai-loading"><div class="spark">✨</div><b>AI가 기획안을 쓰는 중이에요…</b>' +
        '<ol><li>브랜드 워크스페이스 읽는 중 (' + esc(b.name) + ' · ' + esc(b.tone.join(', ')) + ')</li><li>시장 정보 근거 확인 중</li><li>' + F[st.format].label + ' 구성 짜는 중</li></ol>' +
        '<div class="sk-lines"><i></i><i></i><i></i><i></i></div></div>';
    } else if (st.result) {
      const r = st.result;
      right = '<div class="ai-result" id="ai-result">' +
        '<div class="ai-badge"><span>🤖 ' + esc(r.model) + '</span><small>지금은 미리 쓴 규칙으로 만든 예시 결과예요 · 자유롭게 고쳐 쓰세요</small></div>' +
        '<label class="fld"><span>제목</span><input id="r-title" value="' + esc(r.title) + '"></label>' +
        '<label class="fld"><span>훅 (첫 문장)</span><input id="r-hook" value="' + esc(r.hook) + '"></label>' +
        '<div class="fld"><span>' + (st.format === 'carousel' ? '장별 구성' : st.format === 'reels' ? '씬 구성' : '글 구조') + '</span><ol class="struct">' +
          r.structure.map((s, i) => '<li><b>' + esc(s.label) + '</b><textarea data-si="' + i + '" rows="2">' + esc(s.text) + '</textarea></li>').join('') + '</ol></div>' +
        '<label class="fld"><span>' + (st.format === 'blog' ? '요약 · 미리보기 문구' : '캡션 카피') + '</span><textarea id="r-caption" rows="5">' + esc(r.caption) + '</textarea></label>' +
        '<div class="fld"><span>제작 방향</span><ul class="dir">' + r.direction.map(d => '<li>' + esc(d) + '</li>').join('') + '</ul></div>' +
        '<div class="fld"><span>해시태그</span><p class="hash">' + r.hashtags.map(esc).join(' ') + '</p></div>' +
        '<div class="fld checks"><span>브랜드 체크</span><ul>' + r.checks.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul></div>' +
        '<div class="ai-actions"><button class="btn" data-act="gen" data-v="again">↻ 다시 생성</button>' +
          '<button class="btn" data-act="save-plan" data-v="plan">기획안 저장</button>' +
          '<button class="btn primary" data-act="save-plan" data-v="review">검토 요청 보내기 →</button></div>' +
      '</div>';
    } else {
      right = empty('✨', '왼쪽에서 소재와 포맷을 고르고<br>‘AI 기획안 만들기’를 눌러 보세요', '브랜드 워크스페이스의 말투 · 타깃 · 제품 정보가 자동으로 반영돼요.');
    }

    return '' +
      '<div class="studio">' +
        '<section class="card st-in">' +
          '<div class="step"><span class="step-n">1</span><h3>채택한 소재</h3></div>' +
          '<select id="st-topic" aria-label="소재 선택">' + adopted.map(t => '<option value="' + t.id + '"' + (t.id === st.topicId ? ' selected' : '') + '>' + esc(t.title) + '</option>').join('') + '</select>' +
          '<div class="topic-mini"><p>' + esc(topic.why || '') + '</p>' + (src ? '<small>근거 정보: ' + esc(src.title) + ' (' + window.FEED_TYPES[src.type].label + ')</small>' : '') +
            '<div class="tags">' + (topic.tags || []).map(x => '<span class="tag">#' + esc(x) + '</span>').join('') + '</div></div>' +
          '<div class="step"><span class="step-n">2</span><h3>콘텐츠 포맷</h3></div>' +
          '<div class="fmt-pick">' + Object.entries(F).map(([k, v]) =>
            '<button data-act="st-fmt" data-v="' + k + '" class="' + (st.format === k ? 'on' : '') + '" aria-pressed="' + (st.format === k) + '"><span>' + v.icon + '</span><b>' + v.short + '</b><small>' + v.spec + '</small></button>').join('') + '</div>' +
          '<div class="step"><span class="step-n">3</span><h3>목표 · 요청</h3></div>' +
          '<div class="row2"><label class="fld"><span>목표</span><select id="st-goal">' + window.AI.GOALS.map(g => '<option' + (g === st.goal ? ' selected' : '') + '>' + g + '</option>').join('') + '</select></label>' +
          '<label class="fld"><span>캠페인</span><select id="st-camp"><option value="">선택 안 함</option>' + S.campaigns.map(k => '<option value="' + k.id + '"' + (k.id === st.campaign ? ' selected' : '') + '>' + esc(k.name) + '</option>').join('') + '</select></label></div>' +
          '<label class="fld"><span>추가 요청 (선택)</span><textarea id="st-req" rows="2" placeholder="예: 가격대를 강조해 주세요">' + esc(st.request) + '</textarea></label>' +
          '<div class="brand-ctx"><b>💗 반영되는 브랜드 데이터</b><span>' + esc(b.name) + ' · ' + esc(b.tone.join(' · ')) + '</span><span>타깃: ' + esc(b.target.who) + '</span><span>제품 ' + b.products.length + '개 · 금지 표현 체크</span><a href="#/brand">수정 →</a></div>' +
          '<button class="btn primary big" data-act="gen"' + (st.loading ? ' disabled' : '') + '>✨ AI 기획안 만들기</button>' +
        '</section>' +
        '<section class="card st-out">' + right + '</section>' +
      '</div>';
  }

  /* ---------- 6. Approval & Production ---------- */
  function viewBoard() {
    return '' +
      '<p class="hint">카드를 눌러 상세 · 코멘트 · 발행일을 관리해요. 데스크톱에서는 카드를 끌어서 옮길 수도 있어요.</p>' +
      '<div class="kanban">' + STAGES.map((s, si) => {
        const cs = S.contents.filter(c => c.stage === s.id);
        return '<section class="k-col" data-stage="' + s.id + '"><header><span class="st st-' + s.id + '">' + (si + 1) + '. ' + s.ko + '</span><small class="display">' + s.en + '</small><em>' + cs.length + '</em></header>' +
          '<div class="k-list">' + (cs.length ? cs.map(c => kCard(c, si)).join('') : '<p class="k-empty">' + (s.id === 'plan' ? '콘텐츠 스튜디오에서 기획안을 저장하면 여기로 와요.' : '비어 있어요') + '</p>') + '</div>' +
          (s.id === 'plan' ? '<a class="k-add" href="#/studio">＋ AI로 기획하기</a>' : '') +
        '</section>';
      }).join('') + '</div>';
  }
  function kCard(c, si) {
    const camp = campOf(c.campaign);
    return '<article class="k-card' + (c.published ? ' pub' : '') + '" draggable="true" data-act="open" data-id="' + c.id + '" tabindex="0">' +
      '<div class="kc-top">' + fmtBadge(c.format) + (c.publishDate ? '<span class="due' + (diffDays(c.publishDate) <= 3 && !c.published ? ' soon' : '') + '">' + (c.published ? '발행 완료' : dday(c.publishDate)) + '</span>' : '<span class="due none">발행일 미정</span>') + '</div>' +
      '<h5>' + esc(c.title) + '</h5>' +
      (camp ? '<small class="kc-camp">' + esc(camp.name) + '</small>' : '') +
      (c.format === 'blog' && c.stage === 'review' ? '<div class="kc-links">' + linkChip('Notion', c.links.notion) + '</div>' : '') +
      (c.stage === 'production' ? '<div class="kc-links">' + linkChip('Figma', c.links.figma) + linkChip('CapCut', c.links.capcut) + '</div>' : '') +
      '<div class="kc-meta">' + avatar(c.assignee) + '<span>' + esc(team(c.assignee).name) + '</span><span>💬 ' + c.comments.length + '</span>' +
        '<span class="kc-move"><button data-act="move" data-id="' + c.id + '" data-v="-1" ' + (si === 0 ? 'disabled' : '') + ' aria-label="이전 단계로">←</button><button data-act="move" data-id="' + c.id + '" data-v="1" ' + (si === 3 ? 'disabled' : '') + ' aria-label="다음 단계로">→</button></span></div>' +
    '</article>';
  }
  const linkChip = (n, u) => u ? '<a class="lchip on" href="' + esc(u) + '" target="_blank" rel="noopener">' + n + ' ↗</a>' : '<span class="lchip">' + n + ' 링크 없음</span>';

  function drawerHTML(c) {
    const si = stageIdx(c.stage);
    const topic = topicOf(c.topicId);
    const p = c.plan || {};
    const stageBtns = {
      plan: '<button class="btn primary" data-act="stage" data-id="' + c.id + '" data-v="review">검토 요청 →</button>',
      review: '<button class="btn primary" data-act="stage" data-id="' + c.id + '" data-v="approved">✓ 승인</button><button class="btn ghost" data-act="stage" data-id="' + c.id + '" data-v="plan">수정 요청 (기획으로)</button>',
      approved: '<button class="btn primary" data-act="stage" data-id="' + c.id + '" data-v="production">🎨 제작 시작 →</button><button class="btn ghost" data-act="stage" data-id="' + c.id + '" data-v="review">다시 검토로</button>',
      production: c.published ? '<button class="btn ghost" data-act="publish" data-id="' + c.id + '">발행 완료 취소</button>' : '<button class="btn primary" data-act="publish" data-id="' + c.id + '">📤 발행 완료 처리</button>'
    }[c.stage];
    return '<div class="drawer-bg" data-act="close"></div>' +
      '<aside class="drawer" role="dialog" aria-modal="true" aria-label="콘텐츠 상세">' +
        '<header class="dr-h"><ol class="stepper">' + STAGES.map((s, i) => '<li class="' + (i < si ? 'done' : i === si ? 'cur' : '') + '">' + s.ko + '</li>').join('') + '<li class="' + (c.published ? 'cur' : '') + '">발행</li></ol>' +
          '<button class="btn icon" data-act="close" aria-label="닫기">✕</button></header>' +
        '<div class="dr-body">' +
          '<div class="dr-title">' + fmtBadge(c.format) + '<h3>' + esc(c.title) + '</h3><small>소재: ' + esc(topic ? topic.title : '-') + '</small></div>' +
          '<div class="dr-actions">' + stageBtns + '</div>' +
          '<section class="dr-sec"><h4>일정 · 담당</h4><div class="row2">' +
            '<label class="fld"><span>담당자</span><select data-field="assignee">' + window.TEAM.map(m => '<option value="' + m.id + '"' + (m.id === c.assignee ? ' selected' : '') + '>' + esc(m.name + ' · ' + m.role) + '</option>').join('') + '</select></label>' +
            '<label class="fld"><span>발행일 → 캘린더 반영</span><input type="date" data-field="publishDate" value="' + esc(c.publishDate) + '"></label>' +
            '<label class="fld"><span>채널</span><select data-field="channel">' + ['인스타그램', '유튜브 쇼츠', '틱톡', '블로그'].map(x => '<option' + (x === c.channel ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label>' +
            '<label class="fld"><span>캠페인</span><select data-field="campaign"><option value="">없음</option>' + S.campaigns.map(k => '<option value="' + k.id + '"' + (k.id === c.campaign ? ' selected' : '') + '>' + esc(k.name) + '</option>').join('') + '</select></label>' +
          '</div></section>' +
          (c.format === 'blog' ? '<section class="dr-sec notion-sec' + (c.stage === 'review' ? ' hl' : '') + '"><h4>📓 Notion으로 불러와 검토하기</h4>' +
            '<p class="tiny muted">블로그 초안을 Notion 문서로 옮겨 팀이 문서에서 바로 읽고 댓글을 달아요. 실제 연동이 아니라 복사 · 파일로 옮기는 방식이에요.</p>' +
            '<div class="dr-actions"><button class="btn primary sm" data-act="notion-copy" data-id="' + c.id + '">📋 Notion용으로 복사</button><button class="btn sm" data-act="notion-md" data-id="' + c.id + '">⬇ Markdown 파일 받기</button></div>' +
            '<ol class="notion-steps"><li>복사한 뒤 Notion 새 페이지에 붙여넣으면 제목 · 소제목 · 목록이 그대로 들어가요. (또는 Notion ‘가져오기 → Markdown’에 파일 올리기)</li><li>만든 Notion 페이지 주소를 아래에 붙여 두면 팀이 카드에서 바로 열어요.</li></ol>' +
            toolRow('Notion', 'notion', c.links.notion, 'https://www.notion.so/', '블로그 검토 문서') +
          '</section>' : '') +
          '<section class="dr-sec"><h4>제작 도구 링크</h4><p class="tiny muted">실제 연동이 아니라, 작업 파일 주소를 모아 두는 기능이에요.</p>' +
            toolRow('Figma', 'figma', c.links.figma, 'https://www.figma.com/', '디자인 · 캐러셀') +
            toolRow('CapCut', 'capcut', c.links.capcut, 'https://www.capcut.com/', '릴스 · 숏폼 편집') +
          '</section>' +
          '<section class="dr-sec"><h4>AI 기획안 <small class="muted">' + esc(p.model || '') + '</small></h4>' +
            '<p class="dr-hook">“' + esc(p.hook || '') + '”</p>' +
            '<ol class="struct ro">' + (p.structure || []).map(s => '<li><b>' + esc(s.label) + '</b><p>' + esc(s.text).replace(/\n/g, '<br>') + '</p></li>').join('') + '</ol>' +
            '<details><summary>캡션 · 제작 방향 · 해시태그</summary><pre class="cap">' + esc(p.caption || '') + '</pre><ul class="dir">' + (p.direction || []).map(d => '<li>' + esc(d) + '</li>').join('') + '</ul><p class="hash">' + (p.hashtags || []).map(esc).join(' ') + '</p></details>' +
          '</section>' +
          '<section class="dr-sec"><h4>코멘트 <small class="muted">' + c.comments.length + '</small></h4>' +
            '<ul class="comments">' + (c.comments.length ? c.comments.map(m => '<li>' + avatar(m.by) + '<div><b>' + esc(team(m.by).name) + '</b> <small>' + rel(m.at) + '</small><p>' + esc(m.text) + '</p></div></li>').join('') : '<li class="muted">아직 코멘트가 없어요.</li>') + '</ul>' +
            '<form class="cmt-form" id="cmt-form"><textarea name="text" rows="2" placeholder="팀에 남길 의견 (나로 등록돼요)" required aria-label="코멘트"></textarea><button class="btn primary" type="submit">등록</button></form>' +
          '</section>' +
          '<button class="btn ghost danger" data-act="del-content" data-id="' + c.id + '">이 콘텐츠 삭제</button>' +
        '</div>' +
      '</aside>';
  }
  const toolRow = (n, key, val, home, sub) => '<div class="tool-row"><span class="tool-ic ti-' + key + '">' + n.slice(0, 1) + '</span><div><b>' + n + '</b><small>' + sub + '</small></div>' +
    '<input type="url" data-field="links.' + key + '" value="' + esc(val) + '" placeholder="작업 파일 주소 붙여넣기" aria-label="' + n + ' 링크">' +
    (val ? '<a class="btn sm" href="' + esc(val) + '" target="_blank" rel="noopener">열기 ↗</a>' : '<a class="btn sm ghost" href="' + home + '" target="_blank" rel="noopener">' + n + ' 열기 ↗</a>') + '</div>';

  /* Notion 붙여넣기 · 가져오기용 Markdown */
  function blogMarkdown(c) {
    const p = c.plan || {}, camp = campOf(c.campaign);
    return [
      '# ' + c.title, '',
      '> ' + (p.hook || ''), '',
      '- 상태: ' + STAGES[stageIdx(c.stage)].ko + ' · 담당: ' + team(c.assignee).name + (c.publishDate ? ' · 발행일: ' + fmtMD(c.publishDate) : '') + (camp ? ' · 캠페인: ' + camp.name : ''),
      '- 생성: ' + (p.model || 'AI') + ' (예시 데이터)', ''
    ].concat((p.structure || []).map(s => '## ' + s.label + '\n\n' + s.text + '\n'))
      .concat(['## 요약 · 미리보기 문구', '', p.caption || '', '', '## 제작 방향', '']
        .concat((p.direction || []).map(d => '- ' + d))
        .concat(['', '## 해시태그', '', (p.hashtags || []).join(' '), '', '## 검토 체크리스트', '', '- [ ] 사실 · 성분 표현 확인', '- [ ] 금지 표현 없음', '- [ ] 브랜드 말투 맞음', '- [ ] 이미지 · 출처 확인']))
      .join('\n');
  }
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise((ok, no) => { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); } a.remove(); });
  }

  function openDrawer(id) {
    const c = S.contents.find(x => x.id === id);
    if (!c) return;
    ui.drawer = id;
    $('#drawer-root').innerHTML = drawerHTML(c);
    document.body.classList.add('dr-open');
    const btn = $('#drawer-root .dr-h .btn'); if (btn) btn.focus({ preventScroll: true });
  }
  function refreshDrawer() {
    if (!ui.drawer) return;
    const c = S.contents.find(x => x.id === ui.drawer);
    if (!c) return closeDrawer();
    const body = $('#drawer-root .dr-body'); const top = body ? body.scrollTop : 0;
    $('#drawer-root').innerHTML = drawerHTML(c);
    const nb = $('#drawer-root .dr-body'); if (nb) nb.scrollTop = top;
  }
  function closeDrawer() { ui.drawer = null; $('#drawer-root').innerHTML = ''; document.body.classList.remove('dr-open'); }

  /* ---------- 7. Brand Workspace ---------- */
  function viewBrand() {
    const b = S.brand;
    const inp = (path, val, ph, tag) => tag === 'ta'
      ? '<textarea data-bind="' + path + '" rows="3" placeholder="' + esc(ph || '') + '">' + esc(val) + '</textarea>'
      : '<input data-bind="' + path + '" value="' + esc(val) + '" placeholder="' + esc(ph || '') + '">';
    return '' +
      '<p class="hint">💡 여기 적은 내용은 자동 저장되고, 콘텐츠 스튜디오의 AI 기획안에 바로 반영돼요. (이 브라우저에만 저장)</p>' +
      '<div class="brand-grid">' +
        '<section class="card"><h3>브랜드 철학</h3>' +
          '<label class="fld"><span>브랜드 이름</span>' + inp('brand.name', b.name) + '</label>' +
          '<label class="fld"><span>한 줄 슬로건</span>' + inp('brand.slogan', b.slogan) + '</label>' +
          '<label class="fld"><span>철학 · 약속</span>' + inp('brand.philosophy', b.philosophy, '', 'ta') + '</label></section>' +
        '<section class="card"><h3>타깃 고객</h3>' +
          '<label class="fld"><span>누구인가요</span>' + inp('brand.target.who', b.target.who, '예: 25~34세 직장인') + '</label>' +
          '<label class="fld"><span>피부 고민</span>' + inp('brand.target.concern', b.target.concern) + '</label>' +
          '<label class="fld"><span>라이프스타일</span>' + inp('brand.target.life', b.target.life, '', 'ta') + '</label></section>' +
        '<section class="card span2"><div class="card-h"><h3>제품 정보</h3><button class="btn sm" data-act="add-row" data-v="products">＋ 제품 추가</button></div>' +
          '<div class="rows">' + b.products.map((p, i) =>
            '<div class="prow"><input data-bind="brand.products.' + i + '.name" value="' + esc(p.name) + '" placeholder="제품명" aria-label="제품명">' +
            '<input data-bind="brand.products.' + i + '.cat" value="' + esc(p.cat) + '" placeholder="카테고리" aria-label="카테고리">' +
            '<input data-bind="brand.products.' + i + '.point" value="' + esc(p.point) + '" placeholder="핵심 포인트" aria-label="핵심 포인트">' +
            '<input data-bind="brand.products.' + i + '.keywords" value="' + esc(p.keywords) + '" placeholder="AI 매칭 키워드 (쉼표)" aria-label="키워드">' +
            '<button class="btn icon ghost" data-act="del-row" data-v="products" data-i="' + i + '" aria-label="제품 삭제">✕</button></div>').join('') + '</div>' +
          '<p class="tiny muted">키워드가 소재의 태그와 겹치면 AI가 그 제품을 골라 기획해요.</p></section>' +
        '<section class="card"><div class="card-h"><h3>경쟁사</h3><button class="btn sm" data-act="add-row" data-v="competitors">＋ 추가</button></div>' +
          '<div class="rows">' + b.competitors.map((c, i) =>
            '<div class="crow"><input data-bind="brand.competitors.' + i + '.name" value="' + esc(c.name) + '" placeholder="이름" aria-label="경쟁사 이름">' +
            '<input data-bind="brand.competitors.' + i + '.note" value="' + esc(c.note) + '" placeholder="특징 · 전략" aria-label="경쟁사 특징">' +
            '<button class="btn icon ghost" data-act="del-row" data-v="competitors" data-i="' + i + '" aria-label="경쟁사 삭제">✕</button></div>').join('') + '</div>' +
          '<p class="tiny muted">예시 이름이에요. 시장 정보의 경쟁사 동향과 연결돼요.</p></section>' +
        '<section class="card"><h3>디자인 가이드</h3>' +
          '<div class="swatches">' + b.design.colors.map((c, i) => '<label class="sw"><input type="color" data-bind="brand.design.colors.' + i + '" value="' + esc(c) + '" aria-label="브랜드 컬러 ' + (i + 1) + '"><span>' + esc(c) + '</span></label>').join('') + '</div>' +
          '<label class="fld"><span>폰트</span>' + inp('brand.design.font', b.design.font) + '</label>' +
          '<label class="fld"><span>사진 · 영상 무드</span>' + inp('brand.design.mood', b.design.mood, '', 'ta') + '</label></section>' +
        '<section class="card"><h3>브랜드 말투</h3>' +
          '<div class="tones">' + Array.from(new Set(window.TONE_PRESETS.concat(b.tone))).map(t => '<button data-act="tone" data-v="' + esc(t) + '" class="' + (b.tone.includes(t) ? 'on' : '') + '" aria-pressed="' + b.tone.includes(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
          '<label class="fld"><span>권장 표현</span>' + inp('brand.doWords', b.doWords) + '</label>' +
          '<label class="fld"><span>금지 표현 (AI가 검사해요)</span>' + inp('brand.dontWords', b.dontWords) + '</label></section>' +
        '<section class="card preview-card"><h3>🤖 AI 말투 미리보기</h3><div id="brand-preview">' + brandPreview() + '</div></section>' +
      '</div>';
  }
  function brandPreview() {
    const r = window.AI.generateSync({ topic: { title: '겨울 보습 루틴', tags: ['보습', '루틴'], why: '건조한 계절이에요.' }, format: 'carousel', brand: S.brand, goal: window.AI.GOALS[0], variant: 3 });
    return '<p class="pv-hook">“' + esc(r.hook) + '”</p><pre class="cap">' + esc(r.caption) + '</pre><ul class="dir">' + r.checks.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>';
  }

  const VIEWS = { dashboard: viewDashboard, market: viewMarket, calendar: viewCalendar, inbox: viewInbox, studio: viewStudio, board: viewBoard, brand: viewBrand };

  /* ---------- 화면별 후처리 ---------- */
  const AFTER = {
    board() {
      document.querySelectorAll('.k-card').forEach(el => el.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', el.dataset.id); el.classList.add('dragging'); }));
      document.querySelectorAll('.k-card').forEach(el => el.addEventListener('dragend', () => el.classList.remove('dragging')));
      document.querySelectorAll('.k-col').forEach(col => {
        col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); });
        col.addEventListener('dragleave', () => col.classList.remove('over'));
        col.addEventListener('drop', e => { e.preventDefault(); col.classList.remove('over'); setStage(e.dataTransfer.getData('text/plain'), col.dataset.stage); });
      });
    }
  };

  /* ---------- 동작 ---------- */
  function setStage(id, stage) {
    const c = S.contents.find(x => x.id === id);
    if (!c || c.stage === stage) return;
    c.stage = stage;
    if (stage !== 'production') c.published = false;
    save(); rerender(); refreshDrawer();
    const msg = { plan: '기획 단계로 돌아갔어요', review: '검토를 요청했어요. 팀이 확인할 거예요', approved: '승인됐어요! 이제 제작을 시작할 수 있어요', production: '제작 단계로 넘어갔어요. Figma · CapCut 링크를 붙여 두세요' }[stage];
    if (stage === 'production' && !c.publishDate) toast('🎨 ' + msg + '. 발행일을 정하면 캘린더에 올라가요');
    else if (stage === 'production') toast('🎨 ' + msg, '#/calendar', '캘린더에서 일정 보기');
    else toast('✓ ' + esc(c.title) + ' — ' + msg);
  }

  function sendToInbox(fid) {
    const f = feedOf(fid);
    if (!f || S.topics.some(t => t.feedId === fid)) return;
    S.topics.unshift({ id: uid('t'), feedId: fid, title: f.title, why: f.summary, tags: f.tags.slice(), status: 'review', by: 'me', createdAt: today() });
    save(); rerender();
    toast('📥 소재함에 담았어요 — 팀과 채택 여부를 정해 보세요', '#/inbox', '소재함');
  }

  const ACT = {
    menu() { document.body.classList.toggle('nav-open'); },
    reset() {
      if (!confirm('예시 데이터를 처음 상태로 되돌릴까요? 이 브라우저에서 바꾼 내용이 모두 사라져요.')) return;
      try { localStorage.removeItem(KEY); } catch (e) { }
      S = seedState(); save(); closeDrawer();
      ui.studio.result = null; ui.studio.topicId = null;
      location.hash = '#/dashboard'; render();
      toast('예시 데이터를 처음 상태로 되돌렸어요');
    },
    send(el) { sendToInbox(el.dataset.id); },
    'mi-type'(el) { ui.mi.type = el.dataset.v; rerender(); },
    'mi-tag'(el) { ui.mi.tag = ui.mi.tag === el.dataset.v ? '' : el.dataset.v; if (ui.route !== 'market') location.hash = '#/market'; else rerender(); },
    collect(el) {
      if (!S.reserve.length) { toast('새로 수집할 예시 정보가 없어요. 사이드바의 ‘예시 데이터 초기화’로 다시 체험할 수 있어요'); return; }
      el.disabled = true; el.innerHTML = '<span class="spin"></span> 수집 중…';
      setTimeout(() => {
        S.feed.forEach(f => { delete f.isNew; });
        const got = S.reserve.splice(0, 2).map(r => Object.assign({}, r, { date: today(), isNew: true }));
        S.feed = got.concat(S.feed);
        const d = new Date();
        S.lastCollected = '오늘 ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') + ' (수동 · 예시)';
        save(); ui.mi.type = 'all'; ui.mi.tag = ''; ui.mi.q = ''; ui.mi.sort = 'new'; rerender();
        toast('⟳ 새 시장 정보 ' + got.length + '건을 수집했어요');
      }, 1300);
    },
    'inbox-tab'(el) { ui.inbox.tab = el.dataset.v; rerender(); },
    'topic-st'(el) {
      const t = topicOf(el.dataset.id); if (!t) return;
      t.status = el.dataset.v; save(); rerender();
      if (t.status === 'adopted') toast('✓ ‘' + esc(t.title) + '’ 채택! AI로 기획안을 만들어 볼까요?', '#/studio?topic=' + t.id, 'AI 기획하기');
      else toast(t.status === 'hold' ? '보류함으로 옮겼어요' : '다시 검토 목록으로 옮겼어요');
    },
    'st-fmt'(el) { ui.studio.format = el.dataset.v; ui.studio.result = null; rerender(); },
    async gen(el) {
      const st = ui.studio; if (st.loading) return;
      const topic = topicOf(st.topicId); if (!topic) return;
      st.variant = el.dataset.v === 'again' ? st.variant + 1 : 0;
      st.loading = true; rerender();
      try {
        st.result = await window.AI.generatePlan({ topic, format: st.format, brand: S.brand, goal: st.goal, request: st.request, variant: st.variant, source: topic.feedId ? feedOf(topic.feedId) : null });
      } catch (e) { toast('AI 기획안을 만들지 못했어요: ' + esc(e.message)); }
      st.loading = false;
      if (ui.route === 'studio') { rerender(); const out = $('.st-out'); if (out && window.innerWidth < 900) out.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    },
    'save-plan'(el) {
      const st = ui.studio, r = st.result; if (!r) return;
      const plan = Object.assign({}, r, {
        title: $('#r-title').value.trim() || r.title,
        hook: $('#r-hook').value.trim(),
        caption: $('#r-caption').value,
        structure: r.structure.map((s, i) => ({ label: s.label, text: document.querySelector('[data-si="' + i + '"]').value }))
      });
      const c = { id: uid('c'), topicId: st.topicId, format: st.format, stage: el.dataset.v, campaign: st.campaign, assignee: 'me', publishDate: '', links: { figma: '', capcut: '', notion: '' }, comments: [], title: plan.title, plan, channel: st.format === 'blog' ? '블로그' : '인스타그램', published: false, createdAt: today() };
      S.contents.unshift(c); st.result = null; save(); rerender();
      toast(el.dataset.v === 'review' ? (st.format === 'blog' ? '📨 검토를 요청했어요. 카드를 열어 Notion으로 불러와 검토할 수 있어요' : '📨 검토를 요청했어요. 승인 보드의 ‘검토’ 칸에서 확인해요') : '💾 기획안을 저장했어요. 승인 보드의 ‘기획’ 칸에 있어요', '#/board', '보드에서 보기');
    },
    'notion-copy'(el) {
      const c = S.contents.find(x => x.id === el.dataset.id); if (!c) return;
      copyText(blogMarkdown(c)).then(() => toast('📋 복사했어요. Notion 새 페이지에 붙여넣으면 블로그 초안이 문서로 들어가요', 'https://www.notion.so/', 'Notion 열기'))
        .catch(() => toast('복사하지 못했어요. ‘Markdown 파일 받기’로 옮겨 주세요'));
    },
    'notion-md'(el) {
      const c = S.contents.find(x => x.id === el.dataset.id); if (!c) return;
      const url = URL.createObjectURL(new Blob([blogMarkdown(c)], { type: 'text/markdown;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = c.title.replace(/[\\/:*?"<>|]/g, '').slice(0, 60) + '.md';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('⬇ Markdown 파일을 받았어요. Notion ‘가져오기 → Markdown’에 올리면 돼요');
    },
    open(el) { openDrawer(el.dataset.id); },
    close() { closeDrawer(); },
    move(el) { const c = S.contents.find(x => x.id === el.dataset.id); if (!c) return; const i = stageIdx(c.stage) + Number(el.dataset.v); if (i >= 0 && i < STAGES.length) setStage(c.id, STAGES[i].id); },
    stage(el) { setStage(el.dataset.id, el.dataset.v); },
    publish(el) {
      const c = S.contents.find(x => x.id === el.dataset.id); if (!c) return;
      c.published = !c.published;
      if (c.published && !c.publishDate) c.publishDate = today();
      save(); rerender(); refreshDrawer();
      toast(c.published ? '📤 발행 완료! 캘린더와 캠페인 진행률에 반영됐어요' : '발행 완료를 취소했어요', c.published ? '#/dashboard' : '', '대시보드');
    },
    'del-content'(el) {
      if (!confirm('이 콘텐츠를 삭제할까요?')) return;
      S.contents = S.contents.filter(x => x.id !== el.dataset.id); save(); closeDrawer(); rerender(); toast('콘텐츠를 삭제했어요');
    },
    'cal-move'(el) { const d = new Date(ui.cal.y, ui.cal.m + Number(el.dataset.v), 1); ui.cal.y = d.getFullYear(); ui.cal.m = d.getMonth(); ui.cal.sel = ymd(d); rerender(); },
    'cal-today'() { const d = new Date(); ui.cal.y = d.getFullYear(); ui.cal.m = d.getMonth(); ui.cal.sel = today(); rerender(); },
    'cal-sel'(el) { ui.cal.sel = el.dataset.v; rerender(); if (window.innerWidth < 900) { const s = $('.cal-side'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
    'cal-kind'(el) { const k = el.dataset.v; ui.cal.hide[k] = !ui.cal.hide[k]; rerender(); },
    'ev-del'(el) { S.events = S.events.filter(e => e.id !== el.dataset.id); save(); rerender(); toast('일정을 삭제했어요'); },
    tone(el) { const v = el.dataset.v, t = S.brand.tone; const i = t.indexOf(v); if (i >= 0) t.splice(i, 1); else t.push(v); save(); el.classList.toggle('on', i < 0); el.setAttribute('aria-pressed', i < 0); updatePreview(); },
    'add-row'(el) { const k = el.dataset.v; S.brand[k].push(k === 'products' ? { name: '', cat: '', point: '', keywords: '' } : { name: '', note: '' }); save(); rerender(); const ins = document.querySelectorAll('.' + (k === 'products' ? 'prow' : 'crow') + ' input'); const last = k === 'products' ? ins[ins.length - 4] : ins[ins.length - 2]; if (last) last.focus(); },
    'del-row'(el) { const k = el.dataset.v; if (k === 'products' && S.brand.products.length <= 1) { toast('제품은 최소 1개가 필요해요'); return; } S.brand[k].splice(Number(el.dataset.i), 1); save(); rerender(); }
  };

  function updatePreview() { const p = $('#brand-preview'); if (p) p.innerHTML = brandPreview(); }
  function setPath(obj, path, val) {
    const ks = path.split('.'); let o = obj;
    for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
    o[ks[ks.length - 1]] = val;
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (ui.drawer) closeDrawer(); document.body.classList.remove('nav-open'); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act="open"]')) { e.preventDefault(); openDrawer(e.target.dataset.id); }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.bind) { setPath(S, t.dataset.bind, t.value); save(); updatePreview(); const sw = t.closest('.sw'); if (sw) sw.querySelector('span').textContent = t.value; return; }
    if (t.id === 'mi-q') { if (!e.isComposing) onSearch(t); return; }
    if (t.id === 'st-req') { ui.studio.request = t.value; }
  });
  // 한글 입력(IME) 조합이 끝난 뒤에만 다시 그려요.
  function onSearch(t) { ui.mi.q = t.value; const pos = t.selectionStart; rerender(); const n = $('#mi-q'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
  document.addEventListener('compositionend', e => { if (e.target.id === 'mi-q') onSearch(e.target); });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'mi-sort') { ui.mi.sort = t.value; rerender(); }
    if (t.id === 'st-topic') { ui.studio.topicId = t.value; ui.studio.result = null; history.replaceState(null, '', '#/studio?topic=' + t.value); rerender(); }
    if (t.id === 'st-goal') { ui.studio.goal = t.value; }
    if (t.id === 'st-camp') { ui.studio.campaign = t.value; }
    if (t.dataset.field && ui.drawer) {
      const c = S.contents.find(x => x.id === ui.drawer); if (!c) return;
      let v = t.value;
      if (t.dataset.field.startsWith('links.') && v && !/^https?:\/\//i.test(v)) v = 'https://' + v;
      setPath(c, t.dataset.field, v); save(); rerender(); refreshDrawer();
      if (t.dataset.field === 'publishDate' && v) toast('🗓️ ' + fmtMD(v) + ' 발행 계획이 캘린더에 올라갔어요', '#/calendar', '캘린더');
    }
  });
  document.addEventListener('submit', e => {
    const f = e.target; e.preventDefault();
    const fd = new FormData(f);
    if (f.id === 'topic-form') {
      const title = String(fd.get('title') || '').trim(); if (!title) return;
      S.topics.unshift({ id: uid('t'), feedId: null, title, why: String(fd.get('why') || '').trim(), tags: String(fd.get('tags') || '').split(',').map(s => s.trim()).filter(Boolean), status: 'review', by: 'me', createdAt: today() });
      ui.inbox.tab = 'review'; save(); rerender(); toast('📥 소재를 추가했어요');
    }
    if (f.id === 'ev-form') {
      const title = String(fd.get('title') || '').trim(); if (!title) return;
      const start = String(fd.get('start')); let end = String(fd.get('end') || start); if (end < start) end = start;
      S.events.push({ id: uid('e'), kind: String(fd.get('kind')), title, start, end });
      ui.cal.sel = start; save(); rerender(); toast('🗓️ 일정을 추가했어요');
    }
    if (f.id === 'cmt-form') {
      const text = String(fd.get('text') || '').trim(); if (!text || !ui.drawer) return;
      const c = S.contents.find(x => x.id === ui.drawer); c.comments.push({ by: 'me', text, at: today() });
      save(); refreshDrawer(); rerender();
      const list = $('#drawer-root .comments'); if (list) list.lastElementChild.scrollIntoView({ block: 'nearest' });
    }
  });
  window.addEventListener('hashchange', () => { closeDrawer(); render(); });

  if (!location.hash) history.replaceState(null, '', '#/dashboard');
  render();
})();
