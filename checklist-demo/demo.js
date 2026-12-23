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
  // "View by" groups the rows. The dropdowns narrow them. Both work together.
  var NOBODY = 'Nobody yet', ORDER = ['Needs work', 'Due for a check', 'Not checked yet', 'Ready', 'Off'];
  var by = '', only = { farmer: '', staff: '', status: '', support: '' };
  var FIELDS = [['farmer', 'Farmer', 'All farmers'], ['staff', 'Assigned to', 'All staff'], ['status', 'Status', 'Any status'], ['support', 'Support', 'All supports']];
  function val(x, k) { return k === 'staff' ? x.assigned || NOBODY : x[k]; }
  function choices(k, all) {
    var list = k === 'farmer' ? DB.farmers.map(function (f) { return f.name; }) : k === 'staff' ? STAFF.map(function (s) { return s.name; }).concat(NOBODY) : k === 'status' ? ORDER.slice(0, 4) : [];
    all.forEach(function (x) { if (list.indexOf(val(x, k)) < 0) list.push(val(x, k)); });
    return k === 'support' ? list.sort() : list;
  }
  function row(x) {
    var r = el('tr'); r.appendChild(el('td', x.farmer)); r.appendChild(el('td', x.support)); r.appendChild(el('td', x.detail));
    [x.inPlace, x.upToDate, x.usable].forEach(function (v) { r.appendChild(el('td', v ? 'Yes' : x.last ? 'No' : '', 'c')); });
    var s = el('td'); s.appendChild(el('span', x.status, 'st ' + ({ Ready: 'ready', 'Needs work': 'work', 'Due for a check': 'due' }[x.status] || ''))); r.appendChild(s);
    [x.assigned || NOBODY, x.every, x.last, x.by, x.note].forEach(function (v) { r.appendChild(el('td', v)); });
    return r;
  }
  function wide(b, text, small, cls) {
    var r = el('tr', undefined, cls), c = el(cls ? 'th' : 'td'), s = el('span', text); c.colSpan = 12;
    if (cls) c.scope = 'rowgroup';
    if (small) s.appendChild(el('small', small)); c.appendChild(s); r.appendChild(c); b.appendChild(r);
  }
  function sheet() {
    var b = $('dRows'); if (!b) return; b.textContent = '';
    var all = DB.items.map(view), used = false;
    FIELDS.forEach(function (f) {
      var s = $('dF_' + f[0]); s.textContent = '';
      [''].concat(choices(f[0], all)).forEach(function (v) { var o = el('option', v || f[2]); o.value = v; s.appendChild(o); });
      s.value = only[f[0]]; s.className = only[f[0]] ? 'used' : ''; if (only[f[0]]) used = true;
    });
    [].forEach.call(document.querySelectorAll('#dBy button'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.by === by)); });
    var list = all.filter(function (x) { return FIELDS.every(function (f) { return !only[f[0]] || val(x, f[0]) === only[f[0]]; }); });
    $('dCount').textContent = used ? 'Showing ' + list.length + ' of ' + all.length + ' supports' : all.length + ' supports';
    $('dClear').hidden = !used;
    if (!list.length) { wide(b, 'Nothing matches these filters.'); return; }
    if (!by) { list.forEach(function (x) { b.appendChild(row(x)); }); return; }
    choices(by, all).forEach(function (name) {
      var g = list.filter(function (x) { return val(x, by) === name; }); if (!g.length) return;
      var ready = g.filter(function (x) { return x.status === 'Ready'; }).length;
      wide(b, name, by === 'status' ? g.length + (g.length === 1 ? ' support' : ' supports') : ready + ' of ' + g.length + ' ready', 'group');
      g.forEach(function (x) { b.appendChild(row(x)); });
    });
  }
  function clear() { Object.keys(only).forEach(function (k) { only[k] = ''; }); }
  function mark(k) { [].forEach.call(document.querySelectorAll('#dBar [data-k]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); }
  function off() { if (!$('app').hidden) $('out').click(); }
  function go(k) {
    off(); mark(k); $('dSheet').hidden = k !== 'sheet'; $('login').hidden = k !== 'pin';
    if (k === 'sheet') { sheet(); return; }
    if (k === 'pin') return;
    $('pin').value = k; $('login').requestSubmit();
  }
  document.addEventListener('DOMContentLoaded', function () {
    FIELDS.forEach(function (f) {
      var l = el('label', f[1]), s = el('select'); s.id = 'dF_' + f[0]; l.appendChild(s); $('dFilters').appendChild(l);
      s.addEventListener('change', function () { only[f[0]] = s.value; sheet(); });
    });
    [].forEach.call(document.querySelectorAll('#dBy button'), function (b) { b.addEventListener('click', function () { by = b.dataset.by; sheet(); }); });
    $('dClear').addEventListener('click', function () { clear(); sheet(); $('dF_farmer').focus(); });
    [].forEach.call(document.querySelectorAll('#dBar [data-k]'), function (b) { b.addEventListener('click', function () { go(b.dataset.k); }); });
    $('dReset').addEventListener('click', function () { DB = fresh(); by = ''; clear(); keep(); go('pin'); });
    $('login').addEventListener('submit', function () { var k = $('pin').value; setTimeout(function () { if (!$('app').hidden) mark(k); }, 300); });
    $('out').addEventListener('click', function () { $('dSheet').hidden = true; mark('pin'); });
  });
})();
