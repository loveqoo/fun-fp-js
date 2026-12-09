# Ord

> 한국어: [../Ord.md](../Ord.md)

**A type whose values can be compared by order**

## Concept

Ord extends Setoid so that two values can also be compared by **order**. Once you define "less than or equal," every comparison ("<", ">", "==") follows from it.

## Laws

In addition to Setoid's laws, Ord must satisfy the following:

### 1. Reflexivity
```javascript no-run algebraic law — free-variable notation
const { lte } = Ord.lookup('number');
lte(a, a) === true
```

### 2. Antisymmetry
```javascript no-run algebraic law — free-variable notation
const { lte } = Ord.lookup('number');
if (lte(a, b) && lte(b, a)) {
    equals(a, b) === true
}
```

### 3. Transitivity
```javascript no-run algebraic law — free-variable notation
const { lte } = Ord.lookup('number');
if (lte(a, b) && lte(b, c)) {
    lte(a, c) === true
}
```

### 4. Totality
```javascript no-run algebraic law — free-variable notation
const { lte } = Ord.lookup('number');
lte(a, b) === true || lte(b, a) === true
```
Any two values are comparable.

## Interface

```javascript no-run signature / pseudocode notation
Ord.lte(a, b): boolean  // a ≤ b
```

## Usage examples

### Basic comparison

```javascript
import FunFP from 'fun-fp-js';
const { Ord } = FunFP;

// numbers
const num = Ord.lookup('number');
num.lte(1, 2);   // true (1 ≤ 2)
num.lte(2, 1);   // false
num.lte(2, 2);   // true

// strings (lexicographic order)
const str = Ord.lookup('string');
str.lte('apple', 'banana');  // true
str.lte('z', 'a');           // false

// dates
const date = Ord.lookup('date');
const d1 = new Date('2023-01-01');
const d2 = new Date('2023-12-31');
date.lte(d1, d2);   // true
```

### Deriving other comparison operators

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

## Practical applications

### Sorting

```javascript
const ord = Ord.lookup('number');

const sortBy = arr => [...arr].sort((a, b) => 
    ord.lte(a, b) ? (ord.lte(b, a) ? 0 : -1) : 1
);

sortBy([3, 1, 4, 1, 5]);  // [1, 1, 3, 4, 5]
```

### Comparing by a field — `Ord.by` {#by}

Builds an Ord that compares records by one field. Give the inner comparison as a key string or an
Ord instance. Underneath it is [the `ord` instance of `Contravariant`](./Contravariant.md#ord).

```javascript
const people = [{ name: 'B', age: 30 }, { name: 'A', age: 30 }, { name: 'C', age: 20 }];
const byAge = Ord.by(u => u.age, 'number');
const byName = Ord.by(u => u.name, Ord.lookup('StringLocaleOrd'));

const cmp = ord => (a, b) => ord.lte(a, b) ? (ord.lte(b, a) ? 0 : -1) : 1;
console.log(people.slice().sort(cmp(byAge)).map(u => u.name).join(','));   // C,B,A   by age (ties keep their order)
console.log(people.slice().sort(cmp(byName)).map(u => u.name).join(','));  // A,B,C
console.log(byAge.equals(people[0], people[1]));                           // true   looks at age only
```

`equals` **looks at that field only** — different names, same age, equal. The inner Ord guards the
field's type (an Ord built from `'number'` throws on a string age).

**Only values of the same kind are compared.** Mixing objects of different classes throws even when
both have an age — the same rule as every other comparison in this library. Plain objects (`{ ... }`)
are not affected.

```javascript
class Admin { constructor(age) { this.age = age; } }
class User { constructor(age) { this.age = age; } }
const byAge = Ord.by(u => u.age, 'number');
console.log(byAge.lte(new User(1), new User(2)));        // true
try { byAge.lte(new Admin(30), new User(20)); }
catch (e) { console.log(e.constructor.name); }           // TypeError
```

### Min / max

```javascript
const ord = Ord.lookup('number');

const min = (a, b) => ord.lte(a, b) ? a : b;
const max = (a, b) => ord.lte(a, b) ? b : a;

min(5, 3);  // 3
max(5, 3);  // 5

const minBy = arr => arr.reduce((acc, x) => min(acc, x));
minBy([3, 1, 4, 1, 5]);  // 1
```

### Range check

```javascript
const ord = Ord.lookup('number');

const between = (low, high, x) => ord.lte(low, x) && ord.lte(x, high);

between(1, 10, 5);   // true
between(1, 10, 15);  // false
```

## Related type classes

- **Setoid**: the base Ord builds on (provides equals)
