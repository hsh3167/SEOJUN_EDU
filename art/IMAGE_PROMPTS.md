# 빈 이미지 채우기 — 생성 프롬프트 & 넣는 방법

앱은 그림 파일이 생기면 **자동으로** 화면에 나오도록 연결되어 있습니다.
(인트로 패널, 1-4 기차역 손님, 블록 타이쿤 손님, 도감 모두 새 캐릭터를 자동으로 포함)

## 넣는 방법 (3단계)

1. 아래 프롬프트로 이미지를 생성합니다 (Gemini / Antigravity 이미지 생성 등).
2. 원본(고화질 PNG/JPG)을 **`art/originals/<폴더>/<파일명>`** 에 저장합니다.
   - 예: `art/originals/characters/hana_idle.png`
3. 터미널에서 실행합니다. 자동으로 크기를 줄이고 WebP로 바꿔 `public/assets/`에 넣어 줍니다.
   ```
   npm run images
   ```

> 원본은 `art/originals/`에만 두고, 배포되는 것은 가벼운 `.webp` 뿐입니다.
> 코드에 적힌 확장자(.png/.jpg)와 달라도 됩니다. 같은 이름의 `.webp`를 자동으로 찾아 씁니다.

---

## 공통 스타일 — 귀여운 치비 스티커 그림체

> **바로 복사해서 쓰는 완성 프롬프트**는 [`GEMINI_CHARACTER_PROMPTS.md`](GEMINI_CHARACTER_PROMPTS.md)에 있습니다.

모든 캐릭터를 **같은 그림체로 새로** 만듭니다. 머리가 아주 크고(몸의 약 절반), 굵은 갈색 외곽선,
분홍 볼터치, 반짝이는 큰 눈, 활짝 웃는 입의 **귀여운 2D 치비 그림체**입니다. 익살스러운 포즈와 소품이 하나씩 있습니다.
**모든 캐릭터 프롬프트 끝에 아래를 붙이세요.**

```
Cute chibi cartoon character illustration, kawaii sticker style, very big head
(about half of the body height), small body, thick dark-brown outline, flat colors
with soft cel shading, big shiny dark-brown eyes with white highlights, rosy pink
blush on the cheeks, wide open happy smile, funny playful pose, full body from head
to shoes, standing, centered, plain pure white background, square 1:1,
no text, no logo, no watermark
```

- 정사각형(1:1) **1024px 이상**, 배경은 **흰색**으로 통일합니다.
- **머리부터 신발까지 전신**이 다 나오게 합니다. 앱이 그림 아래쪽(발)을 바닥에 맞춰 세웁니다.
- **그림체 맞추기 요령:** 하나를 먼저 만들고, 마음에 들면 그 그림을 참고 이미지로 올린 뒤
  `same art style as this image` 를 덧붙여 나머지를 만드세요. 8명이 한 그림책에 나오는 것처럼 맞춰집니다.
- 그림이 없는 동안에는 **코드로 그린 같은 그림체의 캐릭터**가 대신 나옵니다. 그림을 넣으면 자동으로 바뀝니다.

---

## 1. 캐릭터 — `art/originals/characters/`

기본 5명은 처음부터 함께하고 인트로에 나옵니다. 특수 3명은 도감에서 코인과 별로 데려옵니다.
예전 그림체의 지호·민혁 그림은 `art/archive/old-characters/`로 옮겨 두었습니다.

| 파일명 | 캐릭터 | 프롬프트 (앞부분) + 공통 스타일 |
| :-- | :-- | :-- |
| `hana_idle.png` | 하나 (여자아이) | Cheerful 8-year-old Korean girl, light-brown hair in two long braids with pink ribbons and straight bangs, big round glasses, white short-sleeve school shirt with a navy bow tie, blue pleated skirt, white socks, yellow backpack straps, laughing so loudly that her glasses tilt, waving one hand high, |
| `jiho_idle.png` | 지호 (남자아이) | Mischievous 8-year-old Korean boy, messy spiky dark-brown hair with one antenna-like strand sticking straight up, teal hoodie with a yellow hood and white drawstrings, blue shorts, red sneakers, a cartoon band-aid on his nose, gap-toothed grin with one missing front tooth, cheeky wave, |
| `teacher_idle.png` | 별님 선생님 (여자 선생님) | Kind young Korean female teacher, long straight reddish-brown hair parted in the middle, white blouse with small buttons, dark-gray pencil skirt, black flat shoes, a gold star sticker stuck on her own forehead, holding a wooden pointer with a sparkling star on its tip, cheerful open-mouth smile, |
| `minhyuk_idle.png` | 민혁 아저씨 (남자 아저씨) | Chubby Korean man in his 40s trying hard to look cool, slicked black hair with one stubborn curl sticking up, bushy black mustache, black sunglasses slipping down to the tip of his nose with his eyes peeking over them, open navy jacket over a gray T-shirt stretched over a round belly, dark pants, waving, |
| `auntie_idle.png` | 순자 아줌마 (여자 아줌마) | Jolly Korean auntie in her 50s, big curly dark-brown permed hair, round rosy cheeks, gold earrings, purple polka-dot blouse, brown skirt, carrying a yellow shopping bag with a long green onion sticking far out of it, laughing and waving, |
| `dad_idle.png` | 근육 아빠 (특수) | Super muscular Korean dad, short black buzz-cut hair, thick eyebrows, light stubble, red tank top, blue pants, flexing both arms to show comically huge biceps, proud toothy grin, |
| `mom_idle.png` | 반짝 엄마 (특수) | Beautiful elegant Korean mom, long glossy wavy brown hair with a pink flower hair pin, long eyelashes, rosy lips, pearl necklace, small gold earrings, pretty pink dress with a white collar, winking and waving with a little floating heart, |
| `spider_idle.png` | 스파이더맨 (특수) | Small cute masked superhero in a classic red-and-blue full bodysuit with a black spider-web line pattern and a black spider emblem on the chest, big white teardrop eye lenses, a strand of web tangled around one foot, striking a heroic pose while waving, |
| `hero_avatar.png` | 주인공 (지도 위 아바타) | Energetic 8-year-old Korean boy hero, red cap with a gold star, blue vest over a white shirt, small backpack, cheeky open-mouth grin, |

> **`hero_avatar`만 예외:** 지도 위에서 **동그랗게** 잘라 쓰므로 공통 스타일의
> `full body from head to shoes, standing` 대신 `head-and-shoulders close-up, face centered and filling the frame` 를 붙이세요.

> **팁:** 프롬프트에 히어로 이름(Spider-Man)을 직접 쓰면 생성 AI가 거절하는 경우가 많습니다.
> 위처럼 **생김새로 묘사**하면 대부분 비슷하게 잘 나옵니다. (개인·비상업 용도 기준)

### 표정 (선택 — 있으면 인트로와 블록 타이쿤에서 자동 전환)

같은 캐릭터의 `_happy.png`, `_surprised.png`입니다. **`_idle` 그림을 참고 이미지로 올리고** 아래 문장과 공통 스타일을 붙이세요.
없으면 코드로 그린 캐릭터의 표정이 대신 나옵니다.

- `<id>_happy.png`: `Same character, same outfit and art style as the reference image. Laughing with eyes squeezed shut into happy upside-down crescents, both arms thrown up in the air, little sparkles around,`
- `<id>_surprised.png`: `Same character, same outfit and art style as the reference image. Cartoonishly surprised: round wide eyes, small round open mouth, eyebrows raised high, arms spread out, little sweat drops flying,`

대상 id: `hana`, `jiho`, `teacher`, `minhyuk`, `auntie`, `dad`, `mom`, `spider` (`hero_avatar`는 표정 그림이 필요 없습니다)

---

## 2. 블록 상점 배경 — `art/originals/backgrounds/`

공통: `High-quality Korean webtoon background art, 16:9 landscape, first-person view from behind a shop counter looking into the shop interior, detailed lighting, atmospheric depth, bright and friendly, no people, no text` (1376×768 이상)

| 파일명 | 프롬프트 (앞부분) |
| :-- | :-- |
| `shop_lv2.png` | Neon cyber toy-block shop, cyan and magenta indirect lighting, glass display cases with glowing block models, holographic menu board, |
| `shop_lv3.png` | Luxury hero VIP lounge, navy and gold marble interior, hero armor display stands, large night-city window, |
| `shop_lv4.png` | Futuristic space command department store, panoramic window showing Earth and the Milky Way, white-and-gold high-tech counter, |

---

## 3. 1-4 기차역 배경 (선택) — `art/originals/backgrounds/train_station.png`

없어도 코드로 그린 하늘·산이 나옵니다. 넣으면 그 그림이 하늘 배경으로 바뀝니다.
아래 1/4 정도는 코드가 그린 땅·강·선로로 덮이므로 **위쪽 하늘과 먼 풍경**이 중요합니다.

```
Wide panoramic Korean webtoon background, bright sunny sky with fluffy clouds,
layered green mountains in the distance, a tiny countryside town far away,
horizon in the lower third, no foreground objects, no train, no rails, no people,
no text, 21:9 ultra-wide
```

---

## 4. 새 월드 아이콘·지도 (나 월드, 마을 월드) — `art/originals/worlds/`

없으면 아이콘은 이모지(🧒, 🏘️), 지도는 하늘색 그라데이션으로 나옵니다. 기존 `icon_math`, `map_math`와 같은 **3D 장난감 디오라마 풍**으로 맞추세요.

공통 (아이콘): `Glossy 3D toy-like game world icon, bright saturated colors, soft studio lighting, centered single object on a light background, square 1:1, no text`
공통 (지도): `Bird's-eye view 3D toy diorama island floating on a sparkling blue sea, bright cheerful game overworld map, open flat areas for six stage markers along a winding path, 16:10 landscape, no text, no people`

| 파일명 | 프롬프트 (앞부분) + 공통 |
| :-- | :-- |
| `icon_me.png` | A cheerful child hero emblem: a smiling kid face badge with a heart and a small growth-chart ruler, pink and gold, |
| `map_me.png` | Pink-themed island with a giant friendly body-explorer lab, a mood-weather tower with sun and rain clouds, a healthy-food garden, a photo-album house, and a castle with a star on top, |
| `icon_town.png` | A tiny 3D village block with a school, fire station and traffic light, purple roofs, |
| `map_town.png` | Purple-roofed toy town island with a school, hospital, fire station, bakery, library, playground, crosswalks with traffic lights, and a clock-tower castle, |

> 세계 월드는 기존 `icon_world_history` / `map_world_history` 그림을 그대로 씁니다.
