import QuestGame from '../QuestGame';
import { build, choice, choiceInOrder, clock, fromPool, graph, josa, num, order, pickOne, rand, sample, shuffle, sort } from '../q';
import AnalogClock from '../../math/TrainStation/AnalogClock';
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
  Vertical,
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
    explain: kind === 'circle' ? '어느 쪽에서 보아도 똑같이 동그란 모양은 원이에요.' : `꼭짓점이 ${CORNERS[kind]}개라서 ${josa(answer, '이에요/예요')}.`,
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
    { hint: '삼각형은 3개, 사각형은 4개… 이름 앞 숫자를 봐요!', explain: `변이 ${n}개면 ${josa(SHAPE_NAMES[kind], '이에요/예요')}.` },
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
    explain: `${per}의 ${g}배는 ${per} × ${g} = ${josa(per * g, '이에요/예요')}.`,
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
    explain: `1000이 ${th}개, 100이 ${h}개, 10이 ${t}개, 1이 ${o}개면 ${josa(String(v), '이에요/예요')}.`,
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
  return choice(`${josa(String(n), '을/를')} 바르게 읽은 것은?`, toKorean(n), forms.slice(1).map(toKorean), {
    hint: '0이 있는 자리는 읽지 않아요.',
    explain: `${josa(String(n), '은/는')} ${toKorean(n)}라고 읽어요.`,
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
    explain: `${seq[3]} 다음은 ${josa(start + 4 * step, '이에요/예요')}.`,
  });
};

const compare4 = () => {
  const a = rand(2, 8) * 1000 + rand(0, 9) * 100 + rand(0, 9) * 10 + rand(0, 9);
  const delta = pickOne([100, 10, 1, -100, -10, -1]) * rand(1, 3);
  const b = a + delta;
  const big = Math.max(a, b);
  return choice('더 큰 수를 골라요!', String(big), [String(Math.min(a, b))], {
    hint: '천의 자리부터 차례로 비교해요. 같으면 다음 자리로!',
    explain: `${josa(String(big), '이/가')} 더 커요.`,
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
    explain: `${a} × ${b} = ${a * b}이니까 □는 ${josa(String(b), '이에요/예요')}.`,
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
      return num(`1 × ${n} = ?`, n, { explain: `1에 어떤 수를 곱하면 그 수 그대로, ${josa(String(n), '이에요/예요')}.` });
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
    explain: `${mcm(a)} = ${a}cm, ${a}cm와 ${b}cm를 비교하면 더 멀리 뛴 친구는 ${josa(winner.split(' ')[1], '이에요/예요')}.`,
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
    explain: `${step}씩 커지는 규칙이라 ${seq[4]} + ${step} = ${josa(start + 5 * step, '이에요/예요')}.`,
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

/* =================== 1학기 1단원 · 세 자리 수 (기본) =================== */

const threeDigit = () => rand(1, 9) * 100 + rand(0, 9) * 10 + rand(0, 9);

const buildThree = () => {
  const n = threeDigit();
  return build(`블록 공장 주문! ${josa(String(n), '을/를')} 블록으로 만들어요.`, n, {
    hint: `백의 자리 ${Math.floor(n / 100)}, 십의 자리 ${Math.floor(n / 10) % 10}, 일의 자리 ${josa(n % 10, '이에요/예요')}.`,
    explain: `100이 ${Math.floor(n / 100)}개, 10이 ${Math.floor(n / 10) % 10}개, 1이 ${n % 10}개면 ${josa(String(n), '이에요/예요')}.`,
  });
};

const hundredFact = () =>
  pickOne([
    () => num('10이 10개이면 얼마일까요?', 100, { visual: <Blocks t={10} />, explain: '10이 10개이면 100(백)이에요.' }),
    () => num('99보다 1 큰 수는 얼마일까요?', 100, { explain: '99 다음 수는 100(백)이에요.' }),
    () => num('100은 90보다 얼마 더 큰 수일까요?', 10, { explain: '90에서 10을 더하면 100이에요.' }),
  ])();

const manyHundreds = () => {
  const n = rand(2, 9);
  return num(`100이 ${n}개이면 얼마일까요?`, n * 100, {
    visual: <Blocks h={n} />,
    explain: `100이 ${n}개이면 ${n}00, ${DIGIT[n]}백이에요.`,
  });
};

const blocksThree = () => {
  const h = rand(1, 6);
  const t = rand(0, 6);
  const o = rand(0, 8);
  const v = h * 100 + t * 10 + o;
  return num('블록이 나타내는 수는 얼마일까요?', v, {
    visual: <Blocks h={h} t={t} o={o} />,
    hint: '파란 판은 100, 초록 막대는 10, 노란 칸은 1이에요.',
    explain: `100이 ${h}개, 10이 ${t}개, 1이 ${o}개면 ${josa(String(v), '이에요/예요')}.`,
  });
};

const placeThree = () => {
  const digits = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
  const n = Number(digits.join(''));
  const p = rand(0, 2);
  const d = digits[p];
  const val = d * 10 ** (2 - p);
  return choiceInOrder(`${n}에서 숫자 ${d}는 얼마를 나타낼까요?`, [d * 100, d * 10, d].map(String), String(val), {
    hint: '왼쪽부터 백의 자리, 십의 자리, 일의 자리예요.',
    explain: `${d}는 ${['백', '십', '일'][p]}의 자리 숫자라서 ${val}을 나타내요.`,
  });
};

const readThree = () => {
  const a = rand(2, 9);
  const b = rand(1, 9);
  const c = rand(1, 9);
  const forms = shuffle([a * 100 + b * 10 + c, a * 100 + c, a * 100 + b * 10, a * 100 + c * 10 + b]).filter(
    (v, i, arr) => arr.indexOf(v) === i,
  );
  const n = forms[0];
  return choice(`${josa(String(n), '을/를')} 바르게 읽은 것은?`, toKorean(n), forms.slice(1).map(toKorean), {
    hint: '0이 있는 자리는 읽지 않아요.',
    explain: `${josa(String(n), '은/는')} ${josa(toKorean(n), '이라고/라고')} 읽어요.`,
  });
};

const writeThree = () => {
  const n = rand(1, 9) * 100 + pickOne([0, rand(1, 9)]) * 10 + rand(0, 9);
  return num(`"${toKorean(n)}"${josa(toKorean(n), "을/를").slice(-1)} 수로 쓰면?`, n, { hint: '읽지 않은 자리에는 0을 써요.', explain: `${toKorean(n)} = ${n}` });
};

const expandThree = () => {
  const h = rand(1, 9);
  const t = rand(1, 9);
  const o = rand(1, 9);
  const n = h * 100 + t * 10 + o;
  return num(`${n} = ${h * 100} + □ + ${o}\n□에 알맞은 수는?`, t * 10, {
    hint: `${t}는 십의 자리 숫자예요.`,
    explain: `${n} = ${h * 100} + ${t * 10} + ${josa(String(o), '이에요/예요')}.`,
  });
};

/* ---------- 뛰어 세기 · 크기 비교 ---------- */

const skipThree = () => {
  const step = pickOne([100, 10, 1]);
  const back = Math.random() < 0.3;
  const start = back ? rand(5, 9) * 100 + rand(5, 9) * 10 + rand(5, 9) : rand(1, 5) * 100 + rand(0, 4) * 10 + rand(0, 5);
  const d = back ? -step : step;
  const seq = [0, 1, 2, 3].map((k) => start + k * d);
  return num(`${step}씩 ${back ? '거꾸로 ' : ''}뛰어 세었어요. ? 에 알맞은 수는?`, start + 4 * d, {
    visual: <PatternRow items={seq} />,
    hint: `${step === 100 ? '백' : step === 10 ? '십' : '일'}의 자리 숫자가 1씩 ${back ? '작아져요' : '커져요'}.`,
    explain: `${seq[3]} 다음은 ${josa(start + 4 * d, '이에요/예요')}.`,
  });
};

const compareThree = () => {
  const a = threeDigit();
  let b = a + pickOne([100, 10, 1, -100, -10, -1]) * rand(1, 3);
  if (b < 100 || b > 999) b = a + 10 <= 999 ? a + 10 : a - 10;
  const big = Math.max(a, b);
  return choice('더 큰 수를 골라요!', String(big), [String(Math.min(a, b))], {
    hint: '백의 자리부터 비교해요. 같으면 십의 자리, 그다음 일의 자리!',
    explain: `${josa(String(big), '이/가')} 더 커요.`,
  });
};

const orderThree = () => {
  const base = rand(2, 8) * 100;
  const nums = [...new Set([base + rand(10, 99), base + rand(10, 99), base + 100 + rand(0, 99), base - 100 + rand(0, 99)])].slice(0, 3);
  while (nums.length < 3) nums.push(nums[nums.length - 1] + 7);
  const sorted = [...nums].sort((x, y) => x - y);
  return order('작은 수부터 차례로 눌러요!', sorted.map(String), {
    hint: '백의 자리 숫자부터 비교해 봐요.',
    explain: `${sorted.join(' < ')} 순서예요.`,
  });
};

const compareSide = () => {
  const a = threeDigit();
  let b = Math.floor(a / 10) * 10 + ((a % 10) + rand(1, 8)) % 10;
  if (b === a) b = a === 999 ? 998 : a + 1;
  const ans = a > b ? '◀ 왼쪽 수가 커요' : '오른쪽 수가 커요 ▶';
  return choiceInOrder(`${a}  ○  ${b}\n어느 쪽이 더 클까요?`, ['◀ 왼쪽 수가 커요', '오른쪽 수가 커요 ▶'], ans, {
    hint: '백의 자리와 십의 자리가 같아요. 일의 자리를 비교해요!',
    explain: `${josa(Math.max(a, b), '이/가')} 더 커요.`,
  });
};

const between = () => {
  const n = rand(1, 8) * 100 + rand(1, 8) * 10 + rand(1, 8);
  return num(`${josa(n - 1, '과/와')} ${n + 1} 사이에 있는 수는?`, n, { explain: `${n - 1}, ${n}, ${n + 1}! 가운데 수는 ${josa(String(n), '이에요/예요')}.` });
};

/* =================== 1학기 2단원 · 쌓기나무 =================== */

const STACK_SHAPES = [
  { h: [1, 1, 1], say: '1층에 3개가 옆으로 나란히 있어요.' },
  { h: [1, 2, 1], say: '1층에 3개가 나란히 있고, 가운데 쌓기나무 위에 1개가 있어요.' },
  { h: [2, 1, 1], say: '1층에 3개가 나란히 있고, 왼쪽 쌓기나무 위에 1개가 있어요.' },
  { h: [1, 1, 2], say: '1층에 3개가 나란히 있고, 오른쪽 쌓기나무 위에 1개가 있어요.' },
  { h: [3, 1], say: '1층에 2개가 있고, 왼쪽 쌓기나무 위로 2개를 더 쌓았어요.' },
  { h: [1, 3], say: '1층에 2개가 있고, 오른쪽 쌓기나무 위로 2개를 더 쌓았어요.' },
  { h: [2, 2], say: '1층에 2개, 2층에 2개가 똑같이 쌓여 있어요.' },
  { h: [1, 2, 3], say: '왼쪽부터 1개, 2개, 3개로 계단처럼 쌓았어요.' },
];
const stackKey = (s) => s.h.join('-');

const stackPick = () => {
  const [target, ...others] = sample(STACK_SHAPES, 3);
  return choice(
    `설명대로 쌓은 모양을 골라요!\n"${target.say}"`,
    { label: '', visual: <CubeStack small heights={target.h} /> },
    others.map((o) => ({ label: '', visual: <CubeStack small heights={o.h} /> })),
    { cols: 3, hint: '1층에 몇 개, 2층은 어느 쪽 위에 있는지 차례로 봐요.', explain: target.say },
  );
};

const stackDescribe = () => {
  const [target, ...others] = sample(STACK_SHAPES, 3);
  return choice('이 모양을 바르게 설명한 것은?', target.say, others.map((o) => o.say), {
    visual: <CubeStack heights={target.h} />,
    cols: 1,
    explain: target.say,
  });
};

const stackFloor = () => {
  const s = pickOne(STACK_SHAPES.filter((x) => Math.max(...x.h) >= 2));
  const second = s.h.filter((v) => v >= 2).length;
  return Math.random() < 0.5
    ? num('1층에 놓인 쌓기나무는 몇 개일까요?', s.h.length, { unit: '개', visual: <CubeStack heights={s.h} />, explain: `1층에는 ${s.h.length}개가 있어요.` })
    : num('2층에 놓인 쌓기나무는 몇 개일까요?', second, { unit: '개', visual: <CubeStack heights={s.h} />, explain: `2층에는 ${second}개가 있어요.` });
};

const stackTotal = () => {
  const s = pickOne(STACK_SHAPES);
  const total = s.h.reduce((a, b) => a + b, 0);
  return num('똑같이 쌓으려면 쌓기나무가 몇 개 필요할까요?', total, {
    unit: '개',
    visual: <CubeStack heights={s.h} />,
    hint: '1층부터 층마다 세어서 더해요.',
    explain: `모두 ${total}개가 필요해요.`,
  });
};

const stackSame = () => {
  const s = pickOne(STACK_SHAPES);
  return choice('왼쪽 모양과 똑같이 쌓은 것은?', { label: '', visual: <CubeStack small heights={s.h} /> }, sample(STACK_SHAPES.filter((x) => stackKey(x) !== stackKey(s)), 2).map((o) => ({ label: '', visual: <CubeStack small heights={o.h} /> })), {
    visual: <CubeStack heights={s.h} />,
    cols: 1,
    explain: '층마다 개수와 위치가 같아야 똑같은 모양이에요.',
  });
};

const positionWords = () =>
  choice('쌓기나무 모양을 설명할 때 쓰는 말이 아닌 것은?', '맛있는', ['왼쪽', '위', '앞'], {
    explain: '위, 아래, 앞, 뒤, 왼쪽, 오른쪽 같은 위치를 나타내는 말로 설명해요.',
  });

/* =================== 1학기 3단원 · 덧셈 (받아올림) =================== */

const carryPair = () => {
  for (;;) {
    const a = rand(14, 68);
    const b = rand(7, 99 - a);
    if ((a % 10) + (b % 10) >= 10 && a + b <= 99) return [a, b];
  }
};

const addVertical = () => {
  const [a, b] = carryPair();
  return num('세로셈으로 계산해요!', a + b, {
    visual: <Vertical a={a} b={b} op="+" />,
    hint: `일의 자리 ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}! 10은 십의 자리로 받아올려요.`,
    explain: `${a} + ${b} = ${a + b}`,
  });
};

const addOneDigit = () => {
  const a = rand(2, 8) * 10 + rand(5, 9);
  const b = rand(10 - (a % 10), 9);
  return num(`${a} + ${b} = ?`, a + b, {
    hint: `${josa(String(b), '을/를')} 둘로 나누어 ${josa(String(a), '을/를')} 먼저 ${Math.ceil(a / 10) * 10}으로 만들어 봐요.`,
    explain: `${a} + ${b} = ${a + b}`,
  });
};

const addBuild = () => {
  const [a, b] = carryPair();
  return build(`${a} + ${b}의 답을 블록으로 만들어요!`, a + b, {
    places: ['t', 'o'],
    hint: '일의 블록이 10개가 넘으면 10 막대 1개로 바꿔요.',
    explain: `${a} + ${b} = ${a + b}`,
  });
};

const carryWhy = () =>
  choice('27 + 15에서 일의 자리 7 + 5 = 12예요. 12의 10은 어떻게 할까요?', '십의 자리로 받아올려요', ['버려요', '일의 자리에 12라고 써요'], {
    visual: <Vertical a={27} b={15} op="+" />,
    explain: '10은 십의 자리로 받아올려 1이라고 작게 쓰고, 일의 자리에는 2를 써요.',
  });

const addSmart = () =>
  choice('29 + 15를 쉽게 계산하는 방법은?', '29를 30으로 보고 30 + 15 = 45, 45 - 1', ['29와 15를 그냥 붙여 2915', '15를 50으로 바꿔 더해요'], {
    explain: '29는 30보다 1 작아요. 30 + 15 = 45에서 1을 빼면 44!',
  });

const addWord = () => {
  const [a, b] = carryPair();
  return pickOne([
    () => num(`서준이는 구슬 ${a}개, 동생은 ${b}개를 가지고 있어요. 모두 몇 개일까요?`, a + b, { unit: '개', explain: `${a} + ${b} = ${a + b}개` }),
    () => num(`버스에 ${a}명이 타고 있었는데 ${b}명이 더 탔어요. 모두 몇 명일까요?`, a + b, { unit: '명', explain: `${a} + ${b} = ${a + b}명` }),
  ])();
};

/* =================== 1학기 3단원 · 뺄셈 · 관계 · □ · 세 수 =================== */

const borrowPair = () => {
  for (;;) {
    const a = rand(31, 95);
    const b = rand(12, a - 8);
    if (a % 10 < b % 10 && b >= 10) return [a, b];
  }
};

const subVertical = () => {
  const [a, b] = borrowPair();
  return num('세로셈으로 계산해요!', a - b, {
    visual: <Vertical a={a} b={b} op="-" />,
    hint: `일의 자리 ${a % 10}에서 ${josa(b % 10, '을/를')} 뺄 수 없어요. 십의 자리에서 10을 받아내려요.`,
    explain: `${a} - ${b} = ${a - b}`,
  });
};

const subOneDigit = () => {
  const a = rand(3, 9) * 10 + rand(0, 4);
  const b = rand((a % 10) + 1, 9);
  return num(`${a} - ${b} = ?`, a - b, { hint: '십의 자리에서 10을 받아내려 계산해요.', explain: `${a} - ${b} = ${a - b}` });
};

const relation = () => {
  const [a, b] = carryPair();
  const s = a + b;
  return choice(`${a} + ${b} = ${s}를 뺄셈식으로 바르게 나타낸 것은?`, `${s} - ${b} = ${a}`, [`${a} - ${b} = ${s}`, `${b} - ${s} = ${a}`], {
    hint: '가장 큰 수(전체)에서 한 부분을 빼면 다른 부분이 나와요.',
    explain: `${s} - ${b} = ${a}, ${s} - ${a} = ${b}로 나타낼 수 있어요.`,
  });
};

const boxFind = () => {
  const [a, b] = carryPair();
  const s = a + b;
  return pickOne([
    () => num(`□ + ${b} = ${s}\n□에 알맞은 수는?`, a, { hint: `□는 ${s} - ${b}로 구할 수 있어요.`, explain: `${s} - ${b} = ${a}` }),
    () => num(`${a} + □ = ${s}\n□에 알맞은 수는?`, b, { hint: `□는 ${s} - ${a}로 구할 수 있어요.`, explain: `${s} - ${a} = ${b}` }),
    () => num(`□ - ${b} = ${a}\n□에 알맞은 수는?`, s, { hint: `□는 ${a} + ${b}로 구할 수 있어요.`, explain: `${a} + ${b} = ${s}` }),
    () => num(`${s} - □ = ${a}\n□에 알맞은 수는?`, b, { hint: `□는 ${s} - ${a}로 구할 수 있어요.`, explain: `${s} - ${a} = ${b}` }),
  ])();
};

const threeNums = () => {
  const a = rand(15, 45);
  const b = rand(11, 30);
  const c = rand(5, Math.min(25, a + b - 1));
  return Math.random() < 0.5
    ? num(`${a} + ${b} - ${c} = ?`, a + b - c, { hint: '앞에서부터 차례로 계산해요.', explain: `${a} + ${b} = ${a + b}, ${a + b} - ${c} = ${a + b - c}` })
    : num(`${a + b} - ${b} + ${c} = ?`, a + c, { hint: '앞에서부터 차례로 계산해요.', explain: `${a + b} - ${b} = ${a}, ${a} + ${c} = ${a + c}` });
};

const subWord = () => {
  const [a, b] = borrowPair();
  return pickOne([
    () => num(`사탕 ${a}개 중에서 ${b}개를 친구들에게 나누어 주었어요. 남은 사탕은?`, a - b, { unit: '개', explain: `${a} - ${b} = ${a - b}개` }),
    () => num(`줄넘기를 서준이는 ${a}번, 민혁이는 ${b}번 했어요. 서준이가 몇 번 더 했을까요?`, a - b, { unit: '번', explain: `${a} - ${b} = ${a - b}번` }),
  ])();
};

/* =================== 1학기 6단원 · 곱셈 (처음 배우기) =================== */

const CANDY = ['🍬', '🍭', '🍩', '🍓', '🐟', '⭐'];

const howManyGroups = () => {
  const per = pickOne([2, 3, 4, 5]);
  const g = rand(2, 5);
  return num(`${per}개씩 묶으면 몇 묶음일까요?`, g, {
    unit: '묶음',
    visual: <Groups groups={g} per={per} emoji={pickOne(CANDY)} />,
    explain: `${per * g}개는 ${per}개씩 ${g}묶음이에요.`,
  });
};

const groupsName = () => {
  const per = rand(2, 5);
  let g = rand(2, 5);
  if (g === per) g = per === 5 ? 4 : per + 1;
  return choice('그림은 몇씩 몇 묶음일까요?', `${per}씩 ${g}묶음`, [`${g}씩 ${per}묶음`, `${per}씩 ${g + 1}묶음`, `${per + 1}씩 ${g}묶음`], {
    visual: <Groups groups={g} per={per} emoji={pickOne(CANDY)} />,
    explain: `한 묶음에 ${per}개씩, ${g}묶음이에요.`,
  });
};

const timesOf = () => {
  const per = rand(2, 6);
  const g = rand(2, 5);
  return num(`${per}씩 ${g}묶음은 ${per}의 몇 배일까요?`, g, {
    unit: '배',
    visual: <Groups groups={g} per={per} emoji={pickOne(CANDY)} />,
    explain: `${per}씩 ${g}묶음은 ${per}의 ${g}배예요.`,
  });
};

const writeTimes = () => {
  const a = rand(2, 6);
  const b = rand(2, 5);
  return choice(`${a}의 ${b}배를 곱셈식으로 바르게 나타낸 것은?`, `${a} × ${b} = ${a * b}`, [`${a} + ${b} = ${a + b}`, `${a} × ${b} = ${a + b}`, `${a} × ${b + 1} = ${a * (b + 1)}`].filter((x) => x !== `${a} × ${b} = ${a * b}`), {
    explain: `${a}의 ${b}배는 ${a} × ${b} = ${a * b}이라고 쓰고 "${a} 곱하기 ${b}는 ${a * b}"라고 읽어요.`,
  });
};

const addToTimes = () => {
  const a = rand(2, 6);
  const b = rand(3, 5);
  const plus = Array(b).fill(a).join(' + ');
  return choice(`${plus}\n이 덧셈식을 곱셈식으로 나타내면?`, `${a} × ${b}`, [`${b} × ${b}`, `${a} × ${a}`, `${a} + ${b}`].filter((x) => x !== `${a} × ${b}`), {
    hint: `${josa(String(a), '을/를')} 몇 번 더했는지 세어 봐요.`,
    explain: `${josa(String(a), '을/를')} ${b}번 더했으니 ${a} × ${b} = ${josa(a * b, '이에요/예요')}.`,
  });
};

const skipBy = () => {
  const step = pickOne([2, 3, 5, 10]);
  const seq = [1, 2, 3, 4].map((k) => k * step);
  return num(`${step}씩 뛰어 세어요. ? 에 알맞은 수는?`, 5 * step, {
    visual: <PatternRow items={seq} />,
    explain: `${step}씩 5번 뛰면 ${5 * step}, 그래서 ${step} × 5 = ${josa(5 * step, '이에요/예요')}.`,
  });
};

const groupTotal = () => {
  const per = rand(2, 5);
  const g = rand(2, 5);
  return num(`${per}개씩 ${g}묶음은 모두 몇 개일까요?`, per * g, {
    unit: '개',
    visual: <Groups groups={g} per={per} emoji={pickOne(CANDY)} />,
    hint: `${per}씩 ${g}번 뛰어 세어 봐요.`,
    explain: `${per} × ${g} = ${per * g}개`,
  });
};

const timesCompare = () => {
  const unit = rand(2, 4);
  const k = rand(2, 4);
  return num(`파란 막대는 ${unit}cm, 빨간 막대는 ${unit * k}cm예요. 빨간 막대는 파란 막대의 몇 배?`, k, {
    unit: '배',
    visual: (
      <div className="flex flex-col gap-2 items-start">
        <div className="h-7 rounded-lg border-[3px] border-slate-900 bg-sky-400" style={{ width: unit * 22 }} />
        <div className="flex">
          {Array.from({ length: k }, (_, i) => (
            <div key={i} className="h-7 rounded-lg border-[3px] border-slate-900 bg-rose-400" style={{ width: unit * 22 }} />
          ))}
        </div>
      </div>
    ),
    explain: `${unit}cm를 ${k}번 이으면 ${unit * k}cm! ${k}배예요.`,
  });
};

/* =================== 2학기 4단원 · 시각과 시간 =================== */

const setClock = (step) => () => {
  const h = rand(1, 12);
  const m = step === 5 ? rand(0, 11) * 5 : rand(1, 59);
  const t = m === 0 ? `${h}시` : `${h}시 ${m}분`;
  const next = h === 12 ? 1 : h + 1;
  return clock(`시계탑을 ${josa(t, '으로/로')} 맞춰 주세요!`, h, m, {
    hint: '긴바늘은 분을, 짧은바늘은 시를 가리켜요. 숫자 1칸은 5분이에요.',
    explain: m === 0 ? `긴바늘은 12, 짧은바늘은 ${josa(String(h), '을/를')} 가리켜요.` : `긴바늘은 ${m}분을 가리키고, 짧은바늘은 ${josa(String(h), '과/와')} ${next} 사이에 있어요.`,
  });
};

const readClock = () => {
  const h = rand(1, 12);
  const m = rand(1, 11) * 5 + pickOne([0, 0, rand(1, 4)]);
  const fmt = (hh, mm) => `${hh}시 ${mm}분`;
  const wrongs = [fmt(h, (m + 5) % 60 || 5), fmt(h === 12 ? 1 : h + 1, m), fmt(h, m >= 10 ? m - 5 : m + 10)].filter((x) => x !== fmt(h, m));
  return choice('시계가 가리키는 시각은?', fmt(h, m), [...new Set(wrongs)].slice(0, 3), {
    visual: <AnalogClock hour={h} minute={m} className="w-full h-auto max-h-[260px]" />,
    hint: '긴바늘이 가리키는 숫자에 5를 곱하면 분이에요.',
    explain: `짧은바늘은 ${h}, 긴바늘은 ${m}분을 가리켜요.`,
  });
};

const minutesBefore = () => {
  const h = rand(1, 11);
  const m = rand(9, 11) * 5;
  return num(`${h}시 ${m}분은 ${h + 1}시 몇 분 전일까요?`, 60 - m, {
    unit: '분 전',
    visual: <AnalogClock hour={h} minute={m} className="w-full h-auto max-h-[260px]" />,
    hint: `긴바늘이 12까지 가려면 몇 분이 남았는지 세어 봐요.`,
    explain: `${60 - m}분 더 가면 ${h + 1}시가 돼요. 그래서 ${h + 1}시 ${60 - m}분 전이에요.`,
  });
};

const hourMinutes = () =>
  pickOne([
    () => num('1시간은 몇 분일까요?', 60, { unit: '분', explain: '긴바늘이 한 바퀴 돌면 60분 = 1시간이에요.' }),
    () => {
      const m = rand(1, 5) * 10;
      return num(`1시간 ${m}분은 몇 분일까요?`, 60 + m, { unit: '분', explain: `60분 + ${m}분 = ${60 + m}분` });
    },
    () => {
      const m = rand(1, 5) * 10;
      return num(`${60 + m}분은 1시간 몇 분일까요?`, m, { unit: '분', explain: `${60 + m}분 = 60분 + ${m}분 = 1시간 ${m}분` });
    },
    () => num('긴바늘이 한 바퀴 돌면 짧은바늘은 숫자 몇 칸을 움직일까요?', 1, { unit: '칸', explain: '60분 동안 짧은바늘은 숫자 한 칸, 1시간을 움직여요.' }),
  ])();

const elapsed = () => {
  const h = rand(1, 9);
  const m1 = rand(0, 5) * 5;
  const dur = rand(4, 11) * 5;
  const total = h * 60 + m1 + dur;
  const h2 = Math.floor(total / 60);
  const m2 = total % 60;
  return num(`${h}시 ${m1}분에 시작한 만들기가 ${h2}시 ${m2}분에 끝났어요. 몇 분 걸렸을까요?`, dur, {
    unit: '분',
    hint: '시계의 긴바늘이 몇 칸을 지나갔는지 5분씩 세어 봐요.',
    explain: `${h}시 ${m1}분부터 ${h2}시 ${m2}분까지 ${dur}분 걸렸어요.`,
  });
};

const elapsedHours = () => {
  const h = rand(8, 10);
  const d = rand(2, 4);
  return num(`오전 ${h}시에 놀이공원에 들어가서 ${h + d > 12 ? `오후 ${h + d - 12}` : h + d === 12 ? '낮 12' : `오전 ${h + d}`}시에 나왔어요. 몇 시간 동안 있었을까요?`, d, {
    unit: '시간',
    explain: `${h}시부터 ${d}시간 뒤예요.`,
  });
};

/* =================== 2학기 4단원 · 하루와 달력 =================== */

const ampmSort = () =>
  sort(
    '서준이의 하루! 오전과 오후로 나누어 보세요.',
    [
      ['am', '🌅 오전 (밤 12시 ~ 낮 12시)'],
      ['pm', '🌇 오후 (낮 12시 ~ 밤 12시)'],
    ],
    [
      ['⏰ 7시 일어나기', 'am'],
      ['🍚 7시 30분 아침밥', 'am'],
      ['🏫 9시 1교시', 'am'],
      ['🍱 낮 12시 30분 점심', 'pm'],
      ['⚽ 4시 축구', 'pm'],
      ['🌙 9시 잠자기', 'pm'],
    ],
    { explain: '낮 12시 전은 오전, 낮 12시부터 밤 12시까지는 오후예요.' },
  );

const dayFacts = () =>
  pickOne([
    () => num('하루는 몇 시간일까요?', 24, { unit: '시간', explain: '오전 12시간 + 오후 12시간 = 하루 24시간이에요.' }),
    () => num('오전은 몇 시간일까요?', 12, { unit: '시간', explain: '밤 12시부터 낮 12시까지 12시간이 오전이에요.' }),
    () => num('짧은바늘은 하루에 시계를 몇 바퀴 돌까요?', 2, { unit: '바퀴', explain: '오전에 한 바퀴, 오후에 한 바퀴! 하루에 2바퀴 돌아요.' }),
  ])();

const weekYear = () =>
  pickOne([
    () => num('1주일은 며칠일까요?', 7, { unit: '일', explain: '일, 월, 화, 수, 목, 금, 토! 1주일은 7일이에요.' }),
    () => {
      const w = rand(2, 4);
      return num(`${w}주일은 며칠일까요?`, 7 * w, { unit: '일', explain: `7 × ${w} = ${7 * w}일` });
    },
    () => num('1년은 몇 개월일까요?', 12, { unit: '개월', explain: '1월부터 12월까지, 1년은 12개월이에요.' }),
    () => num('2주일과 3일은 며칠일까요?', 17, { unit: '일', explain: '14일 + 3일 = 17일' }),
  ])();

const monthDays = () =>
  pickOne([
    () => choice('7월은 며칠까지 있을까요?', '31일', ['30일', '28일'], { explain: '1, 3, 5, 7, 8, 10, 12월은 31일까지 있어요.' }),
    () => choice('4월은 며칠까지 있을까요?', '30일', ['31일', '28일'], { explain: '4, 6, 9, 11월은 30일까지 있어요.' }),
    () => choice('2월은 보통 며칠까지 있을까요?', '28일 (4년마다 29일)', ['31일', '30일'], { explain: '2월은 보통 28일, 4년에 한 번 29일까지 있어요.' }),
    () => choice('주먹으로 날수를 세면, 튀어나온 뼈에 해당하는 달은?', '31일까지 있는 달', ['30일까지 있는 달', '28일까지 있는 달'], { explain: '주먹 뼈(볼록)는 31일, 들어간 곳은 30일(2월은 28일)이에요.' }),
  ])();

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

const calendarDay = () => {
  const start = rand(0, 6);
  const d = rand(8, 28);
  const wd = (start + d - 1) % 7;
  return choice(`달력을 보고, 이달 ${d}일은 무슨 요일일까요?`, `${WEEK[wd]}요일`, sample(WEEK.filter((_, i) => i !== wd), 3).map((w) => `${w}요일`), {
    visual: <Calendar startDay={start} days={30} marks={{ [d]: '🎈' }} />,
    explain: `${d}일은 ${WEEK[wd]}요일이에요.`,
  });
};

const calendarNth = () => {
  const start = rand(0, 6);
  const wd = rand(1, 5);
  const first = ((wd - start + 7) % 7) + 1;
  const nth = rand(2, 3);
  const date = first + (nth - 1) * 7;
  return num(`이달의 ${['', '첫째', '둘째', '셋째'][nth]} ${WEEK[wd]}요일은 며칠일까요?`, date, {
    unit: '일',
    visual: <Calendar startDay={start} days={30} />,
    hint: `${WEEK[wd]}요일 줄을 위에서부터 세어 봐요.`,
    explain: `${WEEK[wd]}요일은 ${first}일, ${first + 7}일, ${first + 14}일…이에요.`,
  });
};

const nextWeekDate = () => {
  const d = rand(1, 15);
  const w = rand(1, 2);
  return num(`오늘은 ${d}일 월요일이에요. ${w === 1 ? '다음 주' : '2주 뒤'} 월요일은 며칠일까요?`, d + 7 * w, {
    unit: '일',
    explain: `1주일은 7일이니 ${d} + ${7 * w} = ${d + 7 * w}일이에요.`,
  });
};

const monthsOrder = () => {
  const s = rand(1, 9);
  return order('달의 순서대로 눌러요!', [s, s + 1, s + 2, s + 3].map((m) => `${m}월`), { explain: '1월부터 12월까지 차례로 이어져요.' });
};

/* =================== 2학기 5단원 · 그래프 그리기 =================== */

const SURVEY = [
  [['🍎 사과', '🍌 바나나', '🍇 포도', '🍓 딸기'], '좋아하는 과일'],
  [['🐶 강아지', '🐱 고양이', '🐰 토끼', '🐹 햄스터'], '키우고 싶은 동물'],
  [['⚽ 축구', '🏀 농구', '🏊 수영', '🚴 자전거'], '좋아하는 운동'],
];

const survey = (k = 4) => {
  const [labels, topic] = pickOne(SURVEY);
  const counts = sample([1, 2, 3, 4, 5, 6], k);
  return { topic, rows: labels.slice(0, k).map((l, i) => [l, counts[i]]) };
};

const drawGraph = () => {
  const { topic, rows } = survey(pickOne([3, 4]));
  return graph(`표를 보고 ${topic} ○ 그래프를 그려요!`, rows, {
    visual: <TallyTable rows={rows.map(([l, n]) => [l.split(' ')[0], n])} />,
    hint: '아래 칸부터 수만큼 ○를 하나씩 그려요.',
    explain: '표의 수만큼 아래에서부터 ○를 그렸어요!',
  });
};

const tallyFromVotes = () => {
  const { topic, rows } = survey(3);
  const k = rand(0, 2);
  return num(`${topic} 조사 결과를 표로 정리해요. ${josa(rows[k][0], '은/는')} 몇 명?`, rows[k][1], {
    unit: '명',
    visual: <VoteBoard votes={rows.map(([l, n]) => [l.split(' ')[0], n])} />,
    hint: '같은 그림끼리 하나씩 세어요.',
    explain: `${josa(rows[k][0].split(' ')[1], '은/는')} ${rows[k][1]}명이에요.`,
  });
};

const surveySteps = () =>
  order('조사해서 그래프로 나타내는 순서대로 눌러요!', ['❓ 무엇을 조사할지 정하기', '🙋 친구들에게 물어보기', '📋 표로 정리하기', '📊 그래프로 나타내기'], {
    explain: '정하고 → 조사하고 → 표로 정리하고 → 그래프로 그려요.',
  });

const graphRule = () =>
  choice('○ 그래프를 그릴 때 바른 방법은?', '아래 칸부터 빈칸 없이 하나씩 그려요', ['위 칸부터 아무 데나 그려요', '한 칸에 ○를 2개씩 그려요'], {
    explain: '아래에서부터 한 칸에 하나씩 빈칸 없이 그려야 비교하기 쉬워요.',
  });

const graphMax = () =>
  choice('그래프의 세로 칸은 몇 칸까지 있으면 될까요? (가장 많은 수: 6명)', '6칸 이상', ['3칸', '1칸'], {
    explain: '가장 많은 수를 나타낼 수 있게 칸을 만들어야 해요.',
  });

/* =================== banks =================== */

const STORY_INTRO = '틀려도 괜찮아요. 히어로는 다시 일어나니까!';

export const MATH_BANKS = {
  'math-13': {
    hero: '🏭',
    story: '백 블록 공장에 주문이 들어왔어요! 100·10·1 블록을 모아 세 자리 수를 만들고, 읽고 써 봐요.',
    build: () => [buildThree(), ...fromPool([hundredFact, manyHundreds, blocksThree, placeThree, readThree, writeThree, expandThree, buildThree], 9)],
  },
  'math-14': {
    hero: '🏁',
    story: '뛰어 세기 레이스 출발! 1씩, 10씩, 100씩 뛰어 세고 더 큰 수를 골라 결승선까지 달려요.',
    build: () => fromPool([skipThree, skipThree, compareThree, compareThree, orderThree, compareSide, between, skipThree, orderThree], 9, [skipThree]),
  },
  'math-15': {
    hero: '🧱',
    story: '쌓기나무 건축가가 되었어요! 설명을 잘 듣고 똑같이 쌓은 모양을 찾아요.',
    build: () => fromPool([stackPick, stackDescribe, stackFloor, stackTotal, stackSame, positionWords, stackPick, stackFloor, stackTotal], 9, [stackPick]),
  },
  'math-16': {
    hero: '➕',
    story: '받아올림 덧셈 공장! 일의 자리가 10을 넘으면 10 막대로 바꾸어 십의 자리로 올려 보내요.',
    build: () => fromPool([addVertical, addOneDigit, addBuild, carryWhy, addSmart, addWord, addVertical, addOneDigit, addWord], 9, [addBuild]),
  },
  'math-17': {
    hero: '🔎',
    story: '□ 탐정 사무소에 사건이 들어왔어요! 받아내림 뺄셈과 덧셈·뺄셈의 관계로 □ 속에 숨은 수를 찾아요.',
    build: () => fromPool([subVertical, subOneDigit, relation, boxFind, boxFind, threeNums, subWord, subVertical, threeNums], 10, [subVertical]),
  },
  'math-18': {
    hero: '🍭',
    story: '묶어 세기 사탕 가게! 사탕을 2개씩, 5개씩 묶어 세고 "몇의 몇 배"를 곱셈식으로 써 봐요.',
    build: () => fromPool([howManyGroups, groupsName, timesOf, writeTimes, addToTimes, skipBy, groupTotal, timesCompare, groupTotal], 10, [howManyGroups]),
  },
  'math-19': {
    hero: '🕰️',
    story: '시계탑이 고장 났어요! 바늘을 돌려 시각을 맞추고, 1시간 = 60분으로 걸린 시간을 구해요.',
    build: () => [setClock(5)(), readClock(), setClock(5)(), ...fromPool([minutesBefore, hourMinutes, elapsed, readClock, setClock(1), hourMinutes, elapsed], 7)],
  },
  'math-20': {
    hero: '📅',
    story: '달력 탐험대! 하루를 오전과 오후로 나누고, 달력에서 날짜와 요일을 찾아요.',
    build: () => fromPool([dayFacts, weekYear, monthDays, calendarDay, calendarNth, nextWeekDate, monthsOrder, weekYear, calendarDay], 10, [ampmSort]),
  },
  'math-21': {
    hero: '🎨',
    story: '○ 그래프 화가! 친구들의 대답을 표로 정리하고, 칸에 ○를 그려 직접 그래프를 완성해요.',
    build: () => [surveySteps(), tallyFromVotes(), drawGraph(), graphRule(), drawGraph(), tallyFromVotes(), graphMax(), drawGraph()],
  },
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
      ...shuffle([blocksRead, blocksThree, addVertical, subVertical, boxFind, stackTotal, shapeCorners, rulerOffset, groupsTimes, timesFact, mToCm, readClock, calendarDay, tableMost])
        .slice(0, 6)
        .map((f) => f()),
    ],
  },
};

export default function MathQuest(props) {
  return <QuestGame banks={MATH_BANKS} {...props} />;
}
