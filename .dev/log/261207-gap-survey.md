# 부족한 것 조사 — 다른 FP 라이브러리와의 대조 (2026-12-07)

소유자 요청: "부족한 것을 조사하는 것도 좋겠습니다 (이미 완성도가 올라와서 큰 내용은 안 나올 것 같다)."
소유자 진술(같은 날): **실제로 잘 쓰고 있고, GAS 에서도 잘 동작한다.**

## 방법

- **비교 대상** — npm 에서 받은 꾸러미의 내보내기 목록을 **정적으로** 읽었다(코드 실행 없음).
  `fp-ts 2.16.11` · `sanctuary 3.1.0` · `crocks 0.12.4` · `purify-ts 2.1.4`. (`ramda 0.32.0`·
  `folktale 2.3.2`·`effect 4.2.1` 도 받았으나 대조에는 쓰지 않았다 — 유틸 모음이거나 유지보수
  중단이거나 런타임 규모가 달라서.)
- **우리 쪽** — `dist/fun-fp.cjs` 를 불러 `Object.keys`·각 타입의 정적/원형 메서드·29개 타입
  클래스의 레지스트리 키를 실측했다(최상위 93개).
- **판정 기준** — 이름이 아니라 **개념**으로 맞췄다. "없다" 는 실제로 불러 확인했고, 오늘
  대신 쓰는 코드도 실제로 돌렸다(아래 「오늘의 우회」 는 전부 실행 출력).

## 결과 — 큰 구멍은 없다

타입 클래스·자료형 축(Functor~Wander 29종, Maybe·Either·Task·Validation·NEL·Reader·State·
Writer·Store·Free·트랜스포머 3종·Optics)은 비교 대상과 대등하거나 넘는다. 빠진 것은 전부
**편의 함수 층**이다. 소유자 예상대로다.

## 후보 — 근거가 강한 순

「동료 수」 는 4개 비교 대상 중 그 개념을 가진 수(실측). 「문서가 손으로 짬」 은 우리 `docs/` 가
이미 사용자에게 직접 짜라고 가르치는 곳이다 — 필요의 가장 강한 증거.

| # | 무엇 | 동료 수 | 우리 쪽 실측 | 오늘의 우회 (실행 확인) |
| --- | --- | --- | --- | --- |
| G1 | **Ord 로 정렬·비교** — 비교 함수(comparator), 필드로 비교(`contramap`), min/max/clamp | 2 (fp-ts·Sanctuary) | `Ord` 인스턴스는 `equals`·`lte` 뿐. `Contravariant.lookup('ord')` 던짐. **`docs/Ord.md` 「정렬」 이 comparator 를 손으로 짬** | `(a,b) => lte(a,b) ? (lte(b,a)?0:-1) : 1` 를 매번 |
| G2 | **던지는 코드 → Either** (`tryCatch`/`encase`) | **4** | 없음 | `runCatch(x => Either.Right(f(x)), e => Either.Left(e))` — 돈다, 그러나 안 보인다 |
| G3 | **안전한 접근 → Maybe** — `head`·`find`·`prop`/`path` | **4** (head/find) · 3 (prop) | 없음. `extra.path` 는 Either 를 주고 실패 시 `Left(null)` — 어느 키에서 끊겼는지 안 남는다. **`docs/Maybe.md` 「안전한 배열 접근」 이 head 를 손으로 짬** | `arr.length ? Maybe.of(arr[0]) : Maybe.Nothing()` |
| G4 | **Maybe 꺼내기** — 기본값(`getOrElse`) · null 로(`toNullable`) · `fromPredicate` · Just 만 모으기(`catMaybes`) | 4 · 3 · 3 · 3 | 전부 없음 | `Maybe.fold(() => d, x => x, m)` · `ms.filter(m => m.isJust()).map(m => m.value)` |
| G5 | **객체 합치기 Semigroup** (`Object.assign` 꼴) | 2 (fp-ts·crocks) | `Semigroup.lookup('object')` 던짐 | `({...a, ...b})` — 다만 Monoid 를 받는 곳(foldMap 등)에 못 넘긴다 |
| G6 | **MaybeT / 비동기 Maybe** | 2 (fp-ts·purify) | 없음(EitherT 는 있음) | EitherT 에 Left 를 "없음" 으로 |
| G7 | **Task → Promise** | 2 (crocks·purify) | 없음 | `new Promise((res, rej) => task.fork(rej, res))` |
| G8 | **객체 Traversable** (`{a: Task, b: Task}` → `Task {a, b}`) | 1 (fp-ts) | 없음. **그런데 우리 안에서 비대칭** — `object` 는 Foldable·Filterable 은 있고 Traversable 만 없다 | 키 배열로 돌려 다시 조립 |
| G9 | **partition** (조건으로 둘로 가르기) | 1 (fp-ts) | 없음 — Static Land `Filterable` 명세 자체가 `filter` 뿐 | filter 두 번 |
| G10 | **Codec — 모르는 JSON 을 검증하며 읽기** | 1 (purify; fp-ts 계열은 io-ts 별도) | Validation 은 있으나 디코더 조립 도구는 없다 | Validation 으로 손 조립 |

## 일부러 뺀 것 — 없어도 되는 이유

- **IO·These·Tree·Unfoldable·격자(Lattice)·Show** — fp-ts 에만 있고, IO 자리는 Free·함수가
  맡는다. 출력 가독성은 사용-4 에서 이미 닫았다.
- **Ramda 식 배열·객체 유틸(pick·omit·zip·groupBy…)** — 「자바스크립트 우선」: 네이티브가 한다.
- **Task 의 timeout·retry·지연** — 비교 대상 4개 코어에 없다(Effect 계열의 몫). GAS 에는
  `setTimeout` 이 없다(추측 — GAS 문서로 확인 안 함). 동시성은 이미 「Free 동시성」 후보가 있다.

## 지나가며 본 것 — 결함 아님

- `Comonad.lookup('array').extract([])` → `undefined`. 결함처럼 보이지만 `docs/Comonad.md`·
  `internals.md#array-comonad` 에 정의역 밖이라고 이미 적혀 있다.
