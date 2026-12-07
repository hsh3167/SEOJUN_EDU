import QuestGame from '../QuestGame';
import { choice, choiceInOrder, fromPool, josa, num, order, pickOne, rand, sample, shuffle, sort } from '../q';
import {
  BigShape,
  Blocks,
  Calendar,
  CircleGraph,
  CubeStack,
  Groups,
  JumpTrack,
  NumberGrid,
  PatternRow,
  Ruler,
  Shape,
  SHAPE_NAMES,
  ShapeScene,
  Tangram,
  TallyTable,
  VoteBoard,
  makeShapeScene,
} from '../visuals';

/* =================== 1학기 2단원 · 여러 가지 도형 =================== */

const POLY = ['triangle', 'square', 'pentagon', 'hexagon'];
const CORNERS = { triangle: 3, square: 4, pentagon: 5, hexagon: 6 };
const KIND_COLORS = { circle: '#F87171', triangle: '#60A5FA', square: '#FBBF24', pentagon: '#34D399', hexagon: '#C084FC' };

const shapeFind = () => {
  const kinds = sample(['circle', ...POLY], 4);
  const target = kinds[0];
  return choice(
    `${SHAPE_NAMES[target]}을 찾아 눌러요!`,
    { label: '', visual: <Shape kind={target} color={KIND_COLORS[target]} /> },
    kinds.slice(1).map((k) => ({ label: '', visual: <Shape kind={k} color={KIND_COLORS[k]} /> })),
    {
      hint: '곧은 선(변)과 뾰족한 점(꼭짓점)의 수를 세어 봐요.',
      explain: target === 'circle' ? '원은 동그랗고 꼭짓점이 없어요.' : `${SHAPE_NAMES[target]}은 변과 꼭짓점이 ${CORNERS[target]}개씩이에요.`,
    },
  );
};

const shapeName = () => {
  const kind = pickOne(['circle', ...POLY]);
  const names = ['원', '삼각형', '사각형', '오각형', '육각형'];
  const answer = SHAPE_NAMES[kind];
  return choice('이 도형의 이름은 무엇일까요?', answer, sample(names.filter((n) => n !== answer), 3), {
    visual: <BigShape kind={kind} color={KIND_COLORS[kind]} />,
    hint: '꼭짓점을 하나씩 세어 봐요. 3개면 삼각형, 4개면 사각형!',
    explain: kind === 'circle' ? '어느 쪽에서 보아도 똑같이 동그란 모양은 원이에요.' : `꼭짓점이 ${CORNERS[kind]}개라서 ${answer}이에요.`,
  });
};

const shapeCorners = () => {
  const kind = pickOne(POLY);
  return num('빨간 점이 꼭짓점이에요. 꼭짓점은 몇 개일까요?', CORNERS[kind], {
    unit: '개',
    visual: <BigShape kind={kind} color={KIND_COLORS[kind]} dots />,
    hint: '빨간 점을 손가락으로 짚으며 하나씩 세어 봐요.',
    explain: `${SHAPE_NAMES[kind]}의 꼭짓점은 ${CORNERS[kind]}개, 변도 ${CORNERS[kind]}개예요.`,
  });
};

const shapeSides = () => {
  const kind = pickOne(POLY);
  const n = CORNERS[kind];
  return choice(
    `변이 ${n}개인 도형은 무엇일까요?`,
    SHAPE_NAMES[kind],
    POLY.filter((k) => k !== kind).map((k) => SHAPE_NAMES[k]),
    { hint: '삼각형은 3개, 사각형은 4개… 이름 앞 숫자를 봐요!', explain: `변이 ${n}개면 ${SHAPE_NAMES[kind]}이에요.` },
  );
};

const circleFact = () =>
  choice('원에 대해 바르게 말한 것은?', '꼭짓점과 변이 없어요', ['꼭짓점이 3개 있어요', '곧은 선으로 둘러싸여 있어요', '변이 4개 있어요'], {
    visual: <BigShape kind="circle" color="#F87171" />,
    explain: '원은 굽은 선으로만 되어 있어서 꼭짓점도 변도 없어요.',
  });

const shapeCount = () => {
  const target = pickOne(['triangle', 'square', 'circle']);
  const n = rand(2, 5);
  const others = Array.from({ length: rand(4, 6) }, () => pickOne(['circle', ...POLY].filter((k) => k !== target)));
  const kinds = shuffle([...Array(n).fill(target), ...others]);
  return num(`그림에서 ${SHAPE_NAMES[target]}은 모두 몇 개일까요?`, n, {
    unit: '개',
    visual: <ShapeScene shapes={makeShapeScene(kinds)} />,
    hint: '센 것에 손가락으로 표시하면서 세어 봐요.',
    explain: `${SHAPE_NAMES[target]}은 ${n}개 있어요.`,
  });
};

const tangram = () =>
  num('칠교판 조각 7개 중에서 삼각형 조각은 몇 개일까요?', 5, {
    unit: '개',
    visual: <Tangram />,
    hint: '꼭짓점이 3개인 조각만 세어 봐요.',
    explain: '칠교판에는 삼각형 5개, 사각형 2개가 있어요.',
  });

const cubes = () => {
  const heights = Array.from({ length: rand(2, 4) }, () => rand(1, 3));
  const total = heights.reduce((a, b) => a + b, 0);
  return num('쌓기나무를 모두 몇 개 사용했을까요?', total, {
    unit: '개',
    visual: <CubeStack heights={heights} />,
    hint: '한 줄씩 위에서 아래로 세어서 더해 봐요.',
    explain: `${heights.join(' + ')} = ${total}개예요.`,
  });
};

const mostCorners = () =>
  choice('꼭짓점이 가장 많은 도형은?', '육각형', ['삼각형', '사각형', '오각형'], {
    explain: '육각형은 꼭짓점이 6개로 가장 많아요.',
  });

const addCorners = () => {
  const [a, b] = sample(POLY, 2);
  return num(`${SHAPE_NAMES[a]}과 ${SHAPE_NAMES[b]}의 꼭짓점을 모두 더하면 몇 개일까요?`, CORNERS[a] + CORNERS[b], {
    unit: '개',
    hint: `${SHAPE_NAMES[a]}은 ${CORNERS[a]}개예요.`,
    explain: `${CORNERS[a]} + ${CORNERS[b]} = ${CORNERS[a] + CORNERS[b]}개예요.`,
  });
};

/* =================== 1학기 4단원 · 길이 재기 (cm) =================== */

const CRAYON = ['#F87171', '#60A5FA', '#34D399', '#C084FC', '#FB923C'];

const rulerZero = () => {
  const len = rand(3, 11);
  return num('크레파스의 길이는 몇 cm일까요?', len, {
    unit: 'cm',
    visual: <Ruler start={0} end={len} color={pickOne(CRAYON)} />,
    hint: '0에서 시작했으니 끝에 있는 눈금의 숫자를 읽어요.',
    explain: `끝이 ${len}에 있으니 ${len} cm예요.`,
  });
};

const rulerOffset = () => {
  const start = rand(1, 3);
  const len = rand(3, 8);
  return num('조심! 0에서 시작하지 않았어요. 몇 cm일까요?', len, {
    unit: 'cm',
    visual: <Ruler start={start} end={start + len} color={pickOne(CRAYON)} item="tape" />,
    hint: `1 cm가 몇 번 들어가는지 세어 봐요. ${start}부터 세기 시작해요.`,
    explain: `${start}부터 ${start + len}까지 1 cm가 ${len}번이니 ${len} cm예요.`,
  });
};

const rulerAbout = () => {
  const len = rand(4, 9);
  const off = pickOne([-0.3, -0.2, 0.2, 0.3]);
  return choiceInOrder('끝이 눈금 사이에 있어요. 약 몇 cm일까요?', [`약 ${len - 1} cm`, `약 ${len} cm`, `약 ${len + 1} cm`], `약 ${len} cm`, {
    visual: <Ruler start={0} end={len + off} color={pickOne(CRAYON)} />,
    hint: '끝에서 더 가까운 눈금을 찾아요.',
    explain: `끝이 ${len}에 더 가까우니 약 ${len} cm라고 해요.`,
  });
};

const cmTimes = () => {
  const n = rand(3, 12);
  return num(`1 cm가 ${n}번이면 몇 cm일까요?`, n, { unit: 'cm', explain: `1 cm가 ${n}번이면 ${n} cm예요.` });
};

const cmEstimate = () =>
  pickOne([
    () => choice('엄지손톱의 너비는 약 몇 cm일까요?', '약 1 cm', ['약 10 cm', '약 50 cm'], { explain: '손톱 너비는 1 cm쯤이에요. 1 cm를 어림할 때 쓰면 좋아요.' }),
    () => choice('새 연필의 길이는 약 몇 cm일까요?', '약 17 cm', ['약 2 cm', '약 170 cm'], { explain: '새 연필은 약 17 cm예요. 자보다 조금 짧아요.' }),
    () => choice('지우개의 길이는 약 몇 cm일까요?', '약 5 cm', ['약 50 cm', '약 1 cm'], { explain: '지우개는 손가락 길이쯤인 약 5 cm예요.' }),
  ])();

const clipUnit = () => {
  const a = rand(4, 7);
  const b = rand(2, a - 1);
  return choice(`연필은 클립 ${a}개, 크레파스는 클립 ${b}개만큼의 길이예요. 어느 것이 더 길까요?`, '✏️ 연필', ['🖍️ 크레파스', '😮 똑같아요'], {
    explain: `같은 클립으로 재었으니 ${a}개인 연필이 더 길어요.`,
  });
};

const spanWhy = () =>
  choice('뼘으로 재면 사람마다 길이가 다르게 나와요. 왜 그럴까요?', '사람마다 뼘의 길이가 달라서', ['물건이 자꾸 변해서', '숫자를 잘못 세어서'], {
    explain: '그래서 누구나 똑같이 쓰는 1 cm라는 단위를 써요!',
  });

const rulerHow = () =>
  choice('자로 길이를 잴 때 바른 방법은?', '물건 한쪽 끝을 눈금 0에 맞춰요', ['자를 아무 데나 대요', '자를 비스듬히 기울여 대요'], {
    explain: '한쪽 끝을 0에 맞추고 자를 나란히 대면 끝 눈금이 바로 길이예요.',
  });

const cmDiff = () => {
  const a = rand(6, 12);
  const b = rand(2, a - 2);
  return num(`빨간 끈은 ${a} cm, 파란 끈은 ${b} cm예요. 빨간 끈이 몇 cm 더 길까요?`, a - b, {
    unit: 'cm',
    hint: '긴 길이에서 짧은 길이를 빼요.',
    explain: `${a} - ${b} = ${a - b}, ${a - b} cm 더 길어요.`,
  });
};

/* =================== 1학기 5단원 · 분류하기 =================== */

const COLOR_ITEMS = {
  red: ['🍎 사과', '🍓 딸기', '🚒 소방차', '🌹 장미'],
  blue: ['🐳 고래', '🧢 모자', '🫐 블루베리', '💙 하트'],
  yellow: ['🍌 바나나', '🐥 병아리', '🌻 해바라기', '🧀 치즈'],
};

const sortColor = () =>
  sort(
    '색깔에 따라 나누어 보세요!',
    [
      ['red', '🟥 빨강'],
      ['blue', '🟦 파랑'],
      ['yellow', '🟨 노랑'],
    ],
    Object.entries(COLOR_ITEMS).flatMap(([bin, list]) => sample(list, 2).map((l) => [l, bin])),
    { explain: '색깔처럼 누가 보아도 똑같은 기준으로 나누었어요!' },
  );

const sortVehicle = () =>
  sort(
    '어디에서 다니는 탈것인지 나누어 보세요!',
    [
      ['land', '🛣️ 땅'],
      ['water', '🌊 물'],
      ['sky', '☁️ 하늘'],
    ],
    [
      ...sample(['🚗 자동차', '🚌 버스', '🚲 자전거', '🚂 기차'], 2).map((l) => [l, 'land']),
      ...sample(['🚢 배', '⛵ 요트', '🚤 보트'], 2).map((l) => [l, 'water']),
      ...sample(['✈️ 비행기', '🚁 헬리콥터', '🎈 열기구'], 2).map((l) => [l, 'sky']),
    ],
    { explain: '다니는 곳을 기준으로 땅·물·하늘로 나누었어요.' },
  );

const sortLegs = () =>
  sort(
    '다리의 수에 따라 동물을 나누어 보세요!',
    [
      ['two', '2️⃣ 다리 2개'],
      ['four', '4️⃣ 다리 4개'],
      ['none', '0️⃣ 다리 없음'],
    ],
    [
      ...sample(['🐔 닭', '🐧 펭귄', '🦆 오리'], 2).map((l) => [l, 'two']),
      ...sample(['🐶 강아지', '🐱 고양이', '🐘 코끼리', '🐄 소'], 2).map((l) => [l, 'four']),
      ...sample(['🐍 뱀', '🐟 물고기', '🐌 달팽이'], 2).map((l) => [l, 'none']),
    ],
    { explain: '다리의 수는 누가 세어도 같으니 좋은 분류 기준이에요.' },
  );

const sortUse = () =>
  sort(
    '쓰임에 따라 나누어 보세요!',
    [
      ['school', '🎒 학용품'],
      ['food', '🍽️ 먹을 것'],
      ['toy', '🧸 장난감'],
    ],
    [
      ...sample(['✏️ 연필', '📏 자', '✂️ 가위', '📒 공책'], 2).map((l) => [l, 'school']),
      ...sample(['🍞 빵', '🍙 주먹밥', '🥛 우유', '🍎 사과'], 2).map((l) => [l, 'food']),
      ...sample(['🪀 요요', '🪁 연', '🧩 퍼즐', '🎲 주사위'], 2).map((l) => [l, 'toy']),
    ],
    { explain: '무엇에 쓰는지를 기준으로 나누었어요.' },
  );

const goodRule = () =>
  choice('장난감을 나누는 기준으로 알맞은 것은?', '색깔', ['예쁜 것과 안 예쁜 것', '좋아하는 것과 싫어하는 것', '멋진 것과 안 멋진 것'], {
    hint: '누가 나누어도 결과가 똑같은 기준을 골라요.',
    explain: '"예쁘다"는 사람마다 생각이 달라요. 색깔은 누가 보아도 같아서 좋은 기준이에요.',
  });

const countAfterSort = () => {
  const counts = sample([2, 3, 4, 5, 6], 3);
  const fruits = [
    ['🍎', '사과'],
    ['🍌', '바나나'],
    ['🍇', '포도'],
  ];
  const k = rand(0, 2);
  return num(`과일을 종류별로 세어 보세요. ${fruits[k][1]}는 몇 개일까요?`, counts[k], {
    unit: '개',
    visual: <VoteBoard votes={fruits.map(([e], i) => [e, counts[i]])} />,
    hint: `${fruits[k][0]}만 골라 손가락으로 짚으며 세어요.`,
    explain: `${fruits[k][1]}는 ${counts[k]}개예요.`,
  });
};

const mostAfterSort = () => {
  const counts = sample([2, 3, 4, 5, 6], 3);
  const names = ['🍎 사과', '🍌 바나나', '🍇 포도'];
  const top = counts.indexOf(Math.max(...counts));
  return choice('가장 많은 과일은 무엇일까요?', names[top], names.filter((_, i) => i !== top), {
    visual: <VoteBoard votes={names.map((n, i) => [n.split(' ')[0], counts[i]])} />,
    hint: '종류별로 세어서 수를 비교해요.',
    explain: `${names[top].split(' ')[1]}가 ${counts[top]}개로 가장 많아요.`,
  });
};

const sortWhy = () =>
  choice('물건을 분류해서 정리하면 무엇이 좋을까요?', '필요한 물건을 찾기 쉬워요', ['물건이 많아져요', '물건이 더 예뻐져요'], {
    explain: '종류별로 모아 두면 찾기도 쉽고 몇 개인지 세기도 쉬워요.',
  });

/* =================== 1학기 3단원 · 덧셈과 뺄셈 / 6단원 · 곱셈 (복습용) =================== */

const addSub = () => {
  const a = rand(25, 68);
  const b = rand(14, 29);
  return Math.random() < 0.5
    ? num(`${a} + ${b} = ?`, a + b, { hint: '일의 자리부터 더하고, 10이 넘으면 받아올려요.', explain: `${a} + ${b} = ${a + b}` })
    : num(`${a + b} - ${b} = ?`, a, { hint: '일의 자리에서 뺄 수 없으면 십의 자리에서 10을 받아내려요.', explain: `${a + b} - ${b} = ${a}` });
};

const groupsTimes = () => {
  const per = rand(2, 5);
  const g = rand(2, 5);
  const emoji = pickOne(['🍎', '⭐', '🍪', '🐟', '🎈']);
  return num(`${per}개씩 ${g}묶음은 모두 몇 개일까요?`, per * g, {
    unit: '개',
    visual: <Groups groups={g} per={per} emoji={emoji} />,
    hint: `${per}씩 ${g}번 뛰어 세어 봐요.`,
    explain: `${per}의 ${g}배는 ${per} × ${g} = ${per * g}예요.`,
  });
};

/* =================== 2학기 1단원 · 네 자리 수 =================== */

const DIGIT = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
function toKorean(n) {
  const places = ['천', '백', '십', ''];
  return String(n)
    .padStart(4, '0')
    .split('')
    .map((d, i) => {
      const v = Number(d);
      if (!v) return '';
      if (v === 1 && i < 3) return places[i];
      return DIGIT[v] + places[i];
    })
    .join('');
}

const blocksRead = () => {
  const th = rand(1, 3);
  const h = rand(0, 6);
  const t = rand(0, 5);
  const o = rand(0, 6);
  const v = th * 1000 + h * 100 + t * 10 + o;
  return num('블록이 나타내는 수는 얼마일까요?', v, {
    visual: <Blocks th={th} h={h} t={t} o={o} />,
    hint: '큰 주황 블록은 1000, 파란 판은 100, 초록 막대는 10, 노란 칸은 1이에요.',
    explain: `1000이 ${th}개, 100이 ${h}개, 10이 ${t}개, 1이 ${o}개면 ${v}예요.`,
  });
};

const thousandFact = () =>
  pickOne([
    () => num('100이 10개이면 얼마일까요?', 1000, { visual: <Blocks h={10} />, explain: '100이 10개이면 1000(천)이에요.' }),
    () => num('999보다 1 큰 수는 얼마일까요?', 1000, { explain: '999 다음 수는 1000(천)이에요.' }),
    () => num('1000은 900보다 얼마 더 큰 수일까요?', 100, { hint: '900에서 100씩 뛰어 세어 봐요.', explain: '900 다음에 100을 더하면 1000이에요.' }),
    () => num('1000은 990보다 얼마 더 큰 수일까요?', 10, { explain: '990에서 10을 더하면 1000이에요.' }),
  ])();

const manyThousands = () => {
  const n = rand(2, 9);
  return num(`1000이 ${n}개이면 얼마일까요?`, n * 1000, {
    visual: <Blocks th={Math.min(n, 4)} />,
    explain: `1000이 ${n}개이면 ${n}000, ${DIGIT[n]}천이에요.`,
  });
};

const placeValue = () => {
  const digits = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
  const n = Number(digits.join(''));
  const p = rand(0, 3);
  const d = digits[p];
  const val = d * 10 ** (3 - p);
  const opts = [d * 1000, d * 100, d * 10, d];
  return choiceInOrder(`${n}에서 숫자 ${d}는 얼마를 나타낼까요?`, opts.map(String), String(val), {
    cols: 4,
    hint: '왼쪽부터 천의 자리, 백의 자리, 십의 자리, 일의 자리예요.',
    explain: `${d}는 ${['천', '백', '십', '일'][p]}의 자리 숫자라서 ${val}을 나타내요.`,
  });
};

const readNumber = () => {
  const a = rand(2, 9);
  const b = rand(1, 9);
  const c = rand(1, 9);
  const forms = shuffle([a * 1000 + b * 10 + c, a * 1000 + b * 100 + c, a * 1000 + b * 100 + c * 10, a * 1000 + b * 10]);
  const n = forms[0];
  return choice(`${n}을(를) 바르게 읽은 것은?`, toKorean(n), forms.slice(1).map(toKorean), {
    hint: '0이 있는 자리는 읽지 않아요.',
    explain: `${n}은(는) ${toKorean(n)}라고 읽어요.`,
  });
};

const writeNumber = () => {
  const n = rand(2, 9) * 1000 + rand(0, 9) * 100 + pickOne([0, rand(1, 9) * 10]) + rand(0, 9);
  return num(`"${toKorean(n)}"를 수로 쓰면?`, n, {
    hint: '읽지 않은 자리에는 0을 써요.',
    explain: `${toKorean(n)} = ${n}`,
  });
};

const skipCount = () => {
  const step = pickOne([1000, 100, 10, 1]);
  const start = rand(1, 5) * 1000 + rand(0, 4) * 100 + rand(0, 4) * 10 + rand(0, 5);
  const seq = [0, 1, 2, 3].map((k) => start + k * step);
  return num(`${step}씩 뛰어 세었어요. ? 에 알맞은 수는?`, start + 4 * step, {
    visual: <PatternRow items={seq} />,
    hint: `${step === 1000 ? '천' : step === 100 ? '백' : step === 10 ? '십' : '일'}의 자리 숫자가 1씩 커져요.`,
    explain: `${seq[3]} 다음은 ${start + 4 * step}이에요.`,
  });
};

const compare4 = () => {
  const a = rand(2, 8) * 1000 + rand(0, 9) * 100 + rand(0, 9) * 10 + rand(0, 9);
  const delta = pickOne([100, 10, 1, -100, -10, -1]) * rand(1, 3);
  const b = a + delta;
  const big = Math.max(a, b);
  return choice('더 큰 수를 골라요!', String(big), [String(Math.min(a, b))], {
    hint: '천의 자리부터 차례로 비교해요. 같으면 다음 자리로!',
    explain: `${big}이(가) 더 커요.`,
  });
};

const less100 = () => {
  const base = rand(2, 9) * 1000 + rand(1, 9) * 100;
  const step = pickOne([100, 1000]);
  return num(`${base}보다 ${step} 작은 수는?`, base - step, { explain: `${base} - ${step} = ${base - step}` });
};

/* =================== 2학기 2단원 · 곱셈구구 =================== */

const timesFact = () => {
  const a = rand(2, 9);
  const b = rand(2, 9);
  return num(`${a} × ${b} = ?`, a * b, {
    hint: `${a}단을 ${a} × 1부터 차례로 외워 봐요.`,
    explain: `${a} × ${b} = ${a * b}`,
  });
};

const timesGroups = () => {
  const per = rand(2, 9);
  const g = rand(2, 5);
  return num(`${per} × ${g} = ?`, per * g, {
    visual: <Groups groups={g} per={per} emoji={pickOne(['🔵', '⭐', '🍬', '🌸'])} />,
    hint: `${per}개씩 ${g}묶음이에요.`,
    explain: `${per} × ${g} = ${per * g}`,
  });
};

const missingFactor = () => {
  const a = rand(2, 9);
  const b = rand(2, 9);
  return num(`${a} × □ = ${a * b}\n□에 알맞은 수는?`, b, {
    hint: `${a}단을 외우다가 ${a * b}가 나오는 곳을 찾아요.`,
    explain: `${a} × ${b} = ${a * b}이니까 □는 ${b}예요.`,
  });
};

const zeroOne = () =>
  pickOne([
    () => {
      const n = rand(2, 9);
      return num(`${n} × 0 = ?`, 0, { explain: '어떤 수에 0을 곱하면 항상 0이에요.' });
    },
    () => {
      const n = rand(2, 9);
      return num(`0 × ${n} = ?`, 0, { explain: '0에 어떤 수를 곱해도 0이에요.' });
    },
    () => {
      const n = rand(2, 9);
      return num(`1 × ${n} = ?`, n, { explain: `1에 어떤 수를 곱하면 그 수 그대로, ${n}이에요.` });
    },
  ])();

const timesWord = () => {
  const n = rand(2, 6);
  return pickOne([
    () => num(`문어 한 마리의 다리는 8개예요. 문어 ${n}마리의 다리는 모두 몇 개?`, 8 * n, { unit: '개', explain: `8 × ${n} = ${8 * n}` }),
    () => num(`세발자전거 한 대의 바퀴는 3개예요. ${n}대의 바퀴는 모두 몇 개?`, 3 * n, { unit: '개', explain: `3 × ${n} = ${3 * n}` }),
    () => num(`한 손의 손가락은 5개예요. 손 ${n}개의 손가락은 모두 몇 개?`, 5 * n, { unit: '개', explain: `5 × ${n} = ${5 * n}` }),
    () => num(`강아지 한 마리의 다리는 4개예요. 강아지 ${n}마리의 다리는?`, 4 * n, { unit: '개', explain: `4 × ${n} = ${4 * n}` }),
    () => num(`한 상자에 사탕이 6개씩 있어요. ${n}상자에는 모두 몇 개?`, 6 * n, { unit: '개', explain: `6 × ${n} = ${6 * n}` }),
  ])();
};

const timesTable = () => {
  const r0 = rand(2, 7);
  const c0 = rand(2, 7);
  const br = rand(0, 2);
  const bc = rand(0, 2);
  const rows = [r0, r0 + 1, r0 + 2];
  const cols = [c0, c0 + 1, c0 + 2];
  return num('곱셈표의 ? 에 알맞은 수는?', rows[br] * cols[bc], {
    visual: <NumberGrid op="×" rows={rows} cols={cols} blank={[br, bc]} />,
    hint: `왼쪽 수 ${rows[br]}와 위의 수 ${cols[bc]}를 곱해요.`,
    explain: `${rows[br]} × ${cols[bc]} = ${rows[br] * cols[bc]}`,
  });
};

const tableStep = () => {
  const n = rand(3, 9);
  return num(`곱셈표에서 ${n}단의 곱은 몇씩 커질까요?`, n, {
    visual: <PatternRow items={[n, n * 2, n * 3, n * 4]} showQuestion={false} />,
    explain: `${n}단은 ${n}씩 커져요.`,
  });
};

const swapOrder = () => {
  const a = rand(2, 9);
  let b = rand(2, 9);
  if (b === a) b = a === 9 ? 8 : a + 1;
  const answer = `${b} × ${a}`;
  const wrongs = [...new Set([`${a} × ${b === 9 ? b - 1 : b + 1}`, `${b} × ${b}`, `${a} × ${a}`, `${b} × ${a === 9 ? a - 1 : a + 1}`])]
    .filter((s) => s !== answer && s !== `${a} × ${b}`)
    .slice(0, 3);
  return choice(`${a} × ${josa(String(b), '과/와')} 곱이 같은 것은?`, answer, wrongs, {
    explain: '곱하는 두 수의 순서를 바꾸어도 곱은 같아요.',
  });
};

/* =================== 2학기 3단원 · 길이 재기 (m) =================== */

const mcm = (cm) => (cm % 100 === 0 ? `${cm / 100}m` : cm < 100 ? `${cm}cm` : `${Math.floor(cm / 100)}m ${cm % 100}cm`);

const mFact = () => num('1m는 몇 cm일까요?', 100, { unit: 'cm', explain: '1m = 100cm예요. 1cm가 100번 모이면 1m!' });

const mToCm = () => {
  const m = rand(1, 3);
  const c = rand(1, 19) * 5;
  return num(`${m}m ${c}cm는 몇 cm일까요?`, m * 100 + c, {
    unit: 'cm',
    hint: '1m = 100cm예요.',
    explain: `${m}m는 ${m * 100}cm이니까 ${m * 100} + ${c} = ${m * 100 + c}cm예요.`,
  });
};

const cmToM = () => {
  const m = rand(1, 3);
  const c = rand(1, 8) * 10 + rand(1, 9);
  const v = m * 100 + c;
  const wrongs = [`${m * 10 + Math.floor(c / 10)}m ${c % 10}cm`, `${m}m ${Math.floor(c / 10)}cm`, `${m + 1}m ${c}cm`];
  return choice(`${v}cm는 몇 m 몇 cm일까요?`, mcm(v), wrongs, {
    hint: '100cm가 1m예요. 백의 자리 숫자가 m가 돼요.',
    explain: `${v}cm = ${mcm(v)}`,
  });
};

const jump = () => {
  const cm = rand(11, 38) * 10;
  return choice('🦘 캥거루 히어로가 뛴 거리는 몇 m 몇 cm일까요?', mcm(cm), shuffle([mcm(cm + 10), mcm(cm - 10), mcm(cm + 100), mcm(cm - 100)]).slice(0, 3), {
    visual: <JumpTrack cm={cm} />,
    hint: '큰 눈금이 1m, 작은 눈금 한 칸이 10cm예요.',
    explain: `${Math.floor(cm / 100)}m에서 작은 칸 ${(cm % 100) / 10}개를 더 갔으니 ${mcm(cm)}예요.`,
  });
};

const mAdd = () => {
  const a = rand(1, 3) * 100 + rand(1, 5) * 10;
  const b = rand(1, 2) * 100 + rand(1, 4) * 10;
  const s = a + b;
  return choice(`${mcm(a)} + ${mcm(b)} = ?`, mcm(s), [mcm(s + 10), mcm(s - 100), mcm(s + 100)], {
    hint: 'm는 m끼리, cm는 cm끼리 더해요.',
    explain: `${mcm(a)} + ${mcm(b)} = ${mcm(s)}`,
  });
};

const mSub = () => {
  const a = rand(3, 5) * 100 + rand(5, 9) * 10;
  const b = rand(1, 2) * 100 + rand(1, 4) * 10;
  const d = a - b;
  return choice(`${mcm(a)} - ${mcm(b)} = ?`, mcm(d), [mcm(d + 10), mcm(d - 100), mcm(d + 100)], {
    hint: 'm는 m끼리, cm는 cm끼리 빼요.',
    explain: `${mcm(a)} - ${mcm(b)} = ${mcm(d)}`,
  });
};

const mEstimate = () =>
  pickOne([
    () => choice('교실 문의 높이는 약 몇 m일까요?', '약 2m', ['약 20m', '약 2cm'], { explain: '교실 문은 어른 키보다 조금 높은 약 2m예요.' }),
    () => choice('버스의 길이는 약 얼마일까요?', '약 10m', ['약 10cm', '약 100m'], { explain: '버스는 약 10m예요. 양팔을 10번 벌린 길이쯤!' }),
    () => choice('m로 재는 것이 더 알맞은 것은?', '🏫 운동장 트랙의 길이', ['✏️ 연필의 길이', '📱 휴대폰의 길이'], { explain: '긴 길이는 m, 짧은 길이는 cm로 재면 편해요.' }),
  ])();

const armSpan = () => {
  const n = rand(2, 6);
  return num(`양팔을 벌린 길이는 약 1m예요. 칠판의 길이가 양팔 ${n}번이면 약 몇 m일까요?`, n, {
    unit: 'm',
    explain: `1m가 ${n}번이니 약 ${n}m예요.`,
  });
};

const whoFarther = () => {
  const a = rand(12, 18) * 10;
  let b = rand(12, 18) * 10;
  if (b === a) b += 10;
  const winner = a > b ? '🧒 서준' : '🦸 민혁';
  return choice(`서준이는 ${mcm(a)}, 민혁이는 ${b}cm를 뛰었어요. 누가 더 멀리 뛰었을까요?`, winner, [a > b ? '🦸 민혁' : '🧒 서준'], {
    hint: '단위를 cm로 똑같이 맞춰서 비교해요.',
    explain: `${mcm(a)} = ${a}cm, ${a}cm와 ${b}cm를 비교하면 더 멀리 뛴 친구는 ${winner.split(' ')[1]}이에요.`,
  });
};

/* =================== 2학기 5단원 · 표와 그래프 =================== */

const HEROES = [
  ['🕷️', '거미'],
  ['🦇', '박쥐'],
  ['⚡', '번개'],
  ['🛡️', '방패'],
];
const votes = () => {
  const c = sample([1, 2, 3, 4, 5, 6], 4);
  return HEROES.map(([e, n], i) => ({ e, n, c: c[i] }));
};

const voteCount = () => {
  const v = votes();
  const k = rand(0, 3);
  return num(`투표 카드를 세어 보세요. ${v[k].e} ${v[k].n} 히어로를 고른 친구는 몇 명?`, v[k].c, {
    unit: '명',
    visual: <VoteBoard votes={v.map((x) => [x.e, x.c])} />,
    hint: '센 카드는 마음속으로 ✓ 표시하며 세어요.',
    explain: `${v[k].n} 히어로는 ${v[k].c}명이에요.`,
  });
};

const tableBlank = () => {
  const v = votes();
  const k = rand(0, 3);
  return num('합계를 보고 ? 에 알맞은 수를 구해요.', v[k].c, {
    unit: '명',
    visual: <TallyTable rows={v.map((x) => [x.e, x.c])} blank={k} />,
    hint: '합계에서 나머지 수를 모두 빼요.',
    explain: `? 는 ${v[k].c}명이에요.`,
  });
};

const tableTotal = () => {
  const v = votes();
  const sum = v.reduce((a, x) => a + x.c, 0);
  return num('조사한 친구는 모두 몇 명일까요?', sum, {
    unit: '명',
    visual: <TallyTable rows={v.map((x) => [x.e, x.c])} hideTotal />,
    explain: `${v.map((x) => x.c).join(' + ')} = ${sum}명`,
  });
};

const tableMost = () => {
  const v = votes();
  const top = v.reduce((a, x) => (x.c > a.c ? x : a));
  return choice('가장 많은 친구가 좋아하는 히어로는?', `${top.e} ${top.n}`, v.filter((x) => x !== top).map((x) => `${x.e} ${x.n}`), {
    visual: <TallyTable rows={v.map((x) => [x.e, x.c])} />,
    explain: `${top.n} 히어로가 ${top.c}명으로 가장 많아요.`,
  });
};

const graphLeast = () => {
  const v = votes();
  const low = v.reduce((a, x) => (x.c < a.c ? x : a));
  return choice('○ 그래프를 보고, 가장 적은 친구가 고른 히어로는?', `${low.e} ${low.n}`, v.filter((x) => x !== low).map((x) => `${x.e} ${x.n}`), {
    visual: <CircleGraph rows={v.map((x) => [x.e, x.c])} />,
    hint: '○가 가장 낮게 쌓인 줄을 찾아요.',
    explain: `${low.n} 히어로가 ${low.c}명으로 가장 적어요.`,
  });
};

const graphN = () => {
  const v = votes();
  const k = rand(0, 3);
  return choice(`○ 그래프에서 ○가 ${v[k].c}개인 히어로는?`, `${v[k].e} ${v[k].n}`, v.filter((_, i) => i !== k).map((x) => `${x.e} ${x.n}`), {
    visual: <CircleGraph rows={v.map((x) => [x.e, x.c])} />,
    explain: `${v[k].n} 히어로의 ○가 ${v[k].c}개예요.`,
  });
};

const graphDiff = () => {
  const v = votes();
  const hi = Math.max(...v.map((x) => x.c));
  const lo = Math.min(...v.map((x) => x.c));
  return num('가장 많은 히어로는 가장 적은 히어로보다 몇 명 더 많을까요?', hi - lo, {
    unit: '명',
    visual: <CircleGraph rows={v.map((x) => [x.e, x.c])} />,
    hint: '가장 높은 줄과 가장 낮은 줄의 ○ 수를 빼요.',
    explain: `${hi} - ${lo} = ${hi - lo}명`,
  });
};

const graphOrder = () => {
  const v = votes().slice(0, 3);
  const sorted = [...v].sort((a, b) => b.c - a.c);
  return order('많은 순서대로 눌러요!', sorted.map((x) => `${x.e} ${x.c}명`), {
    visual: <CircleGraph rows={v.map((x) => [x.e, x.c])} />,
    explain: `${sorted.map((x) => x.n).join(' → ')} 순서예요.`,
  });
};

const tableGood = () =>
  choice('조사한 내용을 "표"로 나타내면 좋은 점은?', '전체 수(합계)를 쉽게 알 수 있어요', ['누가 무엇을 골랐는지 알 수 있어요', '그림이 예뻐져요'], {
    explain: '표에는 합계가 있어서 모두 몇 명인지 바로 알 수 있어요.',
  });

const graphGood = () =>
  choice('"그래프"로 나타내면 좋은 점은?', '가장 많은 것과 적은 것을 한눈에 알 수 있어요', ['누가 무엇을 골랐는지 알 수 있어요', '글자를 안 써도 돼요'], {
    explain: '그래프는 높이를 비교하면 많고 적음이 한눈에 보여요.',
  });

/* =================== 2학기 6단원 · 규칙 찾기 =================== */

const SYMBOLS = ['🔴', '🔵', '🟡', '🟢', '⭐', '🌙', '❤️', '🔺'];

const repeatPattern = () => {
  const len = rand(2, 3);
  const unit = sample(SYMBOLS, len);
  if (len === 3 && Math.random() < 0.5) unit[2] = unit[1];
  const total = len * 2 + rand(0, len - 1);
  const seq = Array.from({ length: total }, (_, i) => unit[i % len]);
  const answer = unit[total % len];
  const opts = [...new Set([...unit, ...sample(SYMBOLS, 3)])].filter((s) => s !== answer).slice(0, 2);
  return choice('규칙에 맞게 ? 에 올 것을 골라요!', answer, opts, {
    visual: <PatternRow items={seq} />,
    hint: '반복되는 묶음을 찾아 손으로 가려 봐요.',
    explain: `${unit.join('')} 가 계속 반복돼요.`,
  });
};

const numberPattern = () => {
  const step = rand(2, 9);
  const start = rand(1, 12);
  const seq = [0, 1, 2, 3, 4].map((k) => start + k * step);
  return num('수의 규칙을 찾아 ? 에 알맞은 수를 구해요.', start + 5 * step, {
    visual: <PatternRow items={seq} />,
    hint: '옆의 수와 얼마씩 차이 나는지 빼 봐요.',
    explain: `${step}씩 커지는 규칙이라 ${seq[4]} + ${step} = ${start + 5 * step}이에요.`,
  });
};

const addTable = () => {
  const r0 = rand(1, 6);
  const c0 = rand(1, 6);
  const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
  const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
  const br = rand(1, 3);
  const bc = rand(1, 3);
  return num('덧셈표의 규칙을 찾아 ? 에 알맞은 수를 써요.', rows[br] + cols[bc], {
    visual: <NumberGrid op="+" rows={rows} cols={cols} blank={[br, bc]} />,
    hint: '오른쪽으로 갈수록, 아래로 갈수록 1씩 커져요.',
    explain: `${rows[br]} + ${cols[bc]} = ${rows[br] + cols[bc]}`,
  });
};

const fiveRule = () =>
  choice('곱셈표에서 5단 곱의 일의 자리 숫자는 어떤 규칙이 있을까요?', '5와 0이 번갈아 나와요', ['항상 5예요', '1씩 커져요'], {
    visual: <PatternRow items={[5, 10, 15, 20, 25, 30]} showQuestion={false} />,
    explain: '5, 10, 15, 20… 일의 자리가 5, 0, 5, 0으로 반복돼요.',
  });

const calendarRule = () => {
  const d = rand(2, 12);
  const start = rand(0, 6);
  const target = d + 7;
  return num(`${d}일과 같은 요일인 다음 주의 날짜는?`, target, {
    unit: '일',
    visual: <Calendar startDay={start} days={30} marks={{ [d]: '⭐' }} hide={[target]} />,
    hint: '달력에서 바로 아래 칸은 7일 뒤예요.',
    explain: `일주일은 7일! ${d} + 7 = ${target}일이에요.`,
  });
};

const stairs = () =>
  num('계단 모양으로 한 줄씩 더 쌓아요. 다음 모양에는 쌓기나무가 모두 몇 개 필요할까요?', 10, {
    unit: '개',
    visual: <CubeStack heights={[1, 2, 3]} />,
    hint: '지금은 1 + 2 + 3 = 6개, 다음에는 4개짜리 줄이 하나 더 생겨요.',
    explain: '1 + 2 + 3 + 4 = 10개예요.',
  });

/* =================== banks =================== */

const STORY_INTRO = '틀려도 괜찮아요. 히어로는 다시 일어나니까!';

export const MATH_BANKS = {
  'math-5': {
    hero: '📐',
    story: '도형 설계사가 되어 원, 삼각형, 사각형, 오각형, 육각형을 찾고 쌓기나무 성을 세어요!',
    build: () => fromPool([shapeName, shapeCorners, shapeSides, circleFact, shapeCount, tangram, cubes, mostCorners, addCorners, cubes, shapeCount], 10, [shapeFind]),
  },
  'math-7': {
    hero: '📏',
    story: '히어로 공방의 장비를 자로 재어 주세요. 1 cm가 몇 번인지 세면 길이를 알 수 있어요!',
    build: () => fromPool([rulerZero, rulerOffset, rulerAbout, cmTimes, cmEstimate, clipUnit, spanWhy, rulerHow, cmDiff, rulerOffset], 10, [rulerZero]),
  },
  'math-8': {
    hero: '🧺',
    story: '장난감 방이 엉망이에요! 기준을 정해서 나누고, 몇 개인지 세어 정리해요.',
    build: () => fromPool([sortVehicle, sortLegs, sortUse, goodRule, countAfterSort, mostAfterSort, sortWhy, countAfterSort], 8, [sortColor]),
  },
  'math-9': {
    hero: '🏦',
    story: '천 블록 은행에 오신 걸 환영해요! 1000이 몇 개인지 세어 금고 비밀번호를 풀어요.',
    build: () => fromPool([thousandFact, manyThousands, placeValue, readNumber, writeNumber, skipCount, compare4, less100, blocksRead], 10, [blocksRead]),
  },
  'math-10': {
    hero: '🥊',
    story: '구구단 히어로 리그 개막! 곱셈구구를 빠르고 정확하게 외워서 챔피언 벨트를 차지해요.',
    build: () => [
      timesGroups(),
      ...[timesFact, timesFact, timesFact, timesFact].map((f) => f()),
      missingFactor(),
      zeroOne(),
      timesWord(),
      timesTable(),
      tableStep(),
      swapOrder(),
      timesFact(),
    ],
  },
  'math-11': {
    hero: '🦘',
    story: '줄자 점프 대회! 1m는 100cm라는 비밀을 알면 누가 더 멀리 뛰었는지 알 수 있어요.',
    build: () => fromPool([mToCm, cmToM, jump, mAdd, mSub, mEstimate, armSpan, whoFarther, jump], 10, [mFact]),
  },
  'math-12': {
    hero: '🗳️',
    story: '히어로 인기투표 결과가 나왔어요! 표와 ○ 그래프로 정리해서 1등 히어로를 뽑아요.',
    build: () => fromPool([tableBlank, tableTotal, tableMost, graphLeast, graphN, graphDiff, graphOrder, tableGood, graphGood], 9, [voteCount]),
  },
  'math-6': {
    hero: '🕵️',
    story: `수학 월드의 보스 성! 숨은 규칙을 찾고, 지금까지 배운 것을 모두 모아 보스를 이겨요. ${STORY_INTRO}`,
    build: () => [
      repeatPattern(),
      numberPattern(),
      addTable(),
      fiveRule(),
      calendarRule(),
      stairs(),
      ...shuffle([blocksRead, addSub, shapeCorners, rulerOffset, groupsTimes, timesFact, mToCm, tableMost])
        .slice(0, 6)
        .map((f) => f()),
    ],
  },
};

export default function MathQuest(props) {
  return <QuestGame banks={MATH_BANKS} {...props} />;
}
