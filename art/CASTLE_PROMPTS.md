# 내 성 짓기 — 성 그림 22장 생성 프롬프트

'내 성 짓기' 화면은 **짓는 단계마다 그림 한 장**을 보여 줍니다.
`step_00`(빈 땅)부터 `step_21`(다 지은 성)까지 22장이고, 부품은 아래 순서대로 하나씩 지어집니다.
그림이 없는 단계는 코드로 그린 성이 대신 나오므로, **몇 장씩 나눠 넣어도 됩니다.**

## 넣는 방법

1. **step_00은 새로 생성**합니다 (아래 "공통 스타일" + step_00 프롬프트).
2. **step_01부터는 바로 앞 그림을 올리고 "고치기(편집)"** 로 만듭니다.
   매번 아래 **편집 머리말**을 붙이고, 그 단계에서 더할 것 한 가지만 적습니다.
   → 카메라·구도·빛이 그대로 이어져서, 아이가 지을 때마다 같은 성이 조금씩 커지는 것처럼 보입니다.
3. 원본을 `art/originals/castle/step_00.png` … `step_21.png` 로 저장합니다 (번호는 두 자리).
4. 터미널에서 `npm run images` → 자동으로 줄여서 `public/assets/castle/`에 넣습니다.

**요령**
- 가로 **16:9**, 1600px 이상으로 만드세요. 앱이 아래쪽 기준으로 양옆을 조금 잘라 쓰므로, 중요한 것은 가운데 80% 안에 둡니다.
- 편집 결과에서 **다른 것까지 바뀌면 다시 생성**하세요 (특히 성의 위치·크기·하늘).
- 앞 단계를 고쳐 다시 만들었다면, 그 뒤 단계도 새 그림에서 이어서 다시 만들어야 자연스럽습니다.

---

## 공통 스타일 (step_00에 붙이기)

```
Wide 16:9 fantasy game background illustration, high-quality hand-painted
storybook art with soft painterly 3D shading and rich detail, realistic
proportions (not chibi, not cartoonish), bright friendly colors suitable for a
children's educational game. Warm afternoon sunlight from the upper left, soft
shadows, gentle atmospheric haze on distant blue mountains and green hills,
clear blue sky with a few soft clouds. Fixed camera: front view from slightly
above eye level looking at a wide grassy meadow. A large flat dirt building
site fills the exact center of the picture, and a strip of meadow runs in
front of it to the bottom edge. Keep about 20% open meadow on the far left and
far right. No people, no text, no letters, no logo, no watermark, no frame.
```

## 편집 머리말 (step_01 ~ step_21에 붙이기)

```
Edit this image. Add only what is described below. Keep everything else
exactly the same: same camera, same framing, same lighting and time of day,
same art style, and every existing object in the same place and size.
```

---

## 1단계 나무 요새

| 파일 | 지은 것 | 편집 머리말 뒤에 붙일 내용 |
|---|---|---|
| step_00 | 빈 땅 | (공통 스타일 뒤에) `The building site is empty, marked only with four small wooden survey stakes with little red flags joined by a white string outline.` |
| step_01 | 나무 울타리 | `Remove the survey stakes and string. Build a wooden palisade across the middle of the building site: a straight row of tall sharpened vertical logs lashed with rope, about 40% of the picture width, with a gap in the center for a future gate.` |
| step_02 | 나무 망루 | `Add a tall wooden watchtower on four log stilts with a ladder and a small plank hut with a shingled pyramid roof on top, standing just behind the right part of the palisade.` |
| step_03 | 나무 성문 | `Fill the gap in the middle of the palisade with a sturdy two-door wooden gate with iron straps and a small shingled roof above it. Add a dirt path from the gate straight down to the bottom edge of the picture.` |
| step_04 | 모닥불 | `Add a small cozy campfire with crossed logs inside a ring of stones, on the grass at the lower left, outside the palisade, casting a warm glow on the ground.` |
| step_05 | 깃발 | `Add a red swallow-tailed flag on a short pole at the very top of the watchtower roof, waving in the wind.` |

## 2단계 돌 성

| 파일 | 지은 것 | 편집 머리말 뒤에 붙일 내용 |
|---|---|---|
| step_06 | 돌 성벽 | `Replace the wooden palisade with a crenellated stone castle wall made of warm cream limestone blocks, in the same position and width, a little taller. Keep the wooden gate in the middle of the wall for now.` |
| step_07 | 왼쪽 돌 탑 | `Add a tall round stone tower at the LEFT end of the wall, cream limestone, with a corbelled crenellated top, a few arrow slits, one small glowing arched window, and a tall pointed red cone roof.` |
| step_08 | 오른쪽 돌 탑 | `Replace the wooden watchtower with a matching round stone tower at the RIGHT end of the wall (mirror image of the left tower, same height and red cone roof). Put a red swallow-tailed flag on top of both tower roofs.` |
| step_09 | 쇠창살 성문 | `Replace the wooden gate with a stone gatehouse in the middle of the wall: a pointed archway with a half-raised dark iron portcullis, a small heraldic shield (blue and red) above the arch, and two slim round turrets with red cone roofs on either side of it.` |
| step_10 | 해자 | `Add a moat of calm blue water with neat stone edges running along the whole front of the castle, from the left tower to the right tower. The dirt path now ends at the water.` |
| step_11 | 도개교 | `Add a lowered wooden drawbridge with iron chains, crossing the moat from the gate to the dirt path.` |
| step_12 | 대장간 | `On the open meadow on the LEFT side, add a blacksmith's workshop: half-timbered walls on a stone base, a red tiled roof, a stone chimney with gray smoke, a glowing orange forge opening, and an anvil outside.` |
| step_13 | 마구간 | `On the open meadow on the RIGHT side, add a stable: wooden plank walls, a thick golden thatched roof, an open door with a brown horse looking out, and a few hay bales.` |

## 3단계 큰 왕성

| 파일 | 지은 것 | 편집 머리말 뒤에 붙일 내용 |
|---|---|---|
| step_14 | 큰 성채 | `Add a grand castle keep rising behind the stone wall in the center: a tall square stone building with warm glowing arched windows, a tall central tower with a round rose window and a very tall pointed blue slate roof, and two slim corner turrets with blue cone roofs. It must be the tallest part of the castle.` |
| step_15 | 금빛 지붕 | `Change ALL the roofs of the castle towers, turrets and keep to shining gold roofs with soft highlights. Change nothing else.` |
| step_16 | 기사 | `Add two knights in polished silver armor with blue tabards with a gold cross, holding tall spears with small red pennants and kite shields, standing guard on the path on either side of the end of the drawbridge.` |
| step_17 | 마을 백성 | `Add a small village of three or four half-timbered cottages with red and blue roofs on the far left and far right hills in the background, and three villagers in simple medieval clothes walking on the meadow (one carrying a basket of apples).` |
| step_18 | 꽃밭과 나무 | `Add neat green hedges and colorful flower beds along the bottom edge of the picture on both sides of the path, and two round leafy trees in front of the moat, one on each side.` |
| step_19 | 왕관 깃발 | `Hang four long purple banners with a gold crown emblem on the front of the stone wall (two left of the gate, two right of the gate), and put a large purple pennant on top of the keep's tallest roof.` |
| step_20 | 분수 | `Add a round two-tier stone fountain with sparkling water jets on the dirt path near the bottom of the picture, in front of the drawbridge.` |
| step_21 | 불꽃놀이 | `Change the time of day to a magical early evening: deep blue-purple sky with an orange glow at the horizon, first stars and a thin crescent moon, warm light glowing in every castle window, and colorful fireworks bursting in the sky above the castle. Keep every building and object exactly the same.` |
