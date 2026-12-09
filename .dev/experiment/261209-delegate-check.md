# 조합 인스턴스의 검사 위임 — 여파 측정 (2026-12-09)

소유자 결정: 리뷰 1(contramap 합성 법칙 위반)을 (가) 「바깥 검사를 빼고 안쪽에 맡긴다」 로. 사본에서 잼.

- **A** — 조합으로 만든 결과(`contramap` 결과)의 `.type` 을 위임 표시(가안 `'delegate'`)로, 검사 장치
  (checkAndSet 의 분기 한 줄)가 그 표시를 보면 바깥 검사를 건너뛴다.
- **B** — `types.check` 가 `'Setoid'`·`'Ord'` 를 표식(Symbols)으로 본다(하위 클래스 포함). contramap
  인스턴스 자신의 `.type` 을 `'Setoid'`·`'Ord'` 로, 안에 박혀 있던 표식 검사를 뺀다(리뷰 3).
- **새 법칙 검사** — 중간 값이 `1`/`'1'` 로 종류가 다를 때 한 번에 합성 ≡ 나눠 합성.

## 결과

1. **새 법칙 검사를 고치기 전 코드에 돌리면 빨강** — `합성 깨짐 — 중간 값의 종류가 다를 때` ×2
   (setoid·ord). 원 저장소 복원 확인(`git status` 0줄).
2. **사본(A+B) 전체: `50 passed, 6 failed`**, typecheck passed. 실패 전부 분류됨, 예상 밖 0:

| 분류 | 실패 | 뜻 |
| --- | --- | --- |
| 의도한 동작 변화 (가) | ord·setoid 의 「클래스가 다르면 던진다」 테스트, docs 예제 4개(Ord·Setoid 한·영) | 결정 4(나)를 못박던 것 — (가)로 다시 쓴다 |
| 의도한 문구 변화 (B) | contravariant 의 오류 문구 2개 | `second argument must be…` → `arguments must be (function, Setoid/Ord)` |
| 게이트의 장부 (B) | algebra-type ①② (`'Setoid'`·`'Ord'` 정규 태그 등록), 법칙 게이트 「여는 법」 2개 | 새 `.type` 값을 게이트에 알려야 한다 — 게이트가 제 일을 함 |

## B 의 부수 효과

production 모드(`NODE_ENV=production`)에서는 검사 장치가 꺼진다. 표식 검사가 장치로 옮겨지면
production 에서 `contramap(x => x, {})` 가 더는 던지지 않는다 — 다른 모든 인스턴스와 같아진다.
