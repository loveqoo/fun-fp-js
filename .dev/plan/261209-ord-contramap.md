# G1 — Ord 로 정렬하기 (2026-12-09)

- **출처** — `log/261207-gap-survey.md` G1 · 실험 `experiment/261207-ord-contramap-impact.md`
- **상태** — 1단계 결정 완료, 2단계 소유자 결정 대기

## 소유자 결정

| 날짜 | 결정 |
| --- | --- |
| 2026-12-07 | Static Land 방식을 위배하면 안 된다 |
| 2026-12-09 | 필드 비교는 **A안** — `Contravariant` 에 Ord 를 등록하고, 짧은 입구 팩토리는 그 위에 얹는다 |
| 2026-12-09 | 레지스트리에 새 키가 생기면 `types/` 선언을 더하는 것은 「TS 수리」 가 아니라 **게이트 유지**로 허용한다 |

## 1단계 — 필드 비교 (결정됨, 이름만 대기)

### 무엇을 만드나

- `Contravariant` 인스턴스 하나, 키 `ord`. `contramap(f, ordB)` → `ordA`.
  `lte(a, b) = ordB.lte(f(a), f(b))`, `equals(a, b) = ordB.equals(f(a), f(b))` — equals 와 lte 가
  **같은 f 를 지나므로** 손으로 맞출 때의 어긋남이 구조적으로 없다.
- 입구 팩토리 `Ord.<이름>(f, inner)` — `inner` 는 기존 팩토리처럼 키 문자열이나 Ord 인스턴스.
  내부에서 위 인스턴스를 부른다(`Ord.Maybe` 와 같은 자리 — CLAUDE.md 「팩토리는 타입 클래스에」).

### 실험이 드러낸 공사 (전부 실측)

1. **공용 입력 검사** — checkAndSet 의 Contravariant 규칙이 "두 인자 모두 함수" 로 고정. 규칙을
   "첫 인자는 함수, 둘째는 그 인스턴스의 캐리어" 로 넓힌다. `predicate` 의 거부 동작은 그대로여야
   한다(회귀 테스트).
2. **`.type`** — `types.of` 는 클래스 이름을 읽어서 Ord 인스턴스는 `NumberOrd`·`StringOrd`… 로
   제각각이다. 하나의 정규 이름이 없다. → `.type = 'any'` + 둘째 인자에 `Symbols.Ord` 검사.
   `DefaultOrd`·`TaggedChoice` 와 같은 처리로, `tests/algebra-type.test.js` 의 EXCEPTIONS 에 이유와
   함께 넣는다.
3. **법칙 게이트** — `tests/staticland-laws.test.js` 의 Contravariant 검사가 predicate 를 하드코딩.
   Profunctor 처럼 kit(캐리어 + 「같음을 보는 법」)으로 바꾼다. Ord 의 같음은 행동 비교: 표본 쌍
   전부에서 `lte`·`equals` 가 같으면 같다. 결과 Ord 자체에도 Ord 법칙 셋(전체성·반대칭·추이)을 돌린다.
4. **TS** — `types/TypeClasses.d.ts` 의 `ContravariantInstances` 에 `ord` 키, `OrdStatic` 에 입구
   팩토리. `consumer.test.js` 의 레지스트리 전수 대조가 요구한다.
5. **문서** — `docs/Contravariant.md` 에 Ord 절(예제 실행·값 대조), `docs/Ord.md` 「정렬」 을 손 코드
   대신 새 입구로. 「필드 Ord 의 equals 는 그 필드만 본다」 를 예제로 못박는다. 한·영 둘 다.

### 완료조건

- 위 1~5 가 들어가고 `npm test` 56/56 + typecheck, `npm run baseline` 차이가 의도한 것뿐.
- **뮤테이션이 잡힌다** (각각 심고 빨강 확인 후 복원):
  ① 인스턴스의 equals 를 f 없이 비교 ② lte 의 인자 순서 뒤집기 ③ predicate 쪽 검사를 느슨하게
  (함수 아닌 값 통과) ④ 법칙 kit 에서 ord 표본 제거 ⑤ d.ts 의 `ord` 키 삭제.
- `staticland-reviewer` 적대 검토 통과.
- `dist/` 재빌드(기능 커밋 → 빌드 → dist 커밋), CHANGELOG 미발행 절에 한·영.

## 2단계 — 소유자 결정 대기

| # | 무엇 | 안 | 명세 판정 |
| --- | --- | --- | --- |
| 2-1 | 비교 함수(-1/0/1) | `Ord.comparator(ord)` — Ord 밖 함수 | ✅ 인스턴스 무변경 |
| 2-2 | 여러 기준(나이 → 이름) | Ord 값의 Semigroup·Monoid | ✅ 결합·항등 성립. 단 1단계와 같은 공사(.type·법칙 kit·TS)가 Semigroup/Monoid 에 한 번 더 |
| 2-3 | min / max / clamp | Ord 를 받는 바깥 함수 | ✅ |
| 2-4 | 이름 | 1단계 입구·2-1 비교 함수 | — 관례(실측): 타입 클래스의 대문자 정적 이름 13개는 전부 **타입 이름**, 소문자 3개는 함수. `Ord.By` 는 관례 위반(`By` 는 타입이 아님) — 소문자 후보로 다시 묻는 중 |

**2-1 이 없으면 1단계만으로는 `sort` 가 여전히 손 코드를 요구한다** — `sort` 는 -1/0/1 함수를 원한다.
