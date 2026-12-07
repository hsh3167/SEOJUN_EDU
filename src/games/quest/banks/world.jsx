import QuestGame from '../QuestGame';
import { choice, fromPool, josa, multi, order, pickOne, sample, sort } from '../q';
import { BigEmoji, Flag, FLAG_COUNTRY, Landmark, LANDMARK_INFO } from '../visuals';

const FLAG_CODES = Object.keys(FLAG_COUNTRY);

/* ---------- 통합 「세계」 · 가고 싶은 나라 ---------- */
const flagName = () => {
  const [code, ...others] = sample(FLAG_CODES, 4);
  return choice('이 국기는 어느 나라의 국기일까요?', FLAG_COUNTRY[code], others.map((c) => FLAG_COUNTRY[c]), {
    visual: <Flag code={code} />,
    hint: '국기의 색깔과 무늬를 잘 살펴봐요.',
    explain: `${FLAG_COUNTRY[code]}의 국기예요.`,
  });
};

const flagFind = () => {
  const [code, ...others] = sample(FLAG_CODES, 4);
  return choice(
    `${FLAG_COUNTRY[code]}의 국기를 찾아 눌러요!`,
    { label: '', visual: <Flag code={code} size="sm" /> },
    others.map((c) => ({ label: '', visual: <Flag code={c} size="sm" /> })),
    { explain: `${FLAG_COUNTRY[code]}의 국기를 찾았어요!` },
  );
};

const travel = [
  flagName,
  flagFind,
  flagName,
  flagFind,
  choice('태극기 가운데의 빨강·파랑 동그라미 무늬를 무엇이라고 할까요?', '☯️ 태극 문양', ['⭐ 별 무늬', '🍁 단풍잎'], {
    visual: <Flag code="kr" />,
    explain: '가운데는 태극 문양, 네 귀퉁이에는 건·곤·감·리 4괘가 있어요.',
  }),
  choice('우리나라가 있는 대륙은?', '🌏 아시아', ['🌍 아프리카', '🌎 남아메리카'], {
    explain: '대한민국은 아시아 대륙의 동쪽에 있어요. 일본, 중국, 베트남도 아시아예요.',
  }),
  choice('지구본에서 가장 넓게 칠해진 파란색은 무엇을 나타낼까요?', '🌊 바다', ['🏜️ 사막', '🏔️ 높은 산'], {
    visual: <BigEmoji>🌐</BigEmoji>,
    explain: '지구 겉면은 바다가 땅보다 훨씬 넓어요.',
  }),
  choice('다른 나라에 갈 때 꼭 챙겨야 하는 신분증은?', '🛂 여권', ['🎫 영화표', '📒 일기장'], {
    explain: '여권은 다른 나라에 들어갈 때 내가 누구인지 알려 주는 증명서예요.',
  }),
  choice('비행기를 타고 다른 나라로 가려면 어디로 가야 할까요?', '✈️ 공항', ['🚉 지하철역', '⛽ 주유소'], {
    explain: '공항에서 비행기를 타고 세계 여러 나라로 갈 수 있어요.',
  }),
  choice('캐나다 국기 가운데에 그려진 것은?', '🍁 단풍잎', ['⭐ 별', '🌙 달'], {
    visual: <Flag code="ca" />,
    explain: '캐나다 국기에는 빨간 단풍잎이 있어요.',
  }),
];

/* ---------- 통합 「세계」 · 여러 나라의 인사 ---------- */
const HELLO = [
  ['미국', '헬로 (Hello)', 'us'],
  ['중국', '니하오', 'cn'],
  ['일본', '곤니치와', 'jp'],
  ['프랑스', '봉주르', 'fr'],
  ['베트남', '신짜오', 'vn'],
  ['독일', '구텐 탁', 'de'],
  ['이탈리아', '차오 (본조르노)', 'it'],
];

const helloQ = () => {
  const [a, ...rest] = sample(HELLO, 4);
  return choice(`${a[0]} 친구에게 그 나라 말로 인사해요!`, `👋 ${a[1]}`, rest.map((r) => `👋 ${r[1]}`), {
    visual: <Flag code={a[2]} />,
    explain: `${a[0]}에서는 "${a[1]}" 하고 인사해요.`,
  });
};

const helloReverse = () => {
  const [a, ...rest] = sample(HELLO, 3);
  return choice(`"${a[1]}" 하고 인사하는 나라는?`, a[0], rest.map((r) => r[0]), {
    explain: `"${a[1]}"는 ${a[0]}의 인사말이에요.`,
  });
};

const greetings = [
  helloQ,
  helloQ,
  helloReverse,
  helloReverse,
  choice('인도에서 두 손을 모으며 하는 인사말은?', '🙏 나마스테', ['👋 봉주르', '👋 니하오'], {
    explain: '인도에서는 두 손을 가슴 앞에 모으고 "나마스테" 하고 인사해요.',
  }),
  choice('뉴질랜드 마오리족의 전통 인사 "홍이"는 어떻게 할까요?', '👃 서로 코를 맞대요', ['🙇 허리를 깊이 숙여요', '👏 손뼉을 세 번 쳐요'], {
    explain: '마오리족은 서로 코와 이마를 맞대며 반갑게 인사해요.',
  }),
  choice('우리나라에서 웃어른께 하는 인사는?', '🙇 허리를 숙여 공손하게 인사해요', ['✌️ 손가락으로 브이 해요', '🫵 손가락으로 가리켜요'], {
    explain: '우리나라는 웃어른께 고개와 허리를 숙여 인사해요. 설날에는 세배도 해요!',
  }),
  choice('나라마다 인사하는 방법이 다른 걸 보면 어떻게 생각해야 할까요?', '🤝 서로 다른 문화를 존중해요', ['😆 이상하다고 놀려요', '🙅 우리 방법만 맞아요'], {
    explain: '문화는 다를 뿐 틀린 게 아니에요. 서로 존중해요.',
  }),
  choice('"고맙습니다"를 영어로 하면?', '🙏 땡큐 (Thank you)', ['👋 굿바이 (Goodbye)', '🌙 굿나잇 (Good night)'], {
    explain: '영어로 고마울 때는 "땡큐!"라고 해요.',
  }),
  choice('설날에 웃어른께 큰절을 올리는 우리나라 인사는?', '🙇 세배', ['🎃 핼러윈', '🎄 캐럴'], {
    explain: '설날에는 웃어른께 세배를 하고 덕담을 들어요.',
  }),
];

/* ---------- 통합 「세계」 · 음식과 옷 ---------- */
const FOOD = [
  ['🍕 피자', '이탈리아'],
  ['🍣 초밥', '일본'],
  ['🍜 쌀국수', '베트남'],
  ['🥖 바게트', '프랑스'],
  ['🌮 타코', '멕시코'],
  ['🍛 커리', '인도'],
  ['🍔 햄버거', '미국'],
  ['🥬 김치', '대한민국'],
];
const foodQ = () => {
  const [a, ...rest] = sample(FOOD, 4);
  return choice(`"${a[0].split(' ')[1]}" 하면 떠오르는 나라는 어디일까요?`, a[1], rest.map((r) => r[1]), {
    visual: <BigEmoji>{a[0].split(' ')[0]}</BigEmoji>,
    explain: `${josa(a[0].split(' ')[1], '은/는')} ${a[1]}의 대표 음식이에요.`,
  });
};

const cultures = [
  foodQ,
  foodQ,
  foodQ,
  sort(
    '나라의 전통 옷을 알맞은 나라에 놓아 주세요!',
    [
      ['kr', '🇰🇷 대한민국'],
      ['jp', '🇯🇵 일본'],
      ['vn', '🇻🇳 베트남'],
    ],
    [
      ['👗 한복', 'kr'],
      ['👘 기모노', 'jp'],
      ['👚 아오자이', 'vn'],
    ],
    { explain: '한복은 대한민국, 기모노는 일본, 아오자이는 베트남의 전통 옷이에요.' },
  ),
  choice('인도 여성들이 입는, 긴 천을 몸에 둘러 입는 전통 옷은?', '🥻 사리', ['👘 기모노', '👗 한복'], {
    explain: '사리는 긴 천을 몸에 감아 입는 인도의 전통 옷이에요.',
  }),
  multi('밥을 먹을 때 젓가락을 많이 쓰는 나라를 모두 골라요!', ['대한민국', '중국', '일본'], ['프랑스', '멕시코'], {
    visual: <BigEmoji>🥢</BigEmoji>,
    explain: '대한민국, 중국, 일본, 베트남은 젓가락을 많이 써요.',
  }),
  choice('추석에 우리나라에서 빚어 먹는 떡은?', '🍡 송편', ['🎂 케이크', '🥐 크루아상'], {
    explain: '추석에는 햅쌀로 송편을 빚어 먹어요.',
  }),
  choice('다른 나라 친구가 낯선 음식을 먹고 있어요. 바른 태도는?', '😋 "어떤 맛이야?" 궁금해하며 물어봐요', ['🤢 "이상한 음식!" 하고 놀려요', '🙈 못 본 척해요'], {
    explain: '나라마다 즐겨 먹는 음식이 달라요. 관심을 갖고 존중해요.',
  }),
  choice('설날에 우리나라에서 먹는 음식은?', '🥣 떡국', ['🍕 피자', '🌮 타코'], {
    explain: '설날에는 떡국을 먹으며 한 살 더 먹어요.',
  }),
];

/* ---------- 통합 「세계」 · 세계의 자연 ---------- */
const nature = [
  sort(
    '동물들을 사는 곳에 데려다 주세요!',
    [
      ['desert', '🏜️ 사막'],
      ['jungle', '🌴 열대 우림'],
      ['polar', '🧊 극지방'],
    ],
    [
      ['🐪 낙타', 'desert'],
      ['🦂 전갈', 'desert'],
      ['🐒 원숭이', 'jungle'],
      ['🦜 앵무새', 'jungle'],
      ['🐧 펭귄', 'polar'],
      ['🐻‍❄️ 북극곰', 'polar'],
    ],
    { explain: '동물은 자기가 사는 곳의 날씨에 알맞은 몸을 가지고 있어요.' },
  ),
  choice('사막의 날씨는 어떨까요?', '☀️ 낮에 아주 덥고 비가 거의 안 와요', ['🌧️ 매일 비가 와요', '❄️ 일 년 내내 눈이 와요'], {
    visual: <BigEmoji>🏜️</BigEmoji>,
    explain: '사막은 비가 아주 적게 와서 모래와 바위가 많아요.',
  }),
  choice('열대 우림(정글)의 날씨는 어떨까요?', '🌧️ 덥고 비가 많이 와요', ['❄️ 아주 추워요', '🌵 비가 거의 안 와요'], {
    visual: <BigEmoji>🌴</BigEmoji>,
    explain: '덥고 비가 많이 와서 키 큰 나무와 동물이 아주 많아요.',
  }),
  choice('펭귄이 많이 사는 아주 추운 곳은?', '🐧 남극', ['🏜️ 사하라 사막', '🌴 아마존 정글'], {
    explain: '펭귄은 남극처럼 추운 남쪽 바다에 많이 살아요. 북극곰은 북극에 살아서 둘은 만나지 않아요!',
  }),
  choice('북극곰이 사는 곳은?', '🧊 북극', ['🐧 남극', '🏜️ 사막'], {
    visual: <BigEmoji>🐻‍❄️</BigEmoji>,
    explain: '북극곰은 북극의 얼음 위에서 살아요.',
  }),
  choice('낙타 등의 혹에는 무엇이 저장되어 있을까요?', '지방(에너지)', ['물', '모래'], {
    visual: <BigEmoji>🐪</BigEmoji>,
    explain: '혹에는 지방이 있어서 먹이가 없을 때 에너지로 써요. 물이 들어 있는 게 아니에요!',
  }),
  choice('사막의 선인장 가시는 원래 무엇이었을까요?', '잎', ['꽃', '뿌리'], {
    visual: <BigEmoji>🌵</BigEmoji>,
    explain: '잎이 가시로 바뀌어서 물이 덜 날아가요. 물이 적은 사막에서 살아남는 방법이에요.',
  }),
  choice('북극과 남극의 얼음이 점점 녹고 있어요. 왜 그럴까요?', '🌡️ 지구가 점점 더워져서', ['🐧 펭귄이 얼음을 먹어서', '🌙 달이 가까워져서'], {
    explain: '지구가 더워지면(지구 온난화) 얼음이 녹아요. 전기와 물을 아껴서 지구를 지켜요.',
  }),
  multi('극지방에 사는 동물이 추위를 견디는 방법을 모두 골라요!', ['두꺼운 털', '두꺼운 지방층', '여럿이 모여 체온 나누기'], ['얇은 날개 펼치기', '혀를 내밀어 열 식히기'], {
    explain: '두꺼운 털과 지방, 모여서 서로 데우기로 추위를 견뎌요.',
  }),
  choice('세계에서 가장 높은 산은?', '🏔️ 에베레스트산', ['⛰️ 한라산', '🗻 후지산'], {
    explain: '히말라야산맥의 에베레스트산이 세계에서 가장 높아요.',
  }),
];

/* ---------- 통합 「세계」 · 세계의 보물 ---------- */
const LANDMARKS = Object.keys(LANDMARK_INFO);

const landmarkCountry = () => {
  const [k, ...rest] = sample(LANDMARKS, 4);
  return choice(`${josa(LANDMARK_INFO[k][0], '이/가')} 있는 나라는?`, LANDMARK_INFO[k][1], rest.map((r) => LANDMARK_INFO[r][1]), {
    visual: <Landmark kind={k} />,
    explain: `${josa(LANDMARK_INFO[k][0], '은/는')} ${LANDMARK_INFO[k][1]}에 있어요.`,
  });
};

const landmarkName = () => {
  const [k, ...rest] = sample(LANDMARKS, 4);
  return choice('이 건축물의 이름은 무엇일까요?', LANDMARK_INFO[k][0], rest.map((r) => LANDMARK_INFO[r][0]), {
    visual: <Landmark kind={k} />,
    explain: `${LANDMARK_INFO[k][1]}의 ${josa(LANDMARK_INFO[k][0], '이에요/예요')}.`,
  });
};

const treasures = [
  landmarkCountry,
  landmarkName,
  landmarkCountry,
  landmarkName,
  landmarkCountry,
  choice('이집트의 피라미드는 무엇을 위해 지었을까요?', '👑 옛날 왕(파라오)의 무덤', ['🏫 학교', '🛒 시장'], {
    visual: <Landmark kind="pyramid" />,
    explain: '피라미드는 아주 오래전 이집트 왕의 무덤이에요.',
  }),
  choice('만리장성은 왜 길게 쌓았을까요?', '🛡️ 적이 쳐들어오는 것을 막으려고', ['🏃 달리기 대회를 하려고', '🌊 바닷물을 막으려고'], {
    visual: <Landmark kind="wall" />,
    explain: '중국은 적을 막으려고 아주 긴 성벽을 쌓았어요.',
  }),
  choice('우리나라 경주에 있는 오래된 절로, 세계 유산인 곳은?', '🏯 불국사', ['🗼 에펠탑', '🗽 자유의 여신상'], {
    visual: <Landmark kind="bulguksa" />,
    explain: '불국사와 석굴암은 신라 때 지어진 세계 유산이에요.',
  }),
  choice('세계 유산을 구경할 때 바른 태도는?', '🙌 만지거나 낙서하지 않고 소중히 봐요', ['🖍️ 이름을 새겨요', '🧗 올라가서 사진 찍어요'], {
    explain: '세계 유산은 모두가 함께 지켜야 할 보물이에요.',
  }),
  order('피라미드를 쌓는 순서대로 눌러요! (아래부터)', ['🟫 넓은 아랫단', '🟧 가운데 단', '🔺 뾰족한 꼭대기'], {
    explain: '아래를 넓고 튼튼하게 쌓아야 꼭대기까지 올릴 수 있어요.',
  }),
];

/* ---------- 통합 「세계」 · 세계의 안전 (보스) ---------- */
const safetyCore = [
  order('지진이 났을 때 순서대로 눌러요!', ['🪑 책상 밑으로 들어가 머리 보호', '⏸️ 흔들림이 멈출 때까지 기다리기', '🚶 계단으로 나가기', '🏟️ 넓은 운동장으로 대피'], {
    explain: '흔들릴 때는 머리를 보호하고, 멈추면 계단으로 넓은 곳에 대피해요.',
  }),
  choice('지진으로 땅이 흔들릴 때 가장 먼저 할 일은?', '🪑 튼튼한 책상 밑에서 머리를 보호해요', ['🛗 엘리베이터를 타요', '🪟 창문 옆에 서요'], {
    explain: '떨어지는 물건에서 머리를 지키는 게 가장 중요해요.',
  }),
  choice('태풍이 오는 날에는 어떻게 할까요?', '🏠 밖에 나가지 않고 창문에서 떨어져 있어요', ['🪁 연날리기를 해요', '🌊 바닷가 구경을 가요'], {
    visual: <BigEmoji>🌀</BigEmoji>,
    explain: '태풍 때는 바람과 비가 아주 세요. 집 안에 있어요.',
  }),
  choice('비가 너무 많이 와서 물이 차오르면(홍수) 어디로 피할까요?', '⛰️ 높은 곳', ['🕳️ 지하실', '🌉 다리 밑'], {
    explain: '물은 낮은 곳으로 모여요. 높은 곳으로 대피해요.',
  }),
  multi('감염병을 막는 방법을 모두 골라요!', ['🧼 비누로 손 씻기', '💪 옷소매로 기침 가리기', '😷 아플 때 마스크 쓰기'], ['🤧 손으로 코 닦고 악수하기', '🥤 친구와 컵 같이 쓰기'], {
    explain: '손 씻기, 기침 예절, 마스크! 나도 친구도 지킬 수 있어요.',
  }),
  choice('열이 나고 기침을 해요. 어떻게 할까요?', '🏠 집에서 쉬고 병원에 가요', ['🏫 참고 학교에서 친구와 놀아요', '🏊 수영장에 가요'], {
    explain: '아플 때는 쉬어야 빨리 낫고 친구에게 옮기지 않아요.',
  }),
  choice('손은 얼마 동안 씻어야 세균이 잘 없어질까요?', '⏱️ 30초 넘게', ['⏱️ 1초', '⏱️ 물만 묻히면 끝'], {
    explain: '생일 축하 노래를 두 번 부를 동안 비누로 꼼꼼히 씻어요.',
  }),
  multi('지구를 지키는 방법을 모두 골라요!', ['💡 안 쓰는 전등 끄기', '🛍️ 장바구니 쓰기', '🚲 가까운 곳은 걸어가기'], ['🚰 물을 계속 틀어 두기', '🗑️ 쓰레기 아무 데나 버리기'], {
    explain: '작은 실천이 모이면 지구가 건강해져요.',
  }),
];

export const WORLD_BANKS = {
  'world-1': {
    hero: '🧳',
    story: '여권을 챙겨 세계 여행을 떠나요! 지구본을 돌려 나라를 찾고, 국기 도장을 모아 봐요.',
    build: () => fromPool(travel.slice(1), 10, [travel[0]]),
  },
  'world-2': {
    hero: '👋',
    story: '세계 인사 대회가 열렸어요! "헬로", "니하오", "봉주르" 세계 친구들과 그 나라 말로 인사해요.',
    build: () => fromPool(greetings.slice(1), 10, [greetings[0]]),
  },
  'world-3': {
    hero: '🧑‍🍳',
    story: '세계 음식 축제를 준비해요! 나라에 맞는 음식과 전통 옷을 골라 주세요.',
    build: () => fromPool(cultures.slice(1), 9, [cultures[0]]),
  },
  'world-4': {
    hero: '🧭',
    story: '세계 자연 탐험대 출발! 사막, 정글, 남극과 북극의 날씨와 동물을 비교해요.',
    build: () => fromPool(nature.slice(1), 10, [nature[0]]),
  },
  'world-5': {
    hero: '🏛️',
    story: '세계 보물 건축가가 되어 피라미드, 만리장성, 에펠탑 같은 세계의 보물을 찾아요!',
    build: () => fromPool(treasures.slice(1), 10, [treasures[0]]),
  },
  'world-6': {
    hero: '🌍',
    story: '세계 월드 보스 성! 감염병과 자연재해에서 친구들을 지키고, 세계 여행에서 배운 것도 모두 모아요.',
    build: () =>
      fromPool(
        [...safetyCore.slice(1), flagName, pickOne([helloQ, helloReverse]), foodQ, landmarkCountry, sample(nature, 1)[0]],
        12,
        [safetyCore[0]],
      ),
  },
};

export default function WorldQuest(props) {
  return <QuestGame banks={WORLD_BANKS} {...props} />;
}
