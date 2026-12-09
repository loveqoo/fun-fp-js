// Contravariant tests — 등록된 두 캐리어: predicate(함수)·ord(Ord 인스턴스)
import fp from '../index.js';
import { test, assertEquals, assert, assertThrowsWith, logSection } from './utils.js';

const { Contravariant, Ord } = fp;

logSection('Contravariant');

test('등록된 인스턴스는 predicate·setoid·ord 셋이다', () => {
    assertEquals(Object.keys(Contravariant.types).sort().join(','),
        'OrdContravariant,PredicateContravariant,SetoidContravariant,ord,predicate,setoid');
});

test('setoid — 같음 판정기 앞에 변환을 끼운다', () => {
    const { contramap } = Contravariant.lookup('setoid');
    const sameActive = contramap(u => u.active, fp.Setoid.lookup('boolean'));
    assertEquals(sameActive.equals({ active: true, n: 1 }, { active: true, n: 2 }), true);
    assertEquals(sameActive.equals({ active: true }, { active: false }), false);
    assert(sameActive instanceof fp.Setoid, '결과는 Setoid 다');
});

test('setoid — 둘째 인자가 Setoid 가 아니면 던진다 (Ord 는 Setoid 라 받는다)', () => {
    const { contramap } = Contravariant.lookup('setoid');
    assertThrowsWith(() => contramap(x => x, {}), 'second argument must be a Setoid instance');
    assertThrowsWith(() => contramap(x => x, x => x), 'second argument must be a Setoid instance');
    assertEquals(contramap(s => s.length, Ord.lookup('number')).equals('ab', 'cd'), true);
});

test('predicate — 판정기 앞에 변환을 끼운다', () => {
    const { contramap } = Contravariant.lookup('predicate');
    const isLengthEven = contramap(s => s.length, n => n % 2 === 0);
    assertEquals(isLengthEven('ab'), true);
    assertEquals(isLengthEven('abc'), false);
});

test('predicate — 평범한 함수 아닌 값은 던진다 (검사는 Functor·Profunctor 와 같은 types.check)', () => {
    const { contramap } = Contravariant.lookup('predicate');
    assertThrowsWith(() => contramap(s => s.length, 1), 'arguments must be (function, function)');
    assertThrowsWith(() => contramap(1, n => n), 'arguments must be (function, function)');
    assertThrowsWith(() => contramap(s => s.length, Ord.lookup('number')), 'arguments must be (function, function)');
});

test('ord — 비교기 앞에 변환을 끼운다', () => {
    const { contramap } = Contravariant.lookup('ord');
    const byLen = contramap(s => s.length, Ord.lookup('number'));
    assertEquals(byLen.lte('ab', 'xyz'), true);
    assertEquals(byLen.lte('xyz', 'ab'), false);
    assertEquals(byLen.equals('ab', 'cd'), true, '길이만 본다');
    assert(byLen instanceof Ord, '결과는 Ord 다');
});

test('ord — 둘째 인자가 Ord 가 아니면 던진다', () => {
    const { contramap } = Contravariant.lookup('ord');
    assertThrowsWith(() => contramap(x => x, {}), 'second argument must be an Ord instance');
    assertThrowsWith(() => contramap(x => x, x => x), 'second argument must be an Ord instance');
    assertThrowsWith(() => contramap(x => x, fp.Setoid.lookup('number')), 'second argument must be an Ord instance');
    assertThrowsWith(() => contramap(1, Ord.lookup('number')), 'arguments must be (function, any)');
});

console.log('\n✅ Contravariant tests completed\n');
