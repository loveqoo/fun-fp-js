# Setoid

> 한국어: [../Setoid.md](../Setoid.md)

**A type whose values can be compared for equality**

## Concept

Setoid defines a type whose two values can be compared to see whether they are "equal." It resembles JavaScript's `===`, but lets you define custom equality logic.

## Laws

A Setoid must satisfy the following laws:

### 1. Reflexivity
```javascript no-run algebraic law — free-variable notation
equals(a, a) === true
```
A value is always equal to itself.

### 2. Symmetry
```javascript no-run algebraic law — free-variable notation
equals(a, b) === equals(b, a)
```
Swapping the comparison order does not change the result.

### 3. Transitivity
```javascript no-run algebraic law — free-variable notation
if (equals(a, b) && equals(b, c)) {
    equals(a, c) === true
}
```
If a equals b, and b equals c, then a equals c.

## Interface

```javascript no-run signature / pseudocode
Setoid.equals(a, b): boolean
```

## Usage examples

### Comparing primitive types

```javascript
import FunFP from 'fun-fp-js';
const { Setoid } = FunFP;

// number comparison
Setoid.lookup('number').equals(1, 1);    // true
Setoid.lookup('number').equals(1, 2);    // false

// string comparison
Setoid.lookup('string').equals('hello', 'hello');  // true

// no built-in Setoid for arrays/objects — build one yourself
const arraySetoid = new Setoid(
    (a, b) => a.length === b.length && a.every((x, i) => x === b[i]),
    'Array'
);
arraySetoid.equals([1, 2], [1, 2]);  // true
arraySetoid.equals([1, 2], [1, 3]);  // false
```

### Automatic type inference

```javascript
// Setoid.lookup auto-selects the instance matching the type
const numSetoid = Setoid.lookup('number');
numSetoid.equals(1, 1);  // true
```

## Practical applications

### Removing duplicates
```javascript
const setoid = Setoid.lookup('number');

const uniqueBy = arr => arr.reduce((acc, item) => 
    acc.some(x => setoid.equals(x, item)) ? acc : [...acc, item],
    []
);

uniqueBy([1, 2, 1, 3, 2]);  // [1, 2, 3]
```

### Finding an element in an array
```javascript
const setoid = Setoid.by(x => x.id, 'number');   // equal by id — see the next section

const findBy = (target, arr) => arr.find(x => setoid.equals(x, target));

console.log(findBy({id: 1}, [{id: 1, name: 'a'}, {id: 2, name: 'b'}]).name);  // a
```

### Equality by a field — `Setoid.by` {#by}

Builds a Setoid that compares records by one field. Give the inner comparison as a key string or a
Setoid (or Ord) instance. Underneath it is [the `setoid` instance of `Contravariant`](./Contravariant.md#setoid).
Unlike [`Ord.by`](./Ord.md#by) it works for **values without an order** (booleans and the like).

```javascript
const sameActive = Setoid.by(u => u.active, 'boolean');
console.log(sameActive.equals({ name: 'A', active: true }, { name: 'B', active: true }));  // true   names are ignored
console.log(sameActive.equals({ active: true }, { active: false }));                      // false

class Admin { constructor(id) { this.id = id; } }
class User { constructor(id) { this.id = id; } }
try { Setoid.by(u => u.id, 'number').equals(new Admin(1), new User(1)); }
catch (e) { console.log(e.constructor.name); }  // TypeError   different classes are not compared
```

**Only values of the same kind are compared.** Mixing objects of different classes (`Admin` and `User`)
throws even when the field matches — the same rule as every other comparison in this library. Plain
objects (`{ ... }`) are not affected.

## Related type classes

- **Ord**: extends Setoid with order comparison (`lte`)
