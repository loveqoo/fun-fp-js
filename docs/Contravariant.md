# Contravariant

> English: [./en/Contravariant.md](./en/Contravariant.md)

입력 타입에 대해 반공변적인(contravariant) 변환을 수행하는 타입 클래스.

## 정의

```javascript no-run 시그니처·의사코드 표기
class Contravariant extends Algebra {
    constructor(contramap, type, registry, ...aliases)
}
```

## 핵심 연산

| 연산 | 시그니처 | 설명 |
|-----|---------|-----|
| `contramap` | `(a → b, F b) → F a` | 입력 변환 |

Functor의 `map`은 출력을 변환하지만, `contramap`은 **입력**을 변환합니다.

## 법칙

```javascript no-run 시그니처·의사코드 표기
// identity
contramap(x => x, u) ≡ u

// composition
contramap(f, contramap(g, u)) ≡ contramap(x => g(f(x)), u)
```

## 예시: Predicate

```javascript
const { contramap } = Contravariant.lookup('predicate');
// Predicate는 대표적인 Contravariant 예시
// Predicate<A> = A → boolean

const isEven = n => n % 2 === 0;

// contramap: 입력을 먼저 변환
const isLengthEven = contramap(str => str.length, isEven);
// str → str.length → isEven

isLengthEven('hi');     // true  (length 2)
isLengthEven('hello');  // false (length 5)
```

## 예시: Setoid {#setoid}

같음 판정기(`Setoid`)도 값을 받아서 판단합니다. 「사람 → 활성 여부」 를 끼우면 사람을 활성 여부로
비교하는 Setoid 가 됩니다. 짧은 입구는 [`Setoid.by`](./Setoid.md#by) 입니다.

```javascript
const { contramap } = Contravariant.lookup('setoid');
const sameActive = contramap(u => u.active, Setoid.lookup('boolean'));

console.log(sameActive.equals({ name: '가', active: true }, { name: '나', active: true }));  // true
console.log(sameActive instanceof Setoid);                                                  // true
```

## 예시: Ord {#ord}

비교기(`Ord`)도 값을 **받아서** 판단하므로 같은 모양입니다. 숫자를 비교하는 Ord 앞에
「사람 → 나이」 를 끼우면 사람을 나이로 비교하는 Ord 가 됩니다.

```javascript
const { contramap } = Contravariant.lookup('ord');
const byAge = contramap(u => u.age, Ord.lookup('number'));

console.log(byAge.lte({ name: '가', age: 20 }, { name: '나', age: 30 }));     // true
console.log(byAge.equals({ name: '가', age: 30 }, { name: '나', age: 30 }));  // true   나이만 본다
console.log(byAge instanceof Ord);                                            // true
```

`equals` 와 `lte` 가 **같은 변환을 지나므로**(같음은 위 `setoid` 인스턴스로 만듭니다) 둘이 어긋날 수 없습니다. 손으로 `new Ord(...)` 를
만들면 둘을 따로 맞춰야 합니다. 같은 일을 짧게 쓰는 입구가 [`Ord.by`](./Ord.md#by) 입니다.

**결과의 `equals` 는 그 필드만 봅니다** — 위에서 이름이 달라도 `true` 입니다. 법칙상 옳고(반대칭은
이 `equals` 에 대해 성립합니다), 레코드 전체를 비교하려면 [`Setoid.Struct`](./internals.md#container-setoid)
를 쓰십시오.

## Functor vs Contravariant

```
Functor (공변):       F a → (a → b) → F b
                      값을 꺼내서 → 변환 → 다시 포장

Contravariant (반공변): F b → (a → b) → F a
                       입력을 먼저 변환 → 원래 함수 적용
```

## 참고

- [Functor](./Functor.md) - 공변적 변환
- [Profunctor](./Profunctor.md) - 입력과 출력 모두 변환
