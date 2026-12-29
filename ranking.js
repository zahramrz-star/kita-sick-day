// Suggested order of children on a shortage day. Management always makes the final decision.
// Rules: must attend > all parents work > stayed home last time > settled in most recently.
(function (root) {
  function rank(children) {
    return [...children].sort((a, b) =>
      b.must - a.must || b.work - a.work || b.last - a.last || a.months - b.months);
  }
  const api = { rank };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KitaRanking = api;
})(typeof window !== 'undefined' ? window : globalThis);
