const test = require('node:test');
const assert = require('node:assert');
const { rank, coming, waiting, takeOff, bringIn, giveBack } = require('./ranking.js');

const child = (name, work = 1, months = 10, last = false, must = false) => ({ name, work, months, last, must });
const names = list => list.map(c => c.name).join('');
const six = [child('A', 1, 1, false, true), child('B'), child('C'), child('D'), child('E'), child('F')];

test('a child with a fixed place comes first', () => {
  assert.equal(names(rank([child('A', 2), child('B', 0, 30, false, true)])), 'BA');
});
test('working single parents, then two working parents, then others', () => {
  assert.equal(names(rank([child('A', 0), child('B', 1), child('C', 2)])), 'CBA');
});
test('a child who stayed home last time moves up within the same work situation', () => {
  assert.equal(names(rank([child('A', 1, 6), child('B', 1, 24, true), child('C', 1, 18)])), 'BAC');
});
test('rules can be switched off', () => {
  assert.equal(names(rank([child('B', 1, 5), child('A', 1, 9, false)], { last: false, recent: false })), 'AB');
});
test('taking a child off keeps the number of places and moves the next child up', () => {
  const q = takeOff(six, 4, 'B');
  assert.equal(names(coming(q, 4)), 'ACDE');
  assert.equal(names(waiting(q, 4)), 'FB');
});
test('taking off several children never shrinks the list', () => {
  let q = six;
  for (const n of ['B', 'C', 'D', 'E', 'F', 'B']) { q = takeOff(q, 4, n); assert.equal(coming(q, 4).length, 4); assert.equal(q.length, 6); }
});
test('a child with a fixed place cannot be taken off or pushed out', () => {
  assert.equal(takeOff(six, 4, 'A'), six);
  assert.ok(names(coming(bringIn(six, 1, 'F'), 1)) === 'A');
});
test('bringing a child in swaps it with the last child on the list', () => {
  const q = bringIn(six, 4, 'F');
  assert.equal(names(coming(q, 4)), 'ABCF');
  assert.equal(names(waiting(q, 4)), 'DE');
});
test('a place given back goes to the next child', () => {
  assert.equal(names(coming(giveBack(six, 'C'), 4)), 'ABDE');
});
