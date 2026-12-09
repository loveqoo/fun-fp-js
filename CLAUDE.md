# CLAUDE.md

**The entire library source is one file: `index.js`.** This is deliberate, not a
migration in progress — do not split it. Navigate by section comments
(`/* Optics */`, `/* Array */`, …); line numbers drift.

Concepts and usage live in [`docs/`](./docs/README.md); its examples are executed
by the test suite **and their `// expected` comments are compared against real output**
— write the printed line first, then two spaces (or ` — `) before any prose:
`console.log(x);  // 42   설명은 여기부터`. Quotes and bracket spacing are normalized,
so the gate cannot tell `'1'` from `1`; claims needing that go in a dedicated test.
Rationale for how `index.js` is built lives in
[`docs/internals.md`](./docs/internals.md).

**Keep source comments to one line.** If you need more, write it in `docs/` and
leave a one-line hint pointing there — doc examples are executed, comments are not.

**Principle:** structural payoff outranks immediate implementation convenience.
YAGNI is banned — it cost this repo 5 private instances and 11 top-level names,
all since reverted.

**Nothing above ES2018**, in every hand-written `.js` here — `?.` `??` `??=` are
out (syntax cannot be polyfilled); `matchAll` → `allMatches` in `tests/utils.js`.
Rebuild `dist/` before you commit. Why, and what to write instead:
[`docs/internals.md#es-ceiling`](./docs/internals.md#es-ceiling).

**Node `>=14` is a standing promise, kept by CI running every major** (owner, 2026-09-26).
Before a release, and whenever you touch CI, check <https://nodejs.org/dist/index.json>;
a new major goes into the `ci.yml` matrix. Never drop a version or raise `engines` without
the owner — if a dev tool stops running on an old Node, ask. The ES2018 gate does not
replace this: it misses runtime APIs like `findLast` that only Node 14/16 catch.

## How to work here

- **Start by reading [`.dev/TODO.md`](./.dev/TODO.md), and keep it current as you
  go.** It is the only file that holds *where we are* — every other `.dev/` file is
  a record of finished work. Session memory dies at the session; this file does not.
  Every item carries a closing condition ("what must be true for this to be done"),
  and item numbers keep whatever source assigned them — never renumber a reviewer's
  findings into your own scheme. Update it when state changes, not at commit time.
- **Draw the requirement out of the user.** Ask until you know what they actually
  want; do not proceed on a guess of it.
- **Report facts, not conjecture.** Run the check, quote the source. When you must
  speculate, label it as speculation.
- **Guarantee words need a receipt.** These claims may not be written — in prose, in
  source comments, or in docs — without a command you ran *this session* and its
  output: *blocks / catches / is covered / is closed / no difference / identical /
  took N minutes / this is what the spec requires*. No receipt, then write
  **"확인 안 함"** and move on; that is a complete answer, not a failure. A claim
  about a gate needs a mutation that the gate catches — "the tests pass" is not a
  receipt, because passing tests are also what a blind gate looks like.
  Downgrading a sentence is always cheaper than retracting it later.
- **The owner does not read the code — explain in plain language, every time.**
  Your prose is the deliverable, not the diff. Say what changed and what it means
  before naming files or lines; a list of `file:line` is not an explanation. When
  you propose work, say plainly what breaks if it is skipped — and if nothing
  breaks, say that too.
- **When the process goes wrong, write a retrospective** so the next task inherits
  the fix rather than repeating the mistake. Before starting, read what already
  went wrong here.
- **`.dev/` is yours.** Use each subfolder for what its name says:
  `plan/` `log/` `review/` `retrospect/` `learning/` `experiment/`. Cumulative
  material belongs in that folder's `INDEX.md`, not in a per-task file.

## Traps

- Never shell-loop `npm test`; exit code stays 0.
- `type:'any'`: binary ops only; unary checks lose validation.
- `StateT` M must be a string; objects make a distinct type.
- `lookup(key)` pulls an instance from a registry (type classes); `of(value)` lifts
  a value (data types, `Applicative` instances). Type classes have no `of` — no
  test says so, and `instance.of(x)` is all over `tests/`, which reads as the opposite.
- **A type is two levels deep, never three** — `Maybe<Array>`, not `Maybe<Array<number>>`;
  the inner slot holds a bare name. Deeper checking is legitimate but comes from *delegation*
  (each instance checks its own one level), never from a type expression. Containers holding
  N values (`Array`, `Set`, `Map`) get no inner slot at all — checking them means iterating,
  and iterating is a sample, not a type: `[]` passes `array(number)` and `array(string)` both.
  Owner's ruling, 2026-08-15: [`.dev/plan/260815-type-ast-proposal.md`](./.dev/plan/260815-type-ast-proposal.md).
- **An instance factory lives on the type class, never on the data type** —
  `Semigroup.Maybe('array')`, not `Maybe.Semigroup('array')`. It returns the same
  thing `lookup` does, so it belongs in the same place; and the name then reads in
  type order (`Semigroup<Maybe<Array>>`). Two conventions coexisted 5:6 until
  2026-08-14 with nothing watching. `tests/registry-api.test.js` watches now.
- `Algebra.all(type)` groups by the instance's `.type`, not by registry key, and
  reads the registry as it stands. `all('maybe').maybeSemigroupoid` is `undefined`
  — that instance is Kleisli, so its `.type` is `'function'`.
- Probe `Object.keys(fp)` before naming; never by `.lookup`. Keys nest: `plus(maybe)`.
- **A capitalized name on a type class is a type name, nothing else** — `Ord.Array`, `Setoid.Struct`
  (13 of 13, 2026-12-09); every other static there is a lowercase function (`Algebra.all`, `Ord.by`).
  `Ord.By` was proposed without probing and caught by the owner — the fourth naming slip.
- Green `npm test` ≠ unchanged behavior; use `npm run baseline` + mutation testing
  (plant a deliberate defect, check the suite catches it, restore). Always write the
  full term — bare "mutation" reads as mutable state in an FP repo.
