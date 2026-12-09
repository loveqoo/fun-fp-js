# Ord

> English: [./en/Ord.md](./en/Ord.md)

**순서(Order)를 비교할 수 있는 타입**

## 개념

Ord는 Setoid를 확장하여 두 값의 **순서**를 비교할 수 있게 합니다. "작거나 같다(less than or equal)"를 정의하면 "<", ">", "==" 모든 비교가 가능합니다.

## 법칙

Ord는 Setoid의 법칙에 더해 다음을 만족해야 합니다:

### 1. 반사성 (Reflexivity)
```javascript no-run 대수 법칙 — 자유변수 표기
const { lte } = Ord.lookup('number');
lte(a, a) === true
```

### 2. 반대칭성 (Antisymmetry)
```javascript no-run 대수 법칙 — 자유변수 표기
const { lte } = Ord.lookup('number');
if (lte(a, b) && lte(b, a)) {
    equals(a, b) === true
}
```

### 3. 추이성 (Transitivity)
```javascript no-run 대수 법칙 — 자유변수 표기
const { lte } = Ord.lookup('number');
if (lte(a, b) && lte(b, c)) {
    lte(a, c) === true
}
```

### 4. 전체성 (Totality)
```javascript no-run 대수 법칙 — 자유변수 표기
const { lte } = Ord.lookup('number');
lte(a, b) === true || lte(b, a) === true
```
모든 두 값은 비교 가능합니다.

## 인터페이스

```javascript no-run 시그니처·의사코드 표기
Ord.lte(a, b): boolean  // a ≤ b
```

## 사용 예시

### 기본 비교

```javascript
import FunFP from 'fun-fp-js';
const { Ord } = FunFP;

// 숫자
const num = Ord.lookup('number');
num.lte(1, 2);   // true (1 ≤ 2)
num.lte(2, 1);   // false
num.lte(2, 2);   // true

// 문자열 (사전순)
const str = Ord.lookup('string');
str.lte('apple', 'banana');  // true
str.lte('z', 'a');           // false

// 날짜
const date = Ord.lookup('date');
const d1 = new Date('2023-01-01');
const d2 = new Date('2023-12-31');
date.lte(d1, d2);   // true
```

### 파생 비교 연산자

```javascript
const { lte } = Ord.lookup('number');

// a < b
const lt = (a, b) => lte(a, b) && !lte(b, a);

// a > b
const gt = (a, b) => !lte(a, b);

// a >= b
const gte = (a, b) => lte(b, a);

lt(1, 2);   // true
gt(3, 2);   // true
gte(2, 2);  // true
```

## 실용적 활용

### 정렬

```javascript
const ord = Ord.lookup('number');

const sortBy = arr => [...arr].sort((a, b) => 
    ord.lte(a, b) ? (ord.lte(b, a) ? 0 : -1) : 1
);

sortBy([3, 1, 4, 1, 5]);  // [1, 1, 3, 4, 5]
```

### 필드로 비교 — `Ord.by` {#by}

레코드를 한 필드로 비교하는 Ord 를 만듭니다. 안쪽 비교법은 키 문자열이나 Ord 인스턴스로 줍니다.
속은 [`Contravariant` 의 `ord` 인스턴스](./Contravariant.md#ord)입니다.

```javascript
const people = [{ name: '나', age: 30 }, { name: '가', age: 30 }, { name: '다', age: 20 }];
const byAge = Ord.by(u => u.age, 'number');
const byName = Ord.by(u => u.name, Ord.lookup('StringLocaleOrd'));

const cmp = ord => (a, b) => ord.lte(a, b) ? (ord.lte(b, a) ? 0 : -1) : 1;
console.log(people.slice().sort(cmp(byAge)).map(u => u.name).join(','));   // 다,나,가   나이순(같으면 원래 순서)
console.log(people.slice().sort(cmp(byName)).map(u => u.name).join(','));  // 가,나,다
console.log(byAge.equals(people[0], people[1]));                           // true   나이만 본다
```

`equals` 는 **그 필드만 봅니다** — 이름이 달라도 나이가 같으면 같습니다. 필드 값의 타입은 안쪽 Ord
가 지킵니다(`'number'` 로 만든 Ord 에 문자열 나이를 넣으면 던집니다).

**같은 종류의 값끼리만 비교합니다.** 클래스가 다른 객체를 섞으면 나이가 있어도 던집니다 — 이 라이브러리의
다른 비교법과 같은 규칙입니다. 평범한 객체(`{ ... }`)끼리는 해당 없습니다.

```javascript
class Admin { constructor(age) { this.age = age; } }
class User { constructor(age) { this.age = age; } }
const byAge = Ord.by(u => u.age, 'number');
console.log(byAge.lte(new User(1), new User(2)));        // true
try { byAge.lte(new Admin(30), new User(20)); }
catch (e) { console.log(e.constructor.name); }           // TypeError
```

### 최소/최대값

```javascript
const ord = Ord.lookup('number');

const min = (a, b) => ord.lte(a, b) ? a : b;
const max = (a, b) => ord.lte(a, b) ? b : a;

min(5, 3);  // 3
max(5, 3);  // 5

const minBy = arr => arr.reduce((acc, x) => min(acc, x));
minBy([3, 1, 4, 1, 5]);  // 1
```

### 범위 체크

```javascript
const ord = Ord.lookup('number');

const between = (low, high, x) => ord.lte(low, x) && ord.lte(x, high);

between(1, 10, 5);   // true
between(1, 10, 15);  // false
```

## 관련 타입 클래스

- **Setoid**: Ord의 기반 (equals 제공)
