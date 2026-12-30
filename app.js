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
// Pick-up today: who may collect the child, who does it today, planned time, arrival, time of leaving
const MUM = ['Mother', 'Mutter'], DAD = ['Father', 'Vater'], GRAN = ['Grandmother', 'Oma'], AUNT = ['Aunt', 'Tante'];
const PICK = [[[MUM, DAD], 0, '16:00', '8:10'], [[MUM, DAD], 1, '16:00', '7:45'], [[MUM, DAD], 0, '14:30', '9:00', '14:32'], [[MUM, GRAN], 1, '15:30', '7:35'], [[DAD, MUM], 0, '15:00', '9:05', '15:04'], [[MUM, DAD, AUNT], 0, '16:30', '8:20'],
  [[DAD, MUM], 0, '15:30', '8:55'], [[MUM, DAD], 1, '16:00', '8:00'], [[MUM, DAD], 0, '14:45', '8:50', '14:41'], [[MUM, DAD], 0, '16:30', '7:50'], [[DAD, MUM], 0, '15:30', '9:00'], [[MUM, DAD, GRAN], 2, '15:30', '8:05'], [[MUM, DAD], 0, '', ''], [[MUM, DAD], 1, '16:30', '7:40'], [[MUM, DAD], 0, '16:00', '9:10']];
// Fixed dates. Announcements with a date join them automatically.
const CAL = [
  { d: '2027-01-13', group: 'all', t: ["Info afternoon for new families", "Infonachmittag für neue Familien"], time: '16:30' },
  { d: '2027-02-10', group: 'all', t: ["Info afternoon for new families", "Infonachmittag für neue Familien"], time: '16:30' },
  { d: '2027-03-17', group: 'all', t: ["Info afternoon for new families", "Infonachmittag für neue Familien"], time: '16:30' },
  { d: '2027-01-20', to: '2027-01-21', group: 'all', closed: true, t: ["Kita closed: team training", "Kita geschlossen: Teamfortbildung"] },
  { d: '2027-02-09', group: 'all', t: ["Carnival (morning, children only)", "Fasching (vormittags, ohne Familien)"] },
  { d: '2027-02-23', group: 'fuchs', t: ["Parents' evening", "Elternabend"], time: '16:30' },
  { d: '2027-02-28', group: 'all', t: ["Last day to register for care during the summer break", "Letzter Tag: Anmeldung zur Notbetreuung im Sommer"] },
  { d: '2027-03-02', group: 'igel', t: ["Parents' evening", "Elternabend"], time: '16:30' },
  { d: '2027-03-08', group: 'all', closed: true, t: ["Kita closed: Women's Day", "Kita geschlossen: Frauentag"] },
  { d: '2027-03-26', to: '2027-03-29', group: 'all', closed: true, t: ["Kita closed: Easter", "Kita geschlossen: Ostern"] },
  { d: '2027-04-16', group: 'all', closed: true, t: ["Kita closed: team training", "Kita geschlossen: Teamfortbildung"] },
  { d: '2027-05-06', to: '2027-05-07', group: 'all', closed: true, t: ["Kita closed: Ascension Day and bridge day", "Kita geschlossen: Himmelfahrt und Brückentag"] },
  { d: '2027-05-17', group: 'all', closed: true, t: ["Kita closed: Whit Monday", "Kita geschlossen: Pfingstmontag"] },
  { d: '2027-05-29', group: 'all', t: ["Neighbourhood festival", "Kiezfest"] },
  { d: '2027-06-03', to: '2027-06-04', group: 'all', closed: true, t: ["Kita closed: team training", "Kita geschlossen: Teamfortbildung"] },
  { d: '2027-06-08', group: 'igel', t: ["Info afternoon: moving to the older group", "Infonachmittag: Wechsel in die ältere Gruppe"], time: '16:30' },
  { d: '2027-07-06', group: 'fuchs', t: ["Farewell party for the school starters", "Abschiedsfest der Vorschulkinder"], time: '16:30' },
  { d: '2027-07-16', group: 'all', t: ["Kita closes earlier, at 16:30", "Kita schließt früher, um 16:30 Uhr"], time: '16:30' },
  { d: '2027-07-19', to: '2027-07-30', group: 'all', closed: true, t: ["Kita closed: summer break", "Kita geschlossen: Sommerschließzeit"] },
  { d: '2027-08-24', group: 'igel', t: ["Parents' evening", "Elternabend"], time: '16:30' },
  { d: '2027-08-31', group: 'fuchs', t: ["Parents' evening", "Elternabend"], time: '16:30' },
  { d: '2027-09-21', group: 'all', t: ["Kita party", "Kitafest"], time: '16:30' },
  { d: '2027-09-28', group: 'fuchs', t: ["Parents' evening for school starters", "Elternabend für Vorschulkinder"], time: '16:30' },
  { d: '2027-10-04', to: '2027-10-05', group: 'all', closed: true, t: ["Kita closed: team training", "Kita geschlossen: Teamfortbildung"] },
  { d: '2027-11-12', group: 'all', t: ["Lantern festival", "Laternenfest"], time: '16:30' },
  { d: '2027-12-08', to: '2027-12-09', group: 'all', closed: true, t: ["Kita closed: team training", "Kita geschlossen: Teamfortbildung"] },
  { d: '2027-12-14', group: 'all', t: ["Christmas afternoon", "Weihnachtlicher Nachmittag"], time: '16:30' },
  { d: '2027-12-23', to: '2027-12-31', group: 'all', closed: true, t: ["Kita closed: Christmas break", "Kita geschlossen: Weihnachtsschließzeit"] }];
const TODAY = '2027-06-07';
const COLORS = ['#e5432d', '#1f4fd1', '#1c8c7a', '#8a3fa0', '#d96a0b', '#d63f7e', '#2a6f97'];
const STAFF = ['Frau Lindner', 'Herr Aksoy', 'Frau Peters'];

const fresh = () => ({
  kids: KIDS.map((k, i) => ({ i, name: k[0], group: k[1], work: k[2], months: k[3], last: !!k[4], must: !!k[5], days: [...k[6]],
    preset: k[7] === null ? null : !!k[7], need: null, vol: null, abs: k[0] === 'Karl' ? { r: 'holiday', d: 'week' } : null,
    ppl: [...PICK[i][0]], who: PICK[i][1], at: PICK[i][2], arr: PICK[i][3], out: PICK[i][4] ?? null, chg: false })),
  view: 'today', pv: 'home', fam: 1, tour: null, hello: false,
  step: 0, sick: null, places: 10, when: 'eve', queue: null, base: null, outcome: null, note: '', given: [], moved: null, undo: null, toast: null,
  rules: { last: true, recent: true },
  nv: 'list', draft: null, open: 5, kdraft: '', pdraft: '', to: 'kita', topic: 'pickup',
  pa: { d: 'tom', r: null }, push: null, kpush: null, cm: 5, cd: null, pk: null, person: '',
  news: [
    { id: 1, type: 'event', group: 'all', imp: false, t: ["Parents' evening", 'Elternabend'], x: ['We present the plans for autumn and talk about the new garden. Snacks are provided.', 'Wir stellen die Pläne für den Herbst vor und sprechen über den neuen Garten. Für Snacks ist gesorgt.'], day: '2027-06-10', time: '18:00', until: ['Wednesday', 'Mittwoch'], items: [], ans: { 2: 'yes', 3: 'yes', 5: 'no', 6: 'yes', 8: 'yes', 9: 'yes', 11: 'no' }, seen: [2, 3, 5, 6, 8, 9, 11, 0, 13], rem: false },
    { id: 2, type: 'info', group: 'igel', imp: false, t: ['Rubber boots, please', 'Bitte Gummistiefel mitbringen'], x: ['We are going to the park with the hedgehog group this week. Please bring rubber boots with a name on them.', 'Wir gehen diese Woche mit der Igelgruppe in den Park. Bitte bringen Sie Gummistiefel mit Namen mit.'], day: '', time: '', until: null, items: [], ans: {}, seen: [0, 2, 3, 4, 5, 7], rem: false }],
  msgs: [
    { f: 5, topic: 'food', to: 'kita', by: 'p', m: ['Ada cannot eat nuts. Is that noted for the kitchen?', 'Ada darf keine Nüsse essen. Ist das für die Küche notiert?'] },
    { f: 3, topic: 'pickup', to: 'kita', by: 'p', m: ["Lina's grandmother will pick her up at 15:30 today.", 'Linas Oma holt sie heute um 15:30 Uhr ab.'] },
    { f: 3, topic: 'pickup', to: 'kita', by: 'k', m: ['Thank you, noted.', 'Danke, ist notiert.'] }]
});

let lang = location.hash === '#en' ? 'en' : location.hash === '#de' || /^de/i.test(navigator.language) ? 'de' : 'en', s = { ...fresh(), hello: true }, sound = true, audio = null, run = 0;
const L = (e, d) => lang === 'de' ? d : e, P = pair => pair ? L(pair[0], pair[1]) : '';

/* ---------- words ---------- */
const GROUP = () => ({ all: L('All families', 'Alle Familien'), igel: L('Hedgehogs', 'Igelgruppe'), fuchs: L('Foxes', 'Fuchsgruppe') });
const REASON = () => ({ sick: L('Sick', 'Krank'), holiday: L('Holiday', 'Urlaub'), other: L('Other reason', 'Anderer Grund') });
const SPAN = () => ({ tom: L('Tomorrow', 'Morgen'), week: L('Until Friday', 'Bis Freitag') });
const TOPIC = () => ({ pickup: L('Pick-up', 'Abholung'), food: L('Food and allergies', 'Essen und Allergien'), date: L('Appointment', 'Termin'), cost: L('Costs', 'Kosten'), other: L('Other', 'Sonstiges') });
const TYPE = () => ({ info: L('Information', 'Information'), event: L('Event', 'Termin'), bring: L('Sign-up list', 'Mitbringliste') });
const WORK = () => [L('One parent is at home', 'Ein Elternteil ist zu Hause'), L('Both parents work', 'Beide Eltern arbeiten'), L('I am a single parent and work', 'Ich bin alleinerziehend und arbeite')];
const LONG = () => L(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']);
const MONTH = () => L(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']);
const noon = d => new Date(d + 'T12:00');
const iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const date = d => { const x = noon(d); return L(`${LONG()[x.getDay()]}, ${x.getDate()} ${MONTH()[x.getMonth()]}`, `${LONG()[x.getDay()]}, ${x.getDate()}. ${MONTH()[x.getMonth()]}`); };
const clock = t => t ? L(t, `${t} Uhr`) : '';
const when = n => [n.day && date(n.day), clock(n.time)].filter(Boolean).join(', ');
const DAYS = () => L(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['Mo', 'Di', 'Mi', 'Do', 'Fr']);
const QUICK = { ok: ['Thank you, noted.', 'Danke, ist notiert.'], call: ['We will call you today.', 'Wir rufen Sie heute an.'], talk: ['Let us talk at pick-up.', 'Lassen Sie uns beim Abholen sprechen.'] };
const RULES = () => [L('Children with a special need', 'Kinder mit besonderem Bedarf'), L('Working single parents', 'Berufstätige Alleinerziehende'), L('Families where both parents work', 'Familien, in denen beide Eltern arbeiten'),
  ...(s.rules.last ? [L('Children who stayed home last time', 'Kinder, die beim letzten Mal zu Hause geblieben sind')] : []),
  ...(s.rules.recent ? [L('If still equal: children who settled in more recently', 'Bei Gleichstand: Kinder, deren Eingewöhnung noch nicht lange her ist')] : [])];
const TEMPLATES = {
  evening: { type: 'event', t: ["Parents' evening", 'Elternabend'], x: ['We look forward to seeing you. We will talk about the next months.', 'Wir freuen uns auf Sie und sprechen über die nächsten Monate.'], day: '2027-06-10', time: '18:00', until: ['Wednesday', 'Mittwoch'], items: [] },
  party: { type: 'bring', t: ['Summer party', 'Sommerfest'], x: ['We are celebrating in the garden. What would you like to bring?', 'Wir feiern im Garten. Was möchten Sie mitbringen?'], day: '2027-06-11', time: '15:00', until: ['Thursday', 'Donnerstag'], items: [[['Cake', 'Kuchen'], 4], [['Fruit', 'Obst'], 3], [['Drinks', 'Getränke'], 3]] },
  tissues: { type: 'bring', t: ['We need tissues', 'Wir brauchen Taschentücher'], x: ['Our supply is running out. Who can bring a pack this week?', 'Unser Vorrat geht zu Ende. Wer kann diese Woche eine Packung mitbringen?'], day: '', time: '', until: ['Friday', 'Freitag'], items: [[['One pack', 'Eine Packung'], 5]] },
  early: { type: 'info', imp: true, t: ['We close at 15:00 tomorrow', 'Wir schließen morgen um 15:00 Uhr'], x: ['The water pipe is being repaired. Please pick up your child by 15:00.', 'Die Wasserleitung wird repariert. Bitte holen Sie Ihr Kind bis 15:00 Uhr ab.'], day: '2027-06-08', time: '15:00', until: null, items: [] },
};

/* ---------- small building blocks ---------- */
const ICONS = { home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z', sick: 'M12 4v8M12 17v.5M4 20 12 3l8 17z', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2', door: 'M5 21V4h10v17M3 21h18M12 12v1M18 8v8M15.5 12h5', off: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 13l6 5M15 13l-6 5', news: 'M4 10v5h3l8 4V6l-8 4zM18 9q2 3 0 7', chat: 'M4 5h16v11H11l-5 4v-4H4z', rules: 'M5 6h2M5 12h2M5 18h2M11 6h8M11 12h8M11 18h8', me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21q1-7 8-7t8 7', bed: 'M3 18v-8h13q5 0 5 5v3M3 15h18M7 10V7h4v3', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19', dots: 'M5 12h.1M12 12h.1M19 12h.1', back: 'M15 5l-7 7 7 7', check: 'M5 13l5 5 9-11', lock: 'M6 11h12v9H6zM9 11V7a3 3 0 0 1 6 0v4', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6 6 18' };
const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const LOGO = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M14 29h32v19H14z" fill="#fff"/><path d="M8 31 30 12l22 19z" fill="#e5432d"/><path d="M26 48V38h8v10z" fill="#1f4fd1"/></svg>';
const B = (a, text, cls = '', v = '', more = '') => `<button class="btn ${cls}" id="b-${a}${v}" data-a="${a}" data-v="${v}" ${more}>${text}</button>`;
const seg = (a, options, value) => `<div class="seg">${Object.entries(options).map(([v, t]) => `<button id="b-${a}${v}" data-a="${a}" data-v="${v}" aria-pressed="${v === String(value)}">${t}</button>`).join('')}</div>`;
// Drawn children. Skin, hair colour and hairstyle per child: every face is invented.
const LOOK = [['#f6cfae', '#8a4b22', 'tails'], ['#f3c6a2', '#3b2a20', 'short'], ['#8d5a3b', '#1f1714', 'curls'], ['#f8d9bd', '#e0a83a', 'long'], ['#f6cfae', '#c2581e', 'short'], ['#a86f49', '#2a1c15', 'bun'], ['#d9a273', '#1f1714', 'curls'], ['#f8d9bd', '#c2581e', 'bob'], ['#f3c6a2', '#e0a83a', 'cap'], ['#c98d5f', '#241a16', 'long'], ['#6f4530', '#1a1311', 'short'], ['#f6cfae', '#5a3420', 'bob'], ['#f3c6a2', '#8a4b22', 'cap'], ['#c98d5f', '#3b2a20', 'tails'], ['#f8d9bd', '#e0a83a', 'curls']];
function face(k) {
  const [skin, hair, style] = LOOK[k.i], top = COLORS[k.i % 7], fringe = `<path d="M14.5 28Q13 10.5 30 10.5T45.5 28Q42 19.5 33 19 25 23 14.5 28z" fill="${hair}"/>`;
  const behind = { tails: `<circle cx="9.5" cy="27" r="6.5" fill="${hair}"/><circle cx="50.5" cy="27" r="6.5" fill="${hair}"/>`, bob: `<path d="M12 26Q12 9 30 9T48 26V38Q48 42 44 42H16Q12 42 12 38z" fill="${hair}"/>`, long: `<path d="M12 26Q12 9 30 9T48 26V48Q48 52 44 52H16Q12 52 12 48z" fill="${hair}"/>`, bun: `<circle cx="30" cy="7.5" r="6.5" fill="${hair}"/>` }[style] || '';
  const front = style === 'curls' ? [[16, 21], [20, 14], [27, 11], [34, 11], [40, 14], [44, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="${hair}"/>`).join('') : style === 'cap' ? `<path d="M14.5 27v-4h31v4z" fill="${hair}"/><path d="M14 23Q14 9 30 9T46 23z" fill="${top}"/><path d="M30 21.5h20q3 0 3 2.5H30z" fill="${top}"/><path d="M14 23h39" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>` : fringe;
  return `<svg class="face" viewBox="0 0 60 60" aria-hidden="true">${behind}<path d="M9 60Q10 44 30 44T51 60z" fill="${top}"/><path d="M25 40h10v5q-5 4-10 0z" fill="${skin}"/><circle cx="15" cy="30" r="3" fill="${skin}"/><circle cx="45" cy="30" r="3" fill="${skin}"/><circle cx="30" cy="28.5" r="15" fill="${skin}"/>${front}<circle cx="24.3" cy="30" r="1.8" fill="#1b2747"/><circle cx="35.7" cy="30" r="1.8" fill="#1b2747"/><circle cx="20.5" cy="34.5" r="2.4" fill="#e5432d" opacity=".25"/><circle cx="39.5" cy="34.5" r="2.4" fill="#e5432d" opacity=".25"/><path d="M25.5 35Q30 39.5 34.5 35" fill="none" stroke="#1b2747" stroke-width="1.7" stroke-linecap="round"/></svg>`;
}
const avatar = k => `<span class="av">${face(k)}</span>`;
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

const cal = () => [...CAL, ...s.news.filter(n => n.day).map(n => ({ d: n.day, time: n.time, group: n.group, t: n.t, news: n }))].sort((x, y) => (x.d + x.time?.padStart(5, '0')).localeCompare(y.d + y.time?.padStart(5, '0')));
const on = d => cal().filter(e => e.d <= d && d <= (e.to ?? e.d));
const todayKids = () => s.kids.filter(k => k.arr);
const badge = e => { const x = noon(e.d); return `<span class="day ${e.closed ? 'shut' : ''}"><b>${x.getDate()}</b>${MONTH()[x.getMonth()].slice(0, 3)}</span>`; };
const span = e => e.to ? L(`until ${date(e.to)}`, `bis ${date(e.to)}`) : [LONG()[noon(e.d).getDay()], clock(e.time)].filter(Boolean).join(', ');

/* ---------- notifications ---------- */
// The text stays general, because other people can see a lock screen.
// ask = the parents must answer something. It has its own, longer sound.
const push = (e, d, to = 'home', ask = false) => { s.push = { m: [e, d], to, ask }; };
const tell = (e, d, to) => { s.kpush = { m: [e, d], to }; };
const NEWS = [[784, 0], [1175, .14]], ASK = [[784, 0], [988, .16], [1319, .32], [784, 1], [988, 1.16], [1319, 1.32]];
function ding(ask = false) {
  if (!sound) return;
  try {
    // iPhones play web sounds only with the ringer on. This asks for normal playback, like a video.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    (ask ? ASK : NEWS).forEach(([f, d]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d;
      o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ask ? .35 : .25, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .5);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .55);
    });
    navigator.vibrate?.(ask ? [200, 120, 200] : 120);
  } catch { /* sound is optional */ }
}
const pushCard = (p, a, label) => p ? `<button class="push ${p.ask ? 'ask' : ''}" id="b-${a}" data-a="${a}" data-v="${p.to}">${LOGO}<span><small>${label}</small>${P(p.m)}</span></button>` : '';

/* ---------- Kita: pages ---------- */
const PAGES = {
  today() {
    const todo = [];
    if (s.step > 0 && !isDone()) todo.push(['sick', L('Finish planning for tomorrow', 'Planung für morgen abschließen'), L('An educator is sick', 'Eine Fachkraft ist krank'), 'sick']);
    threads().filter(unread).forEach(f => todo.push(['chat', L(`Answer ${s.kids[f].name}'s parents`, `Eltern von ${s.kids[f].name} antworten`), TOPIC()[s.msgs.filter(m => m.f === f).at(-1).topic], 'chat', f]));
    s.news.filter(needsAnswer).forEach(n => { const o = members(n).length - Object.keys(n.ans).length; if (o && !n.rem) todo.push(['news', L(`${o} answers missing`, `${o} Antworten fehlen noch`), P(n.t), 'news', n.id]); });
    const n = attending().length;
    return head(L('Good afternoon!', 'Guten Tag!'), L('Monday, 15:15. This is how tomorrow looks.', 'Montag, 15:15 Uhr. So sieht es für morgen aus.')) + `<div class="stack">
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
      ${[['eve', L('It is for tomorrow', 'Es geht um morgen'), L('First we ask every family whether they need a place.', 'Zuerst fragen wir alle Familien, ob sie einen Platz brauchen.')], ['am', L('It is this morning', 'Es ist heute Morgen passiert'), L('No time to ask. Places go out straight away in the agreed order.', 'Keine Zeit zum Fragen. Die Plätze werden sofort nach der vereinbarten Reihenfolge vergeben.')]].map(([v, t, d]) => `<button class="pick" id="b-when${v}" data-a="when" data-v="${v}" aria-pressed="${s.when === v}"><span class="g">${t}<small>${d}</small></span>${s.when === v ? I('check') : ''}</button>`).join('')}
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
      <div class="note tight"><h3>${L('Record', 'Protokoll')}</h3><p>${L(`Monday, 15:15. ${STAFF[s.sick]} absent. ${all ? 'A parent helps.' : `${s.places} places.`} List confirmed by management.`, `Montag, 15:15 Uhr. ${STAFF[s.sick]} fällt aus. ${all ? 'Ein Elternteil hilft.' : `${s.places} Plätze.`} Liste von der Leitung bestätigt.`)}</p></div>
      ${all ? '' : `<div class="note warn"><p>${L('Please check: does your operator have to report this shortage to the Kita supervisory authority?', 'Bitte prüfen Sie: Muss Ihr Träger diesen Personalmangel der Kita-Aufsicht melden?')}</p></div>`}
      <div class="row">${B('redo', L('Try it again', 'Noch einmal ausprobieren'))}</div></div>`;
  },

  abs() {
    const a = s.kids.filter(k => k.abs);
    return head(L('Children away tomorrow', 'Kinder, die morgen fehlen'), L('Reported by the parents, without a phone call.', 'Von den Eltern gemeldet, ganz ohne Anruf.')) + `<div class="stack"><ul class="list">${a.map(k => `<li>${avatar(k)}<div class="g"><b>${k.name}</b><small>${GROUP()[k.group]} · ${SPAN()[k.abs.d]} · ${k.abs.now ? L('just now', 'gerade eben') : L('reported at 14:20', 'gemeldet um 14:20 Uhr')}</small></div><span class="tag ${k.abs.r === 'sick' ? 'no' : ''}">${REASON()[k.abs.r]}</span></li>`).join('') || `<li>${L('Nobody has been reported absent.', 'Es ist niemand abgemeldet.')}</li>`}</ul>
      <div class="note stack"><h3>${L('How it works', 'So funktioniert es')}</h3><ol class="nums"><li>${L('A parent opens “Absence” in the app.', 'Die Eltern öffnen in der App „Abwesenheit“.')}</li><li>${L('They choose the day and the reason.', 'Dort wählen sie Tag und Grund.')}</li><li>${L('You see it here at once. The child moves to “Not there” and no longer needs a place.', 'Sie sehen es sofort hier. Das Kind wechselt zu „Nicht da“ und braucht keinen Platz mehr.')}</li></ol>${B('showabs', L('Show it on the phone', 'Auf dem Handy zeigen'))}</div></div>`;
  },

  pick() {
    const all = todayKids(), out = all.filter(k => k.out), inn = all.filter(k => !k.out).sort((x, y) => x.at.localeCompare(y.at));
    const row = k => `<li>${avatar(k)}<div class="g"><b>${k.name}</b><small>${k.out ? `${L('Arrived', 'Gebracht')} ${clock(k.arr)}` : `${esc(P(k.ppl[k.who]))}, ${clock(k.at)}`}${k.chg && !k.out ? ` <span class="tag new">${L('changed', 'geändert')}</span>` : ''}</small></div>${k.out ? `<span class="tag ok">${clock(k.out)}</span>${B('undoout', L('Undo', 'Zurück'), 'sm', k.i, `aria-label="${L(`${k.name} is still here`, `${k.name} ist noch da`)}"`)}` : B('out', L('Picked up', 'Abgeholt'), 'sm', k.i, `aria-label="${L(`${k.name} was picked up`, `${k.name} wurde abgeholt`)}"`)}</li>`;
    return head(L('Pick-up today', 'Abholung heute'), L('Monday, 15:15. Parents tell you who collects their child.', 'Montag, 15:15 Uhr. Die Eltern geben an, wer ihr Kind abholt.')) + `<div class="stack">
      <div><h3>${L('Still here', 'Noch da')} <span class="tag">${inn.length}</span></h3><ul class="list">${inn.map(row).join('') || `<li>${I('check')}${L('All children have been picked up.', 'Alle Kinder sind abgeholt.')}</li>`}</ul></div>
      <div><h3>${L('Picked up', 'Schon abgeholt')} <span class="tag ok">${out.length}</span></h3><ul class="list">${out.map(row).join('')}</ul></div>
      <div class="note"><p>${L('You do not know the person? Please ask for an ID and compare the name with the list of the family.', 'Sie kennen die Person nicht? Bitte lassen Sie sich den Ausweis zeigen und vergleichen Sie den Namen mit der Liste der Familie.')}</p></div></div>`;
  },

  cal() {
    const first = new Date(2027, s.cm, 1, 12), y = first.getFullYear(), m = first.getMonth(), lead = (first.getDay() + 6) % 7, size = new Date(y, m + 1, 0).getDate();
    const cells = Array.from({ length: size }, (_, i) => { const d = iso(new Date(y, m, i + 1, 12)), e = on(d), we = [0, 6].includes(noon(d).getDay()), shut = !we && e.some(x => x.closed), ev = e.filter(x => !x.closed);
      return `<button id="cd${d}" data-a="cday" data-v="${d}" class="${shut ? 'shut' : ''} ${we ? 'we' : ''} ${d === TODAY ? 'now' : ''}" aria-pressed="${s.cd === d}" aria-label="${date(d)}${e.length && !we ? ': ' + esc(e.map(x => P(x.t)).join(', ')) : ''}"><span>${i + 1}</span>${ev.slice(0, 2).map(x => `<small>${esc(P(x.t))}</small>`).join('')}</button>`; }).join('');
    const inMonth = cal().filter(e => iso(first) <= (e.to ?? e.d) && e.d <= iso(new Date(y, m + 1, 0, 12))), list = s.cd ? on(s.cd) : inMonth;
    const entry = e => { const n = e.news, M = n && members(n), yes = n?.type === 'event' && M.filter(k => n.ans[k.i] === 'yes'), a = n && Object.keys(n.ans).length;
      return `<li class="ent">${badge(e)}<div class="g"><b>${esc(P(e.t))}</b><small>${span(e)} · ${GROUP()[e.group]}</small>${yes ? `<small><b>${L(`${yes.length} families are coming`, `${yes.length} Familien kommen`)}</b>, ${L(`${M.length - a} have not answered`, `${M.length - a} haben noch nicht geantwortet`)}</small>` : ''}${yes && s.cd && yes.length ? `<div class="chips">${yes.map(k => `<span>${k.name}</span>`).join('')}</div>` : ''}</div>${n ? `<button class="btn sm" id="b-calnews${n.id}" data-a="goto" data-v="news:${n.id}">${L('Open', 'Öffnen')}</button>` : ''}</li>`; };
    return head(L('Calendar', 'Kalender'), L('Parents see the same dates on their phone.', 'Die Eltern sehen dieselben Termine auf dem Handy.'), B('newdate', I('plus') + L('New date', 'Neuer Termin'), 'go')) + `<div class="stack"><div><div class="row sp" style="margin-bottom:8px">${B('cprev', I('back'), 'sm', '', `aria-label="${L('Month before', 'Monat zurück')}"`)}<h3 aria-live="polite">${MONTH()[m]} ${y}</h3>${B('cnext', I('back'), 'sm flip', '', `aria-label="${L('Next month', 'Nächster Monat')}"`)}</div>
      <div class="cal">${[...DAYS(), ...L(['Sat', 'Sun'], ['Sa', 'So'])].map(d => `<b aria-hidden="true">${d}</b>`).join('')}${'<i></i>'.repeat(lead)}${cells}</div></div>
      <div><div class="row sp"><h3>${s.cd ? date(s.cd) : L(`Dates in ${MONTH()[m]}`, `Termine im ${MONTH()[m]}`)}</h3>${s.cd ? `<button class="link" id="b-call" data-a="call">${L('Show all', 'Alle anzeigen')}</button>` : ''}</div><ul class="list">${list.map(entry).join('') || `<li>${L('Nothing planned.', 'Keine Termine geplant.')}</li>`}</ul></div></div>`;
  },

  news() {
    if (s.nv === 'new') return composer();
    const n = s.news.find(x => x.id === s.nv);
    if (n) return newsDetail(n);
    return head(L('Announcements', 'Mitteilungen'), '', B('new', I('plus') + L('New announcement', 'Neue Mitteilung'), 'go')) + `<div class="stack">${s.news.map(n => { const m = members(n).length, a = Object.keys(n.ans).length;
      return `<button class="post" id="b-opennews${n.id}" data-a="opennews" data-v="${n.id}"><span class="row"><span class="tag">${TYPE()[n.type]}</span><span class="tag">${GROUP()[n.group]}</span>${n.imp ? `<span class="tag no">${L('Important', 'Wichtig')}</span>` : ''}</span><h3>${esc(P(n.t))}</h3>${when(n) ? `<span>${when(n)}</span>` : ''}<span class="soft">${needsAnswer(n) ? L(`${a} of ${m} families answered`, `${a} von ${m} Familien haben geantwortet`) : L(`Read by ${n.seen.length} of ${m} families`, `${n.seen.length} von ${m} Familien haben es gelesen`)}</span><span class="bar" aria-hidden="true"><i style="width:${(needsAnswer(n) ? a : n.seen.length) / m * 100}%;background:var(--blue)"></i></span></button>`; }).join('')}</div>`;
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
    <div class="row" style="align-items:end"><label class="field" for="d-day">${L('Date', 'Datum')}<small>${L('Optional. It then appears in the calendar.', 'Optional. Dann steht es auch im Kalender.')}</small><input type="date" id="d-day" data-d="day" value="${esc(d.day)}"></label><label class="field" for="d-time">${L('Time', 'Uhrzeit')}<input type="time" id="d-time" data-d="time" value="${esc(d.time)}"></label></div>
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
  return `<button class="link" id="b-newslist" data-a="newslist">${I('back')}${L('All announcements', 'Alle Mitteilungen')}</button>` + head(esc(P(n.t)), [GROUP()[n.group], when(n)].filter(Boolean).join(' · ')) + `<div class="stack"><p>${esc(P(n.x))}</p>
    ${n.type === 'info' ? part(L('Read', 'Gelesen'), M.filter(k => n.seen.includes(k.i)), 'ok') + part(L('Not read yet', 'Noch nicht gelesen'), unseen, 'warn')
      : n.type === 'event' ? part(L('Coming', 'Zugesagt'), by('yes'), 'ok') + part(L('Not coming', 'Abgesagt'), by('no'), 'no')
      : n.items.map((it, j) => part(esc(P(it[0])), by(String(j)), taken(n, j) >= it[1] ? 'ok' : 'warn', `${taken(n, j)} ${L('of', 'von')} ${it[1]}`)).join('') + part(L('Cannot bring anything', 'Kann nichts mitbringen'), by('no'), '')}
    ${needsAnswer(n) ? part(L('No answer yet', 'Noch keine Antwort'), openM, 'warn') : ''}
    ${left.length ? `<div class="row">${n.rem ? `<span class="tag ok">${I('check')}${L('Reminder sent', 'Erinnerung verschickt')}</span>` : B('remind', L(`Remind ${left.length} families`, `${left.length} Familien erinnern`), 'go', n.id)}</div>` : ''}</div>`;
}

/* ---------- parents: screens ---------- */
const hero = (cls, title, body) => `<div class="hero ${cls}"><p class="soft">${L('Tomorrow, Tuesday', 'Morgen, Dienstag')}</p><h3>${title}</h3>${body}</div>`;
const explain = () => `<details ><summary>${L('Why was it decided this way?', 'Warum wurde so entschieden?')}</summary><p>${L(`An educator is sick. With two educators we can look after ${s.places} children safely.`, `Eine Fachkraft ist krank. Zu zweit können wir ${s.places} Kinder sicher betreuen.`)}</p><p>${s.when === 'eve' ? L('First we looked for a parent to help. Then we asked all families who can stay home. More children still needed a place than we have.', 'Zuerst haben wir Eltern gesucht, die helfen können. Dann haben wir alle Familien gefragt, wer zu Hause bleiben kann. Trotzdem haben mehr Kinder einen Platz gebraucht, als wir haben.') : L('We only found out this morning, so there was no time to ask everyone.', 'Wir haben es erst heute Morgen erfahren. Deshalb war keine Zeit, alle zu fragen.')}</p><p>${L('Our agreed order, the same for everyone:', 'Unsere vereinbarte Reihenfolge, für alle gleich:')}</p><ol class="nums">${RULES().map(r => `<li>${r}</li>`).join('')}</ol><p>${L('Management checked the list personally.', 'Die Leitung hat die Liste persönlich geprüft.')}</p></details>`;

function status() {
  const k = kid(), n = k.name;
  if (k.abs) return hero('', L(`${n} is reported absent`, `${n} ist abgemeldet`), `<p>${REASON()[k.abs.r]}, ${SPAN()[k.abs.d].replace(/^./, c => c.toLowerCase())}. ${L('The Kita knows. You do not need to call.', 'Die Kita weiß Bescheid. Sie müssen nicht anrufen.')}</p>`) + (s.step === 3 && k.days.includes(2) ? helpAsk(k) : '');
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
  return hero('ok', L('Everything as usual', 'Alles wie gewohnt'), `<p>${L('The Kita is open from 7:30 to 17:00.', 'Die Kita ist von 7:30 bis 17:00 Uhr geöffnet.')}</p>`);
}
const helpAsk = k => k.vol === null ? hero('ask', L('Can you help tomorrow?', 'Können Sie morgen helfen?'), `<p>${L('An educator is sick. You said that Tuesdays often suit you.', 'Eine Fachkraft ist krank. Sie hatten angegeben, dass Sie dienstags oft helfen können.')}</p><div class="row">${B('vol', L('Yes, I can', 'Ja, gern'), 'go', '1')}${B('vol', L('Not this time', 'Diesmal nicht'), '', '0')}</div>`) : hero(k.vol ? 'ok' : '', k.vol ? L('Thank you!', 'Vielen Dank!') : L('No problem', 'Kein Problem'), `<p>${k.vol ? L('Please wait for the confirmation from the Kita.', 'Bitte warten Sie noch auf die Bestätigung der Kita.') : L('Thank you for answering quickly.', 'Danke für die schnelle Antwort.')}</p>`);

function newsCard(n, preview) {
  const i = s.fam, a = n.ans[i], cal = when(n) ? `<p><b>${when(n)}</b></p>` : '';
  let act = '';
  if (n.type === 'event') act = a === undefined || preview ? `<div class="row">${B('ans', L('I am coming', 'Ich komme'), 'go sm', n.id + '-yes')}${B('ans', L('I cannot', 'Ich kann nicht'), 'sm', n.id + '-no')}</div>` : `<div class="row sp"><span class="tag ${a === 'yes' ? 'ok' : 'no'}">${I('check')}${a === 'yes' ? L('You are coming', 'Sie kommen') : L('You cannot come', 'Sie kommen nicht')}</span><button class="link" id="b-change${n.id}" data-a="change" data-v="${n.id}">${L('Change', 'Ändern')}</button></div>`;
  if (n.type === 'bring') act = a === undefined || preview ? n.items.map((it, j) => { const f = it[1] - taken(n, j); return `<button class="pick" id="b-ans${n.id}-${j}" data-a="ans" data-v="${n.id}-${j}" ${f > 0 ? '' : 'disabled'}><span class="g">${esc(P(it[0]))}<small>${f > 0 ? L(`${f} of ${it[1]} still needed`, `noch ${f} von ${it[1]} frei`) : L('All taken, thank you', 'Schon genug, danke')}</small></span>${I('plus')}</button>`; }).join('') + `<div>${B('ans', L('Not this time', 'Diesmal nicht'), 'sm', n.id + '-no')}</div>` : `<div class="row sp"><span class="tag ok">${I('check')}${a === 'no' ? L('Not this time', 'Diesmal nicht') : L('You bring: ', 'Sie bringen mit: ') + esc(P(n.items[a][0]))}</span><button class="link" id="b-change${n.id}" data-a="change" data-v="${n.id}">${L('Change', 'Ändern')}</button></div>`;
  if (n.type === 'info') act = n.seen.includes(i) && !preview ? `<span class="tag ok" style="justify-self:start">${I('check')}${L('Read', 'Gelesen')}</span>` : `<div>${B('ans', L('Got it', 'Verstanden'), 'sm', n.id + '-read')}</div>`;
  return `<article class="card"><div class="row">${preview ? `<span class="tag warn">${L('Preview', 'Vorschau')}</span>` : ''}${n.imp ? `<span class="tag no">${L('Important', 'Wichtig')}</span>` : ''}<span class="tag">${TYPE()[n.type]}</span></div><h3>${esc(P(n.t)) || L('Title', 'Titel')}</h3>${cal}<p>${esc(P(n.x))}</p>${needsAnswer(n) && n.until && P(n.until) && (a === undefined || preview) ? `<p class="soft">${L('Please answer by', 'Bitte antworten bis')} ${esc(P(n.until))}</p>` : ''}${act}</article>`;
}
const draftNews = () => { const d = s.draft, two = both; return { id: 'p', type: d.type, group: d.group, imp: d.imp, t: two(d.t), x: two(d.x), day: d.day, time: d.time, until: d.until.trim() ? two(d.until) : null, items: d.items.filter(i => i[0].trim()).map(i => [two(i[0]), i[1]]), ans: {}, seen: [], rem: false }; };

// A choice counts only after the parents tap the blue button
const choice = () => { const k = kid(); return s.pk?.f === s.fam ? s.pk : { f: s.fam, who: k.who, at: k.at }; };
const pickCard = () => { const k = kid(); return !k.arr ? '' : `<button class="card pickup" id="b-ptabpick" data-a="ptab" data-v="pick"><span class="row sp"><span><span class="soft">${L('Today', 'Heute')}</span><br><b>${k.out ? L(`${k.name} was picked up at ${k.out}`, `${k.name} wurde um ${k.out} Uhr abgeholt`) : L(`Pick-up: ${esc(P(k.ppl[k.who]))}, ${k.at}`, `Abholung: ${esc(P(k.ppl[k.who]))}, ${k.at} Uhr`)}</b></span>${k.out ? I('check') : `<span class="link">${L('Change', 'Ändern')}</span>`}</span></button>`; };

const SCREENS = {
  pick() {
    const k = kid(), c = choice(), same = c.who === k.who && c.at === k.at;
    if (!k.arr) return `<div class="hero"><h3>${L(`${k.name} is not at the Kita today`, `${k.name} ist heute nicht in der Kita`)}</h3></div>`;
    const list = `<div class="card"><h4>${L(`Who may pick up ${k.name}?`, `Wer darf ${k.name} abholen?`)}</h4><ul class="list">${k.ppl.map((x, i) => `<li><span class="g">${esc(P(x))}</span>${k.ppl.length > 1 && i !== k.who ? `<button class="link" id="b-pdel${i}" data-a="pdel" data-v="${i}" aria-label="${L('Remove', 'Entfernen')}: ${esc(P(x))}">${L('Remove', 'Entfernen')}</button>` : ''}</li>`).join('')}</ul><label class="field" for="person">${L('Add a person', 'Person hinzufügen')}<input type="text" id="person" data-f="person" data-enter="padd" maxlength="40" value="${esc(s.person)}" placeholder="${L('For example “Neighbour, Ms Kaya”', 'Zum Beispiel „Nachbarin, Frau Kaya“')}"></label>${B('padd', L('Add', 'Hinzufügen'), 'wide')}</div>`;
    if (k.out) return `<div class="hero ok"><h3>${L(`${k.name} was picked up`, `${k.name} wurde abgeholt`)}</h3><p>${L(`Today at ${k.out}.`, `Heute um ${k.out} Uhr.`)}</p></div>${list}`;
    return `<h3>${L(`Who picks up ${k.name} today?`, `Wer holt ${k.name} heute ab?`)}</h3><div class="card">${k.ppl.map((x, i) => `<button class="pick" id="b-pwho${i}" data-a="pwho" data-v="${i}" aria-pressed="${c.who === i}"><span class="g">${esc(P(x))}</span>${c.who === i ? I('check') : ''}</button>`).join('')}${seg('pat', Object.fromEntries(['15:30', '16:00', '16:30'].map(t => [t, t])), c.at)}${same ? `<p class="soft">${I('check')} ${L('The Kita knows.', 'Die Kita weiß Bescheid.')}</p>` : B('psave', L('Tell the Kita', 'Der Kita mitteilen'), 'go wide')}</div>${list}`;
  },
  cal() {
    const g = kid().group, l = cal().filter(e => (e.to ?? e.d) >= TODAY && ['all', g].includes(e.group)); let last = '';
    return `<h3>${L('Calendar', 'Kalender')}</h3><div class="card"><ul class="list">${l.map(e => { const n = e.news, a = n?.ans[s.fam], m = MONTH()[noon(e.d).getMonth()], h = m === last ? '' : `<li class="mon"><h4>${m}</h4></li>`; last = m;
      return `${h}<li class="ent">${badge(e)}<div class="g"><b>${esc(P(e.t))}</b><small>${span(e)}</small>${n && needsAnswer(n) ? (a === undefined ? `<button class="link" id="b-ptabhome${n.id}" data-a="ptab" data-v="home">${L('Please answer', 'Bitte antworten')}</button>` : `<span class="tag ${a === 'no' ? '' : 'ok'}">${a === 'no' ? L('Answered: no', 'Abgesagt') : L('You take part', 'Sie sind dabei')}</span>`) : ''}</div></li>`; }).join('')}</ul></div>`;
  },
  home() {
    if (s.view === 'news' && s.nv === 'new') return `<div inert class="stack">${newsCard(draftNews(), true)}</div>`;
    const list = s.news.filter(n => members(n).some(k => k.i === s.fam)).sort((a, b) => b.imp - a.imp);
    return status() + pickCard() + `<h3>${L('From the Kita', 'Neues aus der Kita')}</h3>` + list.map(n => newsCard(n)).join('');
  },
  abs() {
    const k = kid(), n = k.name;
    if (k.abs) return `<div class="hero"><h3>${L(`${n} is reported absent`, `${n} ist abgemeldet`)}</h3><p>${REASON()[k.abs.r]} · ${SPAN()[k.abs.d]}</p><p>${L('The Kita knows. You do not need to call.', 'Die Kita weiß Bescheid. Sie müssen nicht anrufen.')}</p>${B('back', L(`${n} is coming after all`, `${n} kommt doch`), 'wide')}</div>`;
    return `<h3>${L(`Report ${n} absent`, `${n} abmelden`)}</h3><div class="card"><h4>${L('For how long?', 'Für wie lange?')}</h4>${seg('pday', SPAN(), s.pa.d)}</div><div class="card"><h4>${L('Why?', 'Warum?')}</h4>${[['sick', 'bed'], ['holiday', 'sun'], ['other', 'dots']].map(([v, ic]) => `<button class="pick " id="b-preason${v}" data-a="preason" data-v="${v}" aria-pressed="${s.pa.r === v}">${I(ic)}<span class="g">${REASON()[v]}</span>${s.pa.r === v ? I('check') : ''}</button>`).join('')}<p class="soft">${L('No medical details needed. Please phone the Kita if the illness is contagious.', 'Keine medizinischen Angaben nötig. Bei ansteckenden Krankheiten rufen Sie bitte an.')}</p></div>${B('away', L(`Report ${n} absent`, `${n} jetzt abmelden`), 'go wide', '', s.pa.r ? '' : 'disabled')}`;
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
const CHAPTERS = () => [[0, L('Overview', 'Übersicht')], [1, L('Educator absent', 'Personalausfall')], [7, L('Child absent', 'Kind abmelden')], [9, L('Announcement', 'Mitteilung')], [10, L('Calendar', 'Kalender')], [11, L('Pick-up', 'Abholung')], [12, 'Chat']];
// Each step: title, explanation, pins. A pin points at one place on the screen and says what happens there.
const TOUR = () => [
  [L('This is where your day starts', 'Hier beginnt Ihr Tag'), L('You see the Kita and the phone of a parent. Imagine that an educator is absent tomorrow.', 'Sie sehen die Kita und das Handy der Eltern. Stellen Sie sich vor: Morgen fällt eine Fachkraft aus.'),
    [['#b-viewsick', L('Click here', 'Klicken Sie hier'), 'down']]],
  [L('Who is absent?', 'Wer fällt aus?'), L('Choose the person. In our example it is Frau Lindner.', 'Wählen Sie die Person aus. In unserem Beispiel ist es Frau Lindner.'),
    [['#b-sick0', L('Click here', 'Klicken Sie hier')]]],
  [L('How many children can come?', 'Wie viele Kinder können kommen?'), L('You decide how many children you can look after safely, not the app.', 'Wie viele Kinder Sie sicher betreuen können, bestimmen Sie und nicht die App.'),
    [['#pane .step', L('Set the number of places here', 'Hier legen Sie die Plätze fest')]]],
  [L('First, the app looks for help', 'Zuerst sucht die App Hilfe'), L('Only parents who offered Tuesdays get a message. All other families are not disturbed.', 'Nur Eltern, die dienstags helfen können, bekommen eine Nachricht. Alle anderen Familien werden nicht gestört.'),
    [['#phone .push', L('The message arrives here, with a sound', 'Hier kommt die Nachricht an, mit Ton')], ['#pane .list', L('You see the answers here', 'Hier sehen Sie die Antworten')]]],
  [L('Then every family gets one question', 'Dann bekommt jede Familie eine Frage'), L('Who really needs a place? The fastest answer does not win.', 'Wer braucht wirklich einen Platz? Es gewinnt nicht, wer am schnellsten antwortet.'),
    [['#b-need1', L('Parents answer with one tap', 'Eltern antworten mit einem Klick')], ['#pane .bar', L('The answers come in here', 'Hier laufen die Antworten ein')]]],
  [L('You get a fair list', 'Sie bekommen eine faire Liste'), L('It follows your agreed rules. The number of places always stays the same.', 'Sie folgt Ihren vereinbarten Regeln. Die Zahl der Plätze bleibt immer gleich.'),
    [['#pane .rank .btn', L('Take a child off: the next one moves up', 'Kind rausnehmen: Das nächste rückt nach')], ['#pane .tag.ok', L('This number stays the same', 'Diese Zahl bleibt gleich')]]],
  [L('Parents understand why', 'Eltern verstehen, warum'), L("Yusuf has no place. His parents get a kind message, not just a “no”.", 'Yusuf hat keinen Platz. Seine Eltern bekommen eine freundliche Nachricht, nicht nur ein Nein.'),
    [['#phone details summary', L('The reason is explained here', 'Hier steht die Begründung'), 'down'], ['#b-urgent', L('For urgent cases', 'Für dringende Fälle')]]],
  [L('A child is sick? Parents report it themselves', 'Ein Kind ist krank? Die Eltern melden es selbst'), L('Try it as Noah’s mother: choose “Sick” on the phone, then the blue button.', 'Probieren Sie es als Noahs Mutter: Wählen Sie auf dem Handy „Krank“ und dann den blauen Knopf.'),
    [[s.pa.r ? '#b-away' : '#b-preasonsick', s.pa.r ? L('Now tap here', 'Jetzt hier tippen') : L('Tap here first', 'Zuerst hier tippen')]]],
  [L('You know at once', 'Sie wissen sofort Bescheid'), L('No phone call, no note.', 'Kein Anruf, kein Zettel.'),
    [['#pane .push', L('You are notified here', 'Hier werden Sie benachrichtigt')], ['#kid1', L('Noah is now “not there”', 'Noah ist jetzt „nicht da“')]]],
  [L('One announcement instead of many emails', 'Eine Mitteilung statt vieler E-Mails'), L('For the summer party, parents choose what they bring.', 'Beim Sommerfest wählen Eltern aus, was sie mitbringen.'),
    [['#phone article h3', L('Parents see the announcement here', 'Hier sehen Eltern die Mitteilung')], ['#pane [data-a=remind]', L('Remind only the others', 'Nur die anderen erinnern')]]],
  [L('One calendar for everyone', 'Ein Kalender für alle'), L('An announcement with a date appears here by itself. Closing days are marked in red.', 'Eine Mitteilung mit Datum steht hier automatisch. Schließtage sind rot markiert.'),
    [['#cd2027-06-10', L('Click on a day to see who is coming', 'Tag anklicken und sehen, wer kommt')], ['#phone .ent', L('Parents see the same dates', 'Eltern sehen dieselben Termine')]]],
  [L('Who picks up the child?', 'Wer holt das Kind ab?'), L('Parents choose it on the phone. You see it here and confirm the pick-up with one click.', 'Eltern wählen es auf dem Handy aus. Sie sehen es hier und bestätigen die Abholung mit einem Klick.'),
    [['#b-pwho1', L('Today, grandmother comes', 'Heute kommt die Oma')], ['#pane [data-a=out]', L('One click when the child leaves', 'Ein Klick, wenn das Kind geht')]]],
  [L('One chat for everything else', 'Ein Chat für alles andere'), L('Every message has a topic, so you see at once what it is about.', 'Jede Nachricht hat ein Thema. So sehen Sie sofort, worum es geht.'),
    [['#pane .bub', L('Messages from parents arrive here', 'Hier kommen Nachrichten von Eltern an')], ['#b-quickok', L('Answer with one click', 'Mit einem Klick antworten'), 'down']]]];

let pinned = null;
// Draws the pointers of a tour step. "fresh" = a new step: scroll there and let the pointers appear one after another.
// Otherwise the existing pointers only move with the page, so a text never appears twice.
function pins(fresh) {
  const layer = $('pins');
  if (s.tour === null) { layer.innerHTML = ''; return; }
  const found = TOUR()[s.tour][2].map(([q, text, side]) => [document.querySelector(q), text, side]).filter(x => x[0]);
  if (fresh && found[0]) {
    const box = found[0][0].closest('.scr'); if (box) box.scrollTop += found[0][0].getBoundingClientRect().top - box.getBoundingClientRect().top - 150;
    // Scroll as little as possible: stay at the very top whenever everything that matters is visible there.
    const free = innerHeight - $('tour').offsetHeight - 14, spots = found.map(([el, , side]) => { const b = el.getBoundingClientRect(), y = b.top + scrollY; return [y, y + Math.min(b.height, 110) + (side === 'down' ? 60 : innerWidth < 700 ? 40 : 0)]; });
    const low = Math.min(...spots.map(x => x[0])) - 66, high = Math.max(...spots.map(x => x[1])), all = high - low <= free;
    scrollTo({ top: Math.max(0, Math.min(all ? low : spots[0][0] - 66, (all ? high : spots[0][1]) - free)), behavior: 'smooth' });
  }
  const show = found.filter(([el]) => { const a = el.getBoundingClientRect(), box = el.closest('.scr')?.getBoundingClientRect(); return !box || (a.bottom >= box.top + 10 && a.top <= box.bottom - 10); });
  const key = show.map(x => x[1]).join('|');
  if (fresh || layer.dataset.key !== key) {
    layer.dataset.key = key; layer.className = fresh ? '' : 'still';
    layer.innerHTML = show.map(([, text], n) => `<i style="animation-delay:${n * 1.3}s"></i><div style="animation-delay:${n * 1.3}s"><b>${n + 1}</b><span>${text}</span></div>`).join('');
  }
  const W = document.documentElement.clientWidth;
  show.forEach(([el, , side], n) => {
    const a = el.getBoundingClientRect(), ring = layer.children[2 * n], tag = layer.children[2 * n + 1];
    Object.assign(ring.style, { left: a.left - 5 + 'px', top: a.top + scrollY - 5 + 'px', width: a.width + 10 + 'px', height: a.height + 10 + 'px' });
    const h = tag.offsetHeight, w = tag.offsetWidth, above = side !== 'down' && a.top + scrollY - h - 12 > 4;
    tag.style.left = Math.max(8, Math.min(W - w - 8, a.left + a.width / 2 - w / 2)) + 'px';
    tag.style.top = (above ? a.top + scrollY - h - 14 : a.bottom + scrollY + 14) + 'px'; tag.className = above ? 'up' : 'down';
    tag.style.setProperty('--x', Math.max(16, Math.min(w - 16, a.left + a.width / 2 - parseFloat(tag.style.left))) + 'px');
  });
}
// Both languages are always visible and the active one is filled, so nobody has to guess what the button does.
const langSwitch = id => [['de', 'Deutsch'], ['en', 'English']].map(([v, t]) => `<button id="b-lang${id}${v}" data-a="lang" data-v="${v}" lang="${v}" aria-pressed="${lang === v}">${t}</button>`).join('');
const welcome = () => `<div class="veil"><div class="hello" role="dialog" aria-modal="true" aria-labelledby="hi"><div class="row sp"><h2 id="hi">${L('Welcome!', 'Willkommen!')}</h2><div class="lang" role="group" aria-label="Sprache / Language">${langSwitch('hi')}</div></div><p>${L('This demo shows one day at the Kita from both sides. You see three things:', 'Diese Demo zeigt einen Kita-Tag von beiden Seiten. Sie sehen drei Bereiche:')}</p><ol>
  <li><span class="pic">${face(s.kids[3])}${face(s.kids[2])}</span><div><h3>${L('The children', 'Die Kinder')}</h3><p>${L('Who comes tomorrow, and who does not.', 'Wer morgen kommt und wer nicht.')}</p></div></li>
  <li><span class="pic">${LOGO}</span><div><h3>${L('The Kita', 'Die Kita')}</h3><p>${L('This is where you plan and inform families.', 'Hier planen Sie und informieren die Familien.')}</p></div></li>
  <li><span class="pic"><svg viewBox="0 0 60 60" aria-hidden="true"><rect x="17" y="6" width="26" height="48" rx="6" fill="#1b2747"/><rect x="20" y="10" width="20" height="38" rx="2" fill="#e9efff"/><path d="M23 16h14v7H23z" fill="#1f4fd1"/></svg></span><div><h3>${L('The parents’ phone', 'Das Handy der Eltern')}</h3><p>${L('Messages arrive here, with a sound.', 'Hier kommen die Nachrichten an, mit Ton.')}</p></div></li></ol>
  <div class="row">${B('tour', L('Start the tour (3 minutes)', 'Tour starten (3 Minuten)'), 'go')}${B('free', L('Try it myself', 'Selbst ausprobieren'))}</div></div></div>`;

function tourTo(i) {
  s = fresh(); run++; s.tour = i;
  if (i === 1) { s.view = 'sick';
  } else if (i > 1 && i < 7) {
    s.view = 'sick'; act.sick(0);
    if (i >= 3) act.askhelp();
    if (i >= 4) { act.nohelp(); if (i > 4) fillNeeds(); }
    if (i >= 5) act.makelist();
    if (i === 6) { s.fam = 6; act.sendlist(); s.fam = 6; }
    if (i !== 3 && i !== 4) s.push = null;
  } else if (i === 7 || i === 8) {
    s.view = 'abs'; s.pv = 'abs';
    if (i === 8) { s.pa.r = 'sick'; act.away(); }
  } else if (i === 9) {
    s.view = 'news'; const n = addNews({ ...TEMPLATES.party, group: 'all', imp: false }); n.ans = { 2: '0', 3: '1', 5: '0', 9: '2', 11: 'no' }; n.seen = [2, 3, 5, 9, 11, 0]; s.nv = n.id; push('New announcement', 'Neue Mitteilung');
  } else if (i === 10) { s.view = 'cal'; s.pv = 'cal'; addNews({ ...TEMPLATES.party, group: 'all', imp: false }); s.cd = '2027-06-10';
  } else if (i === 11) { s.view = 'pick'; s.pv = 'pick'; s.fam = 3;
  } else if (i > 11) { s.view = 'chat'; s.pv = 'chat'; s.fam = 5; }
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
const blank = () => ({ type: 'info', t: '', x: '', day: '', time: '', until: '', items: [], group: 'all', imp: false });
const told = () => { s.fam = s.open; s.to = 'kita'; s.pv = 'chat'; push('New message from the Kita', 'Neue Nachricht von der Kita', 'chat'); };
const shift = (queue, name, text) => { if (queue === s.queue) return; s.undo = s.queue; s.queue = queue; s.moved = name; s.toast = text; };

// Template texts exist in both languages. This finds the pair again, so an announcement changes language too.
const both = x => Object.values(TEMPLATES).flatMap(t => [t.t, t.x, t.until, ...t.items.map(i => i[0])]).find(p => p && p.includes(x)) ?? [x, x];
function setLang(l) {
  lang = l; const d = s.draft; if (!d) return;
  ['t', 'x', 'until'].forEach(f => { d[f] = P(both(d[f])); }); d.items.forEach(it => { it[0] = P(both(it[0])); });
}

/* ---------- actions ---------- */
const act = {
  free() { s.hello = false; }, chap(v) { tourTo(+v); },
  tour() { tourTo(0); }, tnext() { if (s.tour < TOUR().length - 1) tourTo(s.tour + 1); else act.tend(); }, tback() { tourTo(s.tour - 1); }, tend() { act.reset(); scrollTo({ top: 0, behavior: 'instant' }); },
  lang(v) { setLang(v); try { history.replaceState(null, '', '#' + lang); } catch { /* some previews do not allow changing the address */ } }, snd() { sound = !sound; if (sound) ding(); }, reset() { s = fresh(); run++; },
  view(v) { if (s.tour === 0 && v === 'sick') return tourTo(1); s.view = v; s.tour = null; if (v === 'cal') { s.cd = null; s.cm = 5; s.pv = 'cal'; } if (v === 'pick') s.pv = 'pick'; if (v === 'news') s.nv = 'list'; if (v === 'chat') { s.fam = s.open; s.pv = 'chat'; s.to = 'kita'; } },
  goto(v) { const [p, x] = v.split(':'); if (p === 'chat') s.open = +x; act.view(p); if (p === 'news') s.nv = +x; },
  kgo(v) { act.view(v); }, pgo(v) { s.pv = v; },

  // sick day
  sick(i) { if (s.tour === 1) return tourTo(2); s.sick = +i; s.step = 1; },
  less() { s.places = Math.max(1, s.places - 1); }, more() { s.places = Math.min(here().length, s.places + 1); }, when(v) { s.when = v; },
  askhelp() {
    s.step = 3; const a = helpers(); a.forEach(k => { k.vol = null; });
    if (a.length) { if (!kid().days.includes(2)) s.fam = a[0].i; s.pv = 'home'; push('Can you help tomorrow?', 'Können Sie morgen helfen?', 'home', true); }
  },
  vol(v) { const k = kid(); k.vol = v === '1'; if (k.vol) tell(`${k.name}'s parents can help tomorrow`, `Die Eltern von ${k.name} können morgen helfen`, 'sick'); else tell(`${k.name}'s parents cannot help this time`, `Die Eltern von ${k.name} können diesmal nicht helfen`, 'sick'); },
  allcome() { s.outcome = 'all'; s.step = 6; s.queue = null; s.pv = 'home'; push('News about tomorrow', 'Neuigkeiten zu morgen'); },
  nohelp() {
    if (s.when === 'am') return act.makelist();
    s.step = 4; s.fam = kid().abs ? 1 : s.fam; s.pv = 'home'; here().forEach(k => { k.need = null; });
    if (s.kids[1].abs === null && s.tour === null) s.fam = 1;
    push('Does your child need a place tomorrow?', 'Braucht Ihr Kind morgen einen Platz?', 'home', true);
    const me = s.fam; stream(here().filter(k => k.i !== me && k.preset !== null).map(k => () => { if (s.step !== 4) return false; if (k.need === null) k.need = k.preset; }), s.tour === null ? 450 : 1000);
  },
  need(v) { const k = kid(); k.need = v === '1'; if (k.need) tell(`${k.name} needs a place`, `${k.name} braucht einen Platz`, 'sick'); else tell(`${k.name} can stay home`, `${k.name} kann zu Hause bleiben`, 'sick'); },
  makelist() { if (s.when === 'eve') here().forEach(k => { if (k.need === null && k.preset === false) k.need = false; }); run++; s.queue = s.base = R.rank(asking(), s.rules); s.step = 5; s.toast = s.undo = s.moved = null; s.push = null; },
  off(n) { const up = wait()[0]; if (up) shift(R.takeOff(s.queue, s.places, n), up.name, [`${n} is off the list. ${up.name} moves up.`, `${n} ist raus. ${up.name} rückt nach.`]); },
  in(n) { const before = come(), q = R.bringIn(s.queue, s.places, n), out = before.find(k => !R.coming(q, s.places).includes(k)); if (out) shift(q, n, [`${n} gets a place. ${out.name} moves to the waiting list.`, `${n} bekommt einen Platz. ${out.name} rückt auf die Warteliste.`]); },
  undo() { if (s.undo) { s.queue = s.undo; s.undo = s.toast = s.moved = null; } }, orig() { s.queue = s.base; s.undo = s.toast = s.moved = null; },
  sback() { run++; s.push = s.kpush = null; s.step = { 1: 0, 3: 1, 4: 3, 5: s.when === 'am' ? 3 : 4 }[s.step] ?? 0; s.queue = s.base = s.toast = null; if (s.step === 0) s.sick = null; if (s.step === 4) push('Does your child need a place tomorrow?', 'Braucht Ihr Kind morgen einen Platz?', 'home', true); },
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
    if (s.tour === 7) s.tour = 8;
    tell(`${k.name} is away tomorrow: ${e}`, `${k.name} fehlt morgen: ${d}`, 'abs');
  },
  back() { const k = kid(); k.abs = null; k.need = null; if (s.queue && !isDone()) { s.queue = s.base = R.rank(asking(), s.rules); s.undo = s.toast = null; } else if (s.queue) s.queue = [...s.queue, k]; tell(`${k.name} is coming after all`, `${k.name} kommt doch`, 'abs'); },

  // pick-up
  out(i) { const k = s.kids[+i]; k.out = '15:15'; s.fam = k.i; s.pv = 'pick'; push('News about pick-up', 'Neues zur Abholung', 'pick'); }, undoout(i) { s.kids[+i].out = null; },
  pwho(i) { s.pk = { ...choice(), who: +i }; }, pat(t) { s.pk = { ...choice(), at: t }; },
  psave() { const k = kid(), c = choice(); if (k.out) return; k.who = c.who; k.at = c.at; k.chg = true; s.pk = null; const x = k.ppl[k.who]; tell(esc(`Pick-up for ${k.name}: ${x[0]}, ${k.at}`), esc(`Abholung ${k.name}: ${x[1]}, ${k.at} Uhr`), 'pick'); },
  padd() { const x = s.person.trim(); if (!x) return; kid().ppl.push([x, x]); s.person = ''; },
  pdel(i) { const k = kid(); if (+i === k.who) return; k.ppl.splice(+i, 1); if (k.who > +i) k.who--; s.pk = null; },

  // calendar
  cday(d) { s.cd = s.cd === d ? null : d; }, call() { s.cd = null; }, cprev() { s.cm--; s.cd = null; }, cnext() { s.cm++; s.cd = null; },
  newdate() { act.view('news'); act.new(); s.draft.type = 'event'; if (s.cd) s.draft.day = s.cd; },

  // announcements
  new() { s.nv = 'new'; s.draft = blank(); s.pv = 'home'; }, newslist() { s.nv = 'list'; s.draft = null; s.tour = null; }, opennews(v) { s.nv = +v; },
  tpl(v) { const t = TEMPLATES[v]; s.draft = { ...blank(), type: t.type, t: P(t.t), x: P(t.x), day: t.day, time: t.time, until: P(t.until), items: t.items.map(i => [P(i[0]), i[1]]), group: s.draft.group, imp: !!t.imp }; },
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
  const top = set('phone', pushCard(s.push, 'pgo', 'Kita · ' + L('now', 'jetzt')) + `<div class="ph">${avatar(k)}<div class="tight" style="gap:0"><h3>${k.name}</h3><span class="soft">${GROUP()[k.group]}</span></div></div><div class="scr">${SCREENS[s.pv]()}</div><nav class="tabs" aria-label="${L('Parents', 'Eltern')}">${tab('home', 'home', L('Home', 'Start'), o)}${tab('abs', 'off', L('Absence', 'Abwesenheit'))}${tab('cal', 'cal', L('Calendar', 'Kalender'))}${tab('chat', 'chat', 'Chat', m)}${tab('me', 'me', L('Profile', 'Profil'))}</nav>`);
  if (key === lastScreen && top) $('phone').querySelector('.scr').scrollTop = top; lastScreen = key;
}
// Why a child is not at the Kita: [word, style]
function away(k) {
  if (k.abs) return [REASON()[k.abs.r] === REASON().other ? L('away', 'abgemeldet') : REASON()[k.abs.r].toLowerCase().replace('urlaub', 'Urlaub'), k.abs.r === 'sick' ? 'no' : ''];
  if (wait().some(x => x.name === k.name)) return [L('waiting', 'wartet'), 'warn'];
  return [L('at home', 'zu Hause'), ''];
}
function drawHouses(A) {
  const old = {}; document.querySelectorAll('.kid').forEach(e => { old[e.id] = e.getBoundingClientRect(); });
  const one = (k, out) => { const w = out && away(k); return `<li class="kid" id="kid${k.i}">${face(k)}<b>${k.name}</b>${out ? `<small class="${w[1]}">${w[0]}</small>` : ''}</li>`; };
  const inn = s.kids.filter(k => A.has(k.name)), out = s.kids.filter(k => !A.has(k.name));
  $('houses').innerHTML = `<section class="house kita"><h2><span>${L('At the Kita tomorrow', 'Morgen in der Kita')}</span><b>${inn.length}</b></h2><ul>${inn.map(k => one(k)).join('')}</ul></section><section class="house home"><h2><span>${L('Not there', 'Nicht da')}</span><b>${out.length}</b></h2><ul>${out.map(k => one(k, true)).join('')}</ul></section>`;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.querySelectorAll('.kid').forEach(e => { const a = old[e.id], b = e.getBoundingClientRect(); if (a && Math.hypot(a.left - b.left, a.top - b.top) > 3) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,1.2,.4,1)' }); });
}
function draw() {
  document.documentElement.lang = lang;
  const A = new Set(attending().map(k => k.name)), T = TOUR();
  $('title').textContent = L('One app for the whole Kita day', 'Eine App für den ganzen Kita-Tag');
  $('count').textContent = s.step === 5 || isDone() ? L(`${A.size} children come tomorrow`, `Morgen kommen ${A.size} Kinder`) : s.step === 4 ? L(`${A.size} children may need a place, ${s.places} are available`, `${A.size} Kinder brauchen vielleicht einen Platz, ${s.places} sind frei`) : L(`${A.size} children expected tomorrow`, `Morgen werden ${A.size} Kinder erwartet`);
  $('tourbtn').textContent = L('Start tour', 'Tour starten'); $('tourbtn').hidden = s.tour !== null;
  $('snd').textContent = sound ? L('Sound on', 'Ton an') : L('Sound off', 'Ton aus'); $('lang').innerHTML = langSwitch(''); $('reset').textContent = L('Start again', 'Neu starten');
  $('kcap').textContent = L('What the Kita sees', 'Das sieht die Kita'); $('pcap').textContent = L('Phone of the parents of', 'Handy der Eltern von');
  $('foot').textContent = L('Demo. All families, names and answers are invented. Nothing is sent or saved.', 'Demo. Alle Familien, Namen und Antworten sind erfunden. Es wird nichts verschickt oder gespeichert.');
  drawHouses(A);
  $('fam').innerHTML = s.kids.map(k => `<option value="${k.i}" ${k.i === s.fam ? 'selected' : ''}>${k.name}</option>`).join('');
  const ch = CHAPTERS(), now = s.tour === null ? -1 : ch.filter(c => c[0] <= s.tour).length - 1, from = ch[now]?.[0], to = ch[now + 1]?.[0] ?? T.length;
  set('tour', s.tour === null ? '' : `<div class="tour"><div class="chs" role="group" aria-label="${L('Chapters', 'Kapitel')}">${ch.map((c, n) => `<button id="b-chap${c[0]}" data-a="chap" data-v="${c[0]}" class="${n < now ? 'done' : ''}" ${n === now ? 'aria-current="step"' : ''}>${n < now ? I('check') : `<b>${n + 1}</b>`}<span>${c[1]}</span></button>`).join('')}</div><div class="say"><h2>${T[s.tour][0]}</h2><p>${T[s.tour][1]}</p></div><div class="go4"><span class="cnt">${L(`${s.tour + 1} of ${T.length}`, `${s.tour + 1} von ${T.length}`)}</span>${s.tour ? B('tback', I('back'), 'ic', '', `aria-label="${L('Back', 'Zurück')}"`) : ''}${B('tnext', s.tour < T.length - 1 ? L('Next', 'Weiter') : L('Done', 'Fertig'), 'go sm')}${B('tend', I('x'), 'ic', '', `aria-label="${L('End tour', 'Tour beenden')}"`)}</div></div>`);
  document.body.classList.toggle('touring', s.tour !== null); $('hello').innerHTML = s.hello ? welcome() : ''; document.querySelectorAll('header,main,footer').forEach(e => { e.inert = s.hello; });
  const u = threads().filter(unread).length, nav = [['today', 'home', L('Overview', 'Übersicht')], ['sick', 'sick', L('Educator absent', 'Personalausfall')], ['abs', 'off', L('Absences', 'Abwesenheiten')], ['pick', 'door', L('Pick-up', 'Abholung')], ['cal', 'cal', L('Calendar', 'Kalender')], ['news', 'news', L('Announcements', 'Mitteilungen')], ['chat', 'chat', 'Chat', u], ['rules', 'rules', L('Emergency plan', 'Notfallplan')]];
  set('nav', nav.map(([v, ic, t, n]) => `<button id="b-nav${v}" data-a="view" data-v="${v}" ${s.view === v ? 'aria-current="page"' : ''}>${I(ic)}${t}${n ? `<span class="n">${n}</span>` : ''}</button>`).join(''));
  set('pane', pushCard(s.kpush, 'kgo', L('New from parents', 'Neu von den Eltern')) + PAGES[s.view]());
  drawPhone();
  const step = s.tour + '|' + (s.tour === 7 ? s.pa.r : ''); pins(step !== pinned); pinned = step; clearTimeout(settle); settle = setTimeout(() => pins(false), 960);
}
// Some phones translate pages by themselves, word by word, and the result is wrong. The page asks browsers not to.
// If one does it anyway, the probe text changes, and the app shows its own English.
new MutationObserver(() => { if (lang === 'de' && /morning/i.test($('probe').textContent)) { setLang('en'); draw(); } }).observe($('probe'), { childList: true, characterData: true, subtree: true });
let settle = 0;
addEventListener('hashchange', () => { if (['#de', '#en'].includes(location.hash)) { setLang(location.hash.slice(1)); draw(); } });
addEventListener('resize', () => pins(false)); document.addEventListener('scroll', e => { if (e.target.classList?.contains('scr')) pins(false); }, true);

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a; if (!['lang', 'snd'].includes(a)) s.push = s.kpush = null;
  const before = [s.push, s.kpush]; act[a](b.dataset.v);
  if ((s.push && s.push !== before[0]) || (s.kpush && s.kpush !== before[1])) ding(!!s.push?.ask && s.push !== before[0]);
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
