# 기계화보병 리소스

다른 프로젝트에서 다시 쓰기 위한 그림과 효과음 모음입니다. 게임 본체는 저장소 맨 위의 `index.html`입니다.

## 폴더

| 경로 | 내용 |
|---|---|
| `sprites/01.png`~`18.png` | 게임에서 쓰는 크기로 줄인 프레임. 같은 묶음끼리 캔버스 크기와 기준점이 맞춰져 있어 그대로 번갈아 그리면 됩니다 |
| `sprites_full/01.png`~`18.png` | 원본 해상도로 잘라낸 프레임(배경 투명, 파란 번호 제거). 크기는 프레임마다 다릅니다 |
| `sprites.json` | 프레임별 크기, 기준점, 총구 위치 |
| `illustrations/` | 스테이지 클리어 그림 2장 (원본 해상도) |
| `sfx.js` | 효과음·배경음악 합성 모듈 (음원 파일 없이 Web Audio로 생성) |

## 그림 번호

| 번호 | 내용 | 묶음 |
|---|---|---|
| 01, 02 | 아군 병사 걷기 (번갈아) | 아군 |
| 03 | 아군 피격 순간 | 아군 |
| 04 | 아군 전사 (누운 자세) | 단독 |
| 05, 06 | 주인공(소대장) 걷기 | 주인공 |
| 07 | 주인공 근접공격 | 주인공 |
| 08, 09 | 주인공 K5 권총 사격 (다리 펴고 앉은 자세) | 주인공 |
| 10, 11 | 적 병사 이동·사격 | 적 |
| 12 | 적 사망 | 적 |
| 13 | 피격 충격 효과 | 단독 |
| 14 | 총구 섬광 | 단독 |
| 15, 16 | 적 장갑차 이동 | 장갑차 |
| 17, 18 | 아군 헬기 (로터 회전용으로 번갈아) | 헬기 |
| `illustrations/clear_stage1.png` | 1작전 클리어 그림 (식당) | |
| `illustrations/clear_stage2.png` | 2작전 클리어 그림 (병사들) | |

- 아군·주인공·적·장갑차·헬기 그림의 기본 방향: 아군·주인공·헬기는 오른쪽, 적과 장갑차는 왼쪽을 봅니다.
- `sprites/`의 줄인 비율: 사람 0.4배, 장갑차 0.6배, 헬기 0.35배 (원본 시트 기준). 게임은 여기에 `spriteScale` 0.9를 한 번 더 곱해 그립니다.

## sprites.json

```json
"5": { "w": 120, "h": 127, "ax": 42, "ay": 124, "mx": 54, "my": -69, "file": "sprites/05.png", "full": "sprites_full/05.png" }
```

- `w`, `h`: `sprites/` 이미지 크기(px)
- `ax`, `ay`: 기준점. 사람은 발이 땅에 닿는 점, 헬기는 몸통 가운데입니다. 이 점을 캐릭터 위치에 맞춰 그리세요.
- `mx`, `my`: 기준점에서 총구까지의 거리 (총구 섬광·총알 시작점). 왼쪽을 보는 그림은 `mx`가 음수입니다.

```js
// 기준점에 맞춰 그리기 (scale = 표시 배율, flip = 좌우 반전)
function draw(ctx, img, s, x, y, scale = 1, flip = false) {
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -s.ax * scale, -s.ay * scale, s.w * scale, s.h * scale);
  ctx.restore();
}
```

## 효과음 (sfx.js)

```html
<script type="module">
  import { autoUnlock, SFX, scream, startMusic, setSoundOn } from './assets/sfx.js';
  autoUnlock();                 // 첫 터치·클릭·키 입력에서 소리 켜기 (아이폰 무음 스위치 대응 포함)
  button.onclick = () => SFX.pistol();
  startMusic();                 // 칩튠 행진 루프, stopMusic()으로 정지
  setSoundOn(false);            // 음소거
</script>
```

| 이름 | 소리 |
|---|---|
| `pistol` `ally` `enemy` | 권총 / 아군 소총 / 적 소총 |
| `reloadOut` `reloadIn` | 탄창 빼기 / 끼우기 |
| `melee` `hit` `ping` | 근접공격 / 피격 / 몸으로 총알 막는 소리 |
| `allyHit` `allyDie` `enemyDie` | 아군 피격 / 아군 비명 / 적 비명 |
| `boom(big)` `tink` `throw` `fuse` | 폭발 / 수류탄 떨어지는 소리 / 던지기 / 째깍 |
| `rocket` `engine` | 로켓 발사 / 장갑차 엔진 |
| `rotor(v)` `heliIn` `heliMg` | 헬기 로터(0~1 볼륨) / 헬기 진입 / 헬기 기관총 |
| `step` `pickup` `clear` `approach` `alarm` `over` | 발소리 / 회복 / 구역 확보 / 적 접근 / 경보 / 게임오버 |

직접 만들려면 `tone(주파수, 길이, 파형, 볼륨, 음높이변화배율, 지연)`, `noise(길이, 볼륨, 필터주파수, 필터종류, 지연)`, `scream(기본음, 길이, [포먼트들], 볼륨, 괴물소리여부)`를 쓰면 됩니다.

브라우저의 ES 모듈은 `file://`로 열면 막히므로 웹 서버(GitHub Pages 등)에서 불러와야 합니다.
