# 빈 이미지 채우기 — 생성 프롬프트 & 넣는 방법

앱은 그림 파일이 생기면 **자동으로** 화면에 나오도록 연결되어 있습니다.
(인트로 패널, 1-4 기차역 손님, 블록 타이쿤 손님, 도감 모두 새 캐릭터를 자동으로 포함)

## 넣는 방법 (3단계)

1. 아래 프롬프트로 이미지를 생성합니다 (Gemini / Antigravity 이미지 생성 등).
2. 원본(고화질 PNG/JPG)을 **`art/originals/<폴더>/<파일명>`** 에 저장합니다.
   - 예: `art/originals/characters/seoyeon_idle.png`
3. 터미널에서 실행합니다. 자동으로 크기를 줄이고 WebP로 바꿔 `public/assets/`에 넣어 줍니다.
   ```
   npm run images
   ```

> 원본은 `art/originals/`에만 두고, 배포되는 것은 가벼운 `.webp` 뿐입니다.
> 코드에 적힌 확장자(.png/.jpg)와 달라도 됩니다. 같은 이름의 `.webp`를 자동으로 찾아 씁니다.

---

## 공통 스타일 — 익살스러운 3D 애니메이션 캐릭터

모든 캐릭터를 **같은 그림체로 새로** 만듭니다. 지호·민혁·히어로까지 8명 모두입니다.
고급 3D 애니메이션 영화 느낌에, 머리가 크고 표정이 과장된 익살스러운 체형입니다.
**모든 캐릭터 프롬프트 끝에 아래를 붙이세요.**

```
Premium 3D animated feature-film character render, playful caricature proportions
(big head, small body, about 1:2.5), hugely expressive exaggerated face,
funny comedic pose, glossy stylized materials, soft studio lighting with warm rim light,
crisp detailed textures, vibrant saturated colors, full character from head to knees,
head in the upper third of the frame, centered, soft light-sky-blue gradient background,
square 1:1, no text, no logo, no watermark
```

- 정사각형(1:1) **1024px 이상**.
- 배경은 **연한 하늘색 그라데이션**으로 통일합니다. 투명 배경은 필요 없습니다.
- 앱이 그림 **위쪽(얼굴)** 을 기준으로 잘라 쓰므로 얼굴이 위쪽 1/3에 오게 합니다.
- **그림체 맞추기 요령:** 지호를 먼저 만들고, 마음에 들면 그 그림을 참고 이미지로 올린 뒤
  `same art style as this image` 를 덧붙여 나머지를 만드세요. 8명이 한 영화에 나오는 것처럼 맞춰집니다.

---

## 1. 캐릭터 — `art/originals/characters/`

이미 있는 `jiho_idle.jpg`, `minhyuk_idle.jpg`, `hero_avatar.jpg`는 **같은 이름으로 새로 만들어 넣으면** 됩니다.
새 파일을 `.png`로 저장했다면 예전 `.jpg`는 지우세요. 같은 이름이 둘이면 어느 그림이 쓰일지 헷갈립니다.

| 파일명 | 프롬프트 (앞부분) + 공통 스타일 |
| :-- | :-- |
| `jiho_idle.png` | Mischievous 8-year-old Korean boy, backwards navy cap, oversized colorblock hoodie (teal, yellow, coral), gap-toothed cheeky grin with one missing front tooth, a cartoon band-aid on his nose, proudly balancing a wobbly, leaning tower of colorful toy blocks on one finger, |
| `minhyuk_idle.png` | Korean man in his 30s trying very hard to look cool, slick black hair with one stubborn cowlick sticking straight up, oversized sunglasses slipping down his nose, one eyebrow raised over the glasses, shiny navy leather jacket, squinting suspiciously at a tiny toy block held between two fingers, |
| `seoyeon_idle.png` | Stylish energetic Korean woman in her early 30s, bouncy wavy bob, beige trench coat with a silk scarf flapping in the wind, winking with a big grin, a ridiculously long shopping list unrolling from her hand all the way to the floor, three shopping bags hanging from one arm, |
| `shiba_idle.png` | Chubby anthropomorphic Shiba Inu standing upright, fluffy orange-and-cream fur, tiny round sunglasses, backwards cap, black bomber jacket, a huge gold chain with a dog-bone pendant, derpy tongue-out grin, doing a hip-hop peace-sign pose with one paw, |
| `spider_idle.png` | Small cute masked superhero in a classic red-and-blue full bodysuit with a black spider-web line pattern and a black spider emblem, big white teardrop eye lenses squinted into a happy smile, hanging upside down from a single web thread, licking an ice-cream cone, a little web tangled around one foot, |
| `darkknight_idle.png` | Small caped crusader in a matte black and dark-gray suit, cowl with pointed bat ears, black bat emblem, yellow utility belt, arms crossed with an over-serious frown, his black cape so long it piles up on the floor behind him, a tiny juice box with a bat sticker poking out of the utility belt, |
| `solar_idle.png` | Flying superhero with a square jaw and neat black hair with a bouncy curl on the forehead, royal-blue suit, red cape flapping wildly, big golden sun emblem on the chest, red boots, flexing one arm with a comically huge bicep, a sparkle glinting off his super-confident toothy smile, |
| `hero_avatar.png` | Energetic 8-year-old Korean boy hero, red cap with a gold star, blue vest over a white shirt, small backpack, a bath towel tied around his neck as a cape, fist pumped high in the air, cheeky open-mouth grin, |

> **`hero_avatar`만 예외:** 지도 위에서 **동그랗게** 잘라 쓰므로 얼굴을 정가운데에 크게 둡니다.
> 공통 스타일의 `full character from head to knees, head in the upper third of the frame` 대신
> `head-and-shoulders close-up, face centered and filling the frame` 를 붙이세요.

> VIP 히어로 3명은 PRD 그대로 유명 히어로의 대표 모습(슈트 색·무늬·마스크·망토)을 따르도록 적었습니다.
> 개인·비상업 용도 기준입니다.
>
> **팁:** 프롬프트에 히어로 이름(예: Spider-Man, Batman, Superman)을 직접 쓰면 Gemini 같은 생성 AI가
> 거절하는 경우가 많습니다. 위처럼 **생김새로 묘사**하면 대부분 비슷하게 잘 나옵니다.
> 거절되면 참고 이미지(공식 그림이나 피규어 사진)를 함께 올리고 "이 캐릭터를 3D 애니메이션 스타일로"라고 요청해 보세요.

### 표정 (선택 — 있으면 블록 타이쿤에서 자동 전환)

같은 캐릭터의 `_surprised.png`, `_happy.png`입니다. **`_idle` 그림을 참고 이미지로 올리고** 아래 문장과 공통 스타일을 붙이세요.
블록 타이쿤에서 틀리면 깜짝 놀란 표정, 맞히면 신난 표정으로 바뀝니다. 과장할수록 재미있습니다.

- `<id>_surprised.png`: `Same character, same outfit and art style as the reference image. Cartoonishly shocked: eyes popping out wide, jaw dropped to the chest, hair (or ears and fur) standing straight up, little sweat drops flying, hands thrown up in the air,`
- `<id>_happy.png`: `Same character, same outfit and art style as the reference image. Laughing so hard that the eyes squeeze shut into happy crescents, tiny tears of joy, double thumbs up, jumping slightly off the ground, little sparkles around,`

대상 id: `jiho`, `minhyuk`, `seoyeon`, `shiba`, `spider`, `darkknight`, `solar` (`hero_avatar`는 표정 그림이 필요 없습니다)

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
