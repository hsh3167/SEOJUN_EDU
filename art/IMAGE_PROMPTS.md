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

## 공통 스타일 (기존 그림과 맞추기)

기존 `jiho_idle`, `minhyuk_idle`과 같은 느낌으로 맞춥니다. **모든 캐릭터 프롬프트 끝에 붙이세요.**

```
High-quality Korean webtoon manhwa illustration, clean bold lineart, cel shading,
soft rim light, waist-up portrait facing slightly toward the viewer, centered,
friendly confident expression, soft light-sky-blue gradient background,
square 1:1, no text, no logo, not chibi
```

- 정사각형(1:1) 1024px 이상
- 배경은 **연한 하늘색 그라데이션**으로 통일 (지호 그림과 동일). 투명 배경 불필요.
- 참고: 지도 위 `hero_avatar`만 3D 애니메이션 풍이라 다른 캐릭터와 톤이 다릅니다. 통일하려면 아래 `hero_avatar` 프롬프트로 다시 만드세요(선택).

---

## 1. 캐릭터 — `art/originals/characters/`

| 파일명 | 프롬프트 (앞부분) + 공통 스타일 |
| :-- | :-- |
| `seoyeon_idle.png` | Stylish Korean woman in her early 30s, wavy bob haircut, beige trench coat with a patterned silk scarf, holding a small shopping list, warm confident smile, |
| `shiba_idle.png` | Anthropomorphic Shiba Inu dog character standing upright, cool hip-hop style, black bomber jacket, thick gold chain necklace, backwards cap, proud grin, fluffy orange-and-cream fur, |
| `spider_idle.png` | Agile masked superhero in a classic red-and-blue full bodysuit covered with a black spider-web line pattern, black spider emblem on the chest, full face mask with large white teardrop eye lenses, crouched web-slinger ready pose, |
| `darkknight_idle.png` | Dark caped crusader superhero in a matte black and dark-gray armored suit, cowl mask with pointed bat ears, black bat emblem on the chest, yellow utility belt, long flowing black cape, arms crossed, serious but protective look, |
| `solar_idle.png` | Iconic flying superhero with a strong jaw and neat black hair with a curl on the forehead, royal-blue suit, flowing red cape, big golden sun emblem on the chest, red boots, warm heroic smile, hands on hips, |
| `hero_avatar.png` (선택) | Energetic 8-year-old Korean boy hero, red cap with a gold star, blue vest over a white shirt, small backpack, big cheerful smile, |

> VIP 히어로 3명은 PRD 그대로 유명 히어로의 대표 모습(슈트 색·무늬·마스크·망토)을 따르도록 적었습니다.
> 개인·비상업 용도 기준입니다.
>
> **팁:** 프롬프트에 히어로 이름(예: Spider-Man, Batman, Superman)을 직접 쓰면 Gemini 같은 생성 AI가
> 거절하는 경우가 많습니다. 위처럼 **생김새로 묘사**하면 대부분 비슷하게 잘 나옵니다.
> 거절되면 참고 이미지(공식 그림이나 피규어 사진)를 함께 올리고 "이 캐릭터를 웹툰 스타일로"라고 요청해 보세요.

### 표정 (선택 — 있으면 블록 타이쿤에서 자동 전환)

같은 캐릭터의 `_surprised.png`, `_happy.png`. 원본 그림을 참고 이미지로 넣고 표정만 바꾸세요.

- `<id>_surprised.png`: `... same character and outfit, surprised wide eyes, open mouth "whoa!", hands slightly raised`
- `<id>_happy.png`: `... same character and outfit, big joyful laugh, eyes closed with happiness, thumbs up`

대상 id: `minhyuk`, `seoyeon`, `jiho`, `shiba`, `spider`, `darkknight`, `solar`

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
