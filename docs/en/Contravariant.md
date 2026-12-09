# Contravariant

> 한국어: [../Contravariant.md](../Contravariant.md)

A type class that performs a contravariant transformation on the input type.

## Definition

```javascript no-run signature / pseudocode notation
class Contravariant extends Algebra {
    constructor(contramap, type, registry, ...aliases)
}
```

## Core operation

| Operation | Signature | Description |
|-----|---------|-----|
| `contramap` | `(a → b, F b) → F a` | transforms the input |

Functor's `map` transforms the output, but `contramap` transforms the
**input**.

## Laws

```javascript no-run signature / pseudocode notation
// identity
contramap(x => x, u) ≡ u

// composition
contramap(f, contramap(g, u)) ≡ contramap(x => g(f(x)), u)
```

## Example: Predicate

```javascript
const { contramap } = Contravariant.lookup('predicate');
// Predicate is a representative Contravariant example
// Predicate<A> = A → boolean

const isEven = n => n % 2 === 0;

// contramap: transforms the input first
const isLengthEven = contramap(str => str.length, isEven);
// str → str.length → isEven

isLengthEven('hi');     // true  (length 2)
isLengthEven('hello');  // false (length 5)
```

## Example: Setoid {#setoid}

An equality judge (`Setoid`) also takes values to judge them. Put "person → active flag" in front and
you get a Setoid that compares people by that flag. The short entrance is [`Setoid.by`](./Setoid.md#by).

```javascript
const { contramap } = Contravariant.lookup('setoid');
const sameActive = contramap(u => u.active, Setoid.lookup('boolean'));

console.log(sameActive.equals({ name: 'A', active: true }, { name: 'B', active: true }));  // true
console.log(sameActive instanceof Setoid);                                                // true
```

## Example: Ord {#ord}

A comparator (`Ord`) also **takes** values to judge them, so it has the same shape. Put
"person → age" in front of an Ord that compares numbers and you get an Ord that compares people by age.

```javascript
const { contramap } = Contravariant.lookup('ord');
const byAge = contramap(u => u.age, Ord.lookup('number'));

console.log(byAge.lte({ name: 'A', age: 20 }, { name: 'B', age: 30 }));     // true
console.log(byAge.equals({ name: 'A', age: 30 }, { name: 'B', age: 30 }));  // true   looks at age only
console.log(byAge instanceof Ord);                                          // true
```

`equals` and `lte` **go through the same transformation** (equality is built with the `setoid` instance above), so they cannot disagree. Building one by
hand with `new Ord(...)` means keeping the two in step yourself. The short entrance for the same thing
is [`Ord.by`](./Ord.md#by).

**The result's `equals` looks at that field only** — above it is `true` even though the names differ.
That is lawful (antisymmetry holds for this `equals`); to compare whole records use
[`Setoid.Struct`](./internals.md#container-setoid).

## Functor vs Contravariant

```
Functor (covariant):       F a → (a → b) → F b
                            unwrap → transform → wrap again

Contravariant:              F b → (a → b) → F a
                            transform the input first → apply the original function
```

## See also

- [Functor](./Functor.md) - covariant transformation
- [Profunctor](./Profunctor.md) - transforms both input and output
