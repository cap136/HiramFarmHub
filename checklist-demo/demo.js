/* Support checklist DEMO. Every farmer, staff name and support here is made up.
   Changes stay in this browser only. There is no sheet and no server behind it. */
(function () {
  var KEY = 'support-checklist-demo-v1';
  var EVERY = ['Daily', 'Weekly', 'Every 2 weeks', 'Monthly', 'Quarterly'], DAYS = [1, 7, 14, 30, 91];
  var STAFF = [{ name: 'Lead Example', role: 'Lead', pin: '1111', canAssign: true },
    { name: 'Staff One', role: 'Direct Support', pin: '2222' }, { name: 'Staff Two', role: 'Direct Support', pin: '3333' }];
  var DB, me = null;
  function ago(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.getTime(); }
  function fresh() {
    var id = 0, it = function (farmer, support, detail, a, days, by, note, every, reassign) {
      return { id: 'D' + (++id), farmer: farmer, support: support, detail: detail, inPlace: !!a && a[0], upToDate: !!a && a[1], usable: !!a && a[2],
        last: a ? ago(days) : 0, by: by || '', note: note || '', every: every || 'Weekly', reassign: reassign || '', on: true };
    }, y = [true, true, true];
    return { farmers: [{ name: 'Sunflower', primary: 'Staff One', backup: 'Staff Two' }, { name: 'Maple', primary: 'Staff One', backup: '' },
      { name: 'Clover', primary: 'Staff Two', backup: 'Staff One' }, { name: 'Robin', primary: 'Staff Two', backup: '' }, { name: 'Willow', primary: '', backup: '' }],
    items: [
      it('Sunflower', 'Picture schedule', 'Sample picture schedule by the door', y, 2, 'Staff One'),
      it('Sunflower', 'Timer', 'Sample visual timer, charged'),
      it('Maple', 'Task cards', 'Sample task cards on a ring', [true, false, true], 1, 'Staff One', 'Reprint two faded cards'),
      it('Maple', 'Choice board', 'Sample board with two choices', y, 12, 'Staff One'),
      it('Clover', 'Written checklist', 'Sample morning checklist', y, 3, 'Staff Two', '', 'Monthly'),
      it('Clover', 'Work tools', 'Sample labeled tool bin', null, 0, '', '', 'Monthly', 'Staff One'),
      it('Robin', 'Picture schedule', 'Sample weekly calendar'),
      it('Willow', 'Quiet space card', 'Sample card for asking for a break')] };
  }
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!DB || !DB.items) DB = fresh();
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} sheet(); }
  function day(t) { var d = new Date(t); return ('0' + (d.getMonth() + 1)).slice(-2) + '/' + ('0' + d.getDate()).slice(-2) + '/' + d.getFullYear(); }
  function farmer(n) { return DB.farmers.filter(function (f) { return f.name === n; })[0]; }
  function view(x) {
    var f = farmer(x.farmer), due = 0;
    if (x.last) { due = new Date(x.last); due.setHours(0, 0, 0, 0); due.setDate(due.getDate() + DAYS[EVERY.indexOf(x.every)]); }
    var o = JSON.parse(JSON.stringify(x));
    o.assigned = x.reassign || f.primary; o.backup = f.backup; o.last = x.last ? day(x.last) : ''; o.due = due ? day(due) : '';
    o.status = !x.on ? 'Off' : !x.last ? 'Not checked yet' : !(x.inPlace && x.upToDate && x.usable) ? 'Needs work' : due <= new Date() ? 'Due for a check' : 'Ready';
    return o;
  }
  function state() {
    if (!me) throw new Error('SIGNED_OUT');
    var all = DB.items.map(view), out = { me: { name: me.name, role: me.role, canAssign: !!me.canAssign }, every: EVERY,
      items: me.canAssign ? all : all.filter(function (x) { return x.on && (x.assigned === me.name || x.backup === me.name); }) };
    if (me.canAssign) { out.staff = STAFF.map(function (s) { return s.name; }); out.farmers = JSON.parse(JSON.stringify(DB.farmers)); }
    return out;
  }
  function item(id) { return DB.items.filter(function (x) { return x.id === id; })[0]; }
  var API = {
    signIn: function (pin) {
      me = STAFF.filter(function (s) { return s.pin === String(pin).trim(); })[0] || null;
      return me ? { ok: true, token: 'demo', state: state() } : { ok: false, why: 'That PIN was not accepted. Use one of the demo PINs below.' };
    },
    signOut: function () { return true; },
    saveCheck: function (t, id, a, note) {
      var x = item(id), good = a.inPlace && a.upToDate && a.usable;
      x.inPlace = a.inPlace; x.upToDate = a.upToDate; x.usable = a.usable; x.last = Date.now(); x.by = me.name; x.note = good ? '' : String(note || '').trim();
      keep(); return state();
    },
    saveFarmer: function (t, f, which, name) { farmer(f)[which] = name; keep(); return state(); },
    saveItem: function (t, id, field, v) { item(id)[field] = v; keep(); return state(); }
  };
  window.google = { script: { get run() {
    var ok = function () {}, no = function () {}, p = new Proxy({}, { get: function (_, k) {
      if (k === 'withSuccessHandler') return function (f) { ok = f; return p; };
      if (k === 'withFailureHandler') return function (f) { no = f; return p; };
      return function () { var a = arguments; setTimeout(function () { var r; try { r = API[k].apply(null, a); } catch (e) { no(e); return; } ok(r); }, 150); };
    } });
    return p;
  } } };

  /* ---------- the bar at the top, and the admin's sheet ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function el(t, txt, cls) { var e = document.createElement(t); if (txt !== undefined) e.textContent = txt; if (cls) e.className = cls; return e; }
  function sheet() {
    var b = $('dRows'); if (!b) return; b.textContent = '';
    DB.items.map(view).forEach(function (x) {
      var r = el('tr'); r.appendChild(el('td', x.farmer)); r.appendChild(el('td', x.support)); r.appendChild(el('td', x.detail));
      [x.inPlace, x.upToDate, x.usable].forEach(function (v) { r.appendChild(el('td', v ? 'Yes' : x.last ? 'No' : '', 'c')); });
      var s = el('td'); s.appendChild(el('span', x.status, 'st ' + ({ Ready: 'ready', 'Needs work': 'work', 'Due for a check': 'due' }[x.status] || ''))); r.appendChild(s);
      [x.assigned || 'Nobody yet', x.every, x.last, x.by, x.note].forEach(function (v) { r.appendChild(el('td', v)); });
      b.appendChild(r);
    });
  }
  function mark(k) { [].forEach.call(document.querySelectorAll('#dBar [data-k]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); }
  function off() { if (!$('app').hidden) $('out').click(); }
  function go(k) {
    off(); mark(k); $('dSheet').hidden = k !== 'sheet'; $('login').hidden = k !== 'pin';
    if (k === 'sheet') { sheet(); return; }
    if (k === 'pin') return;
    $('pin').value = k; $('login').requestSubmit();
  }
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('#dBar [data-k]'), function (b) { b.addEventListener('click', function () { go(b.dataset.k); }); });
    $('dReset').addEventListener('click', function () { DB = fresh(); keep(); go('pin'); });
    $('login').addEventListener('submit', function () { var k = $('pin').value; setTimeout(function () { if (!$('app').hidden) mark(k); }, 300); });
    $('out').addEventListener('click', function () { $('dSheet').hidden = true; mark('pin'); });
  });
})();
