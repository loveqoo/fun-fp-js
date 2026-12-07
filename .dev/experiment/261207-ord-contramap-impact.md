# G1 실험 — 필드 비교를 Contravariant 로 vs Ord.By 만 (2026-12-07)

소유자: "Contravariant 가 뭔지 감이 없다. 이 결정의 여파를 예상하기 어렵다." → 말로 예상하지 않고
저장소 사본 둘에 각 안을 대충 넣어 **기존 게이트가 무엇에 반응하는지** 쟀다. 진짜 저장소 무변경.

- **A** — `Contravariant` 에 `ord` 인스턴스 등록 + `Ord.By` 가 그것을 쓴다.
- **B** — `Ord.By` 팩토리만(레지스트리 무변경).

둘 다 `Ord.By(u => u.age, 'number')` 로 정렬 `1,3`·`lte`·`equals` 동작 확인 후, `dist` 재빌드하고
`node tests/run.js` 전체.

| | 결과 |
| --- | --- |
| A | `53 passed, 3 failed` · typecheck passed |
| B | `56 passed, 0 failed` · typecheck passed |

## A 가 건드린 것 (실측)

0. **코드를 쓰기 전에 걸린 것** — `Contravariant` 의 공용 입력 검사가 "두 인자 모두 함수" 로 고정
   (`index.js` checkAndSet 의 Contravariant 규칙). Ord 를 받으려면 판정 함수(`predicate`)가 쓰는 그
   규칙 자체를 고쳐야 한다.
1. `algebra-type.test.js` — 새 `.type` 값 `'ord'` 를 라이브러리의 엄격 비교가 모른다. `.type` 체계에
   「Ord 라는 값」 종류를 새로 들여야 한다.
2. `consumer.test.js` — "런타임 레지스트리 키 전원이 TS lookup 에서 통한다"(142개 키) 실패,
   `TS2345: '"ord"' is not assignable to '"predicate"'`. **키를 하나 더하면 `types/` 선언을 고쳐야
   한다** — 소유자 선언 「TS 수리는 5차에서 멈춘다」 와 부딪친다.
3. `staticland-laws.test.js` — 등록된 인스턴스 전부에 법칙이 돌아야 하는데 표본이 없다. 「Ord 두
   개가 같은가」 를 판정하는 법(행동 비교)과 표본을 새로 만들어야 한다.

## B 가 초록인 것의 뜻

**B 의 초록은 "안전하다" 가 아니라 "아무 게이트도 이것을 안 본다" 이다.** 새 테스트·문서를 직접
붙여야 한다(게이트가 잡는지는 그때 뮤테이션으로 확인).

## 되돌리기

- B → A 는 나중에 해도 사용자 코드가 안 깨진다(`Ord.By` 모양 그대로, 속만 바꾼다). 확인 안 함 — 추론.
- A → B 는 `Contravariant.lookup('ord')` 를 쓰던 코드를 깬다.
