// Priority rules and list logic for a day with too few educators.
// The software only suggests. Management always makes the final decision.
(function (root) {
  // work: 2 = single parent who works, 1 = both parents work, 0 = a parent is at home
  // Studies and training count as work.
  function rank(children, rules = {}) {
    const { last = true, recent = true } = rules;
    return [...children].sort((a, b) =>
      b.must - a.must ||
      b.work - a.work ||
      (last ? b.last - a.last : 0) ||
      (recent ? a.months - b.months : 0) ||
      a.name.localeCompare(b.name));
  }

  // A queue is a list of children in order. The first `places` children come, the rest wait.
  const coming = (queue, places) => queue.slice(0, places);
  const waiting = (queue, places) => queue.slice(places);

  // Moves a child to the end of the waiting list. The first waiting child moves up,
  // so the number of children who come never changes.
  function takeOff(queue, places, name) {
    const i = queue.findIndex(c => c.name === name);
    if (i < 0 || i >= places || queue.length <= places || queue[i].must) return queue;
    return [...queue.slice(0, i), ...queue.slice(i + 1), queue[i]];
  }

  // Gives a waiting child a place. The last child on the list without a fixed place
  // moves to the front of the waiting list.
  function bringIn(queue, places, name) {
    const i = queue.findIndex(c => c.name === name);
    if (i < places) return queue;
    const list = coming(queue, places), wait = waiting(queue, places).filter(c => c.name !== name);
    let out = list.length - 1;
    while (out >= 0 && list[out].must) out--;
    if (out < 0) return queue;
    const [dropped] = list.splice(out, 1);
    return [...list, queue[i], dropped, ...wait];
  }

  // A family gives its place back. The child leaves the queue and the next one moves up.
  const giveBack = (queue, name) => queue.filter(c => c.name !== name);

  const api = { rank, coming, waiting, takeOff, bringIn, giveBack };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KitaRanking = api;
})(typeof window !== 'undefined' ? window : globalThis);
