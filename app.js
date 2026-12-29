// Clickable demo. Everything happens in this browser tab: nothing is sent or saved.
{
const R = window.KitaRanking;
const $ = id => document.getElementById(id);
const esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- invented data ---------- */
// name, group, work (2 single parent works, 1 both work, 0 parent at home), months since settling in,
// stayed home last time, fixed place, weekdays the parents could help (2 = Tuesday), needs a place tomorrow (null = no answer)
const KIDS = [
  ['Mila', 'igel', 1, 24, 1, 0, [2, 3], 1], ['Noah', 'igel', 1, 6, 0, 0, [], 1], ['Emil', 'igel', 0, 20, 0, 0, [4], 1],
  ['Lina', 'igel', 2, 18, 0, 0, [], 1], ['Ben', 'igel', 0, 30, 0, 0, [2], 0], ['Ada', 'igel', 1, 9, 0, 0, [], 1],
  ['Yusuf', 'igel', 0, 4, 0, 0, [2], 1], ['Frida', 'igel', 1, 14, 0, 0, [], 1], ['Oskar', 'fuchs', 0, 26, 1, 0, [], 1],
  ['Leyla', 'fuchs', 1, 3, 0, 0, [], 1], ['Theo', 'fuchs', 0, 11, 0, 1, [], 1], ['Ida', 'fuchs', 1, 28, 0, 0, [5], 1],
  ['Karl', 'fuchs', 0, 8, 0, 0, [], 0], ['Nora', 'fuchs', 1, 16, 0, 0, [], 1], ['Matti', 'fuchs', 0, 33, 0, 0, [3], null]];
const COLORS = ['#e5432d', '#1f4fd1', '#1c8c7a', '#8a3fa0', '#d96a0b', '#d63f7e', '#2a6f97'];
const STAFF = ['Frau Lindner', 'Herr Aksoy', 'Frau Peters'];

const fresh = () => ({
  kids: KIDS.map((k, i) => ({ i, name: k[0], group: k[1], work: k[2], months: k[3], last: !!k[4], must: !!k[5], days: [...k[6]],
    preset: k[7] === null ? null : !!k[7], need: null, vol: null, abs: k[0] === 'Karl' ? { r: 'holiday', d: 'week' } : null })),
  view: 'today', pv: 'home', fam: 1, tour: null,
  step: 0, sick: null, places: 10, when: 'eve', queue: null, base: null, outcome: null, note: '', given: [], moved: null, undo: null, toast: null,
  rules: { last: true, recent: true },
  nv: 'list', draft: null, open: 5, kdraft: '', pdraft: '', to: 'kita', topic: 'pickup',
  pa: { d: 'tom', r: null }, push: null, kpush: null,
  news: [
    { id: 1, type: 'event', group: 'all', imp: false, t: ["Parents' evening", 'Elternabend'], x: ['We present the plans for spring and talk about the new garden. Snacks are provided.', 'Wir stellen die Pläne für das Frühjahr vor und sprechen über den neuen Garten. Für Snacks ist gesorgt.'], when: ['Thursday, 18:00', 'Donnerstag, 18:00 Uhr'], until: ['Wednesday', 'Mittwoch'], items: [], ans: { 2: 'yes', 3: 'yes', 5: 'no', 6: 'yes', 8: 'yes', 9: 'yes', 11: 'no' }, seen: [2, 3, 5, 6, 8, 9, 11, 0, 13], rem: false },
    { id: 2, type: 'info', group: 'igel', imp: false, t: ['Rubber boots, please', 'Bitte Gummistiefel mitbringen'], x: ['We are going to the park with the hedgehog group this week. Please bring rubber boots with a name on them.', 'Wir gehen diese Woche mit der Igelgruppe in den Park. Bitte bringen Sie Gummistiefel mit Namen mit.'], when: null, until: null, items: [], ans: {}, seen: [0, 2, 3, 4, 5, 7], rem: false }],
  msgs: [
    { f: 5, topic: 'food', to: 'kita', by: 'p', m: ['Ada cannot eat nuts. Is that noted for the kitchen?', 'Ada darf keine Nüsse essen. Ist das für die Küche notiert?'] },
    { f: 3, topic: 'pickup', to: 'kita', by: 'p', m: ["Lina's grandmother will pick her up at 15:00 today.", 'Linas Oma holt sie heute um 15:00 Uhr ab.'] },
    { f: 3, topic: 'pickup', to: 'kita', by: 'k', m: ['Thank you, noted.', 'Danke, ist notiert.'] }]
});

let lang = location.hash === '#en' ? 'en' : 'de', s = fresh(), sound = true, audio = null, run = 0;
const L = (e, d) => lang === 'de' ? d : e, P = pair => pair ? L(pair[0], pair[1]) : '';

/* ---------- words ---------- */
const GROUP = () => ({ all: L('All families', 'Alle Familien'), igel: L('Hedgehogs', 'Igelgruppe'), fuchs: L('Foxes', 'Fuchsgruppe') });
const REASON = () => ({ sick: L('Sick', 'Krank'), holiday: L('Holiday', 'Urlaub'), other: L('Other reason', 'Anderer Grund') });
const SPAN = () => ({ tom: L('Tomorrow', 'Morgen'), week: L('Until Friday', 'Bis Freitag') });
const TOPIC = () => ({ pickup: L('Pick-up', 'Abholung'), food: L('Food and allergies', 'Essen und Allergien'), date: L('Appointment', 'Termin'), cost: L('Costs', 'Kosten'), other: L('Other', 'Sonstiges') });
const TYPE = () => ({ info: L('Information', 'Information'), event: L('Event', 'Termin'), bring: L('Sign-up list', 'Mitbringliste') });
const WORK = () => [L('One parent is at home', 'Ein Elternteil ist zu Hause'), L('Both parents work', 'Beide Eltern arbeiten'), L('I am a single parent and work', 'Ich bin alleinerziehend und arbeite')];
const DAYS = () => L(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['Mo', 'Di', 'Mi', 'Do', 'Fr']);
const QUICK = { ok: ['Thank you, noted.', 'Danke, ist notiert.'], call: ['We will call you today.', 'Wir rufen Sie heute an.'], talk: ['Let us talk at pick-up.', 'Lassen Sie uns beim Abholen sprechen.'] };
const RULES = () => [L('Children with a special need', 'Kinder mit besonderem Bedarf'), L('Working single parents', 'Berufstätige Alleinerziehende'), L('Families where both parents work', 'Familien, in denen beide Eltern arbeiten'),
  ...(s.rules.last ? [L('Children who stayed home last time', 'Kinder, die beim letzten Mal zu Hause geblieben sind')] : []),
  ...(s.rules.recent ? [L('If still equal: children who settled in more recently', 'Bei Gleichstand: Kinder, deren Eingewöhnung noch nicht lange her ist')] : [])];
const TEMPLATES = {
  evening: { type: 'event', t: ["Parents' evening", 'Elternabend'], x: ['We look forward to seeing you. We will talk about the next months.', 'Wir freuen uns auf Sie und sprechen über die nächsten Monate.'], when: ['Thursday, 18:00', 'Donnerstag, 18:00 Uhr'], until: ['Wednesday', 'Mittwoch'], items: [] },
  party: { type: 'bring', t: ['Summer party', 'Sommerfest'], x: ['We are celebrating in the garden. What would you like to bring?', 'Wir feiern im Garten. Was möchten Sie mitbringen?'], when: ['Friday, 15:00', 'Freitag, 15:00 Uhr'], until: ['Thursday', 'Donnerstag'], items: [[['Cake', 'Kuchen'], 4], [['Fruit', 'Obst'], 3], [['Drinks', 'Getränke'], 3]] },
  tissues: { type: 'bring', t: ['We need tissues', 'Wir brauchen Taschentücher'], x: ['Our supply is running out. Who can bring a pack this week?', 'Unser Vorrat geht zu Ende. Wer kann diese Woche eine Packung mitbringen?'], when: null, until: ['Friday', 'Freitag'], items: [[['One pack', 'Eine Packung'], 5]] },
  early: { type: 'info', imp: true, t: ['We close at 15:00 tomorrow', 'Wir schließen morgen um 15:00 Uhr'], x: ['The heating is being repaired. Please pick up your child by 15:00.', 'Die Heizung wird repariert. Bitte holen Sie Ihr Kind bis 15:00 Uhr ab.'], when: ['Tomorrow, 15:00', 'Morgen, 15:00 Uhr'], until: null, items: [] },
};

/* ---------- small building blocks ---------- */
const ICONS = { home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z', sick: 'M12 4v8M12 17v.5M4 20 12 3l8 17z', off: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 13l6 5M15 13l-6 5', news: 'M4 10v5h3l8 4V6l-8 4zM18 9q2 3 0 7', chat: 'M4 5h16v11H11l-5 4v-4H4z', rules: 'M5 6h2M5 12h2M5 18h2M11 6h8M11 12h8M11 18h8', me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21q1-7 8-7t8 7', bed: 'M3 18v-8h13q5 0 5 5v3M3 15h18M7 10V7h4v3', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19', dots: 'M5 12h.1M12 12h.1M19 12h.1', back: 'M15 5l-7 7 7 7', check: 'M5 13l5 5 9-11', lock: 'M6 11h12v9H6zM9 11V7a3 3 0 0 1 6 0v4', plus: 'M12 5v14M5 12h14' };
const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const COAT = c => `<path class="coat" d="M22 15Q30 21 38 15L52 24 58 50 48 53 45 42V70H15V42L12 53 2 50 8 24Z" fill="${c}"/>`;
const LOGO = `<svg viewBox="0 0 60 74" aria-hidden="true"><g transform="translate(6 10) scale(.8)">${COAT('#e5432d')}<path d="M30 20V69" stroke="#fff" stroke-width="3"/></g></svg>`;
const B = (a, text, cls = '', v = '', more = '') => `<button class="btn ${cls}" id="b-${a}${v}" data-a="${a}" data-v="${v}" ${more}>${text}</button>`;
const seg = (a, options, value) => `<div class="seg">${Object.entries(options).map(([v, t]) => `<button id="b-${a}${v}" data-a="${a}" data-v="${v}" aria-pressed="${v === String(value)}">${t}</button>`).join('')}</div>`;
const avatar = k => `<span class="av" style="background:${COLORS[k.i % 7]}" aria-hidden="true">${k.name[0]}</span>`;
const head = (title, sub = '', right = '') => `<div class="row sp" style="margin-bottom:18px"><div class="tight"><h2>${title}</h2>${sub ? `<p class="soft">${sub}</p>` : ''}</div>${right}</div>`;

/* ---------- facts derived from the state ---------- */
const kid = () => s.kids[s.fam];
const here = () => s.kids.filter(k => !k.abs);
const helpers = () => s.kids.filter(k => k.days.includes(2));
const asking = () => s.when === 'am' ? here() : here().filter(k => k.need !== false);
const come = () => s.queue ? R.coming(s.queue, s.places) : [];
const wait = () => s.queue ? R.waiting(s.queue, s.places) : [];
const isDone = () => s.outcome !== null;
const members = n => s.kids.filter(k => n.group === 'all' || k.group === n.group);
const needsAnswer = n => n.type !== 'info';
const openFor = i => s.news.filter(n => members(n).some(k => k.i === i) && (needsAnswer(n) ? n.ans[i] === undefined : !n.seen.includes(i)));
const taken = (n, j) => Object.values(n.ans).filter(a => a === String(j)).length;
const threads = () => [...new Set(s.msgs.filter(m => m.to === 'kita').map(m => m.f))];
const unread = f => s.msgs.filter(m => m.to === 'kita' && m.f === f).at(-1)?.by === 'p';
const why = k => [k.must ? L('Special need', 'Besonderer Bedarf') : WORK_SHORT()[k.work], s.rules.last && k.last && L('home last time', 'letztes Mal zu Hause')].filter(Boolean).join(' · ');
const WORK_SHORT = () => [L('One parent at home', 'Ein Elternteil zu Hause'), L('Both parents work', 'Beide Eltern arbeiten'), L('Single parent, works', 'Alleinerziehend, berufstätig')];
const attending = () => s.outcome === 'all' ? here() : s.queue ? come() : s.step === 4 ? asking() : here();

/* ---------- notifications ---------- */
// The text stays general, because other people can see a lock screen.
const push = (e, d, to = 'home') => { s.push = { m: [e, d], to }; };
const tell = (e, d, to) => { s.kpush = { m: [e, d], to }; };
function ding() {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    [[784, 0], [1175, .14]].forEach(([f, d]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d;
      o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .5);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .55);
    });
    navigator.vibrate?.(120);
  } catch { /* sound is optional */ }
}
const pushCard = (p, a, label) => p ? `<button class="push" id="b-${a}" data-a="${a}" data-v="${p.to}">${LOGO}<span><small>${label}</small>${P(p.m)}</span></button>` : '';

/* ---------- Kita: pages ---------- */
const PAGES = {
  today() {
    const todo = [];
    if (s.step > 0 && !isDone()) todo.push(['sick', L('Finish planning for tomorrow', 'Planung für morgen abschließen'), L('An educator is sick', 'Eine Fachkraft ist krank'), 'sick']);
    threads().filter(unread).forEach(f => todo.push(['chat', L(`Answer ${s.kids[f].name}'s parents`, `Eltern von ${s.kids[f].name} antworten`), TOPIC()[s.msgs.filter(m => m.f === f).at(-1).topic], 'chat', f]));
    s.news.filter(needsAnswer).forEach(n => { const o = members(n).length - Object.keys(n.ans).length; if (o && !n.rem) todo.push(['news', L(`${o} answers missing`, `${o} Antworten fehlen noch`), P(n.t), 'news', n.id]); });
    const n = attending().length;
    return head(L('Good afternoon!', 'Guten Tag!'), L('Monday, 16:45. This is how tomorrow looks.', 'Montag, 16:45 Uhr. So sieht es für morgen aus.')) + `<div class="stack">
      <div class="stats"><div><b>${n}</b>${L('children tomorrow', 'Kinder morgen')}</div><div><b>${s.sick === null ? 3 : 2}</b>${L('educators', 'Fachkräfte')}</div><div><b>${15 - here().length}</b>${L('reported absent', 'abgemeldet')}</div></div>
      ${s.sick === null ? `<div class="note row sp"><div class="tight"><h3>${L('Is an educator sick?', 'Fällt eine Fachkraft aus?')}</h3><p>${L('The app helps you decide who can come tomorrow.', 'Die App hilft Ihnen zu entscheiden, wer morgen kommen kann.')}</p></div>${B('view', L('Report absence', 'Ausfall melden'), 'go', 'sick')}</div>` : ''}
      <div><h3>${L('To do', 'Zu erledigen')}</h3><ul class="list">${todo.map(([ic, t, d, v, x], i) => `<li>${I(ic)}<div class="g"><b>${t}</b><small>${d}</small></div><button class="btn sm" id="b-goto${i}" data-a="goto" data-v="${v}:${x ?? ''}">${L('Open', 'Öffnen')}</button></li>`).join('') || `<li>${I('check')}${L('All done.', 'Alles erledigt.')}</li>`}</ul></div></div>`;
  },

  sick() {
    const names = [L('Who is absent', 'Ausfall'), L('Places', 'Plätze'), L('Find help', 'Hilfe'), ...(s.when === 'eve' ? [L('Ask families', 'Bedarf')] : []), L('Check list', 'Liste'), L('Done', 'Fertig')];
    const at = { 0: 0, 1: 1, 3: 2, 4: 3, 5: names.length - 2, 6: names.length - 1 }[s.step];
    const bar = `<ol class="prog">${names.map((n, i) => `<li class="${i < at ? 'done' : ''}" ${i === at ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`;
    const back = B('sback', I('back') + L('Back', 'Zurück'));
    if (s.step === 0) return head(L('Who is absent tomorrow?', 'Wer fehlt morgen?')) + bar + `<ul class="list">${STAFF.map((e, i) => `<li>${`<span class="av" style="background:var(--soft)" aria-hidden="true">${e.split(' ')[1][0]}</span>`}<b class="g">${e}</b>${B('sick', L('Is absent', 'Fällt aus'), 'sm', i)}</li>`).join('')}</ul>`;
    if (s.step === 1) return head(L('How many children can you look after safely?', 'Wie viele Kinder können Sie sicher betreuen?'), L(`${STAFF[s.sick]} is absent. You still have 2 educators.`, `${STAFF[s.sick]} fällt aus. Es sind noch 2 Fachkräfte da.`)) + bar + `<div class="stack">
      <div class="step"><button id="b-less" data-a="less" aria-label="${L('Fewer places', 'Weniger Plätze')}">−</button><b aria-live="polite">${s.places}</b><button id="b-more" data-a="more" aria-label="${L('More places', 'Mehr Plätze')}">+</button><span>${L(`of ${here().length} expected children`, `von ${here().length} erwarteten Kindern`)}</span></div>
      <p class="soft">${L('There is no fixed legal number per day. You and your operator decide, because you are responsible for supervision.', 'Für den einzelnen Tag gibt es keine feste gesetzliche Zahl. Sie und Ihr Träger entscheiden, denn Sie tragen die Aufsichtspflicht.')}</p>
      <div class="tight"><h3>${L('How much time is there?', 'Wie viel Zeit ist noch?')}</h3></div>
      ${[['eve', L('It is for tomorrow', 'Es geht um morgen'), L('First we ask every family whether they need a place.', 'Zuerst fragen wir alle Familien, ob sie einen Platz brauchen.')], ['am', L('It is this morning', 'Es ist heute Morgen passiert'), L('No time to ask. Places go out straight away in the agreed order.', 'Keine Zeit zum Fragen. Die Plätze gehen sofort nach der vereinbarten Reihenfolge raus.')]].map(([v, t, d]) => `<button class="pick" id="b-when${v}" data-a="when" data-v="${v}" aria-pressed="${s.when === v}"><span class="g">${t}<small>${d}</small></span>${s.when === v ? I('check') : ''}</button>`).join('')}
      <div class="row">${back}${B('askhelp', L('Continue', 'Weiter'), 'go')}</div></div>`;
    if (s.step === 3) {
      const a = helpers(), yes = a.find(k => k.vol === true);
      return head(L('Can a parent help?', 'Kann ein Elternteil helfen?'), L('Only parents who offered Tuesdays get a message.', 'Nur Eltern, die dienstags helfen können, bekommen eine Nachricht.')) + bar + `<div class="stack"><ul class="list">${a.map(k => `<li>${avatar(k)}<b class="g">${L(`${k.name}'s parents`, `Eltern von ${k.name}`)}</b><span class="tag ${k.vol === true ? 'ok' : k.vol === false ? 'no' : ''}">${k.vol === true ? L('Can help', 'Kann helfen') : k.vol === false ? L('Not this time', 'Diesmal nicht') : L('No answer yet', 'Noch keine Antwort')}</span></li>`).join('') || `<li>${L('Nobody offered Tuesdays.', 'Für dienstags hat niemand Hilfe angeboten.')}</li>`}</ul>
        ${yes ? `<div class="note stack"><p><b>${L(`${yes.name}'s parents can help. Is that enough?`, `Die Eltern von ${yes.name} können helfen. Reicht das?`)}</b> ${L('A parent supports the team but does not replace an educator. You decide.', 'Ein Elternteil unterstützt das Team, ersetzt aber keine Fachkraft. Sie entscheiden.')}</p><div class="row">${B('allcome', L('Yes, all children can come', 'Ja, alle Kinder können kommen'), 'go')}${B('nohelp', L('No, continue planning', 'Nein, weiter planen'))}</div></div>` : `<p class="soft">${L('Try it: answer on the phone as a parent.', 'Probieren Sie es aus: Antworten Sie auf dem Handy als Elternteil.')}</p><div class="row">${back}${B('nohelp', L('Nobody can help, continue', 'Niemand kann helfen, weiter'), 'go')}</div>`}</div>`;
    }
    if (s.step === 4) {
      const c = v => here().filter(k => k.need === v).length, n = asking().length, line = (t, v, cls) => `<li><span class="g">${t}</span><b class="tag ${cls}">${v}</b></li>`;
      return head(L('Who needs a place tomorrow?', 'Wer braucht morgen einen Platz?'), L('Every family got one question.', 'Jede Familie hat eine Frage bekommen.')) + bar + `<div class="stack"><div class="bar" aria-hidden="true"><i style="width:${c(true) / 15 * 100}%;background:var(--blue)"></i><i style="width:${(c(false) + 15 - here().length) / 15 * 100}%;background:var(--green)"></i></div>
        <ul class="list">${line(L('Need a place', 'Brauchen einen Platz'), c(true), 'new')}${line(L('Can stay home', 'Können zu Hause bleiben'), c(false), 'ok')}${line(L('Already reported absent', 'Schon abgemeldet'), 15 - here().length, 'ok')}${line(L('No answer yet (counts as “needs a place”)', 'Noch keine Antwort (zählt als „braucht einen Platz“)'), c(null), 'warn')}</ul>
        <p class="note"><b>${n <= s.places ? L(`${n} children, ${s.places} places: everyone can come.`, `${n} Kinder, ${s.places} Plätze: Alle können kommen.`) : L(`${n} children, ${s.places} places: ${n - s.places} too many.`, `${n} Kinder, ${s.places} Plätze: ${n - s.places} zu viel.`)}</b> ${n <= s.places ? '' : L('Your agreed rules now suggest a list.', 'Jetzt schlagen Ihre vereinbarten Regeln eine Liste vor.')}</p>
        <div class="row">${back}${B('makelist', L('Show the list', 'Liste anzeigen'), 'go')}</div></div>`;
    }
    if (s.step === 5) {
      const C = come(), W = wait(), row = (k, i, inn) => `<li class="${s.moved === k.name ? 'moved' : ''}"><span class="pos">${i + 1}</span><div class="g who"><b>${k.name}</b><small>${why(k)}</small></div>${inn ? (k.must ? `<span class="tag">${I('lock')}${L('Fixed', 'Fest')}</span>` : W.length ? B('off', L('Take off', 'Rausnehmen'), 'sm', k.name, `aria-label="${L(`Take ${k.name} off, next child moves up`, `${k.name} rausnehmen, nächstes Kind rückt nach`)}"`) : '') : B('in', L('Give a place', 'Platz geben'), 'sm', k.name)}</li>`;
      return head(L('Check the suggested list', 'Vorgeschlagene Liste prüfen'), L('Nothing has been sent yet.', 'Es wurde noch nichts verschickt.'), s.queue.some((k, i) => k !== s.base[i]) ? B('orig', L('Back to suggestion', 'Zurück zum Vorschlag'), 'sm') : '') + bar + `<div class="stack">${s.toast ? `<div class="toast" role="status"><span>${P(s.toast)}</span><button id="b-undo" data-a="undo">${L('Undo', 'Rückgängig')}</button></div>` : ''}
        <div><h3>${L(`${C.length} children come`, `${C.length} Kinder kommen`)} <span class="tag ok">${L(`${C.length} of ${s.places} places`, `${C.length} von ${s.places} Plätzen`)}</span></h3><ol class="list rank">${C.map((k, i) => row(k, i, true)).join('')}</ol></div>
        <div><h3>${L('Waiting list', 'Warteliste')} <span class="tag">${W.length}</span></h3>${W.length ? `<p class="soft">${L('If a place becomes free, the first child moves up.', 'Wird ein Platz frei, rückt das erste Kind nach.')}</p><ol class="list rank">${W.map((k, i) => row(k, i, false)).join('')}</ol>` : `<p>${L('Nobody has to wait.', 'Niemand muss warten.')}</p>`}</div>
        ${W.length ? `<label class="field" for="note">${L('Personal sentence for waiting families', 'Persönlicher Satz für wartende Familien')}<small>${L('Optional. It appears in their message.', 'Optional. Er steht in ihrer Nachricht.')}</small><textarea id="note" data-f="note">${esc(s.note)}</textarea></label>` : ''}
        <div class="row">${back}${B('sendlist', L('Confirm and inform families', 'Bestätigen und Familien informieren'), 'go')}</div></div>`;
    }
    const all = s.outcome === 'all', C = all ? here() : come(), W = all ? [] : wait();
    return head(L('Every family knows what happens tomorrow', 'Alle Familien wissen Bescheid')) + bar + `<div class="stack"><div class="stats"><div><b>${C.length}</b>${L('children come', 'Kinder kommen')}</div><div><b>${W.length}</b>${L('on the waiting list', 'auf der Warteliste')}</div><div><b>${15 - C.length - W.length}</b>${L('stay home', 'bleiben zu Hause')}</div></div>
      ${W.length ? `<p>${L('If a family gives its place back, the first waiting child gets it automatically:', 'Gibt eine Familie ihren Platz zurück, bekommt ihn automatisch das erste Kind auf der Warteliste:')} <b>${W.map(k => k.name).join(', ')}</b></p>` : ''}
      <div class="note tight"><h3>${L('Record', 'Protokoll')}</h3><p>${L(`Monday, 16:45. ${STAFF[s.sick]} absent. ${all ? 'A parent helps.' : `${s.places} places.`} List confirmed by management.`, `Montag, 16:45 Uhr. ${STAFF[s.sick]} fällt aus. ${all ? 'Ein Elternteil hilft.' : `${s.places} Plätze.`} Liste von der Leitung bestätigt.`)}</p></div>
      ${all ? '' : `<div class="note warn"><p>${L('Please check: does your operator have to report this shortage to the Kita supervisory authority?', 'Bitte prüfen Sie: Muss Ihr Träger diesen Personalmangel der Kita-Aufsicht melden?')}</p></div>`}
      <div class="row">${B('redo', L('Try it again', 'Noch einmal ausprobieren'))}</div></div>`;
  },

  abs() {
    const a = s.kids.filter(k => k.abs);
    return head(L('Children away tomorrow', 'Kinder, die morgen fehlen'), L('Reported by the parents, without a phone call.', 'Von den Eltern gemeldet, ganz ohne Anruf.')) + `<div class="stack"><ul class="list">${a.map(k => `<li>${avatar(k)}<div class="g"><b>${k.name}</b><small>${GROUP()[k.group]} · ${SPAN()[k.abs.d]} · ${k.abs.now ? L('just now', 'gerade eben') : L('reported at 14:20', 'gemeldet um 14:20 Uhr')}</small></div><span class="tag ${k.abs.r === 'sick' ? 'no' : ''}">${REASON()[k.abs.r]}</span></li>`).join('') || `<li>${L('Nobody has been reported absent.', 'Es ist niemand abgemeldet.')}</li>`}</ul>
      <div class="note stack"><h3>${L('How it works', 'So funktioniert es')}</h3><ol class="nums"><li>${L('A parent opens “Absence” in the app.', 'Ein Elternteil öffnet in der App „Abmelden“.')}</li><li>${L('They choose the day and the reason.', 'Es wählt Tag und Grund.')}</li><li>${L('You see it here at once. The coat leaves its hook, and the child no longer needs a place.', 'Sie sehen es sofort hier. Die Jacke verschwindet vom Haken, und das Kind braucht keinen Platz mehr.')}</li></ol>${B('showabs', L('Show it on the phone', 'Auf dem Handy zeigen'))}</div></div>`;
  },

  news() {
    if (s.nv === 'new') return composer();
    const n = s.news.find(x => x.id === s.nv);
    if (n) return newsDetail(n);
    return head(L('Announcements', 'Mitteilungen'), '', B('new', I('plus') + L('New announcement', 'Neue Mitteilung'), 'go')) + `<div class="stack">${s.news.map(n => { const m = members(n).length, a = Object.keys(n.ans).length;
      return `<button class="post" id="b-opennews${n.id}" data-a="opennews" data-v="${n.id}"><span class="row"><span class="tag">${TYPE()[n.type]}</span><span class="tag">${GROUP()[n.group]}</span>${n.imp ? `<span class="tag no">${L('Important', 'Wichtig')}</span>` : ''}</span><h3>${esc(P(n.t))}</h3>${n.when ? `<span>${esc(P(n.when))}</span>` : ''}<span class="soft">${needsAnswer(n) ? L(`${a} of ${m} families answered`, `${a} von ${m} Familien haben geantwortet`) : L(`Read by ${n.seen.length} of ${m} families`, `Von ${n.seen.length} von ${m} Familien gelesen`)}</span><span class="bar" aria-hidden="true"><i style="width:${(needsAnswer(n) ? a : n.seen.length) / m * 100}%;background:var(--blue)"></i></span></button>`; }).join('')}</div>`;
  },

  chat() {
    const th = threads(), m = s.msgs.filter(x => x.to === 'kita' && x.f === s.open);
    return head(L('Chat with parents', 'Chat mit Eltern'), L('Messages to the parent representative are private and do not appear here.', 'Nachrichten an die Elternvertretung sind privat und erscheinen hier nicht.')) + `<div class="stack"><div class="seg">${th.map(f => `<button id="b-open${f}" data-a="open" data-v="${f}" aria-pressed="${f === s.open}">${s.kids[f].name}${unread(f) ? `<span class="tag new">${L('new', 'neu')}</span>` : ''}</button>`).join('')}</div>
      ${m.length ? bubbles(m, 'k') + `<div class="seg">${Object.entries(QUICK).map(([v, t]) => `<button id="b-quick${v}" data-a="quick" data-v="${v}">${P(t)}</button>`).join('')}</div><div class="send"><input type="text" id="ktext" data-f="kdraft" data-enter="ksend" value="${esc(s.kdraft)}" placeholder="${L('Write an answer', 'Antwort schreiben')}" aria-label="${L('Answer', 'Antwort')}">${B('ksend', L('Send', 'Senden'), 'go')}</div>` : ''}</div>`;
  },

  rules() {
    const sw = (r, t, d) => `<div class="tight"><button class="sw" role="switch" id="b-rule${r}" data-a="rule" data-v="${r}" aria-checked="${s.rules[r]}">${t}</button><p class="soft">${d}</p></div>`;
    return head(L('Our emergency plan', 'Unser Notfallplan'), L('Agreed with the operator and the parent representatives. Every family can read it in the app.', 'Mit dem Träger und der Elternvertretung vereinbart. Alle Familien können ihn in der App lesen.')) + `<div class="stack"><div><h3>${L('Who gets a place first?', 'Wer bekommt zuerst einen Platz?')}</h3><ol class="nums" style="margin-top:10px">${RULES().map(r => `<li>${r}</li>`).join('')}</ol></div>
      ${sw('last', L('Take turns', 'Abwechseln'), L('A child who stayed home last time moves up. Otherwise the same children always stay home.', 'Ein Kind, das beim letzten Mal zu Hause war, rückt nach vorn. Sonst trifft es immer dieselben.'))}
      ${sw('recent', L('Consider settling in', 'Eingewöhnung berücksichtigen'), L('Children who are still new keep their routine. Only used if everything else is equal.', 'Kinder, die noch neu sind, behalten ihre Routine. Gilt nur, wenn alles andere gleich ist.'))}
      <div class="note"><p><b>${L('Why not “first come, first served”?', 'Warum nicht „Wer zuerst kommt“?')}</b> ${L('It rewards the fastest phone, not the greatest need. Parents who are at work or who arrive later would lose out.', 'Das belohnt das schnellste Handy und nicht den größten Bedarf. Eltern, die gerade arbeiten oder später kommen, hätten das Nachsehen.')}</p></div></div>`;
  }
};

const bubbles = (m, me) => `<div class="chat">${m.map(x => `<div class="bub ${x.by === me ? 'me' : ''}">${x.by === 'p' ? `<small>${TOPIC()[x.topic]}</small>` : ''}${esc(P(x.m))}</div>`).join('')}</div>`;

function composer() {
  const d = s.draft, f = (id, label, val, area, hint = '') => `<label class="field" for="d-${id}">${label}${hint ? `<small>${hint}</small>` : ''}${area ? `<textarea id="d-${id}" data-d="${id}">${esc(val)}</textarea>` : `<input type="text" id="d-${id}" data-d="${id}" value="${esc(val)}">`}</label>`;
  return head(L('New announcement', 'Neue Mitteilung'), L('The phone shows a live preview.', 'Das Handy zeigt eine Vorschau.'), B('newslist', L('Cancel', 'Abbrechen'), 'sm')) + `<div class="stack">
    <div class="tight"><h4>${L('Start with a template', 'Mit einer Vorlage beginnen')}</h4><div class="seg">${Object.entries(TEMPLATES).map(([v, t]) => `<button id="b-tpl${v}" data-a="tpl" data-v="${v}">${P(t.t)}</button>`).join('')}</div></div>
    <div class="tight"><h4>${L('What is it?', 'Worum geht es?')}</h4>${seg('dtype', TYPE(), d.type)}</div>
    ${f('t', L('Title', 'Titel'), d.t)}${f('x', L('Text', 'Text'), d.x, true)}
    ${f('when', L('When?', 'Wann?'), d.when, false, L('Optional, for example “Thursday, 18:00”', 'Optional, zum Beispiel „Donnerstag, 18:00 Uhr“'))}
    ${d.type === 'bring' ? `<div class="tight"><h4>${L('What is needed, and how many?', 'Was wird gebraucht, und wie viel?')}</h4>${d.items.map((it, j) => `<div class="row" style="flex-wrap:nowrap"><input type="text" id="d-item${j}" data-item="${j}" value="${esc(it[0])}" aria-label="${L('Item', 'Eintrag')} ${j + 1}">${B('iless', '−', 'sm', j, `aria-label="${L('Fewer', 'Weniger')}"`)}<b style="min-width:20px;text-align:center">${it[1]}</b>${B('imore', '+', 'sm', j, `aria-label="${L('More', 'Mehr')}"`)}</div>`).join('')}<div>${B('iadd', I('plus') + L('Add an item', 'Eintrag hinzufügen'), 'sm')}</div></div>` : ''}
    ${d.type === 'info' ? '' : f('until', L('Please answer by', 'Bitte antworten bis'), d.until)}
    <div class="tight"><h4>${L('Who should get it?', 'Wer soll sie bekommen?')}</h4>${seg('dgroup', GROUP(), d.group)}</div>
    <button class="sw" role="switch" id="b-dimp" data-a="dimp" aria-checked="${d.imp}">${L('Mark as important', 'Als wichtig markieren')}</button>
    <div class="row">${B('publish', L(`Send to ${members(d).length} families`, `An ${members(d).length} Familien senden`), 'go', '', d.t.trim() ? '' : 'disabled')}</div></div>`;
}

function newsDetail(n) {
  const M = members(n), names = l => l.length ? `<div class="chips">${l.map(k => `<span>${k.name}</span>`).join('')}</div>` : `<p class="soft">${L('Nobody yet', 'Noch niemand')}</p>`;
  const by = v => M.filter(k => n.ans[k.i] === v), openM = M.filter(k => n.ans[k.i] === undefined), unseen = M.filter(k => !n.seen.includes(k.i));
  const part = (t, l, c, label = l.length) => `<div class="tight"><h4>${t} <span class="tag ${c}">${label}</span></h4>${names(l)}</div>`;
  const left = needsAnswer(n) ? openM : unseen;
  return `<button class="link" id="b-newslist" data-a="newslist">${I('back')}${L('All announcements', 'Alle Mitteilungen')}</button>` + head(esc(P(n.t)), [GROUP()[n.group], n.when && esc(P(n.when))].filter(Boolean).join(' · ')) + `<div class="stack"><p>${esc(P(n.x))}</p>
    ${n.type === 'info' ? part(L('Read', 'Gelesen'), M.filter(k => n.seen.includes(k.i)), 'ok') + part(L('Not read yet', 'Noch nicht gelesen'), unseen, 'warn')
      : n.type === 'event' ? part(L('Coming', 'Zugesagt'), by('yes'), 'ok') + part(L('Not coming', 'Abgesagt'), by('no'), 'no')
      : n.items.map((it, j) => part(esc(P(it[0])), by(String(j)), taken(n, j) >= it[1] ? 'ok' : 'warn', `${taken(n, j)} ${L('of', 'von')} ${it[1]}`)).join('') + part(L('Cannot bring anything', 'Kann nichts mitbringen'), by('no'), '')}
    ${needsAnswer(n) ? part(L('No answer yet', 'Noch keine Antwort'), openM, 'warn') : ''}
    ${left.length ? `<div class="row">${n.rem ? `<span class="tag ok">${I('check')}${L('Reminder sent', 'Erinnerung verschickt')}</span>` : B('remind', L(`Remind ${left.length} families`, `${left.length} Familien erinnern`), 'go', n.id)}</div>` : ''}</div>`;
}

/* ---------- parents: screens ---------- */
const hero = (cls, title, body) => `<div class="hero ${cls}"><p class="soft">${L('Tomorrow, Tuesday', 'Morgen, Dienstag')}</p><h3>${title}</h3>${body}</div>`;
const explain = () => `<details ${s.tour === null ? '' : 'open'}><summary>${L('Why was it decided this way?', 'Warum wurde so entschieden?')}</summary><p>${L(`An educator is sick. With two educators we can look after ${s.places} children safely.`, `Eine Fachkraft ist krank. Zu zweit können wir ${s.places} Kinder sicher betreuen.`)}</p><p>${s.when === 'eve' ? L('First we looked for a parent to help. Then we asked all families who can stay home. More children still needed a place than we have.', 'Zuerst haben wir Eltern gesucht, die helfen können. Dann haben wir alle Familien gefragt, wer zu Hause bleiben kann. Trotzdem haben mehr Kinder einen Platz gebraucht, als wir haben.') : L('We only found out this morning, so there was no time to ask everyone.', 'Wir haben es erst heute Morgen erfahren. Deshalb war keine Zeit, alle zu fragen.')}</p><p>${L('Our agreed order, the same for everyone:', 'Unsere vereinbarte Reihenfolge, für alle gleich:')}</p><ol class="nums">${RULES().map(r => `<li>${r}</li>`).join('')}</ol><p>${L('Management checked the list personally.', 'Die Leitung hat die Liste persönlich geprüft.')}</p></details>`;

function status() {
  const k = kid(), n = k.name;
  if (k.abs) return hero('', L(`${n} is reported absent`, `${n} ist abgemeldet`), `<p>${REASON()[k.abs.r]}, ${SPAN()[k.abs.d].toLowerCase()}. ${L('The Kita knows. You do not need to call.', 'Die Kita weiß Bescheid. Sie müssen nicht anrufen.')}</p>`) + (s.step === 3 && k.days.includes(2) ? helpAsk(k) : '');
  if (isDone()) {
    if (s.outcome === 'all') return k.vol ? hero('ok', L('Thank you! See you tomorrow', 'Danke! Bis morgen'), `<p>${L('The Kita has confirmed your help. Please come at 8:00.', 'Die Kita hat Ihre Hilfe bestätigt. Bitte kommen Sie um 8:00 Uhr.')}</p>`) : hero('ok', L(`${n} can come`, `${n} kann kommen`), `<p>${L('The Kita is open as usual.', 'Die Kita ist normal geöffnet.')}</p>`);
    if (s.given.includes(n)) return hero('', L('You gave the place back', 'Sie haben den Platz zurückgegeben'), `<p>${L('Thank you. Another child can now come.', 'Danke. Jetzt kann ein anderes Kind kommen.')}</p>`);
    if (come().some(x => x.name === n)) return hero('ok', s.moved === n ? L(`A place is free for ${n}!`, `Ein Platz für ${n} ist frei geworden!`) : L(`${n} has a place`, `${n} hat einen Platz`), `<p>${L('We look forward to seeing you. If you do not need the place, please give it back.', 'Wir freuen uns auf Sie. Wenn Sie den Platz nicht brauchen, geben Sie ihn bitte zurück.')}</p>${B('give', L('Give the place back', 'Platz zurückgeben'), 'wide')}${explain()}`);
    if (wait().some(x => x.name === n)) return hero('no', L(`We have no place for ${n}`, `Wir haben leider keinen Platz für ${n}`), `<p>${L('We are sorry. We know this makes your day harder.', 'Es tut uns leid. Wir wissen, dass Ihr Tag dadurch schwieriger wird.')}</p>${s.note.trim() ? `<p>„${esc(s.note.trim())}“</p>` : ''}<p>${L(`${n} is on the waiting list. If a place becomes free, we will write at once.`, `${n} steht auf der Warteliste. Wird ein Platz frei, schreiben wir Ihnen sofort.`)} ${s.rules.last ? L(`Next time ${n} moves up.`, `Beim nächsten Mal rückt ${n} nach vorn.`) : ''}</p>${B('urgent', L('I urgently need a place', 'Ich brauche dringend einen Platz'), 'go wide')}${explain()}`);
    return hero('', L(`${n} stays home`, `${n} bleibt zu Hause`), `<p>${L('Thank you. That helps another family.', 'Danke. Damit helfen Sie einer anderen Familie.')}</p>`);
  }
  if (s.step === 3 && k.days.includes(2)) return helpAsk(k);
  if (s.step === 4) return hero('ask', L(`Does ${n} need a place?`, `Braucht ${n} einen Platz?`), `<p>${L(`An educator is sick. We have ${s.places} places tomorrow. If ${n} can stay home, you help another family.`, `Eine Fachkraft ist krank. Wir haben morgen ${s.places} Plätze. Wenn ${n} zu Hause bleiben kann, helfen Sie einer anderen Familie.`)}</p>${[['1', true, L('Yes, we need a place', 'Ja, wir brauchen einen Platz')], ['0', false, L(`${n} can stay home`, `${n} kann zu Hause bleiben`)]].map(([v, b, t]) => `<button class="pick" id="b-need${v}" data-a="need" data-v="${v}" aria-pressed="${k.need === b}"><span class="g">${t}</span>${k.need === b ? I('check') : ''}</button>`).join('')}<p class="soft">${L('It does not matter who answers first.', 'Es spielt keine Rolle, wer zuerst antwortet.')}</p>`);
  if (s.step === 5) return hero('ask', L('The Kita is planning', 'Die Kita plant gerade'), `<p>${L('You will hear from us soon.', 'Sie bekommen bald Bescheid.')}</p>`);
  return hero('ok', L('Everything as usual', 'Alles wie gewohnt'), `<p>${L('The Kita is open from 7:30 to 16:30.', 'Die Kita ist von 7:30 bis 16:30 Uhr geöffnet.')}</p>`);
}
const helpAsk = k => k.vol === null ? hero('ask', L('Can you help tomorrow?', 'Können Sie morgen helfen?'), `<p>${L('An educator is sick. You said that Tuesdays often suit you.', 'Eine Fachkraft ist krank. Sie hatten angegeben, dass Sie dienstags oft helfen können.')}</p><div class="row">${B('vol', L('Yes, I can', 'Ja, gern'), 'go', '1')}${B('vol', L('Not this time', 'Diesmal nicht'), '', '0')}</div>`) : hero(k.vol ? 'ok' : '', k.vol ? L('Thank you!', 'Vielen Dank!') : L('No problem', 'Kein Problem'), `<p>${k.vol ? L('Please wait for the confirmation from the Kita.', 'Bitte warten Sie noch auf die Bestätigung der Kita.') : L('Thank you for answering quickly.', 'Danke für die schnelle Antwort.')}</p>`);

function newsCard(n, preview) {
  const i = s.fam, a = n.ans[i], cal = n.when ? `<p><b>${esc(P(n.when))}</b></p>` : '';
  let act = '';
  if (n.type === 'event') act = a === undefined || preview ? `<div class="row">${B('ans', L('I am coming', 'Ich komme'), 'go sm', n.id + '-yes')}${B('ans', L('I cannot', 'Ich kann nicht'), 'sm', n.id + '-no')}</div>` : `<div class="row sp"><span class="tag ${a === 'yes' ? 'ok' : 'no'}">${I('check')}${a === 'yes' ? L('You are coming', 'Sie kommen') : L('You cannot come', 'Sie kommen nicht')}</span><button class="link" id="b-change${n.id}" data-a="change" data-v="${n.id}">${L('Change', 'Ändern')}</button></div>`;
  if (n.type === 'bring') act = a === undefined || preview ? n.items.map((it, j) => { const f = it[1] - taken(n, j); return `<button class="pick" id="b-ans${n.id}-${j}" data-a="ans" data-v="${n.id}-${j}" ${f > 0 ? '' : 'disabled'}><span class="g">${esc(P(it[0]))}<small>${f > 0 ? L(`${f} of ${it[1]} still needed`, `noch ${f} von ${it[1]} frei`) : L('All taken, thank you', 'Schon genug, danke')}</small></span>${I('plus')}</button>`; }).join('') + `<div>${B('ans', L('Not this time', 'Diesmal nicht'), 'sm', n.id + '-no')}</div>` : `<div class="row sp"><span class="tag ok">${I('check')}${a === 'no' ? L('Not this time', 'Diesmal nicht') : L('You bring: ', 'Sie bringen mit: ') + esc(P(n.items[a][0]))}</span><button class="link" id="b-change${n.id}" data-a="change" data-v="${n.id}">${L('Change', 'Ändern')}</button></div>`;
  if (n.type === 'info') act = n.seen.includes(i) && !preview ? `<span class="tag ok" style="justify-self:start">${I('check')}${L('Read', 'Gelesen')}</span>` : `<div>${B('ans', L('Got it', 'Verstanden'), 'sm', n.id + '-read')}</div>`;
  return `<article class="card"><div class="row">${preview ? `<span class="tag warn">${L('Preview', 'Vorschau')}</span>` : ''}${n.imp ? `<span class="tag no">${L('Important', 'Wichtig')}</span>` : ''}<span class="tag">${TYPE()[n.type]}</span></div><h3>${esc(P(n.t)) || L('Title', 'Titel')}</h3>${cal}<p>${esc(P(n.x))}</p>${needsAnswer(n) && n.until && P(n.until) && (a === undefined || preview) ? `<p class="soft">${L('Please answer by', 'Bitte antworten bis')} ${esc(P(n.until))}</p>` : ''}${act}</article>`;
}
const draftNews = () => { const d = s.draft, two = x => [x, x]; return { id: 'p', type: d.type, group: d.group, imp: d.imp, t: two(d.t), x: two(d.x), when: d.when.trim() ? two(d.when) : null, until: d.until.trim() ? two(d.until) : null, items: d.items.filter(i => i[0].trim()).map(i => [two(i[0]), i[1]]), ans: {}, seen: [], rem: false }; };

const SCREENS = {
  home() {
    if (s.view === 'news' && s.nv === 'new') return `<div inert class="stack">${newsCard(draftNews(), true)}</div>`;
    const list = s.news.filter(n => members(n).some(k => k.i === s.fam)).sort((a, b) => b.imp - a.imp);
    return status() + `<h3>${L('From the Kita', 'Neues aus der Kita')}</h3>` + list.map(n => newsCard(n)).join('');
  },
  abs() {
    const k = kid(), n = k.name;
    if (k.abs) return `<div class="hero"><h3>${L(`${n} is reported absent`, `${n} ist abgemeldet`)}</h3><p>${REASON()[k.abs.r]} · ${SPAN()[k.abs.d]}</p><p>${L('The Kita knows. You do not need to call.', 'Die Kita weiß Bescheid. Sie müssen nicht anrufen.')}</p>${B('back', L(`${n} is coming after all`, `${n} kommt doch`), 'wide')}</div>`;
    return `<h3>${L(`Report ${n} absent`, `${n} abmelden`)}</h3><div class="card"><h4>${L('For how long?', 'Für wie lange?')}</h4>${seg('pday', SPAN(), s.pa.d)}</div><div class="card"><h4>${L('Why?', 'Warum?')}</h4>${[['sick', 'bed'], ['holiday', 'sun'], ['other', 'dots']].map(([v, ic]) => `<button class="pick ${s.tour === 5 && v === 'sick' && !s.pa.r ? 'spot' : ''}" id="b-preason${v}" data-a="preason" data-v="${v}" aria-pressed="${s.pa.r === v}">${I(ic)}<span class="g">${REASON()[v]}</span>${s.pa.r === v ? I('check') : ''}</button>`).join('')}<p class="soft">${L('No medical details needed. Please phone the Kita if the illness is contagious.', 'Keine medizinischen Angaben nötig. Bei ansteckenden Krankheiten rufen Sie bitte an.')}</p></div>${B('away', L(`Report ${n} absent`, `${n} jetzt abmelden`), `go wide ${s.tour === 5 && s.pa.r ? 'spot' : ''}`, '', s.pa.r ? '' : 'disabled')}`;
  },
  chat() {
    const m = s.msgs.filter(x => x.f === s.fam && x.to === s.to);
    return `${seg('to', { kita: 'Kita', rep: L('Parent rep.', 'Elternvertretung') }, s.to)}${s.to === 'rep' ? `<p class="soft">${L('The Kita cannot read this chat.', 'Die Kita kann diesen Chat nicht lesen.')}</p>` : ''}${m.length ? bubbles(m, 'p') : `<p class="soft">${L('No messages yet.', 'Noch keine Nachrichten.')}</p>`}<div class="card"><label class="field" for="ptopic">${L('Topic', 'Thema')}<select id="ptopic">${Object.entries(TOPIC()).map(([v, t]) => `<option value="${v}" ${v === s.topic ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="field" for="ptext">${L('Message', 'Nachricht')}<textarea id="ptext" data-f="pdraft">${esc(s.pdraft)}</textarea></label>${B('psend', L('Send', 'Senden'), 'go wide')}</div>`;
  },
  me() {
    const k = kid();
    return `<h3>${L('Family profile', 'Familienprofil')}</h3><div class="card"><h4>${L('Which days could you usually help if an educator is sick?', 'An welchen Tagen könnten Sie meistens helfen, wenn eine Fachkraft ausfällt?')}</h4><div class="seg">${DAYS().map((d, i) => `<button id="b-pd${i + 1}" data-a="pd" data-v="${i + 1}" aria-pressed="${k.days.includes(i + 1)}">${d}</button>`).join('')}</div><p class="soft">${L('Optional. We ask each time, and you can always say no.', 'Freiwillig. Wir fragen jedes Mal nach, und Sie können immer ablehnen.')}</p></div>
      <div class="card" role="radiogroup" aria-label="${L('Work situation', 'Berufliche Situation')}"><h4>${L('Work, studies or training', 'Arbeit, Studium oder Ausbildung')}</h4>${WORK().map((w, i) => [w, i]).reverse().map(([w, i]) => `<button class="pick" role="radio" id="b-pw${i}" data-a="pw" data-v="${i}" aria-checked="${k.work === i}"><span class="g">${w}</span>${k.work === i ? I('check') : ''}</button>`).join('')}<p class="soft">${L('Only management sees this.', 'Das sieht nur die Leitung.')}</p></div>
      <div class="card"><h4>${L('How our Kita decides', 'So entscheidet unsere Kita')}</h4><ol class="nums">${RULES().map(r => `<li>${r}</li>`).join('')}</ol></div>`;
  }
};

/* ---------- guided tour ---------- */
const TOUR = () => [
  [L('An educator is sick', 'Eine Fachkraft fällt aus'), L('You enter how many children you can look after safely. You decide this number, not the app.', 'Sie geben ein, wie viele Kinder Sie sicher betreuen können. Diese Zahl bestimmen Sie, nicht die App.')],
  [L('First, the app looks for help', 'Zuerst sucht die App Hilfe'), L('Only parents who offered Tuesdays get a message. You see it on the phone. All other families are not disturbed.', 'Nur Eltern, die dienstags helfen können, bekommen eine Nachricht. Sie sehen sie auf dem Handy. Alle anderen Familien werden nicht gestört.')],
  [L('Then every family gets one question', 'Dann bekommt jede Familie eine Frage'), L('Who really needs a place? The answers arrive here one after another. The fastest answer does not win.', 'Wer braucht wirklich einen Platz? Die Antworten kommen hier nacheinander an. Es gewinnt nicht, wer am schnellsten ist.')],
  [L('You get a fair list', 'Sie bekommen eine faire Liste'), L('It follows your agreed rules. Take a child off, and the next one moves up. The number of places stays the same.', 'Sie folgt Ihren vereinbarten Regeln. Nehmen Sie ein Kind raus, rückt das nächste nach. Die Zahl der Plätze bleibt gleich.')],
  [L('Parents understand why', 'Eltern verstehen, warum'), L("Yusuf has no place. His parents get a kind message, the reason, and a way to say that it is urgent.", 'Yusuf hat keinen Platz. Seine Eltern bekommen eine freundliche Nachricht mit einer Begründung. Wenn es dringend ist, können sie das direkt melden.')],
  [L('A child is sick? Parents report it themselves', 'Ein Kind ist krank? Die Eltern melden es selbst'), L('On the phone, choose “Sick” and then the blue button, just as Noah’s mother would.', 'Wählen Sie auf dem Handy „Krank“ und dann den blauen Knopf, so wie Noahs Mutter es tun würde.')],
  [L('You know at once', 'Sie wissen sofort Bescheid'), L("The message arrives here, and Noah's coat leaves its hook. No phone call, no note.", 'Die Meldung kommt hier an, und Noahs Jacke verschwindet vom Haken. Kein Anruf, kein Zettel.')],
  [L('One announcement instead of many emails', 'Eine Mitteilung statt vieler E-Mails'), L('For the summer party, parents choose what they bring. You see who has answered and remind only the others.', 'Beim Sommerfest wählen Eltern aus, was sie mitbringen. Sie sehen, wer geantwortet hat, und erinnern nur die anderen.')],
  [L('One chat for everything else', 'Ein Chat für alles andere'), L('Every message has a topic. Answer with one click, or write yourself.', 'Jede Nachricht hat ein Thema. Antworten Sie mit einem Klick, oder schreiben Sie selbst.')]];

function tourTo(i) {
  s = fresh(); run++; s.tour = i;
  if (i < 5) {
    s.view = 'sick'; act.sick(0);
    if (i >= 1) act.askhelp();
    if (i >= 2) { act.nohelp(); if (i > 2) fillNeeds(); }
    if (i >= 3) act.makelist();
    if (i === 4) { s.fam = 6; act.sendlist(); s.fam = 6; }
    if (i === 0 || i === 3) s.push = null;
  } else if (i < 7) {
    s.view = 'abs'; s.pv = 'abs';
    if (i === 6) { s.pa.r = 'sick'; act.away(); }
  } else if (i === 7) {
    s.view = 'news'; const n = addNews({ ...TEMPLATES.party, group: 'all', imp: false }); n.ans = { 2: '0', 3: '1', 5: '0', 9: '2', 11: 'no' }; n.seen = [2, 3, 5, 9, 11, 0]; s.nv = n.id; push('New announcement', 'Neue Mitteilung');
  } else { s.view = 'chat'; s.pv = 'chat'; s.fam = 5; }
}

/* ---------- things that happen on their own ---------- */
// Lets invented answers arrive one after another. Stops as soon as the demo moves on.
function stream(jobs, ms) {
  const mine = ++run; let i = 0;
  const next = () => { if (mine !== run || i >= jobs.length) return; if (jobs[i++]() === false) return; draw(); setTimeout(next, ms); };
  setTimeout(next, ms);
}
const fillNeeds = () => { run++; here().forEach(k => { if (k.need === null) k.need = k.preset; }); };
const addNews = n => { const x = { id: Math.max(0, ...s.news.map(y => y.id)) + 1, ans: {}, seen: [], rem: false, ...n }; s.news.unshift(x); return x; };
const say = m => s.msgs.push({ topic: 'other', to: 'kita', ...m });
const blank = () => ({ type: 'info', t: '', x: '', when: '', until: '', items: [], group: 'all', imp: false });
const told = () => { s.fam = s.open; s.to = 'kita'; s.pv = 'chat'; push('New message from the Kita', 'Neue Nachricht von der Kita', 'chat'); };
const shift = (queue, name, text) => { if (queue === s.queue) return; s.undo = s.queue; s.queue = queue; s.moved = name; s.toast = text; };

/* ---------- actions ---------- */
const act = {
  tour() { tourTo(0); }, tnext() { if (s.tour < TOUR().length - 1) tourTo(s.tour + 1); else act.reset(); }, tback() { tourTo(s.tour - 1); }, tend() { act.reset(); },
  lang() { lang = lang === 'de' ? 'en' : 'de'; history.replaceState(null, '', '#' + lang); }, snd() { sound = !sound; if (sound) ding(); }, reset() { s = fresh(); run++; },
  view(v) { s.view = v; s.tour = null; if (v === 'news') s.nv = 'list'; if (v === 'chat') { s.fam = s.open; s.pv = 'chat'; s.to = 'kita'; } },
  goto(v) { const [p, x] = v.split(':'); if (p === 'chat') s.open = +x; act.view(p); if (p === 'news') s.nv = +x; },
  kgo(v) { act.view(v); }, pgo(v) { s.pv = v; },

  // sick day
  sick(i) { s.sick = +i; s.step = 1; },
  less() { s.places = Math.max(1, s.places - 1); }, more() { s.places = Math.min(here().length, s.places + 1); }, when(v) { s.when = v; },
  askhelp() {
    s.step = 3; const a = helpers(); a.forEach(k => { k.vol = null; });
    if (a.length) { if (!kid().days.includes(2)) s.fam = a[0].i; s.pv = 'home'; push('Can you help tomorrow?', 'Können Sie morgen helfen?'); }
  },
  vol(v) { const k = kid(); k.vol = v === '1'; if (k.vol) tell(`${k.name}'s parents can help tomorrow`, `Die Eltern von ${k.name} können morgen helfen`, 'sick'); else tell(`${k.name}'s parents cannot help this time`, `Die Eltern von ${k.name} können diesmal nicht helfen`, 'sick'); },
  allcome() { s.outcome = 'all'; s.step = 6; s.queue = null; s.pv = 'home'; push('News about tomorrow', 'Neuigkeiten zu morgen'); },
  nohelp() {
    if (s.when === 'am') return act.makelist();
    s.step = 4; s.fam = kid().abs ? 1 : s.fam; s.pv = 'home'; here().forEach(k => { k.need = null; });
    if (s.kids[1].abs === null && s.tour === null) s.fam = 1;
    push('Does your child need a place tomorrow?', 'Braucht Ihr Kind morgen einen Platz?');
    const me = s.fam; stream(here().filter(k => k.i !== me && k.preset !== null).map(k => () => { if (s.step !== 4) return false; if (k.need === null) k.need = k.preset; }), 450);
  },
  need(v) { const k = kid(); k.need = v === '1'; if (k.need) tell(`${k.name} needs a place`, `${k.name} braucht einen Platz`, 'sick'); else tell(`${k.name} can stay home`, `${k.name} kann zu Hause bleiben`, 'sick'); },
  makelist() { if (s.when === 'eve') here().forEach(k => { if (k.need === null && k.preset === false) k.need = false; }); run++; s.queue = s.base = R.rank(asking(), s.rules); s.step = 5; s.toast = s.undo = s.moved = null; s.push = null; },
  off(n) { const up = wait()[0]; if (up) shift(R.takeOff(s.queue, s.places, n), up.name, [`${n} is off the list. ${up.name} moves up.`, `${n} ist raus. ${up.name} rückt nach.`]); },
  in(n) { const before = come(), q = R.bringIn(s.queue, s.places, n), out = before.find(k => !R.coming(q, s.places).includes(k)); if (out) shift(q, n, [`${n} gets a place. ${out.name} moves to the waiting list.`, `${n} bekommt einen Platz. ${out.name} rückt auf die Warteliste.`]); },
  undo() { if (s.undo) { s.queue = s.undo; s.undo = s.toast = s.moved = null; } }, orig() { s.queue = s.base; s.undo = s.toast = s.moved = null; },
  sback() { run++; s.push = s.kpush = null; s.step = { 1: 0, 3: 1, 4: 3, 5: s.when === 'am' ? 3 : 4 }[s.step] ?? 0; s.queue = s.base = s.toast = null; if (s.step === 0) s.sick = null; if (s.step === 4) push('Does your child need a place tomorrow?', 'Braucht Ihr Kind morgen einen Platz?'); },
  sendlist() { s.outcome = 'list'; s.step = 6; s.toast = s.undo = s.moved = null; s.pv = 'home'; const w = wait(); if (w.length && s.tour === null) s.fam = w[0].i; push('Your answer for tomorrow is here', 'Ihre Antwort für morgen ist da'); },
  give() { const n = kid().name, up = wait()[0]; s.queue = R.giveBack(s.queue, n); s.given.push(n); s.moved = up?.name ?? null; if (up) tell(`${n} gave the place back. ${up.name} gets it.`, `${n} hat den Platz zurückgegeben. ${up.name} bekommt ihn.`, 'sick'); else tell(`${n} gave the place back.`, `${n} hat den Platz zurückgegeben.`, 'sick'); },
  urgent() { const n = kid().name; say({ f: s.fam, by: 'p', m: [`Please call me. We urgently need a place for ${n} tomorrow.`, `Bitte rufen Sie mich an. Wir brauchen morgen dringend einen Platz für ${n}.`] }); s.open = s.fam; s.pv = 'chat'; s.to = 'kita'; tell(`Urgent: ${n} needs a place`, `Dringend: ${n} braucht einen Platz`, 'chat'); },
  redo() { const v = s.when; s = fresh(); run++; s.when = v; s.view = 'sick'; },
  rule(r) { s.rules[r] = !s.rules[r]; if (s.step === 5) { s.queue = s.base = R.rank(asking(), s.rules); s.toast = s.undo = null; } },

  // absences
  showabs() { s.pv = 'abs'; }, pday(v) { s.pa.d = v; }, preason(v) { s.pa.r = v; },
  away() {
    const k = kid(), r = s.pa.r; if (!r) return;
    k.abs = { r, d: s.pa.d, now: true }; s.pa = { d: 'tom', r: null };
    const e = { sick: 'sick', holiday: 'holiday', other: 'other reason' }[r], d = { sick: 'krank', holiday: 'Urlaub', other: 'anderer Grund' }[r];
    if (s.queue) { const had = come().some(x => x.name === k.name), up = wait()[0]; s.queue = R.giveBack(s.queue, k.name); s.base = R.giveBack(s.base, k.name); s.undo = s.toast = null; if (had && up && up.name !== k.name) s.moved = up.name; }
    s.places = Math.min(s.places, Math.max(1, here().length));
    if (s.tour === 5) s.tour = 6;
    tell(`${k.name} is away tomorrow: ${e}`, `${k.name} fehlt morgen: ${d}`, 'abs');
  },
  back() { const k = kid(); k.abs = null; k.need = null; if (s.queue && !isDone()) { s.queue = s.base = R.rank(asking(), s.rules); s.undo = s.toast = null; } else if (s.queue) s.queue = [...s.queue, k]; tell(`${k.name} is coming after all`, `${k.name} kommt doch`, 'abs'); },

  // announcements
  new() { s.nv = 'new'; s.draft = blank(); s.pv = 'home'; }, newslist() { s.nv = 'list'; s.draft = null; s.tour = null; }, opennews(v) { s.nv = +v; },
  tpl(v) { const t = TEMPLATES[v]; s.draft = { ...blank(), type: t.type, t: P(t.t), x: P(t.x), when: P(t.when), until: P(t.until), items: t.items.map(i => [P(i[0]), i[1]]), group: s.draft.group, imp: !!t.imp }; },
  dtype(v) { s.draft.type = v; if (v === 'bring' && !s.draft.items.length) s.draft.items = [['', 3]]; }, dgroup(v) { s.draft.group = v; }, dimp() { s.draft.imp = !s.draft.imp; },
  iadd() { s.draft.items.push(['', 3]); }, iless(j) { const it = s.draft.items; if (it[j][1] > 1) it[j][1]--; else it.splice(j, 1); }, imore(j) { s.draft.items[j][1]++; },
  publish() {
    if (!s.draft.t.trim()) return;
    const { id, ...d } = draftNews(); if (d.type === 'bring' && !d.items.length) d.type = 'info';
    const n = addNews(d); s.nv = n.id; s.draft = null; s.pv = 'home';
    const M = members(n); if (!M.some(k => k.i === s.fam)) s.fam = M[0].i;
    push(n.imp ? 'Important announcement' : 'New announcement', n.imp ? 'Wichtige Mitteilung' : 'Neue Mitteilung');
    stream(M.filter(k => k.i !== s.fam).slice(0, 6).map((k, j) => () => {
      if (!s.news.includes(n)) return false; n.seen.push(k.i);
      if (n.type === 'event') n.ans[k.i] = j === 3 ? 'no' : 'yes';
      if (n.type === 'bring') { const f = n.items.findIndex((it, x) => taken(n, x) < it[1]); n.ans[k.i] = j === 4 || f < 0 ? 'no' : String(f); }
    }), 900);
  },
  ans(v) {
    const [id, a] = v.split('-'), n = s.news.find(x => x.id === +id), k = kid(); if (!n) return;
    if (!n.seen.includes(k.i)) n.seen.push(k.i);
    if (a === 'read') return tell(`${k.name}'s parents have read “${n.t[0]}”`, `Die Eltern von ${k.name} haben „${n.t[1]}“ gelesen`, 'news');
    n.ans[k.i] = a;
    const e = n.type === 'event' ? (a === 'yes' ? 'are coming' : 'cannot come') : a === 'no' ? 'cannot bring anything' : 'bring: ' + n.items[a][0][0], d = n.type === 'event' ? (a === 'yes' ? 'kommen' : 'kommen nicht') : a === 'no' ? 'können nichts mitbringen' : 'bringen mit: ' + n.items[a][0][1];
    tell(esc(`${n.t[0]}: ${k.name}'s parents ${e}`), esc(`${n.t[1]}: Die Eltern von ${k.name} ${d}`), 'news');
  },
  change(id) { delete s.news.find(n => n.id === +id).ans[s.fam]; },
  remind(id) { const n = s.news.find(x => x.id === +id); n.rem = true; const left = members(n).filter(k => needsAnswer(n) ? n.ans[k.i] === undefined : !n.seen.includes(k.i)); if (left.length && !left.some(k => k.i === s.fam)) s.fam = left[0].i; s.pv = 'home'; push('Reminder: the Kita is waiting for your answer', 'Erinnerung: Die Kita wartet auf Ihre Antwort'); },

  // chat
  open(v) { s.open = +v; s.fam = +v; s.pv = 'chat'; s.to = 'kita'; }, quick(v) { say({ f: s.open, by: 'k', m: QUICK[v] }); told(); },
  ksend() { const x = s.kdraft.trim(); if (!x) return; say({ f: s.open, by: 'k', m: [x, x] }); s.kdraft = ''; told(); },
  to(v) { s.to = v; },
  psend() { const x = s.pdraft.trim(); if (!x) return; say({ f: s.fam, topic: s.topic, to: s.to, by: 'p', m: [x, x] }); s.pdraft = ''; if (s.to === 'kita') { s.open = s.fam; tell(`Message from ${kid().name}'s parents`, `Nachricht von den Eltern von ${kid().name}`, 'chat'); } },

  // family profile
  ptab(v) { s.pv = v; },
  pd(v) { const k = kid(), d = +v; k.days = k.days.includes(d) ? k.days.filter(x => x !== d) : [...k.days, d]; }, pw(v) { kid().work = +v; }
};

/* ---------- drawing ---------- */
function set(id, html) {
  const box = $(id), a = document.activeElement, keep = a && box.contains(a) && a.id ? { id: a.id, p: a.selectionStart } : null, top = box.querySelector('.scr')?.scrollTop;
  box.innerHTML = html;
  if (keep && $(keep.id)) { $(keep.id).focus({ preventScroll: true }); try { if (keep.p != null) $(keep.id).setSelectionRange(keep.p, keep.p); } catch { /* buttons have no selection */ } }
  return top;
}
let lastScreen = '';
function drawPhone() {
  const k = kid(), key = s.fam + s.pv + s.step + s.nv, o = openFor(s.fam).length, m = s.msgs.filter(x => x.f === s.fam && x.to === 'kita').at(-1)?.by === 'k' && s.pv !== 'chat';
  const tab = (v, ic, t, dot) => `<button id="b-ptab${v}" data-a="ptab" data-v="${v}" ${s.pv === v ? 'aria-current="page"' : ''}>${I(ic)}${t}${dot ? '<span class="dot"></span>' : ''}</button>`;
  const top = set('phone', pushCard(s.push, 'pgo', 'Kita · ' + L('now', 'jetzt')) + `<div class="ph">${avatar(k)}<div class="tight" style="gap:0"><h3>${k.name}</h3><span class="soft">${GROUP()[k.group]}</span></div></div><div class="scr">${SCREENS[s.pv]()}</div><nav class="tabs" aria-label="${L('Parents', 'Eltern')}">${tab('home', 'home', L('Home', 'Start'), o)}${tab('abs', 'off', L('Absence', 'Abmelden'))}${tab('chat', 'chat', 'Chat', m)}${tab('me', 'me', L('Profile', 'Profil'))}</nav>`);
  if (key === lastScreen && top) $('phone').querySelector('.scr').scrollTop = top; lastScreen = key;
}
function draw() {
  document.documentElement.lang = lang;
  const A = new Set(attending().map(k => k.name)), T = TOUR();
  $('title').textContent = L('One app for the whole Kita day', 'Eine App für den ganzen Kita-Tag');
  $('count').textContent = s.step === 5 || isDone() ? L(`${A.size} children come tomorrow`, `Morgen kommen ${A.size} Kinder`) : s.step === 4 ? L(`${A.size} children may need a place, ${s.places} are available`, `${A.size} Kinder brauchen vielleicht einen Platz, ${s.places} sind frei`) : L(`${A.size} children expected tomorrow`, `Morgen werden ${A.size} Kinder erwartet`);
  $('tourbtn').textContent = L('2-minute tour', '2-Minuten-Tour'); $('tourbtn').hidden = s.tour !== null;
  $('snd').textContent = sound ? L('Sound on', 'Ton an') : L('Sound off', 'Ton aus'); $('lang').textContent = L('Deutsch', 'English'); $('reset').textContent = L('Start again', 'Neu starten');
  $('kcap').textContent = L('What the Kita sees', 'Das sieht die Kita'); $('pcap').textContent = L('Phone of the parents of', 'Handy der Eltern von');
  $('foot').textContent = L('Demo. All families, names and answers are invented. Nothing is sent or saved.', 'Demo. Alle Familien, Namen und Antworten sind erfunden. Es wird nichts verschickt oder gespeichert.');
  $('hooks').innerHTML = s.kids.map(k => `<div class="hook ${A.has(k.name) ? '' : 'out'}"><svg viewBox="0 0 60 74" aria-hidden="true"><path d="M30 0v10q0 6 6 6" fill="none" stroke="#1b2747" stroke-width="3.5" stroke-linecap="round"/>${COAT(COLORS[k.i % 7])}<g class="coat"><path d="M30 20V69" stroke="#fff" stroke-width="1.5"/><path d="M35 32h.1M35 44h.1M35 56h.1" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></svg><span>${k.name}</span></div>`).join('');
  $('fam').innerHTML = s.kids.map(k => `<option value="${k.i}" ${k.i === s.fam ? 'selected' : ''}>${k.name}</option>`).join('');
  set('tour', s.tour === null ? '' : `<div class="tour"><div class="dots" aria-hidden="true">${T.map((_, i) => `<i class="${i <= s.tour ? 'on' : ''}"></i>`).join('')}</div><h2>${T[s.tour][0]}</h2><p>${T[s.tour][1]}</p><div class="row">${s.tour ? B('tback', L('Back', 'Zurück')) : ''}${B('tnext', s.tour < T.length - 1 ? L('Next', 'Weiter') : L('Try it yourself', 'Selbst ausprobieren'), 'go')}${s.tour < T.length - 1 ? B('tend', L('End tour', 'Tour beenden')) : ''}</div></div>`);
  const u = threads().filter(unread).length, nav = [['today', 'home', L('Tomorrow', 'Übersicht')], ['sick', 'sick', L('Educator absent', 'Personalausfall')], ['abs', 'off', L('Absences', 'Abwesenheiten')], ['news', 'news', L('Announcements', 'Mitteilungen')], ['chat', 'chat', 'Chat', u], ['rules', 'rules', L('Emergency plan', 'Notfallplan')]];
  set('nav', nav.map(([v, ic, t, n]) => `<button id="b-nav${v}" data-a="view" data-v="${v}" ${s.view === v ? 'aria-current="page"' : ''}>${I(ic)}${t}${n ? `<span class="n">${n}</span>` : ''}</button>`).join(''));
  set('pane', pushCard(s.kpush, 'kgo', L('New from parents', 'Neu von den Eltern')) + PAGES[s.view]());
  drawPhone();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a; if (!['lang', 'snd'].includes(a)) s.push = s.kpush = null;
  const before = [s.push, s.kpush]; act[a](b.dataset.v);
  if ((s.push && s.push !== before[0]) || (s.kpush && s.kpush !== before[1])) ding();
  draw();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) s[t.dataset.f] = t.value;
  else if (t.dataset.d) { s.draft[t.dataset.d] = t.value; $('b-publish').disabled = !s.draft.t.trim(); drawPhone(); }
  else if (t.dataset.item) { s.draft.items[+t.dataset.item][0] = t.value; drawPhone(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'fam') { s.fam = +e.target.value; s.push = null; draw(); }
  if (e.target.id === 'ptopic') s.topic = e.target.value;
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.enter) { act[e.target.dataset.enter](); ding(); draw(); } });
draw();
}
