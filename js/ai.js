/* =========================================================
   AI 기획 생성기 — 지금은 '예시 AI(목업)'예요.
   ---------------------------------------------------------
   다음 버전에서 진짜 AI를 연결할 때:
   1) 서버(예: Cloudflare Workers / Vercel 함수)에 API 키를 숨겨 두고
   2) 아래 AI_ENDPOINT에 그 서버 주소를 넣으면
   3) generatePlan()이 서버로 요청을 보내고, 서버는 같은 모양의 JSON을 돌려주면 돼요.
   API 키는 절대 이 파일(브라우저)에 넣지 마세요. 누구나 볼 수 있어요.
   ========================================================= */
(function () {
  const AI_ENDPOINT = ''; // 예: 'https://your-worker.example.workers.dev/plan'

  const FORMAT = {
    carousel: { label: '인스타그램 캐러셀', short: '캐러셀', icon: '🖼️', spec: '1080×1350 · 6장' },
    reels: { label: '릴스 · 숏폼', short: '릴스', icon: '🎬', spec: '9:16 · 15~20초' },
    blog: { label: '블로그 포스팅', short: '블로그', icon: '📝', spec: '1,500자 내외 · 소제목 5개' }
  };
  const GOALS = ['참여 (저장 · 공유)', '인지도', '구매 전환'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function pickProduct(topic, brand) {
    const words = [topic.title, topic.why || '', ...(topic.tags || [])].join(' ');
    let best = brand.products[0] || { name: '대표 제품', point: '' }, bs = -1;
    (brand.products || []).forEach(p => {
      const keys = String(p.keywords || '').split(/[,\s]+/).filter(Boolean);
      const s = keys.filter(k => words.includes(k)).length;
      if (s > bs) { bs = s; best = p; }
    });
    return best;
  }

  function core({ topic, format, brand, goal, request, variant = 0, source }) {
    const v = variant;
    const tone = brand.tone || [];
    const friendly = tone.includes('다정한');
    const honest = tone.includes('솔직한');
    const trendy = tone.includes('트렌디한') || tone.includes('유쾌한');
    const premium = tone.includes('고급스러운') || tone.includes('차분한');
    const sp = trendy ? ' ✨' : '';
    const kw = (topic.tags && topic.tags[0]) || topic.title;
    const p = pickProduct(topic, brand);
    const who = (brand.target && brand.target.who) || '우리 고객';
    const pain = (brand.target && brand.target.concern) || '피부 고민';
    const goalKey = goal || GOALS[0];
    const cta = goalKey.startsWith('구매')
      ? pick(['지금 프로필 링크에서 만나보세요', '세일 기간에 장바구니에 담아 두세요', '프로필 링크에서 구성 확인하기'], v)
      : goalKey.startsWith('인지도')
        ? pick([`${brand.name}을(를) 팔로우하고 다음 루틴도 받아보세요`, `${brand.name} 계정에서 더 알아보기`], v)
        : pick(['저장해 두고 내일 아침에 따라 해 보세요', '친구에게 공유하고 같이 해 봐요', '댓글로 여러분 루틴도 알려 주세요'], v);

    const hooks = [
      `${kw}, 아직도 이렇게 하세요?`,
      `요즘 다들 하는 ‘${topic.title}’ 30초 정리`,
      `${who}라면 저장 필수! ${kw} 루틴`,
      honest ? `솔직히 말할게요, ${kw}는 이게 달라요` : `${kw}, 이것만 알면 충분해요`
    ];
    const hook = pick(hooks, v) + sp;
    const title = format === 'blog'
      ? `${topic.title} | ${pain} 고민이라면 꼭 보세요`
      : `${topic.title}`;

    const ending = friendly ? '해요' : (premium ? '합니다' : '해요');
    const intro = honest ? '과장 없이 정리했어요.' : (premium ? '핵심만 담았습니다.' : '쉽게 정리했어요.');

    let structure = [];
    if (format === 'carousel') {
      structure = [
        { label: '1장 · 표지', text: `${hook}\n서브: ${who}를 위한 ${kw} 가이드` },
        { label: '2장 · 공감', text: `“${pain}” 이런 고민 있죠? 겨울엔 특히 더 ${friendly ? '그래요' : '심해집니다'}.` },
        { label: '3장 · 트렌드 근거', text: `요즘 흐름: ${topic.why || topic.title}` },
        { label: '4장 · 해결', text: `${p.name} — ${p.point}` },
        { label: '5장 · 루틴', text: `① 세안 후 가볍게 수분 공급\n② ${p.name} 적당량을 얇게 2번\n③ 건조한 부위는 한 번 더 레이어링` },
        { label: '6장 · CTA', text: `${cta}${sp}` }
      ];
    } else if (format === 'reels') {
      structure = [
        { label: '0~2초 · 훅', text: `자막: “${hook}” / 피부 결 클로즈업으로 시작` },
        { label: '2~6초 · 문제', text: `${pain} 장면 — 당김 · 각질 표현 (손등 · 볼 클로즈업)` },
        { label: '6~12초 · 해결', text: `${p.name} 사용 장면 — ${p.point}` },
        { label: '12~16초 · 결과', text: `전 · 후 피부 결 비교 (같은 조명, 같은 각도)` },
        { label: '16~18초 · CTA', text: `자막: “${cta}” + 제품 컷` }
      ];
    } else {
      structure = [
        { label: '도입', text: `${pain} 때문에 고민인 분들을 위해 ${topic.title}을(를) ${intro}` },
        { label: '소제목 1 · 요즘 왜 화제일까', text: topic.why || '최근 관심이 높아지고 있어요.' },
        { label: '소제목 2 · 고르는 기준 3가지', text: `① 성분 확인 ② 사용감(끈적임 · 마무리) ③ 내 피부 고민과의 궁합` },
        { label: `소제목 3 · ${p.name} 사용 후기`, text: `${p.point}. 실제 사용 순서와 양을 사진과 함께 보여${ending === '합니다' ? '드립니다' : '드려요'}.` },
        { label: '소제목 4 · 자주 묻는 질문', text: `Q. 메이크업 전에 써도 되나요?\nQ. 민감한 피부도 괜찮나요?` },
        { label: '마무리', text: `${cta}.` }
      ];
    }

    const caption = [
      hook,
      `${pain} 때문에 고민이라면, ${kw} 루틴을 이렇게 바꿔 보세요.`,
      `${p.name}로 ${p.point.split(',')[0]}${friendly ? ' — 매일 편하게 쓸 수 있어요.' : '.'}`,
      `${cta}${sp}`
    ].join('\n');

    const colors = (brand.design && brand.design.colors) || [];
    const mood = (brand.design && brand.design.mood) || '';
    const direction = [
      `비주얼 무드: ${mood}`,
      `컬러: 브랜드 컬러 ${colors.slice(0, 3).join(' · ')} 위주, 배경은 밝게`,
      `폰트: ${(brand.design && brand.design.font) || '브랜드 폰트'}`,
      format === 'reels'
        ? '편집: 컷 전환 1.5~2초, 큰 자막(화면 하단 1/3), 잔잔한 로파이 BGM'
        : format === 'carousel'
          ? '레이아웃: 장마다 메시지 1개, 큰 제목 + 짧은 본문, 마지막 장에 CTA 버튼 모양'
          : '이미지: 제품 단독컷 1, 사용 과정 3, 텍스처 클로즈업 1 (총 5장)',
      `제작 연결: ${format === 'reels' ? 'CapCut 9:16 프로젝트' : 'Figma 템플릿 ' + FORMAT[format].spec}`
    ];

    const tags = Array.from(new Set([...(topic.tags || []), brand.name, format === 'reels' ? '릴스' : '뷰티스타그램', '스킨케어']))
      .map(t => '#' + String(t).replace(/\s+/g, ''));

    const dont = String(brand.dontWords || '').split(/[,\s]+/).filter(Boolean);
    const allText = [hook, caption, ...structure.map(s => s.text)].join(' ');
    const hits = dont.filter(w => allText.includes(w));

    const reqNote = request && request.trim() ? `요청 반영: “${request.trim()}”` : '';

    return {
      title, hook, caption, structure, direction, hashtags: tags,
      product: p.name,
      checks: [
        `브랜드 말투 반영: ${tone.join(' · ') || '기본'}`,
        `타깃: ${who} · ${pain}`,
        hits.length ? `⚠ 금지 표현 발견: ${hits.join(', ')}` : `금지 표현(${dont.join(', ') || '없음'}) 미사용 ✓`,
        reqNote
      ].filter(Boolean),
      source: source ? `${source.title}` : '',
      goal: goalKey,
      model: '예시 AI (목업)',
      variant: v
    };
  }

  async function generatePlan(input) {
    if (AI_ENDPOINT) {
      const res = await fetch(AI_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
      if (!res.ok) throw new Error('AI 서버 응답 오류');
      return res.json();
    }
    await new Promise(r => setTimeout(r, 1100 + Math.random() * 600)); // '생각하는 중' 연출
    return core(input);
  }

  window.AI = { FORMAT, GOALS, generatePlan, generateSync: core, isMock: !AI_ENDPOINT };
})();
