# Setoid

> English: [./en/Setoid.md](./en/Setoid.md)

**동등성(Equality)을 비교할 수 있는 타입**

## 개념

Setoid는 두 값이 "같은지" 비교할 수 있는 타입을 정의합니다. JavaScript의 `===`와 비슷하지만, 커스텀 동등성 로직을 정의할 수 있습니다.

## 법칙

Setoid는 다음 법칙을 만족해야 합니다:

### 1. 반사성 (Reflexivity)
```javascript no-run 대수 법칙 — 자유변수 표기
equals(a, a) === true
```
자기 자신과는 항상 같습니다.

### 2. 대칭성 (Symmetry)
```javascript no-run 대수 법칙 — 자유변수 표기
equals(a, b) === equals(b, a)
```
비교 순서를 바꿔도 결과가 같습니다.

### 3. 추이성 (Transitivity)
```javascript no-run 대수 법칙 — 자유변수 표기
if (equals(a, b) && equals(b, c)) {
    equals(a, c) === true
}
```
a가 b와 같고, b가 c와 같으면, a와 c도 같습니다.

## 인터페이스

```javascript no-run 시그니처·의사코드 표기
Setoid.equals(a, b): boolean
```

## 사용 예시

### 기본 타입 비교

```javascript
import FunFP from 'fun-fp-js';
const { Setoid } = FunFP;

// 숫자 비교
Setoid.lookup('number').equals(1, 1);    // true
Setoid.lookup('number').equals(1, 2);    // false

// 문자열 비교
Setoid.lookup('string').equals('hello', 'hello');  // true

// 배열·객체 Setoid 는 기본 제공되지 않는다 — 직접 만든다
const arraySetoid = new Setoid(
    (a, b) => a.length === b.length && a.every((x, i) => x === b[i]),
    'Array'
);
arraySetoid.equals([1, 2], [1, 2]);  // true
arraySetoid.equals([1, 2], [1, 3]);  // false
```

### 자동 타입 추론

```javascript
// Setoid.lookup로 타입에 맞는 인스턴스 자동 선택
const numSetoid = Setoid.lookup('number');
numSetoid.equals(1, 1);  // true
```

## 실용적 활용

### 중복 제거
```javascript
const setoid = Setoid.lookup('number');

const uniqueBy = arr => arr.reduce((acc, item) => 
    acc.some(x => setoid.equals(x, item)) ? acc : [...acc, item],
    []
);

uniqueBy([1, 2, 1, 3, 2]);  // [1, 2, 3]
```

### 배열에서 요소 찾기
```javascript
const setoid = Setoid.by(x => x.id, 'number');   // id 로 같은지 본다 — 아래 절

const findBy = (target, arr) => arr.find(x => setoid.equals(x, target));

console.log(findBy({id: 1}, [{id: 1, name: 'a'}, {id: 2, name: 'b'}]).name);  // a
```

### 필드로 같은지 — `Setoid.by` {#by}

레코드를 한 필드로 비교하는 Setoid 를 만듭니다. 안쪽 비교법은 키 문자열이나 Setoid(또는 Ord)
인스턴스로 줍니다. 속은 [`Contravariant` 의 `setoid` 인스턴스](./Contravariant.md#setoid)입니다.
[`Ord.by`](./Ord.md#by) 와 달리 **순서가 없는 값**(참/거짓 등)도 됩니다.

```javascript
const sameActive = Setoid.by(u => u.active, 'boolean');
console.log(sameActive.equals({ name: '가', active: true }, { name: '나', active: true }));  // true   이름은 안 본다
console.log(sameActive.equals({ active: true }, { active: false }));                        // false

class Admin { constructor(id) { this.id = id; } }
class User { constructor(id) { this.id = id; } }
try { Setoid.by(u => u.id, 'number').equals(new Admin(1), new User(1)); }
catch (e) { console.log(e.constructor.name); }  // TypeError   클래스가 다르면 비교하지 않는다
```

**같은 종류의 값끼리만 비교합니다.** 클래스가 다른 객체(`Admin` 과 `User`)를 섞으면 필드가 같아도
던집니다 — 이 라이브러리의 다른 비교법과 같은 규칙입니다. 평범한 객체(`{ ... }`)끼리는 해당 없습니다.

## 관련 타입 클래스

- **Ord**: Setoid를 확장하여 순서 비교(`lte`) 추가
