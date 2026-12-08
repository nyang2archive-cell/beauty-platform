/* =========================================================
   예시 데이터 (SAMPLE DATA)
   - 모든 브랜드 · 경쟁사 · 뉴스 · 수치는 프로토타입용 '예시'예요.
   - 실제 기업이나 기사와 관계없어요.
   ========================================================= */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  window.DU = { pad, ymd, addDays };

  window.TEAM = [
    { id: 'me', name: '나', role: '콘텐츠 마케터' },
    { id: 'jm', name: '지민', role: '브랜드 매니저' },
    { id: 'sa', name: '수아', role: '디자이너' },
    { id: 'hr', name: '하린', role: '영상 에디터' }
  ];

  window.FEED_TYPES = {
    news: { label: '뷰티 뉴스', icon: '📰' },
    product: { label: '신제품', icon: '🧴' },
    sns: { label: 'SNS 트렌드', icon: '📱' },
    keyword: { label: '검색 키워드', icon: '🔍' },
    competitor: { label: '경쟁사 동향', icon: '👀' }
  };

  window.EVENT_KINDS = {
    oy: { label: '올리브영', cls: 'k-oy' },
    commerce: { label: '커머스 프로모션', cls: 'k-com' },
    brand: { label: '브랜드 행사', cls: 'k-brand' },
    season: { label: '시즌 · 기념일', cls: 'k-season' },
    publish: { label: '발행 계획', cls: 'k-pub' }
  };

  window.SEED = function () {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const y = t.getFullYear(), m = t.getMonth();
    const D = (day, mo = 0) => ymd(new Date(y, m + mo, day));
    const ago = n => ymd(addDays(t, -n));
    const after = n => ymd(addDays(t, n));
    const lastDay = new Date(y, m + 1, 0).getDate();

    const feed = [
      { id: 'f1', type: 'sns', title: '겨울 ‘속건조 루틴’ 숏폼이 늘고 있어요', summary: '미스트 → 앰플 → 크림을 겹겹이 바르는 ‘레이어링 보습’ 릴스가 늘고 있어요. 15초 안에 피부 결 전후를 비교하는 포맷이 반응이 좋아요.', tags: ['보습', '레이어링', '숏폼'], score: 92, date: ago(0) },
      { id: 'f11', type: 'sns', title: '세일 시즌 ‘장바구니 공개’ 콘텐츠 강세', summary: '올리브영 세일 기간마다 ‘장바구니 공개’ 형식의 추천 콘텐츠가 많이 올라와요. 세일 시작 전 주에 저장 수가 가장 높아요.', tags: ['올리브영', '세일', '추천템'], score: 90, date: ago(1) },
      { id: 'f2', type: 'keyword', title: '‘장벽 크림’ 검색 관심도 상승', summary: '최근 4주간 ‘피부 장벽’, ‘세라마이드 크림’ 검색이 꾸준히 늘었어요. 연관어로 ‘민감 피부’, ‘각질’이 함께 보여요.', tags: ['장벽', '세라마이드', '민감피부'], score: 88, date: ago(1) },
      { id: 'f4', type: 'news', title: '연말 선물 수요, 미니 기프트 세트 강세', summary: '연말을 앞두고 2~3만 원대 미니 기프트 세트를 찾는 사람이 많아요. ‘포장 그대로 선물 가능’이 구매 포인트로 자주 언급돼요.', tags: ['연말', '기프트', '선물'], score: 85, date: ago(2) },
      { id: 'f3', type: 'competitor', title: '경쟁사 A, 보습 라인 체험단 모집', summary: '경쟁사 A가 보습 크림 ‘7일 장벽 챌린지’ 체험단을 모집 중이에요. 체험 후기형 UGC를 모으는 전략으로 보여요.', tags: ['경쟁사', '체험단', 'UGC'], score: 81, date: ago(1) },
      { id: 'f6', type: 'sns', title: '‘출근 5분 메이크업’ 챌린지 확산', summary: '바쁜 아침 5분 안에 끝내는 메이크업 챌린지가 퍼지고 있어요. 제품 수를 줄인 ‘미니멀 파우치’ 콘셉트가 함께 보여요.', tags: ['데일리', '챌린지', '미니멀'], score: 79, date: ago(3) },
      { id: 'f5', type: 'product', title: '신제품 흐름: 글로우 립 오일 틴트', summary: '립 오일과 틴트를 합친 ‘오일 틴트’ 신제품이 이어지고 있어요. 촉촉한 광택과 착색을 함께 강조하는 메시지가 많아요.', tags: ['립', '글로우', '신제품'], score: 76, date: ago(2) },
      { id: 'f8', type: 'news', title: '‘슬로우 에이징’ 관심 확대', summary: '빠른 효과보다 꾸준한 관리를 강조하는 ‘슬로우 에이징’ 키워드가 2030 사이에서 자주 보여요.', tags: ['슬로우에이징', '2030', '루틴'], score: 74, date: ago(4) },
      { id: 'f7', type: 'competitor', title: '브랜드 B, 전 성분 공개 캠페인', summary: '브랜드 B가 전 성분과 함량을 카드뉴스로 공개하는 캠페인을 시작했어요. 댓글에 ‘믿고 산다’는 반응이 많아요.', tags: ['경쟁사', '성분', '신뢰'], score: 72, date: ago(3) },
      { id: 'f9', type: 'keyword', title: '‘향 좋은 핸드크림’ 시즌 검색 증가', summary: '기온이 내려가면서 핸드크림 검색이 늘었어요. ‘향’, ‘끈적임 없는’, ‘선물용’이 함께 검색돼요.', tags: ['핸드크림', '향', '겨울'], score: 70, date: ago(4) },
      { id: 'f10', type: 'product', title: '‘톤업 없는’ 저자극 선크림 주목', summary: '백탁과 톤업 없이 맨얼굴처럼 보이는 저자극 선크림 신제품이 많아졌어요. 겨울에도 선케어를 하자는 메시지가 함께 나와요.', tags: ['선케어', '저자극', '신제품'], score: 66, date: ago(5) }
    ];

    const reserve = [
      { id: 'r1', type: 'sns', title: '‘겨울 니트 메이크업’ 무드 확산', summary: '포근한 니트 룩에 맞춘 말린 장미 · 모카 톤 메이크업 영상이 늘고 있어요.', tags: ['메이크업', '겨울', '무드'], score: 83 },
      { id: 'r2', type: 'keyword', title: '‘수분 크림 추천’ 연말 검색 피크', summary: '매년 이맘때 ‘수분 크림 추천’ 검색이 가장 높아져요. ‘속당김’, ‘건성’이 연관어로 보여요.', tags: ['보습', '건성', '추천템'], score: 87 },
      { id: 'r3', type: 'competitor', title: '경쟁사 C, 팝업스토어 오픈 예고', summary: '경쟁사 C가 연말 팝업스토어를 예고했어요. 방문 인증 이벤트로 SNS 확산을 노리는 것으로 보여요.', tags: ['경쟁사', '팝업', '오프라인'], score: 71 },
      { id: 'r4', type: 'news', title: '새해 결심 콘텐츠: ‘루틴 리셋’', summary: '새해를 앞두고 스킨케어 루틴을 정리하고 다시 짜는 ‘루틴 리셋’ 콘텐츠가 늘 거라는 전망이 많아요.', tags: ['새해', '루틴', '리셋'], score: 78 },
      { id: 'r5', type: 'product', title: '리필형 패키지 신제품 증가', summary: '용기를 다시 쓰는 리필형 크림 · 쿠션 신제품이 늘고 있어요. ‘가치 소비’ 메시지와 함께 쓰여요.', tags: ['친환경', '리필', '신제품'], score: 68 },
      { id: 'r6', type: 'sns', title: '‘무드 립 3종 비교’ 캐러셀 저장 수 증가', summary: '비슷한 색 립 제품 3개를 나란히 비교하는 캐러셀이 저장을 많이 받아요.', tags: ['립', '비교', '캐러셀'], score: 75 }
    ];

    const topics = [
      { id: 't1', feedId: 'f1', title: '15초 레이어링 보습 루틴 릴스', why: '속건조 숏폼이 늘고 있고, 우리 크림 · 미스트 조합을 보여주기 좋아요.', tags: ['보습', '레이어링', '숏폼'], status: 'adopted', by: 'me', createdAt: ago(1) },
      { id: 't6', feedId: 'f4', title: '2만 원대 연말 미니 기프트 추천', why: '미니 세트 수요가 커지는 시점이에요. 기프트 세트 홍보와 연결돼요.', tags: ['연말', '기프트', '선물'], status: 'adopted', by: 'jm', createdAt: ago(2) },
      { id: 't7', feedId: 'f8', title: '슬로우 에이징, 매일 쌓는 장벽 루틴', why: '브랜드 철학(꾸준한 케어)과 잘 맞는 키워드예요.', tags: ['슬로우에이징', '장벽', '루틴'], status: 'adopted', by: 'me', createdAt: ago(3) },
      { id: 't2', feedId: 'f11', title: '올영세일 장바구니: 건성 피부 편', why: '세일 전 주 저장 수가 높아요. 세일 일정에 맞춰 올리면 좋아요.', tags: ['올리브영', '세일', '추천템'], status: 'review', by: 'jm', createdAt: ago(1) },
      { id: 't5', feedId: 'f2', title: '‘장벽 크림’ 제대로 고르는 법', why: '검색 관심도가 오르는 중이에요. 정보형 콘텐츠로 신뢰를 쌓을 수 있어요.', tags: ['장벽', '세라마이드', '민감피부'], status: 'review', by: 'me', createdAt: ago(1) },
      { id: 't3', feedId: 'f5', title: '오일 틴트 vs 일반 틴트 비교', why: '립 신제품 흐름을 타고 우리 립 틴트를 비교 콘텐츠로 보여줄 수 있어요.', tags: ['립', '글로우', '비교'], status: 'review', by: 'sa', createdAt: ago(2) },
      { id: 't4', feedId: 'f3', title: '경쟁사 체험단 대응: ‘7일 기록’ 챌린지', why: '경쟁사와 비슷해 보일 수 있어서 시점을 다시 보기로 했어요.', tags: ['경쟁사', '체험단', 'UGC'], status: 'hold', by: 'jm', createdAt: ago(3) }
    ];

    const campaigns = [
      { id: 'k1', name: '연말 홀리데이 기프트', start: D(1), end: D(lastDay), goal: '기프트 세트 판매' },
      { id: 'k2', name: '겨울 보습 루틴', start: D(1), end: D(28, 1), goal: '보습 라인 인지도' },
      { id: 'k3', name: '새해 루틴 리셋', start: D(1, 1), end: D(31, 1), goal: '신규 고객 유입' }
    ];

    const events = [
      { id: 'e1', kind: 'oy', title: '올리브영 세일 (예시 일정)', start: D(1), end: D(7) },
      { id: 'e2', kind: 'oy', title: '올리브영 오늘의 특가 (예시)', start: D(16), end: D(16) },
      { id: 'e3', kind: 'commerce', title: '자사몰 연말 기획전 (예시)', start: D(10), end: D(14) },
      { id: 'e4', kind: 'commerce', title: '커머스 홀리데이 프로모션 (예시)', start: D(19), end: D(24) },
      { id: 'e5', kind: 'brand', title: '인플루언서 시딩 발송', start: D(9), end: D(9) },
      { id: 'e6', kind: 'brand', title: '기프트 세트 라이브 방송 (예시)', start: D(18), end: D(18) },
      { id: 'e7', kind: 'season', title: '크리스마스', start: D(25), end: D(25) },
      { id: 'e8', kind: 'season', title: '연말 · 새해 준비', start: D(29), end: D(lastDay) },
      { id: 'e9', kind: 'oy', title: '올리브영 신년 세일 (예시 일정)', start: D(2, 1), end: D(8, 1) },
      { id: 'e10', kind: 'season', title: '새해 첫날', start: D(1, 1), end: D(1, 1) }
    ];

    return {
      v: 1,
      seededAt: ymd(t),
      feed, reserve, topics, campaigns, events,
      contents: [], // app.js가 AI 예시 기획안으로 채워요
      seedContents: [
        { id: 'c1', topicId: 't1', format: 'reels', stage: 'production', campaign: 'k2', assignee: 'hr', publishDate: after(3), links: { figma: '', capcut: 'https://www.capcut.com/' },
          comments: [{ by: 'jm', text: '첫 2초 훅 자막을 크게 가 주세요!', at: ago(1) }, { by: 'hr', text: '네, 컷 편집 들어갔어요.', at: ago(0) }] },
        { id: 'c2', topicId: 't6', format: 'carousel', stage: 'review', campaign: 'k1', assignee: 'sa', publishDate: after(6), links: { figma: 'https://www.figma.com/', capcut: '' },
          comments: [{ by: 'jm', text: '가격대(2만 원대)를 표지에 꼭 넣어 주세요.', at: ago(0) }] },
        { id: 'c4', topicId: 't6', format: 'reels', stage: 'approved', campaign: 'k1', assignee: 'hr', publishDate: after(10), links: { figma: '', capcut: '' }, comments: [] },
        { id: 'c3', topicId: 't7', format: 'blog', stage: 'review', campaign: 'k2', assignee: 'me', publishDate: '', links: { figma: '', capcut: '', notion: '' },
          comments: [{ by: 'jm', text: 'Notion으로 불러와서 문서에서 같이 볼게요. 소제목 2는 조금 더 짧게!', at: ago(0) }] }
      ],
      brand: {
        name: 'SOFTDEW',
        slogan: '매일 조금씩, 편안한 피부',
        philosophy: '자극을 줄이고 꾸준함을 쌓는 스킨케어. 과장 없이 성분과 사용감을 솔직하게 보여줘요.',
        target: { who: '25~34세 직장인', concern: '건조하고 예민한 피부, 속당김', life: '바쁜 아침 · 간단한 루틴 선호, 성분을 꼼꼼히 확인' },
        products: [
          { name: '세라 베리어 크림', cat: '크림', point: '세라마이드로 장벽 보습, 끈적임 없는 마무리', keywords: '보습, 장벽, 세라마이드, 크림, 건성, 민감피부, 슬로우에이징, 루틴' },
          { name: '워터 글로우 미스트', cat: '미스트', point: '메이크업 위에도 촉촉하게, 미세한 분사', keywords: '미스트, 레이어링, 숏폼, 글로우, 데일리' },
          { name: '멜로우 오일 틴트', cat: '립', point: '오일처럼 촉촉한 광택에 은은한 착색', keywords: '립, 글로우, 틴트, 비교, 메이크업' },
          { name: '홀리데이 미니 세트', cat: '기프트', point: '크림 · 미스트 · 틴트 미니 3종, 선물 포장 그대로', keywords: '연말, 기프트, 선물, 세트, 올리브영, 세일' }
        ],
        competitors: [
          { name: '경쟁사 A', note: '더마 보습 라인 강세, 체험단 · UGC 활용' },
          { name: '브랜드 B', note: '성분 투명성 메시지, 카드뉴스 중심' },
          { name: '경쟁사 C', note: '오프라인 팝업 · 이벤트 중심' }
        ],
        design: { colors: ['#161314', '#B04A6A', '#EFC3D0', '#FFF6F8'], font: '제목 Anton · 본문 Pretendard', mood: '자연광, 여백 많은 화이트 배경, 손과 피부 결 클로즈업' },
        tone: ['다정한', '솔직한', '트렌디한'],
        doWords: '촉촉한, 편안한, 꾸준히, 피부 결',
        dontWords: '완치, 무조건, 최고, 즉시 효과'
      }
    };
  };

  window.TONE_PRESETS = ['다정한', '솔직한', '트렌디한', '전문적인', '유쾌한', '차분한', '고급스러운'];
})();
