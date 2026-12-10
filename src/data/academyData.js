// 블록 타이쿤 가게 배경. 코인으로 사지 않고 '내 성 짓기' 단계를 완성할 때마다 한 단계씩 바뀌어요.
export const SHOP_LEVELS = [
  {
    level: 1,
    name: '우드 공방',
    shortName: 'Lv.1 우드 공방',
    unlockText: '처음 가게',
    bgAsset: 'backgrounds/shop_lv1.jpg',
    accent: '#f59e0b',
    badgeClass: 'from-amber-400 to-orange-400 border-slate-900 text-slate-950',
  },
  {
    level: 2,
    name: '네온 사이버 샵',
    shortName: 'Lv.2 네온 사이버 샵',
    unlockText: '나무 요새를 완성하면 네온 가게로 변신',
    bgAsset: 'backgrounds/shop_lv2.png',
    accent: '#22d3ee',
    badgeClass: 'from-cyan-400 to-sky-400 border-slate-900 text-slate-950',
  },
  {
    level: 3,
    name: '히어로 VIP 라운지',
    shortName: 'Lv.3 히어로 VIP 라운지',
    unlockText: '돌 성을 완성하면 황금빛 라운지로 변신',
    bgAsset: 'backgrounds/shop_lv3.png',
    accent: '#a78bfa',
    badgeClass: 'from-violet-400 to-indigo-400 border-slate-900 text-white',
  },
  {
    level: 4,
    name: '우주 사령부 백화점',
    shortName: 'Lv.4 우주 사령부 백화점',
    unlockText: '큰 왕성을 완성하면 우주 백화점으로 변신',
    bgAsset: 'backgrounds/shop_lv4.png',
    accent: '#fbbf24',
    badgeClass: 'from-yellow-300 to-amber-400 border-slate-900 text-slate-950',
  },
];

// 기본 5명은 처음부터 함께하고 인트로에 나와요. 특수 3명(isVip)은 '내 성 짓기'에서
// 성 단계(castleEra)를 완성하면 찾아와요: 1 나무 요새, 2 돌 성, 3 큰 왕성.
export const CHARACTERS = [
  {
    id: 'hana',
    name: '하나',
    title: '깔깔 웃음 대장',
    isVip: false,
    accentColor: '#f472b6',
    assetBase: 'characters/hana',
    description: '웃음소리가 너무 커서 교실 창문이 덜컹! 동그란 안경에 땋은 머리를 한 2학년 친구',
  },
  {
    id: 'jiho',
    name: '지호',
    title: '장난꾸러기',
    isVip: false,
    accentColor: '#34d399',
    assetBase: 'characters/jiho',
    description: '앞니 빠진 개구쟁이! 코에는 반창고, 머리 한 가닥은 늘 안테나처럼 쭝긋 서 있어요',
  },
  {
    id: 'teacher',
    name: '별님 선생님',
    title: '칭찬 선생님',
    isVip: false,
    accentColor: '#a78bfa',
    assetBase: 'characters/teacher',
    description: '칭찬 별 스티커를 자기 이마에도 붙이고 다니는 선생님. 지시봉 끝에서 별이 반짝!',
  },
  {
    id: 'minhyuk',
    name: '민혁 아저씨',
    title: '폼생폼사 아저씨',
    isVip: false,
    accentColor: '#38bdf8',
    assetBase: 'characters/minhyuk',
    description: '배는 볼록, 콧수염은 쫑긋! 멋진 선글라스가 자꾸 콧등으로 흘러내려요',
  },
  {
    id: 'auntie',
    name: '순자 아줌마',
    title: '시장 왕언니',
    isVip: false,
    accentColor: '#fb923c',
    assetBase: 'characters/auntie',
    description: '뽀글뽀글 파마머리! 장바구니 밖으로 대파가 삐죽 나온 손 큰 아줌마',
  },
  {
    id: 'dad',
    name: '근육 아빠',
    title: '특수 · 힘센 아빠',
    isVip: true,
    castleEra: 1,
    accentColor: '#ef4444',
    assetBase: 'characters/dad',
    description: '팔뚝 알통이 수박만 해요! 장바구니 열 개도 새끼손가락으로 번쩍',
  },
  {
    id: 'mom',
    name: '반짝 엄마',
    title: '특수 · 예쁜 엄마',
    isVip: true,
    castleEra: 2,
    accentColor: '#ec4899',
    assetBase: 'characters/mom',
    description: '긴 웨이브 머리에 꽃핀을 꽂은 예쁜 엄마. 윙크하면 하트가 뿅!',
  },
  {
    id: 'spider',
    name: '스파이더맨',
    title: '특수 · 거미줄 히어로',
    isVip: true,
    castleEra: 3,
    accentColor: '#e11d48',
    assetBase: 'characters/spider',
    description: '거미줄 타고 휘익! 착지하다 거미줄이 발에 엉켜도 포즈만은 멋지게',
  },
];

export const MAP_NODE_COORDS = [
  { x: 11, y: 66 },
  { x: 26, y: 34 },
  { x: 43, y: 68 },
  { x: 59, y: 32 },
  { x: 75, y: 65 },
  { x: 89, y: 35 },
];

/**
 * Worlds follow the 2022 revised curriculum for 2nd grade (2027):
 * - 수학 월드: the whole 2nd-grade math course, 1학기 6 + 2학기 6 units split into 21
 *   stages (one per topic; a few built games stay as 도전 stages inside their unit).
 * - 자연 · 나 · 마을 · 세계 월드: the four 2nd-grade 통합교과 books.
 *   자연 월드 also previews 3~4th-grade science (magnets, floating) through play.
 * - 한국 역사 월드: bonus story world (not part of the 2nd-grade curriculum).
 *
 * Stage ids are saved in progress (clearedStages), so built stages keep their ids
 * even when they move. `code` is filled in below from the world number and order.
 * `unit` names the textbook unit the stage covers. A world with more than 6 stages
 * is split into map pages: `mapPages` [[label, count], ...] or 6 at a time.
 */
export const WORLDS = [
  {
    id: 'math',
    number: 1,
    title: '수학 월드',
    tagline: '2학년 수학 1·2학기 전 과정 대모험!',
    iconAsset: 'worlds/icon_math.jpg',
    mapAsset: 'worlds/map_math.jpg',
    cardBg: 'bg-gradient-to-b from-[#FF4642] via-[#E52521] to-[#C81915]',
    cardAccent: 'bg-[#FF7370]',
    cardShadow: 'shadow-[0_8px_0_#881313,0_16px_28px_rgba(15,23,42,0.3)]',
    badgeBg: 'bg-[#FBD000] text-slate-950',
    mapSky: 'from-[#38A3FF] via-[#7DD3FC] to-[#BAE6FD]',
    hillBack: '#4ADE80',
    hillFront: '#16A34A',
    groundTop: '#22C55E',
    groundBottom: '#B45309',
    nodeColor: '#E52521',
    mapPages: [['1학기 ①', 5], ['1학기 ②', 6], ['2학기 ①', 4], ['2학기 ②', 6]],
    stages: [
      // ---- 1학기 ① · 1학기 1~2단원: 세 자리 수 · 도형 ----
      {
        id: 'math-13',
        unit: '1학기 1단원 · 세 자리 수',
        title: '백 블록 공장',
        subtitle: '백·몇백 · 세 자리 수 만들기 · 읽고 쓰기',
        description: '100·10·1 블록을 모아 주문받은 세 자리 수를 만들고 읽고 써요!',
        playable: true,
        gameId: 'hundred-truck',
      },
      {
        id: 'math-14',
        unit: '1학기 1단원 · 세 자리 수',
        title: '뛰어 세기 레이스',
        subtitle: '뛰어 세기 · 크기 비교',
        description: '1·10·100씩 뛰어 세고 더 큰 수를 골라 결승선까지 달려요!',
        playable: true,
        gameId: 'frog-hop',
      },
      {
        id: 'math-1',
        unit: '1학기 1단원 · 세 자리 수 (도전: 3학년 세 자리 뺄셈 미리보기)',
        title: '블록 타이쿤',
        subtitle: '100·10·1 자릿값과 받아내림',
        description: '100 · 10 · 1 블록을 쪼개며 세 자리 수와 받아내림의 원리를 익혀요!',
        playable: true,
        gameId: 'block-tycoon',
      },
      {
        id: 'math-5',
        unit: '1학기 2단원 · 여러 가지 도형',
        title: '도형 설계사',
        subtitle: '원·삼각형·사각형·오각형·육각형',
        description: '도형을 찾고 꼭짓점과 변을 세고, 칠교판 조각을 살펴봐요!',
        playable: true,
        gameId: 'shape-hunt',
      },
      {
        id: 'math-15',
        unit: '1학기 2단원 · 여러 가지 도형',
        title: '쌓기나무 건축가',
        subtitle: '설명대로 쌓기 · 층과 위치',
        description: '"1층에 3개, 가운데 위에 1개" 설명대로 쌓은 모양을 찾아요!',
        playable: true,
        gameId: 'cube-crane',
      },
      // ---- 1학기 ② · 1학기 3~6단원: 덧셈과 뺄셈 · 길이 · 분류 · 곱셈 ----
      {
        id: 'math-16',
        unit: '1학기 3단원 · 덧셈과 뺄셈',
        title: '받아올림 덧셈 공장',
        subtitle: '두 자리 수 덧셈 · 받아올림 · 여러 방법',
        description: '일의 자리가 10을 넘으면 받아올려요! 블록과 세로셈으로 덧셈을 정복해요.',
        playable: true,
        gameId: 'balloon-pairs',
      },
      {
        id: 'math-17',
        unit: '1학기 3단원 · 덧셈과 뺄셈',
        title: '□ 탐정 사무소',
        subtitle: '받아내림 뺄셈 · 덧셈과 뺄셈의 관계 · □ 구하기 · 세 수',
        description: '받아내림 뺄셈을 하고, 덧셈과 뺄셈의 관계로 □ 속 숨은 수를 찾아요!',
        playable: true,
        gameId: 'unknown-chase',
      },
      {
        id: 'math-2',
        unit: '1학기 3단원 · 덧셈과 뺄셈 (도전: 세 자리 세로셈)',
        title: '세로셈 마스터',
        subtitle: '받아올림·받아내림 세로셈',
        description: '블록 없이 직접 필산·암산으로 받아내림 뺄셈을 정복해요!',
        playable: true,
        gameId: 'subtraction-master',
      },
      {
        id: 'math-7',
        unit: '1학기 4단원 · 길이 재기 (cm)',
        title: '자로 재는 히어로 공방',
        subtitle: '1cm · 자로 재기 · 어림하기',
        description: '자를 대고 히어로 장비의 길이를 재고, 약 몇 cm인지 어림해요!',
        playable: true,
        gameId: 'stretch-worm',
      },
      {
        id: 'math-8',
        unit: '1학기 5단원 · 분류하기',
        title: '장난감 정리 대작전',
        subtitle: '기준 정해 분류하고 세기',
        description: '색깔·모양·쓰임 기준을 골라 장난감을 나누고 개수를 세어요!',
        playable: true,
        gameId: 'sort-belt',
      },
      {
        id: 'math-18',
        unit: '1학기 6단원 · 곱셈',
        title: '묶어 세기 사탕 가게',
        subtitle: '묶어 세기 · 몇의 몇 배 · 곱셈식',
        description: '사탕을 몇 개씩 묶어 세고 "몇의 몇 배"를 곱셈식으로 써요!',
        playable: true,
        gameId: 'candy-pack',
      },
      // ---- 2학기 ① · 2학기 1~3단원: 네 자리 수 · 곱셈구구 · 길이(m) ----
      {
        id: 'math-9',
        unit: '2학기 1단원 · 네 자리 수',
        title: '천 블록 은행',
        subtitle: '천 · 몇천 · 자릿값 · 크기 비교',
        description: '1000 블록을 쌓아 네 자리 수를 만들고 금고 비밀번호를 풀어요!',
        playable: true,
        gameId: 'bank-teller',
      },
      {
        id: 'math-10',
        unit: '2학기 2단원 · 곱셈구구',
        title: '구구단 히어로 리그',
        subtitle: '2~9단 · 1단과 0의 곱 · 곱셈표',
        description: '구구단 배틀에서 이기고 곱셈표의 빈칸을 채워 리그 챔피언이 돼요!',
        playable: true,
        gameId: 'times-shooter',
      },
      {
        id: 'math-3',
        unit: '2학기 2단원 · 곱셈구구 (도전: 6~9단)',
        title: '우주선 연료 채우기',
        subtitle: '6~9단 · 빈칸 곱셈',
        description: '6·7·8·9단 곱셈구구로 연료 탱크를 채우고 로켓을 발사해요!',
        playable: true,
        gameId: 'rocket-fuel',
      },
      {
        id: 'math-11',
        unit: '2학기 3단원 · 길이 재기 (m)',
        title: '줄자 점프 대회',
        subtitle: '몇 m 몇 cm · 길이의 합과 차',
        description: '멀리뛰기 기록을 m와 cm로 재고 누가 얼마나 더 멀리 뛰었는지 비교해요!',
        playable: true,
        gameId: 'long-jump',
      },
      // ---- 2학기 ② · 2학기 4~6단원: 시각과 시간 · 표와 그래프 · 규칙 ----
      {
        id: 'math-19',
        unit: '2학기 4단원 · 시각과 시간',
        title: '시계탑 수리공',
        subtitle: '몇 시 몇 분 · 몇 분 전 · 1시간=60분 · 걸린 시간',
        description: '시계탑 바늘을 돌려 시각을 맞추고 걸린 시간을 구해요!',
        playable: true,
        gameId: 'stop-clock',
      },
      {
        id: 'math-20',
        unit: '2학기 4단원 · 시각과 시간',
        title: '달력 탐험대',
        subtitle: '오전·오후 · 하루 24시간 · 1주일 · 1년 12개월',
        description: '하루를 오전·오후로 나누고 달력에서 날짜와 요일을 찾아요!',
        playable: true,
        gameId: 'calendar-hunt',
      },
      {
        id: 'math-4',
        unit: '2학기 4단원 · 시각과 시간',
        title: '기차역 시계 & 길이',
        subtitle: '1분 단위 시각 · cm와 m',
        description: '시계를 맞추고 cm·m 다리를 이어 기차를 출발시켜요!',
        playable: true,
        gameId: 'train-station',
      },
      {
        id: 'math-21',
        unit: '2학기 5단원 · 표와 그래프',
        title: '○ 그래프 화가',
        subtitle: '표로 정리하기 · ○ 그래프 그리기',
        description: '친구들의 대답을 표로 세고 칸에 ○를 그려 직접 그래프를 완성해요!',
        playable: true,
        gameId: 'vote-count',
      },
      {
        id: 'math-12',
        unit: '2학기 5단원 · 표와 그래프',
        title: '히어로 인기투표',
        subtitle: '표로 정리하고 그래프 그리기',
        description: '친구들의 투표를 표로 세고 ○ 그래프로 나타내 1등 히어로를 뽑아요!',
        playable: true,
        gameId: 'vote-show',
      },
      {
        id: 'math-6',
        unit: '2학기 6단원 · 규칙 찾기',
        title: '규칙 탐정 보스 성',
        subtitle: '무늬·쌓은 모양·덧셈표·곱셈표 규칙',
        description: '숨은 규칙 암호를 풀고 수학 월드 보스를 깨워요!',
        playable: true,
        gameId: 'pattern-boss',
        isBoss: true,
      },
    ],
  },
  {
    // id stays 'science' so saved progress for the magnet games is kept.
    id: 'science',
    number: 2,
    title: '자연 월드',
    tagline: '동식물과 자연 속 과학 탐험!',
    iconAsset: 'worlds/icon_science.jpg',
    mapAsset: 'worlds/map_science.jpg',
    cardBg: 'bg-gradient-to-b from-[#34D058] via-[#22B14C] to-[#15803D]',
    cardAccent: 'bg-[#6EE7B7]',
    cardShadow: 'shadow-[0_8px_0_#14532D,0_16px_28px_rgba(15,23,42,0.3)]',
    badgeBg: 'bg-[#FBD000] text-slate-950',
    mapSky: 'from-[#0EA5E9] via-[#67E8F9] to-[#CCFBF1]',
    hillBack: '#34D399',
    hillFront: '#059669',
    groundTop: '#10B981',
    groundBottom: '#92400E',
    nodeColor: '#22B14C',
    mapPages: [['본편', 6], ['🎮 보너스', 2]],
    stages: [
      {
        id: 'science-1',
        unit: '과학 미리보기 · 자석 (4학년)',
        title: '자석 보물 낚시',
        subtitle: '자석에 붙는 물체 찾기',
        description: '자석으로 철로 된 보물만 쏙쏙 건져 올려요!',
        playable: true,
        gameId: 'magnet-fishing',
      },
      {
        id: 'science-2',
        unit: '과학 미리보기 · 자석 (4학년)',
        title: '자석 밀당 레이스',
        subtitle: 'N극과 S극의 힘',
        description: '같은 극은 밀고 다른 극은 당기는 힘으로 달려요!',
        playable: true,
        gameId: 'magnet-race',
      },
      {
        id: 'science-4',
        unit: '통합 「자연」 · 식물 기르기',
        title: '미니 정원 타임랩스',
        subtitle: '씨앗 심고 싹 키우기',
        description: '씨앗을 심고 햇빛과 물을 주어 싹 → 꽃 → 열매까지 키워요!',
        playable: true,
        gameId: 'garden-grow',
      },
      {
        id: 'science-5',
        unit: '통합 「자연」 · 동물과 함께',
        title: '동물 친구 탐구소',
        subtitle: '동물의 생김새와 움직임 · 반려동물 안전',
        description: '땅·물·하늘 동물의 움직임을 비교하고 반려동물과 안전하게 지내는 법을 배워요!',
        playable: true,
        gameId: 'animal-safari',
      },
      {
        id: 'science-3',
        unit: '과학 미리보기 · 물체와 물질 (3학년)',
        title: '풍덩! 부력 실험실',
        subtitle: '물에 뜨고 가라앉는 물체',
        description: '어떤 물체가 물에 뜰지 예측하고 실험해 보아요!',
        playable: true,
        gameId: 'float-lab',
      },
      {
        id: 'science-6',
        unit: '통합 「자연」 · 사계절과 자연 안전',
        title: '자연 탐구 보스 성',
        subtitle: '사계절 · 물의 변신 · 야외 안전',
        description: '사계절 변화, 얼음·물·수증기, 야외·미세먼지 안전 퀴즈로 자연 성을 정복해요!',
        playable: true,
        gameId: 'season-boss',
        isBoss: true,
      },
      {
        id: 'science-b1',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '사계절 바구니',
        subtitle: '계절 물건 받기',
        description: '떨어지는 물건 중 지금 계절에 맞는 것만 바구니로 받아요!',
        playable: true,
        gameId: 'season-basket',
        isBonus: true,
      },
      {
        id: 'science-b2',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '동물 집 찾아주기',
        subtitle: '땅·물·하늘 동물 나누기',
        description: '내려오는 동물 카드를 끌어서 사는 곳으로 보내요!',
        playable: true,
        gameId: 'animal-home',
        isBonus: true,
      },
    ],
  },
  {
    id: 'me',
    number: 3,
    title: '나 월드',
    tagline: '내 몸·마음·꿈 탐험!',
    iconAsset: 'worlds/icon_me.jpg',
    iconEmoji: '🧒',
    mapAsset: 'worlds/map_me.jpg',
    cardBg: 'bg-gradient-to-b from-[#F472B6] via-[#EC4899] to-[#DB2777]',
    cardAccent: 'bg-[#FBCFE8]',
    cardShadow: 'shadow-[0_8px_0_#831843,0_16px_28px_rgba(15,23,42,0.3)]',
    badgeBg: 'bg-[#FBD000] text-slate-950',
    mapSky: 'from-[#F9A8D4] via-[#FBCFE8] to-[#FDF2F8]',
    hillBack: '#F9A8D4',
    hillFront: '#EC4899',
    groundTop: '#22C55E',
    groundBottom: '#9D174D',
    nodeColor: '#EC4899',
    mapPages: [['본편', 6], ['🎮 보너스', 2]],
    stages: [
      {
        id: 'me-1',
        unit: '통합 「나」 · 몸의 기관',
        title: '내 몸 탐험대',
        subtitle: '몸의 기관과 하는 일',
        description: '엑스레이 카메라로 심장·폐·위·뼈를 찾고 하는 일을 알아봐요!',
        playable: true,
        gameId: 'xray-body',
      },
      {
        id: 'me-2',
        unit: '통합 「나」 · 나의 감정',
        title: '마음 날씨 방송국',
        subtitle: '기쁨·슬픔·화남·걱정 알기',
        description: '표정을 보고 마음 날씨를 맞히고, 내 마음을 말로 표현해요!',
        playable: true,
        gameId: 'mood-weather',
      },
      {
        id: 'me-3',
        unit: '통합 「나」 · 건강한 습관',
        title: '건강 습관 히어로',
        subtitle: '손 씻기 · 양치 · 골고루 먹기',
        description: '하루 일과 속 건강 습관을 골라 히어로 에너지를 가득 채워요!',
        playable: true,
        gameId: 'habit-day',
      },
      {
        id: 'me-4',
        unit: '통합 「나」 · 나의 성장',
        title: '쑥쑥 성장 앨범',
        subtitle: '아기부터 지금까지',
        description: '자라 온 모습을 순서대로 맞추고 앞으로 할 수 있는 일을 상상해요!',
        playable: true,
        gameId: 'growth-album',
      },
      {
        id: 'me-5',
        unit: '통합 「나」 · 내 몸 지키기',
        title: '내 몸 지킴이',
        subtitle: '싫어요! 말하기 · 괴롭힘 알기',
        description: '내 몸을 지키는 약속과 괴롭힘에 "싫어요!"라고 말하는 법을 연습해요!',
        playable: true,
        gameId: 'safe-me',
      },
      {
        id: 'me-6',
        unit: '통합 「나」 · 소중한 나',
        title: '자랑스러운 나 보스 성',
        subtitle: '내가 잘하는 것 · 나의 꿈',
        description: '좋았던 경험과 잘하는 것을 모아 나만의 히어로 카드를 완성해요!',
        playable: true,
        gameId: 'me-boss',
        isBoss: true,
      },
      {
        id: 'me-b1',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '튼튼 바구니',
        subtitle: '몸에 좋은 것 받기',
        description: '몸에 좋은 음식·깨끗한 습관·안전 장비만 받아요!',
        playable: true,
        gameId: 'healthy-catch',
        isBonus: true,
      },
      {
        id: 'me-b2',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '몸 짝꿍 카드',
        subtitle: '몸 부분과 하는 일',
        description: '카드를 뒤집어 몸 부분과 하는 일을 짝지어요!',
        playable: true,
        gameId: 'body-pairs',
        isBonus: true,
      },
    ],
  },
  {
    id: 'town',
    number: 4,
    title: '마을 월드',
    tagline: '우리 마을 사람들과 안전 탐험!',
    iconAsset: 'worlds/icon_town.jpg',
    iconEmoji: '🏘️',
    mapAsset: 'worlds/map_town.jpg',
    cardBg: 'bg-gradient-to-b from-[#A78BFA] via-[#8B5CF6] to-[#7C3AED]',
    cardAccent: 'bg-[#DDD6FE]',
    cardShadow: 'shadow-[0_8px_0_#4C1D95,0_16px_28px_rgba(15,23,42,0.3)]',
    badgeBg: 'bg-[#FBD000] text-slate-950',
    mapSky: 'from-[#818CF8] via-[#C4B5FD] to-[#EDE9FE]',
    hillBack: '#A3E635',
    hillFront: '#65A30D',
    groundTop: '#84CC16',
    groundBottom: '#78350F',
    nodeColor: '#8B5CF6',
    mapPages: [['본편', 6], ['🎮 보너스', 2]],
    stages: [
      {
        id: 'town-1',
        unit: '통합 「마을」 · 마을 관찰',
        title: '우리 마을 지도 만들기',
        subtitle: '마을 시설과 지도',
        description: '학교·병원·소방서·시장을 지도에 놓아 우리 마을을 완성해요!',
        playable: true,
        gameId: 'town-map',
      },
      {
        id: 'town-2',
        unit: '통합 「마을」 · 마을 사람들의 일',
        title: '마을 직업 체험관',
        subtitle: '여러 가지 직업과 하는 일',
        description: '소방관·의사·제빵사·택배 기사가 되어 마을의 하루를 도와요!',
        playable: true,
        gameId: 'job-day',
      },
      {
        id: 'town-3',
        unit: '통합 「마을」 · 더 좋은 마을',
        title: '마을 고민 해결단',
        subtitle: '마을에 필요한 것 찾기',
        description: '마을에 부족한 것을 찾아 쉼터·꽃길·놀이터로 더 좋은 마을을 만들어요!',
        playable: true,
        gameId: 'town-fixer',
      },
      {
        id: 'town-4',
        unit: '통합 「마을」 · 교통안전',
        title: '신호등 안전 학교',
        subtitle: '신호등 · 횡단보도 · 차 조심',
        description: '신호를 지키고 좌우를 살피며 안전하게 길을 건너요!',
        playable: true,
        gameId: 'crosswalk',
      },
      {
        id: 'town-5',
        unit: '통합 「마을」 · 시설 안전',
        title: '마을 시설 안전 탐험',
        subtitle: '놀이터 · 도서관 · 엘리베이터',
        description: '마을 시설을 안전하게 쓰는 방법을 골라 친구들을 지켜요!',
        playable: true,
        gameId: 'facility-tour',
      },
      {
        id: 'town-6',
        unit: '통합 「마을」 · 길을 잃었을 때',
        title: '길 잃은 친구 구출 보스 성',
        subtitle: '멈추기 · 도움 요청하기',
        description: '길을 잃었을 때 할 일을 기억하고 친구를 집까지 데려다줘요!',
        playable: true,
        gameId: 'lost-boss',
        isBoss: true,
      },
      {
        id: 'town-b1',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '분리배출 대작전',
        subtitle: '종이·플라스틱·캔·유리',
        description: '쓰레기 카드를 끌어서 알맞은 분리배출 통에 넣어요!',
        playable: true,
        gameId: 'recycle-sort',
        isBonus: true,
      },
      {
        id: 'town-b2',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '마을 일꾼 달리기',
        subtitle: '도와주는 사람 찾기',
        description: '도움이 필요한 일을 보고 알맞은 사람의 문으로 달려요!',
        playable: true,
        gameId: 'helper-runner',
        isBonus: true,
      },
    ],
  },
  {
    id: 'world',
    number: 5,
    title: '세계 월드',
    tagline: '세계 여러 나라 문화 여행!',
    iconAsset: 'worlds/icon_world_history.jpg',
    mapAsset: 'worlds/map_world_history.jpg',
    cardBg: 'bg-gradient-to-b from-[#38BDF8] via-[#049CD8] to-[#0284C7]',
    cardAccent: 'bg-[#7DD3FC]',
    cardShadow: 'shadow-[0_8px_0_#075985,0_16px_28px_rgba(15,23,42,0.3)]',
    badgeBg: 'bg-[#FBD000] text-slate-950',
    mapSky: 'from-[#2563EB] via-[#60A5FA] to-[#DBEAFE]',
    hillBack: '#38BDF8',
    hillFront: '#0284C7',
    groundTop: '#22C55E',
    groundBottom: '#78350F',
    nodeColor: '#0284C7',
    mapPages: [['본편', 6], ['🎮 보너스', 2]],
    stages: [
      {
        id: 'world-1',
        unit: '통합 「세계」 · 가고 싶은 나라',
        title: '가고 싶은 나라 여행',
        subtitle: '지구본과 국기',
        description: '비행기를 타고 나라마다 내려 국기를 알아맞히고 여권에 도장을 모아요!',
        playable: true,
        gameId: 'passport-trip',
      },
      {
        id: 'world-2',
        unit: '통합 「세계」 · 여러 나라의 문화',
        title: '세계 인사 대회',
        subtitle: '여러 나라의 인사말',
        description: '"헬로!", "니하오!", "봉주르!" 세계 친구들과 인사를 나눠요!',
        playable: true,
        gameId: 'hello-relay',
      },
      {
        id: 'world-3',
        unit: '통합 「세계」 · 여러 나라의 문화',
        title: '세계 음식 요리사',
        subtitle: '나라별 음식과 옷',
        description: '주방에서 나온 음식을 알맞은 나라 부스로 가져가고, 전통 옷과 명절 음식도 알아봐요!',
        playable: true,
        gameId: 'food-festival',
      },
      {
        id: 'world-4',
        unit: '통합 「세계」 · 세계의 자연',
        title: '세계 자연 탐험',
        subtitle: '사막 · 정글 · 극지',
        description: '구조 헬리콥터로 동물을 사막·열대 우림·북극·남극의 집에 데려다줘요!',
        playable: true,
        gameId: 'climate-trek',
      },
      {
        id: 'world-5',
        unit: '통합 「세계」 · 세계의 보물',
        title: '세계 보물 건축가',
        subtitle: '피라미드 · 만리장성 · 에펠탑',
        description: '모래 속에 묻힌 세계의 보물을 파내고 피라미드를 쌓아 전시실을 채워요!',
        playable: true,
        gameId: 'treasure-dig',
      },
      {
        id: 'world-6',
        unit: '통합 「세계」 · 세계의 안전',
        title: '지구 지킴이 보스 성',
        subtitle: '감염병 · 자연재해 안전',
        description: '재난 폭풍 거인을 안전 수칙과 세계 여행 지식으로 물리치고 지구를 지켜요!',
        playable: true,
        gameId: 'earth-boss',
        isBoss: true,
      },
      {
        id: 'world-b1',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '세계 짝꿍 카드',
        subtitle: '유명한 것과 나라',
        description: '카드를 뒤집어 유명한 건물·음식과 나라를 짝지어요!',
        playable: true,
        gameId: 'wonder-pairs',
        isBonus: true,
      },
      {
        id: 'world-b2',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '세계 여행 달리기',
        subtitle: '인사말 · 더운 곳 추운 곳',
        description: '세계 인사말과 생활 모습을 보고 정답 문으로 달려요!',
        playable: true,
        gameId: 'travel-runner',
        isBonus: true,
      },
    ],
  },
  {
    id: 'korean-history',
    number: 6,
    title: '한국 역사 월드',
    tagline: '보너스! 우리나라 위인 이야기',
    iconAsset: 'worlds/icon_korean_history.jpg',
    mapAsset: 'worlds/map_korean_history.jpg',
    cardBg: 'bg-gradient-to-b from-[#FBBF24] via-[#F59E0B] to-[#D97706]',
    cardAccent: 'bg-[#FDE68A]',
    cardShadow: 'shadow-[0_8px_0_#92400E,0_16px_28px_rgba(15,23,42,0.3)]',
    badgeBg: 'bg-white text-slate-950',
    mapSky: 'from-[#38BDF8] via-[#BAE6FD] to-[#FEF3C7]',
    hillBack: '#84CC16',
    hillFront: '#4D7C0F',
    groundTop: '#65A30D',
    groundBottom: '#9A3412',
    nodeColor: '#D97706',
    mapPages: [['본편', 6], ['🎮 보너스', 2]],
    stages: [
      {
        id: 'kr-1',
        unit: '보너스 · 역사 이야기',
        title: '고조선과 단군 마을',
        subtitle: '우리나라 첫 나라 이야기',
        description: '곰이 100일을 참고 사람이 되도록 돕고, 단군 이야기를 순서대로 들려줘요!',
        playable: true,
        gameId: 'dangun-cave',
      },
      {
        id: 'kr-2',
        unit: '보너스 · 역사 이야기',
        title: '삼국 시대 영웅들',
        subtitle: '고구려 · 백제 · 신라',
        description: '영웅과 보물 카드를 고구려·백제·신라로 보내고, 주몽처럼 활을 쏘아요!',
        playable: true,
        gameId: 'three-kingdoms',
      },
      {
        id: 'kr-3',
        unit: '보너스 · 역사 이야기',
        title: '고려의 빛나는 보물',
        subtitle: '고려청자와 팔만대장경',
        description: '금속 활자로 책을 찍고, 상감 청자를 빚어 고려의 보물을 만들어요!',
        playable: true,
        gameId: 'goryeo-workshop',
      },
      {
        id: 'kr-4',
        unit: '보너스 · 역사 이야기',
        title: '세종대왕 한글 연구소',
        subtitle: '훈민정음과 측우기',
        description: '자음과 모음을 모아 글자를 만들고, 측우기와 해시계를 써 봐요!',
        playable: true,
        gameId: 'hangul-lab',
      },
      {
        id: 'kr-5',
        unit: '보너스 · 역사 이야기',
        title: '이순신과 거북선 출동',
        subtitle: '한산도 대첩 영웅',
        description: '몰려오는 적의 배를 거북선 대포로 막고, 학익진을 펼쳐요!',
        playable: true,
        gameId: 'turtle-ship',
      },
      {
        id: 'kr-6',
        unit: '보너스 · 역사 이야기',
        title: '대한민국 보스 성',
        subtitle: '근대사·태극기 타임머신',
        description: '망각 대마왕에게서 태극기와 국경일, 우리 역사를 되찾아요!',
        playable: true,
        gameId: 'korea-boss',
        isBoss: true,
      },
      {
        id: 'kr-b1',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '역사 인물 짝꿍',
        subtitle: '인물과 한 일',
        description: '카드를 뒤집어 역사 인물과 그 사람이 한 일을 짝지어요!',
        playable: true,
        gameId: 'hero-pairs',
        isBonus: true,
      },
      {
        id: 'kr-b2',
        unit: '🎮 보너스 액션 게임 · 언제든 열려 있어요',
        title: '시간 여행 달리기',
        subtitle: '보물과 나라',
        description: '역사 보물이 나온 나라의 문으로 달려요!',
        playable: true,
        gameId: 'time-runner',
        isBonus: true,
      },
    ],
  },
];

// Stage codes ("1-1" ... "1-21") come from the world number and the stage order.
WORLDS.forEach((world) => {
  world.stages.forEach((stage, idx) => {
    stage.code = `${world.number}-${idx + 1}`;
  });
});

/** The map code ("1-3") of a stage id, for games that show their own stage number. */
export function stageCode(stageId) {
  for (const w of WORLDS) {
    const st = w.stages.find((x) => x.id === stageId);
    if (st) return st.code;
  }
  return '';
}

export const MAP_PAGE_SIZE = 6;

/** Map pages of a world: [{ label, start, count }], at most 6 stages each. */
export function getMapPages(world) {
  if (world.mapPages) {
    let start = 0;
    return world.mapPages.map(([label, count]) => {
      const page = { label, start, count };
      start += count;
      return page;
    });
  }
  const pages = [];
  for (let start = 0; start < world.stages.length; start += MAP_PAGE_SIZE) {
    pages.push({
      label: world.pageLabels?.[pages.length] || `${pages.length + 1}`,
      start,
      count: Math.min(MAP_PAGE_SIZE, world.stages.length - start),
    });
  }
  return pages;
}

/**
 * Bonus stages (isBonus) are always open. A stage under construction never blocks the road: once the stage before it is
 * open, the next stage opens too, so built games later in the world stay reachable.
 */
export function isStageUnlocked(world, idx, clearedStages) {
  if (idx <= 0) return true;
  // 🎮 보너스 action games are open from the start.
  if (world.stages[idx].isBonus) return true;
  // A stage that was already cleared always stays open.
  if (clearedStages[world.stages[idx].id]) return true;
  const prev = world.stages[idx - 1];
  if (clearedStages[prev.id]) return true;
  return !prev.playable && isStageUnlocked(world, idx - 1, clearedStages);
}

export const DEFAULT_DAILY_MISSIONS = [
  {
    // Progress comes from addReward(), which every mini-game calls on each success.
    id: 'serve-5',
    title: '아무 게임에서 5번 성공하기',
    emoji: '🎯',
    target: 5,
    progress: 0,
    rewardCoins: 40,
    rewardStars: 2,
    claimed: false,
  },
  {
    id: 'combo-3',
    title: '실수 없이 3번 연속 성공',
    emoji: '🔥',
    target: 3,
    progress: 0,
    rewardCoins: 30,
    rewardStars: 2,
    claimed: false,
  },
];

export function getWorldById(worldId) {
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
