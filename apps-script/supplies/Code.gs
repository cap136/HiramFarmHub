/**
 * Hiram Farm Supplies: Apps Script backend (v1.2, 2026-12-30: lead hubs)
 * One Google Sheet for the farm: what each area has, requests for new items, and trades between areas.
 * The Supplies and Task analysis tabs on the Hiram Farm Hub talk to this one script (saved task analyses are on the Routines tab).
 *
 * The lead hubs (#hubs and #roles on the site) use it too: see the last section of this file.
 *
 * SETUP
 * 1. SHEET_ID below is the "Hiram Farm Supplies" sheet. Run setup() once and approve the permissions.
 *    It makes any missing tabs and two codes in the Settings tab: staffCode (share with farm staff) and adminCode (yours).
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the link that ends in /exec.
 * 3. Put that link in data/supplies.js in the site's GitHub repo.
 * Nothing can be read or changed without a code. Keep farmers' names and private information out of this sheet.
 *
 * UPDATING: paste this whole file over Code.gs, then Deploy > Manage deployments > pencil > New version > Deploy.
 */
const SHEET_ID = '1ZzJC04JltXxBX-oHNBvtrXc_VWIaSAJRpTFhxrsD7Uo';
function book_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActive(); }

const TABS = {
  Settings: ['Key', 'Value'],
  Sites: ['Name', 'Type', 'District', 'Active'],
  Items: ['Id', 'Item', 'Category', 'Site', 'Qty', 'Unit', 'Low', 'Condition', 'Spot', 'Share', 'Notes', 'PhotoId', 'Updated', 'By'],
  Requests: ['Id', 'Item', 'Qty', 'Site', 'Kind', 'Need', 'Urgent', 'Why', 'FromItem', 'FromSite', 'Status', 'Note', 'By', 'Ts', 'Updated'],
  Trades: ['Id', 'Kind', 'Item', 'Qty', 'Site', 'Want', 'Notes', 'ItemId', 'Status', 'ToSite', 'By', 'Ts', 'Updated'],
  Replies: ['Id', 'Ref', 'Text', 'Site', 'By', 'Ts'],
  Log: ['When', 'Site', 'By', 'What'],
  Routines: ['Id', 'Kind', 'Title', 'Area', 'By', 'Updated', 'Removed', 'Data', 'Data2', 'Data3', 'Data4', 'Data5'],
  Leads: ['Id', 'Title', 'Person', 'Areas', 'Controls', 'Salt', 'PinHash', 'MustChange', 'Status', 'Epoch', 'LastSeen'],
  'Hub pages': ['Key', 'By', 'Updated', 'Data'],
  'Hub changes': ['Id', 'Ts', 'LeadId', 'Who', 'File', 'Part', 'Status', 'Before', 'After', 'Decided', 'Note'],
  'Hub posts': ['Id', 'Hub', 'Kind', 'Text', 'Who', 'Due', 'Repeat', 'Done', 'DoneBy', 'By', 'Ts', 'Updated']
};
const COND = ['New', 'Good', 'Worn', 'Needs repair'];
const SHARE = ['Keep', 'Can lend', 'Up for trade', 'Free to another area'];
const RSTAT = ['Waiting', 'Approved', 'Ordered', 'On the way', 'Got it', 'Not now'];
const COUNTY = 'Farm storage';

function setup() {
  const ss = book_();
  Object.keys(TABS).filter(function (name) { return HTABS.indexOf(name) < 0; }).forEach(function (name) {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) sh.appendRow(TABS[name]);
    sh.getRange(1, 1, 1, TABS[name].length).setFontWeight('bold').setBackground('#2e6b3a').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  });
  /* plain text, so an item named 3-4 or a date stays the way it was typed */
  [['Items', 'B2:D'], ['Items', 'F2:F'], ['Items', 'H2:L'], ['Requests', 'B2:B'], ['Requests', 'F2:F'], ['Trades', 'C2:C'], ['Settings', 'B2:B'], ['Sites', 'A2:C']].forEach(function (x) { ss.getSheetByName(x[0]).getRange(x[1]).setNumberFormat('@'); });
  const list = function (tab, a1, vals) { ss.getSheetByName(tab).getRange(a1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(vals, true).setAllowInvalid(true).build()); };
  list('Items', 'H2:H', COND); list('Items', 'J2:J', SHARE); list('Requests', 'K2:K', RSTAT);
  const s = settings_();
  if (!s.staffCode) setSetting_('staffCode', 'farm-' + code_(5));
  if (!s.adminCode) setSetting_('adminCode', 'admin-' + code_(10));
  if (s.notifyEmail === undefined) setSetting_('notifyEmail', '');
  if (!table_('Sites').some(function (x) { return x.Name === COUNTY; })) append_('Sites', { Name: COUNTY, Type: 'Storage', District: 'Farm', Active: true });
  ['Animal Care', 'Garden', 'Crafts', 'Retail', 'Home Base'].forEach(function (n) { if (!table_('Sites').some(function (x) { return x.Name === n; })) append_('Sites', { Name: n, Type: 'Area', District: 'Farm areas', Active: true }); });
  Logger.log('Ready. The staff code and your admin code are in the Settings tab.');
}

function doGet() { return json_({ ok: true, msg: 'Hiram Farm Supplies is running.' }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const b = JSON.parse((e.postData && e.postData.contents) || '{}');
    /* what every visitor's page asks for: changes that are live. No waiting in line. */
    if (b.action === 'hubPub') return json_(hubPub_());
    lock.waitLock(20000);
    if (b.action === 'hubLogin') return json_(hubLogin_(b));
    /* the sign-in page needs the location names before anyone has typed a code */
    if (b.action === 'hello') return json_({ ok: true, sites: table_('Sites').filter(function (x) { return x.Active === '' || isTrue_(x.Active); }).map(function (x) { return [String(x.Name), String(x.District || 'Other')]; }) });
    const me = who_(b);
    /* the Task analysis tab only needs its own list, not the supplies */
    if (HUB[b.action]) return json_(Object.assign({ ok: true }, HUB[b.action](me, b)));
    if (me.mustChange) fail_('Pick your own PIN first.', true);
    if (me.lead) need_(b.action === 'taskLoad' || me.can.indexOf(b.action === 'taskSave' && ((b.task || {}).data || {}).kind !== 'land' ? 'pages' : 'supplies') >= 0 || (b.action === 'taskRemove' && me.can.indexOf('pages') >= 0), 'This is turned off for your hub. Ask the hub owner.');
    if (TASKS[b.action]) return json_(Object.assign({ ok: true, me: me }, TASKS[b.action](me, b)));
    const fn = ACT[b.action];
    if (!fn) throw new Error('Unknown action');
    const extra = fn(me, b) || {};
    return json_(Object.assign(load_(me), extra));
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err), signin: !!err.signin });
  } finally { try { lock.releaseLock(); } catch (x) {} }
}

/* ---------- who is asking ---------- */
function who_(b) {
  const lt = /^lead:(.+)$/.exec(String(b.code || '').trim()); if (lt) return leadWho_(lt[1]);
  const s = settings_(), cache = CacheService.getScriptCache(), bad = Number(cache.get('bad') || 0);
  const fail = function (m) { const x = new Error(m); x.signin = true; throw x; };
  if (bad >= 40) fail('Too many wrong codes. Try again in 10 minutes.');
  const c = String(b.code || '').trim().toLowerCase();
  const admin = !!s.adminCode && c === String(s.adminCode).trim().toLowerCase(), staff = !!s.staffCode && c === String(s.staffCode).trim().toLowerCase();
  if (!c || (!admin && !staff)) { if (c) cache.put('bad', String(bad + 1), 600); fail(c ? 'That code did not match. Check it with your coordinator.' : 'Type your staff code.'); }
  const name = clip_(b.name, 40), site = String(b.site || '');
  if (name.length < 2) fail('Add your name.');
  if (!table_('Sites').some(function (x) { return String(x.Name) === site; })) fail('Pick your location.');
  return { name: name, site: site, admin: admin };
}
/* a lead can look after more than one area */
function at_(me, site) { return !!site && (me.site === site || (me.sites || []).indexOf(site) >= 0); }
function mine_(me, site) { return me.admin || at_(me, site); }
function need_(ok, m) { if (!ok) throw new Error(m || 'Only the coordinator can do that.'); }

/* ---------- everything the page shows ---------- */
function load_(me) {
  const s = settings_();
  const out = {
    ok: true, me: me,
    sites: table_('Sites').map(function (x) { return { name: String(x.Name), type: String(x.Type || ''), district: String(x.District || ''), active: x.Active === '' || isTrue_(x.Active) }; }),
    items: items_().map(function (x) { return { id: String(x.Id), item: String(x.Item), cat: String(x.Category || ''), site: String(x.Site || ''), qty: num_(x.Qty), unit: String(x.Unit || ''), low: x.Low === '' ? '' : num_(x.Low), cond: String(x.Condition || ''), spot: String(x.Spot || ''), share: String(x.Share || 'Keep'), notes: String(x.Notes || ''), photo: String(x.PhotoId || ''), ts: time_(x.Updated), by: String(x.By || '') }; }),
    requests: table_('Requests').map(function (x) { return { id: String(x.Id), item: String(x.Item), qty: num_(x.Qty), site: String(x.Site), kind: String(x.Kind), need: day_(x.Need), urgent: isTrue_(x.Urgent), why: String(x.Why || ''), fromItem: String(x.FromItem || ''), fromSite: String(x.FromSite || ''), status: String(x.Status), note: String(x.Note || ''), by: String(x.By), ts: time_(x.Ts), up: time_(x.Updated) }; }),
    trades: table_('Trades').map(function (x) { return { id: String(x.Id), kind: String(x.Kind), item: String(x.Item), qty: num_(x.Qty), site: String(x.Site), want: String(x.Want || ''), notes: String(x.Notes || ''), itemId: String(x.ItemId || ''), status: String(x.Status), to: String(x.ToSite || ''), by: String(x.By), ts: time_(x.Ts), up: time_(x.Updated) }; }),
    replies: table_('Replies').map(function (x) { return { id: String(x.Id), ref: String(x.Ref), text: String(x.Text), site: String(x.Site), by: String(x.By), ts: time_(x.Ts) }; })
  };
  if (me.admin) {
    out.settings = { staffCode: String(s.staffCode || ''), notifyEmail: String(s.notifyEmail || '') };
    const L = table_('Log'); out.log = L.slice(-150).reverse().map(function (x) { return { ts: time_(x.When), site: String(x.Site), by: String(x.By), what: String(x.What) }; });
  }
  return out;
}
/* rows typed straight into the sheet get an Id the first time they're read */
function items_() {
  const sh = sheet_('Items'), n = sh.getLastRow(); if (n < 2) return [];
  const v = sh.getRange(2, 1, n - 1, TABS.Items.length).getValues(); let ch = false;
  v.forEach(function (r) { if (!r[0] && String(r[1]).trim()) { r[0] = id_(); ch = true; } });
  if (ch) sh.getRange(2, 1, v.length, 1).setValues(v.map(function (r) { return [r[0]]; }));
  return v.filter(function (r) { return r[0] && String(r[1]).trim(); }).map(function (r) { const o = {}; TABS.Items.forEach(function (k, i) { o[k] = r[i]; }); return o; });
}

/* ---------- actions ---------- */
const ACT = {
  load: function () {},

  itemsAdd: function (me, b) {
    const L = (b.items || []).slice(0, 300); need_(L.length, 'Nothing to add.');
    const have = items_(), fresh = []; let added = 0, changed = 0, firstId = '';
    L.forEach(function (x) {
      const nm = clip_(x.item, 120), site = String(x.site || me.site); if (!nm) return;
      need_(mine_(me, site), 'You can add items for ' + (me.sites || [me.site]).join(' and ') + '. Ask the coordinator to change other locations.'); needSite_(site);
      const old = have.find(function (h) { return String(h.Site) === site && String(h.Item).trim().toLowerCase() === nm.toLowerCase(); });
      if (old) { const q = b.mode === 'set' ? qty_(x.qty) : num_(old.Qty) + qty_(x.qty); old.Qty = q; const p = { Qty: q, Updated: Date.now(), By: me.name }; if (x.photo) p.PhotoId = clip_(x.photo, 100); update_('Items', old.Id, p); changed++; firstId = firstId || old.Id; return; }
      const row = { Id: id_(), Item: nm, Category: clip_(x.cat, 60), Site: site, Qty: qty_(x.qty), Unit: clip_(x.unit, 30), Low: x.low === '' || x.low == null ? '' : qty_(x.low), Condition: pick_(x.cond, COND, 'Good'), Spot: clip_(x.spot, 120), Share: pick_(x.share, SHARE, 'Keep'), Notes: clip_(x.notes, 500), PhotoId: clip_(x.photo, 100), Updated: Date.now(), By: me.name };
      fresh.push(row); have.push(row); added++; firstId = firstId || row.Id;
    });
    if (fresh.length) appendAll_('Items', fresh);
    log_(me, L.length === 1 ? (b.mode === 'set' ? 'Counted ' : 'Added ') + qty_(L[0].qty) + ' ' + clip_(L[0].item, 120) : 'Logged ' + (added + changed) + ' items');
    return { added: added, changed: changed, savedId: firstId };
  },
  itemSave: function (me, b) {
    const x = item_(b.id), p = b.patch || {}, o = {};
    need_(mine_(me, String(x.Site)), 'That item belongs to ' + x.Site + '.');
    if (p.item !== undefined) { need_(clip_(p.item, 120), 'Items need a name.'); o.Item = clip_(p.item, 120); }
    [['cat', 'Category', 60], ['unit', 'Unit', 30], ['spot', 'Spot', 120], ['notes', 'Notes', 500], ['photo', 'PhotoId', 100]].forEach(function (f) { if (p[f[0]] !== undefined) o[f[1]] = clip_(p[f[0]], f[2]); });
    if (p.qty !== undefined) o.Qty = qty_(p.qty);
    if (p.low !== undefined) o.Low = p.low === '' ? '' : qty_(p.low);
    if (p.cond !== undefined) o.Condition = pick_(p.cond, COND, 'Good');
    if (p.share !== undefined) o.Share = pick_(p.share, SHARE, 'Keep');
    if (p.site !== undefined && p.site !== String(x.Site)) { need_(me.admin, 'Use a request or trade to move items to another location.'); needSite_(p.site); o.Site = p.site; log_(me, 'Moved ' + x.Item + ' from ' + x.Site + ' to ' + p.site); }
    if (o.Qty !== undefined && o.Qty !== num_(x.Qty)) log_(me, x.Item + ' at ' + x.Site + ': ' + num_(x.Qty) + ' to ' + o.Qty);
    o.Updated = Date.now(); o.By = me.name; update_('Items', x.Id, o);
  },
  qty: function (me, b) {
    const x = item_(b.id); need_(mine_(me, String(x.Site)), 'That item belongs to ' + x.Site + '.');
    const q = Math.max(0, num_(x.Qty) + Math.max(-999, Math.min(999, Number(b.by) || 0)));
    update_('Items', x.Id, { Qty: q, Updated: Date.now(), By: me.name }); log_(me, x.Item + ' at ' + x.Site + ': ' + num_(x.Qty) + ' to ' + q);
  },
  itemDelete: function (me, b) { const x = item_(b.id); need_(mine_(me, String(x.Site)), 'That item belongs to ' + x.Site + '.'); log_(me, 'Deleted ' + num_(x.Qty) + ' ' + x.Item + ' at ' + x.Site); remove_('Items', x.Id); },
  photo: function (me, b) { return { photoId: photo_(b.photo, me.site) }; },

  reqAdd: function (me, b) {
    let item = clip_(b.item, 120), from = null; const site = String(b.site || me.site); need_(mine_(me, site), 'You can ask for ' + me.site + '.'); needSite_(site);
    if (b.fromItem) { from = item_(b.fromItem); item = String(from.Item); need_(String(from.Site) !== site, 'That item is already at your location.'); }
    need_(item, 'Type the item you need.');
    const r = { Id: id_(), Item: item, Qty: Math.max(1, qty_(b.qty || 1)), Site: site, Kind: from ? 'From another area' : 'New item', Need: /^\d{4}-\d\d-\d\d$/.test(b.need || '') ? b.need : '', Urgent: !!b.urgent, Why: clip_(b.why, 500), FromItem: from ? from.Id : '', FromSite: from ? String(from.Site) : '', Status: 'Waiting', Note: '', By: me.name, Ts: Date.now(), Updated: Date.now() };
    append_('Requests', r); log_(me, 'Asked for ' + r.Qty + ' ' + item + (from ? ' from ' + from.Site : ''));
    mail_((r.Urgent ? 'Urgent: ' : '') + site + ' needs ' + r.Qty + ' ' + item, me.name + ' at ' + site + ' asked for ' + r.Qty + ' ' + item + (from ? ' from ' + from.Site : '') + '.' + (r.Need ? '\nNeeded by ' + r.Need : '') + (r.Why ? '\n' + r.Why : ''));
    return { savedId: r.Id };
  },
  reqSet: function (me, b) {
    const r = row_('Requests', b.id, 'That request is gone.'), asker = at_(me, String(r.Site)), giver = !!r.FromSite && at_(me, String(r.FromSite)), o = { Updated: Date.now() };
    need_(me.admin || asker || giver, 'Only ' + r.Site + ' or the coordinator can change this.');
    if (b.status !== undefined && b.status !== String(r.Status)) {
      need_(RSTAT.indexOf(b.status) >= 0, 'Pick a status.');
      need_(String(r.Status) !== 'Got it', 'This one is finished. The items were already added.');
      need_(me.admin || (me.lead && asker && !r.FromSite) || (asker && b.status === 'Got it' && (!r.FromSite || ['Approved', 'On the way'].indexOf(String(r.Status)) >= 0)) || (giver && ['Waiting', 'Approved', 'On the way', 'Not now'].indexOf(b.status) >= 0), r.FromSite && asker ? r.FromSite + ' needs to say yes first.' : 'The coordinator updates this.');
      o.Status = b.status; log_(me, r.Item + ' for ' + r.Site + ': ' + b.status);
      if (b.status === 'Got it') move_(me, String(r.Item), num_(r.Qty), String(r.FromItem || ''), String(r.Site));
    }
    if (b.note !== undefined) { need_(me.admin || giver || (me.lead && asker)); o.Note = clip_(b.note, 500); }
    update_('Requests', r.Id, o);
  },
  reqDelete: function (me, b) { const r = row_('Requests', b.id, 'That request is gone.'); need_(me.admin || (at_(me, String(r.Site)) && String(r.Status) === 'Waiting'), 'The coordinator is already working on this one.'); keep_('Replies', 'Ref', r.Id); remove_('Requests', r.Id); log_(me, 'Took back the request for ' + r.Item); },

  tradeAdd: function (me, b) {
    const site = String(b.site || me.site); need_(mine_(me, site), 'You can post for ' + me.site + '.'); needSite_(site);
    let item = clip_(b.item, 120), it = null; if (b.itemId) { it = item_(b.itemId); need_(String(it.Site) === site, 'That item is at ' + it.Site + '.'); item = String(it.Item); }
    need_(item, 'Type the item.');
    const t = { Id: id_(), Kind: b.kind === 'need' ? 'need' : 'have', Item: item, Qty: Math.max(1, qty_(b.qty || 1)), Site: site, Want: clip_(b.want, 200), Notes: clip_(b.notes, 500), ItemId: it ? it.Id : '', Status: 'Open', ToSite: '', By: me.name, Ts: Date.now(), Updated: Date.now() };
    append_('Trades', t); log_(me, 'Posted a trade: ' + (t.Kind === 'need' ? 'needs ' : 'has ') + t.Qty + ' ' + item); return { savedId: t.Id };
  },
  tradeAgree: function (me, b) {
    const t = row_('Trades', b.id, 'That trade is gone.'); need_(mine_(me, String(t.Site)), 'Only ' + t.Site + ' can agree.'); need_(String(t.Status) === 'Open', 'This one is already settled.'); needSite_(b.to); need_(b.to !== String(t.Site), 'Pick the other location.');
    update_('Trades', t.Id, { Status: 'Agreed', ToSite: b.to, Updated: Date.now() }); log_(me, 'Agreed with ' + b.to + ' on ' + t.Item);
    mail_('Trade agreed: ' + t.Item, t.Site + ' and ' + b.to + ' agreed on ' + num_(t.Qty) + ' ' + t.Item + '.' + (t.Want ? '\nIn return: ' + t.Want : ''));
  },
  tradeUndo: function (me, b) { const t = row_('Trades', b.id, 'That trade is gone.'); need_(mine_(me, String(t.Site)) || at_(me, String(t.ToSite))); need_(String(t.Status) === 'Agreed', 'This one is finished.'); update_('Trades', t.Id, { Status: 'Open', ToSite: '', Updated: Date.now() }); },
  tradeDone: function (me, b) {
    const t = row_('Trades', b.id, 'That trade is gone.'); need_(mine_(me, String(t.Site)) || at_(me, String(t.ToSite)), 'Only the two locations can finish this.'); need_(String(t.Status) === 'Agreed', 'Agree with a location first.');
    if (String(t.Kind) === 'need') { const src = items_().find(function (x) { return String(x.Site) === String(t.ToSite) && String(x.Item).trim().toLowerCase() === String(t.Item).trim().toLowerCase(); }); move_(me, String(t.Item), num_(t.Qty), src ? src.Id : '', String(t.Site)); }
    else move_(me, String(t.Item), num_(t.Qty), String(t.ItemId || ''), String(t.ToSite));
    update_('Trades', t.Id, { Status: 'Done', Updated: Date.now() }); log_(me, 'Finished the trade for ' + t.Item);
  },
  tradeDelete: function (me, b) { const t = row_('Trades', b.id, 'That trade is gone.'); need_(mine_(me, String(t.Site)), 'Only ' + t.Site + ' can take this down.'); keep_('Replies', 'Ref', t.Id); remove_('Trades', t.Id); },
  reply: function (me, b) {
    const ref = String(b.ref || ''), ok = rowOf_('Trades', ref) || rowOf_('Requests', ref); need_(ok, 'That post is gone.'); const t = clip_(b.text, 500); need_(t, 'Write something first.');
    append_('Replies', { Id: id_(), Ref: ref, Text: t, Site: me.site, By: me.name, Ts: Date.now() });
  },
  replyDelete: function (me, b) { const r = row_('Replies', b.id, 'That note is gone.'); need_(me.admin || (String(r.Site) === me.site && String(r.By) === me.name), 'You can delete your own notes.'); remove_('Replies', r.Id); },

  siteAdd: function (me, b) { need_(me.admin); const n = clip_(b.name_, 80); need_(n, 'Type a name.'); need_(!table_('Sites').some(function (x) { return String(x.Name).toLowerCase() === n.toLowerCase(); }), 'That location is already listed.'); append_('Sites', { Name: n, Type: clip_(b.type, 60) || 'Other', District: clip_(b.district, 60), Active: true }); },
  siteSave: function (me, b) {
    need_(me.admin); needSite_(b.old); const o = {};
    if (b.active !== undefined) { need_(b.old !== COUNTY || b.active, 'Farm storage stays on.'); o.Active = !!b.active; }
    const n = b.to === undefined ? '' : clip_(b.to, 80);
    if (n && n !== b.old) {
      need_(b.old !== COUNTY, 'Farm storage keeps its name.'); need_(!table_('Sites').some(function (x) { return String(x.Name).toLowerCase() === n.toLowerCase() && String(x.Name) !== b.old; }), 'That name is taken.');
      o.Name = n; [['Items', 'Site'], ['Requests', 'Site'], ['Requests', 'FromSite'], ['Trades', 'Site'], ['Trades', 'ToSite'], ['Replies', 'Site']].forEach(function (x) { rename_(x[0], x[1], b.old, n); });
    }
    update_('Sites', b.old, o); return n && me.site === b.old ? (me.site = n, { movedTo: n }) : {};
  },
  settings: function (me, b) { need_(me.admin); if (b.notifyEmail !== undefined) { const m = clip_(b.notifyEmail, 120); need_(!m || /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(m), 'Check that email address.'); setSetting_('notifyEmail', m); } if (b.newCode) setSetting_('staffCode', 'farm-' + code_(5)); }
};

/* take from one place (if we know which row) and add to another */
function move_(me, item, qty, fromId, to) {
  const all = items_(), src = fromId && all.find(function (x) { return String(x.Id) === fromId; }), dst = all.find(function (x) { return String(x.Site) === to && String(x.Item).trim().toLowerCase() === item.trim().toLowerCase(); });
  if (src) { need_(num_(src.Qty) >= qty, src.Site + ' only has ' + num_(src.Qty) + ' ' + src.Item + ' now. Change the count first.'); update_('Items', src.Id, { Qty: num_(src.Qty) - qty, Updated: Date.now(), By: me.name }); }
  if (dst) update_('Items', dst.Id, { Qty: num_(dst.Qty) + qty, Updated: Date.now(), By: me.name });
  else append_('Items', { Id: id_(), Item: item, Category: src ? src.Category : '', Site: to, Qty: qty, Unit: src ? src.Unit : '', Low: '', Condition: src ? src.Condition : 'New', Spot: '', Share: 'Keep', Notes: '', PhotoId: src ? src.PhotoId : '', Updated: Date.now(), By: me.name });
  log_(me, 'Moved ' + qty + ' ' + item + (src ? ' from ' + src.Site : '') + ' to ' + to);
}

/* ---------- helpers ---------- */
function photo_(d, who) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+\/=]+)$/.exec(String(d || '')); need_(m, 'Pick a picture.'); need_(m[2].length < 3000000, 'That picture is too big.');
  let f = settings_().photoFolderId; if (!f) { f = DriveApp.createFolder('Hiram Farm Supplies Photos').getId(); setSetting_('photoFolderId', f); }
  const file = DriveApp.getFolderById(f).createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], who + ' ' + id_() + (m[1] === 'jpeg' ? '.jpg' : '.' + m[1])));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); return file.getId();
}
function mail_(subject, body) { const to = String(settings_().notifyEmail || '').trim(); if (!to) return; try { MailApp.sendEmail(to, 'Hiram Farm supplies: ' + subject.slice(0, 140), body + '\n\nOpen the Supplies tab on the Hiram Farm Hub to answer.'); } catch (x) {} }
function log_(me, what) { append_('Log', { When: new Date(), Site: me.site, By: me.name, What: what }); }
function item_(id) { const x = items_().find(function (r) { return String(r.Id) === String(id); }); need_(x, 'That item is gone. Refresh the page.'); return x; }
function row_(tab, id, msg) { const x = table_(tab).find(function (r) { return String(r[TABS[tab][0]]) === String(id); }); need_(x, msg); return x; }
function needSite_(n) { need_(table_('Sites').some(function (x) { return String(x.Name) === String(n); }), 'Pick a location from the list.'); }
function sheet_(name) { return book_().getSheetByName(name); }
function table_(name) { const sh = sheet_(name), n = sh.getLastRow(); if (n < 2) return []; return sh.getRange(2, 1, n - 1, TABS[name].length).getValues().filter(function (r) { return r[0] !== ''; }).map(function (r) { const o = {}; TABS[name].forEach(function (k, i) { o[k] = r[i]; }); return o; }); }
function line_(name, o) { return TABS[name].map(function (k) { return safe_(o[k] === undefined ? '' : o[k]); }); }
function append_(name, o) { appendAll_(name, [o]); }
function appendAll_(name, L) { const sh = sheet_(name); sh.getRange(sh.getLastRow() + 1, 1, L.length, TABS[name].length).setValues(L.map(function (o) { return line_(name, o); })); }
function rowOf_(name, id) { const sh = sheet_(name), n = sh.getLastRow(); if (n < 2) return 0; const v = sh.getRange(2, 1, n - 1, 1).getValues(); for (let i = 0; i < v.length; i++) if (String(v[i][0]) === String(id)) return i + 2; return 0; }
function update_(name, id, o) { const r = rowOf_(name, id); if (!r) return; const sh = sheet_(name), g = sh.getRange(r, 1, 1, TABS[name].length), v = g.getValues()[0]; TABS[name].forEach(function (k, i) { v[i] = safe_(o[k] !== undefined ? o[k] : v[i]); }); g.setValues([v]); }
function remove_(name, id) { const r = rowOf_(name, id); if (r) sheet_(name).deleteRow(r); }
function keep_(name, col, not) { table_(name).filter(function (x) { return String(x[col]) === String(not); }).forEach(function (x) { remove_(name, x.Id); }); }
function rename_(name, col, a, b) { const sh = sheet_(name), n = sh.getLastRow(); if (n < 2) return; const g = sh.getRange(2, TABS[name].indexOf(col) + 1, n - 1, 1); g.setValues(g.getValues().map(function (r) { return [safe_(String(r[0]) === a ? b : r[0])]; })); }
function settings_() { const o = {}; table_('Settings').forEach(function (r) { o[r.Key] = r.Value; }); return o; }
function setSetting_(k, v) { if (rowOf_('Settings', k)) update_('Settings', k, { Value: v }); else append_('Settings', { Key: k, Value: v }); }
/* words that start with = or + must not turn into a formula */
function safe_(v) { return typeof v === 'string' && /^[=+]/.test(v) ? "'" + v : v; }
function clip_(v, n) { return String(v == null ? '' : v).trim().slice(0, n); }
function num_(v) { const n = Number(v); return isFinite(n) ? n : 0; }
function qty_(v) { return Math.max(0, Math.min(99999, Math.round(num_(v)))); }
function pick_(v, L, d) { return L.indexOf(v) >= 0 ? v : d; }
function isTrue_(v) { return v === true || String(v).toUpperCase() === 'TRUE'; }
function time_(v) { return v instanceof Date ? v.getTime() : num_(v); }
function day_(v) { return v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(v || ''); }
function id_() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function code_(n) { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; const u = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); for (let i = 0; i < n; i++) s += a[parseInt(u.substr(i * 3, 3), 16) % a.length]; return s; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- Task analysis tab: saved task analyses and routines ---------- */
/* One row each on the Routines tab. A long one (photos) is split over Data to Data5. Removing one only marks it, so it can be brought back by clearing Removed. */
const PART = 45000, PARTS = ['Data', 'Data2', 'Data3', 'Data4', 'Data5'];
function taskTab_() {
  let sh = sheet_('Routines');
  if (!sh) { sh = book_().insertSheet('Routines'); sh.getRange(1, 1, 1, TABS.Routines.length).setValues([TABS.Routines]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function taskOut_(x) { let d = {}; try { d = JSON.parse(PARTS.map(function (k) { return String(x[k] || ''); }).join('')); } catch (e) { return null; } return { id: String(x.Id), by: String(x.By), ts: time_(x.Updated), data: d }; }
const TASKS = {
  taskLoad: function () { taskTab_(); return { tasks: table_('Routines').filter(function (x) { return !isTrue_(x.Removed); }).map(taskOut_).filter(Boolean) }; },
  taskSave: function (me, b) {
    taskTab_();
    const t = b.task || {}, id = clip_(t.id, 40), txt = JSON.stringify(t.data || {});
    need_(/^x[a-z0-9]{6,30}$/.test(id), 'That did not save. Refresh the page and try again.');
    need_(txt.length <= PART * PARTS.length, 'This one has too many photos to save. Take a few out.');
    const old = table_('Routines').find(function (x) { return String(x.Id) === id; });
    /* someone else saved it after this person opened it: send theirs back, keep both */
    if (old && !isTrue_(old.Removed) && time_(old.Updated) !== num_(t.base)) return { conflict: taskOut_(old) };
    const ts = Date.now(), row = { Id: id, Kind: t.data.kind === 'ro' ? 'Routine' : 'Task analysis', Title: clip_(t.data.t, 120), Area: clip_(t.data.area, 60), By: me.name, Updated: ts, Removed: false };
    PARTS.forEach(function (k, i) { row[k] = txt.slice(i * PART, (i + 1) * PART); });
    if (old) update_('Routines', id, row); else { append_('Routines', row); log_(me, 'Made the ' + row.Kind.toLowerCase() + ' ' + row.Title); }
    return { saved: { id: id, ts: ts, by: me.name } };
  },
  taskRemove: function (me, b) {
    taskTab_(); const old = row_('Routines', clip_(b.id, 40), 'That one is already gone.');
    update_('Routines', old.Id, { Removed: b.back !== true, Updated: Date.now() }); log_(me, (b.back === true ? 'Brought back ' : 'Removed ') + old.Title);
    return { removed: String(old.Id) };
  }
};

/* ---------- Lead hubs (v1.2) ----------
   Leads: who has which farm areas and what they may control. Set on the site's Roles screen (#roles) with the adminCode.
   Hub pages: every change that is live on the site. The site reads these on top of its own files. Delete a row to go back to the original.
   Hub changes: who changed what, before and after, and what is waiting for an OK.
   Hub posts: jobs and notices. Only people with the staff code, a lead PIN or the adminCode can read them.
   Changes to a lead's own hub and own areas go live right away. Pages everyone uses wait. PINs are stored scrambled. */
const LAREAS = ['Animal Care', 'Garden', 'Crafts', 'Retail', 'Home Base', 'Daily Living', 'Community', 'Vocational Skills'];
const LCAN = ['pages', 'supplies', 'tasks', 'look'], HTABS = ['Leads', 'Hub pages', 'Hub changes', 'Hub posts'];
const HSITE = ['design', 'visuals', 'text', 'hide', 'order'], NEWPLAN = 100000;
function fail_(m, signin) { const e = new Error(m); e.signin = !!signin; throw e; }
function hubTabs_() {
  const ss = book_();
  HTABS.forEach(function (n) {
    let sh = ss.getSheetByName(n); if (sh && sh.getLastRow()) return; if (!sh) sh = ss.insertSheet(n);
    const w = TABS[n].length;
    sh.getRange(1, 1, sh.getMaxRows(), w).setNumberFormat('@');
    sh.getRange(1, 1, 1, w).setValues([TABS[n]]).setFontWeight('bold').setBackground('#2e6b3a').setFontColor('#ffffff'); sh.setFrozenRows(1);
  });
  /* the first time only: three leads to fill in, and the key that signs their sign-ins */
  if (!settings_().hubSecret) { setSetting_('hubSecret', 's' + code_(20) + code_(20)); if (!table_('Leads').length) for (let i = 1; i <= 3; i++) newLead_('Lead ' + i); }
}
function newLead_(title) { const id = 'L' + code_(6); append_('Leads', { Id: id, Title: title, Person: '', Areas: '', Controls: LCAN.join(', '), Salt: '', PinHash: '', MustChange: true, Status: 'on', Epoch: 1, LastSeen: '' }); return id; }
const csv_ = function (v) { return String(v || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); };
function leads_() { return sheet_('Leads') ? table_('Leads') : []; }
function areasOf_(l) { return csv_(l.Areas).map(function (n) { return LAREAS.indexOf(n) + 1; }).filter(Boolean); }

/* sign in */
function pinHash_(salt, pin) { let h = salt + ':' + pin; for (let i = 0; i < 300; i++) h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + salt)); return 'h' + h; }
function sig_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, String(settings_().hubSecret))).replace(/=+$/, ''); }
function token_(l, asOwner) { const s = [l.Id, num_(l.Epoch), Date.now() + 60 * 864e5, asOwner ? 'o' : 'l'].join('.'); return s + '.' + sig_(s); }
function newPin_() { let n = ''; const c = Utilities.getUuid().replace(/-/g, ''); for (let i = 0; i < 6; i++) n += parseInt(c.substr(i * 4, 4), 16) % 10; return n; }
function hubLogin_(b) {
  const id = String(b.hub || ''), c = CacheService.getScriptCache(), k = 'hl:' + id.slice(0, 20), n = Number(c.get(k) || 0);
  if (n >= 6) fail_('Too many tries. Wait 15 minutes and try again.');
  const l = leads_().find(function (x) { return String(x.Id) === id; });
  if (!l || String(l.Status) !== 'on' || !l.PinHash || pinHash_(String(l.Salt), String(b.pin || '')) !== String(l.PinHash)) { c.put(k, String(n + 1), 900); fail_("That PIN doesn't match, or this sign-in is paused. Ask the hub owner for a new PIN."); }
  c.remove(k); update_('Leads', id, { LastSeen: Date.now() });
  return Object.assign({ ok: true, token: token_(l) }, { me: leadMe_(l, '') });
}
function leadMe_(l, flag) {
  const names = csv_(l.Areas), have = table_('Sites').map(function (x) { return String(x.Name); }), sites = names.filter(function (n) { return have.indexOf(n) >= 0; });
  return { lead: String(l.Id), title: String(l.Title), name: String(l.Title) + (flag === 'o' ? ' (owner)' : ''), site: sites[0] || '', sites: sites, areas: areasOf_(l), can: csv_(l.Controls), admin: false, asOwner: flag === 'o', mustChange: flag !== 'o' && isTrue_(l.MustChange) };
}
function leadWho_(t) {
  const m = t.split('.'); if (m.length !== 5 || sig_(m.slice(0, 4).join('.')) !== m[4] || Number(m[2]) < Date.now()) fail_('Please sign in again.', true);
  const l = leads_().find(function (x) { return String(x.Id) === m[0]; });
  if (!l || String(l.Status) !== 'on' || num_(l.Epoch) !== num_(m[1])) fail_('Your sign-in was changed or paused. Please sign in again.', true);
  return leadMe_(l, m[3]);
}

/* values squeezed to fit one cell */
function zip_(v, must) {
  if (v === undefined) return 'none';
  const j = JSON.stringify(v), z = j.length < 2000 ? 'j:' + j : 'z:' + Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(j, 'text/plain')).getBytes());
  if (z.length > 49000) { if (must) fail_('That page is too big to save. Split it into two pages.'); return 'big'; } return z;
}
function unzip_(s) {
  s = String(s || ''); if (s.slice(0, 2) === 'j:') return JSON.parse(s.slice(2)); if (s.slice(0, 2) !== 'z:') return undefined;
  return JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(s.slice(2)), 'application/x-gzip')).getDataAsString('UTF-8'));
}

/* what is live, for every visitor. No names of people, no PINs, no jobs or notices. */
function hubPub_() {
  const c = CacheService.getScriptCache(), hit = c.get('hubpub'); if (hit) return JSON.parse(hit);
  if (!sheet_('Leads')) return { ok: true, hubs: [], edits: [], pics: {} };
  const pics = {}, edits = [];
  table_('Hub pages').forEach(function (r) { const k = String(r.Key), i = k.indexOf(':'), f = k.slice(0, i), p = k.slice(i + 1), v = unzip_(r.Data); if (v === undefined) return; if (f === 'pic') pics[p] = v; else edits.push([f, p, v]); });
  const o = { ok: true, hubs: leads_().map(function (l) { return { id: String(l.Id), title: String(l.Title), areas: areasOf_(l) }; }), edits: edits, pics: pics }, j = JSON.stringify(o);
  if (j.length < 90000) try { c.put('hubpub', j, 21600); } catch (x) {}
  return o;
}
function stale_() { CacheService.getScriptCache().remove('hubpub'); }
function live_(key) { const r = table_('Hub pages').find(function (x) { return String(x.Key) === key; }); return r ? unzip_(r.Data) : undefined; }
function setLive_(key, v, by) {
  if (v === undefined) remove_('Hub pages', key);
  else { const o = { Key: key, By: by, Updated: Date.now(), Data: zip_(v, true) }; if (rowOf_('Hub pages', key)) update_('Hub pages', key, o); else append_('Hub pages', o); }
  stale_();
}
function same_(a, b) { const f = function (v) { return v === undefined ? 'none' : JSON.stringify(v, function (k, x) { return x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce(function (o, y) { o[y] = x[y]; return o; }, {}) : x; }); }; return f(a) === f(b); }
/* Words, colors and links only. Anything that could run code on the site is refused. */
function clean_(v, d) {
  if (d > 14) fail_('That change is too complicated to save.');
  if (typeof v === 'string') { if (/<\s*\/?\s*[a-z!?]/i.test(v) || /(java|vb)script\s*:/i.test(v.replace(/[\s\u0000-\u001f]/g, '')) || /^\s*data:(?!image\/(png|jpe?g|gif|webp);)/i.test(v)) fail_("That has code in it, so it wasn't saved. Use plain words."); }
  else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { if (k === '__proto__' || k === 'constructor' || k === 'prototype') fail_('Bad name'); clean_(k, d + 1); clean_(v[k], d + 1); });
}

/* which farm area an activity belongs to. 0 = not one area's, so it waits for an OK. */
function planArea_(n, v) {
  n = Number(n); if (n >= 1 && n <= LAREAS.length * 6) return Math.ceil(n / 6);
  const old = live_('site:plans|' + n), a = old ? Number(old.cat) : n >= NEWPLAN && v ? Number(v.cat) : 0;
  return old && v && Number(v.cat) !== a ? 0 : a || 0;
}
/* does this piece belong to this lead, and which of the four controls does it need? */
function partInfo_(me, p) {
  const m = p.part.split('|'), mine = function (n) { return me.areas.indexOf(Number(n)) >= 0; }, bad = function () { fail_("That can't be changed here."); };
  if (m.some(function (x) { return x === '__proto__' || x === 'constructor' || x === 'prototype'; }) || p.part.length > 160) bad();
  if (p.file === 'hub') { if (m.length !== 2 || ['intro', 'sched', 'vis', 'color'].indexOf(m[1]) < 0 || !leads_().some(function (l) { return String(l.Id) === m[0]; })) bad(); if (!me.admin && m[0] !== me.lead) fail_("That's another lead's hub."); return { own: true, can: m[1] === 'color' ? 'look' : 'pages' }; }
  if (p.file === 'site') {
    if (m[0] === 'plans' && /^\d{1,7}$/.test(m[1]) && m.length === 2) return { own: mine(planArea_(m[1], p.value)), can: 'pages' };
    if (m[0] === 'themes' && /^\d$/.test(m[1]) && m.length === 2) return { own: mine(m[1]), can: 'pages' };
    if (m[0] === 'unitBg' && /^\d$/.test(m[1]) && m.length === 2) return { own: mine(m[1]), can: 'look' };
    if (m[0] === 'lanyard' && m[1] === 'site' && /^\w{1,30}$/.test(m[2] || '')) {
      const old = live_('site:' + p.part), nm = function (v) { return mine(LAREAS.indexOf(String((v || {}).name)) + 1); };
      return { own: old ? nm(old) && (!p.value || nm(p.value)) : m[2] === 'a' + (LAREAS.indexOf(String((p.value || {}).name)) + 1) && nm(p.value), can: 'pages' };
    }
    if (m[0] === 'lanyard' && ['tpl', 'squares', 'emerg'].indexOf(m[1]) >= 0 && m.length === 2) return { own: false, can: 'pages' };
    if (HSITE.indexOf(p.part) >= 0) return { own: false, can: p.part === 'visuals' ? 'pages' : 'look' };
    bad();
  }
  if (p.file !== 'pages' || !/^[A-Za-z_][\w-]{0,60}$/.test(m[0])) bad();
  let x, own = false; const k = m[0];
  if (k === '_site') { if (['el', 'ord', 'items', 'tabs', 'grid', 'lib'].indexOf(m[1]) < 0) bad(); x = /^s\.c-u(\d)(\.|$)/.exec(m.slice(2).join('|')); own = !!x && mine(x[1]); }
  else if (m.length > 1) bad();
  else if ((x = /^u(\d)(-|$)/.exec(k))) own = mine(x[1]);
  else if ((x = /^l(\d+)$/.exec(k))) own = mine(planArea_(x[1]));
  else if ((x = /^hubs-(\w+)$/.exec(k))) own = x[1] === me.lead;
  else if (/^_set-/.test(k)) { const on = (p.value || live_('pages:' + k) || {}).on; own = Array.isArray(on) && on.length > 0 && on.every(function (y) { const z = /^l(\d+)$/.exec(y); return !!z && mine(planArea_(z[1])); }); const o = live_('pages:' + k); if (own && o && !(Array.isArray(o.on) && o.on.every(function (y) { return mine(planArea_(String(y).slice(1))); }))) own = false; }
  return { own: own, can: 'look' };
}
function change_(me, p, before, status, note) {
  const T = Date.now();
  /* quick saves of one thing by one person stay one line */
  if (status === 'live' && !note) {
    const L = table_('Hub changes').filter(function (c) { return c.File === p.file && c.Part === p.part && String(c.Status) === 'live'; }), c = L[L.length - 1];
    if (c && !c.Note && String(c.LeadId) === (me.lead || 'owner') && T - num_(c.Ts) < 6e5 && c.Before !== 'big' && same_(unzip_(c.After), before)) { update_('Hub changes', c.Id, { After: zip_(p.value), Ts: T }); return; }
  }
  append_('Hub changes', { Id: 'c' + id_(), Ts: T, LeadId: me.lead || 'owner', Who: me.name, File: p.file, Part: p.part, Status: status, Before: zip_(before), After: zip_(p.value, status === 'waiting'), Decided: '', Note: note || '' });
}
function outChange_(c) { const o = { id: String(c.Id), ts: num_(c.Ts), lead: String(c.LeadId), who: String(c.Who), file: String(c.File), part: String(c.Part), status: String(c.Status), note: String(c.Note || ''), big: c.Before === 'big' || c.After === 'big' }; if (!o.big) { o.before = unzip_(c.Before); o.after = unzip_(c.After); } return o; }
function newest_(L, n) { return L.sort(function (a, b) { return num_(b.Ts) - num_(a.Ts); }).slice(0, n).map(outChange_); }
function changeRow_(id) { return row_('Hub changes', id, 'That one is gone.'); }

const HUB = {
  /* a lead */
  hubMine: function (me) { need_(me.lead); const L = table_('Hub changes').filter(function (c) { return String(c.LeadId) === me.lead && c.Status !== 'withdrawn'; }); return { me: me, waiting: L.filter(function (c) { return c.Status === 'waiting'; }).map(outChange_), changes: newest_(L, 30) }; },
  hubPin: function (me, b) {
    need_(me.lead && !me.asOwner); const pin = String(b.pin || ''), l = row_('Leads', me.lead, 'Please sign in again.');
    if (!/^\d{6,10}$/.test(pin)) fail_('Use 6 to 10 numbers.'); if (/^(\d)\1+$/.test(pin) || '01234567890'.indexOf(pin) >= 0) fail_('Pick one that is harder to guess.');
    if (pinHash_(String(l.Salt), pin) === String(l.PinHash)) fail_('Pick a different PIN from the one you were given.');
    const salt = 's' + code_(16), ep = num_(l.Epoch) + 1; update_('Leads', me.lead, { Salt: salt, PinHash: pinHash_(salt, pin), MustChange: false, Epoch: ep });
    const n = row_('Leads', me.lead, ''); return { token: token_(n), me: leadMe_(n, '') };
  },
  hubSave: function (me, b) {
    need_(me.lead || me.admin); if (me.mustChange) fail_('Pick your own PIN first.', true); hubTabs_();
    const parts = b.parts || [], out = { live: 0, waiting: 0, bad: [], pics: {} }; if (parts.length > 60) fail_('That is too much to save at once.');
    if ((b.pics || []).length) { need_(me.admin || me.can.indexOf('look') >= 0 || me.can.indexOf('pages') >= 0, 'This is turned off for your hub.'); b.pics.slice(0, 10).forEach(function (x) { if (!/^[\w-]{3,40}$/.test(x.id) || live_('pic:' + x.id)) return; const u = 'https://lh3.googleusercontent.com/d/' + photo_(x.data, 'Hub ' + (me.title || me.name)) + '=w1600'; setLive_('pic:' + x.id, u, me.name); out.pics[x.id] = u; }); }
    parts.forEach(function (q) {
      const p = { file: String(q.file), part: String(q.part), value: q.del ? undefined : q.value === undefined ? null : q.value };
      try {
        clean_(p.value, 0); if (JSON.stringify(p.value || '').length > 300000) fail_('That page is too big to save.');
        const f = me.admin ? { own: partInfo_({ admin: true, areas: [] }, p) && true } : partInfo_(me, p), key = p.file + ':' + p.part, before = live_(key);
        if (!me.admin) need_(me.can.indexOf(f.can) >= 0, 'This is turned off for your hub. Ask the hub owner.');
        if (f.own) { if (same_(before, p.value)) return; setLive_(key, p.value, me.name); change_(me, p, before, 'live'); out.live++; return; }
        const old = table_('Hub changes').find(function (c) { return c.Status === 'waiting' && String(c.LeadId) === me.lead && c.File === p.file && c.Part === p.part; });
        if (same_(before, p.value)) { if (old) update_('Hub changes', old.Id, { Status: 'withdrawn', Decided: Date.now() }); return; }
        if (old) update_('Hub changes', old.Id, { After: zip_(p.value, true), Ts: Date.now() }); else change_(me, p, before, 'waiting');
        out.waiting++;
      } catch (e) { out.bad.push({ file: p.file, part: p.part, error: String(e.message || e) }); }
    });
    if (out.waiting && b.first) mail_('A lead sent a change to approve', me.title + ' changed a page everyone uses. Open Roles on the Hiram Farm Hub to see it.');
    return out;
  },
  /* jobs and notices: staff can read them and check jobs off */
  hubPosts: function (me, b) { if (!sheet_('Hub posts')) return { me: me, posts: [] }; return { me: me, posts: table_('Hub posts').filter(function (x) { return String(x.Hub) === String(b.hub); }).map(function (x) { return { id: String(x.Id), kind: String(x.Kind), text: String(x.Text), who: String(x.Who || ''), due: day_(x.Due), repeat: String(x.Repeat || ''), done: day_(x.Done), doneBy: String(x.DoneBy || ''), by: String(x.By), ts: num_(x.Ts) }; }) }; },
  postSave: function (me, b) {
    const hub = String(b.hub || ''), own = me.admin || (me.lead === hub && me.can.indexOf('tasks') >= 0), p = b.patch || {}, D = /^\d{4}-\d\d-\d\d$/; need_(own, 'Only this hub’s lead can change that.'); if (me.mustChange) fail_('Pick your own PIN first.', true); hubTabs_(); row_('Leads', hub, 'That hub is gone.');
    const o = { Updated: Date.now() }; if (p.text !== undefined) { o.Text = clip_(p.text, 1000); need_(o.Text, 'Type something first.'); } if (p.who !== undefined) o.Who = clip_(p.who, 60);
    if (p.due !== undefined) o.Due = D.test(p.due) ? p.due : ''; if (p.repeat !== undefined) o.Repeat = p.repeat === 'day' ? 'day' : '';
    if (b.id) { const x = row_('Hub posts', b.id, 'That one is gone.'); need_(String(x.Hub) === hub); update_('Hub posts', x.Id, o); }
    else { need_(o.Text, 'Type something first.'); append_('Hub posts', Object.assign({ Id: id_(), Hub: hub, Kind: b.kind === 'notice' ? 'notice' : 'job', Who: '', Due: '', Repeat: '', Done: '', DoneBy: '', By: me.name, Ts: Date.now() }, o)); }
    return HUB.hubPosts(me, b);
  },
  postDone: function (me, b) { const x = row_('Hub posts', b.id, 'That one is gone.'); need_(String(x.Kind) === 'job'); update_('Hub posts', x.Id, { Done: b.on && /^\d{4}-\d\d-\d\d$/.test(b.day) ? b.day : '', DoneBy: b.on ? me.name : '', Updated: Date.now() }); return HUB.hubPosts(me, { hub: String(x.Hub) }); },
  postRemove: function (me, b) { const x = row_('Hub posts', b.id, 'That one is gone.'); need_(me.admin || (me.lead === String(x.Hub) && me.can.indexOf('tasks') >= 0), 'Only this hub’s lead can change that.'); remove_('Hub posts', x.Id); return HUB.hubPosts(me, { hub: String(x.Hub) }); },
  /* the owner */
  rolesLoad: function (me) {
    need_(me.admin, 'Only the hub owner can open Roles.'); hubTabs_(); const C = table_('Hub changes');
    return { leads: leads_().map(function (l) { return { id: String(l.Id), title: String(l.Title), person: String(l.Person || ''), areas: areasOf_(l), can: csv_(l.Controls), pin: !!l.PinHash, newPin: isTrue_(l.MustChange), on: String(l.Status) === 'on', seen: num_(l.LastSeen) }; }), waiting: newest_(C.filter(function (c) { return c.Status === 'waiting'; }), 60), changes: newest_(C.filter(function (c) { return c.Status !== 'waiting' && c.Status !== 'withdrawn'; }), 60) };
  },
  roleAdd: function (me) { need_(me.admin); hubTabs_(); need_(leads_().length < 12, 'That is the most leads this can hold.'); newLead_('Lead ' + (leads_().length + 1)); stale_(); return HUB.rolesLoad(me); },
  roleSave: function (me, b) {
    need_(me.admin); const l = row_('Leads', b.id, 'That lead is gone.'), p = b.patch || {}, o = {};
    if (p.title !== undefined) { clean_(p.title, 0); o.Title = clip_(p.title, 60); need_(o.Title, 'A hub needs a title.'); } if (p.person !== undefined) o.Person = clip_(p.person, 60);
    if (p.areas) o.Areas = p.areas.map(function (n) { return LAREAS[n - 1]; }).filter(Boolean).join(', ');
    if (p.can) o.Controls = LCAN.filter(function (x) { return p.can.indexOf(x) >= 0; }).join(', ');
    if (p.on !== undefined) { o.Status = p.on ? 'on' : 'paused'; if (!p.on) o.Epoch = num_(l.Epoch) + 1; }
    update_('Leads', l.Id, o); stale_(); return HUB.rolesLoad(me);
  },
  rolePin: function (me, b) { need_(me.admin); const l = row_('Leads', b.id, 'That lead is gone.'), pin = newPin_(), salt = 's' + code_(16); update_('Leads', l.Id, { Salt: salt, PinHash: pinHash_(salt, pin), MustChange: true, Epoch: num_(l.Epoch) + 1 }); return Object.assign(HUB.rolesLoad(me), { madePin: pin, madeFor: String(l.Id) }); },
  roleAs: function (me, b) { need_(me.admin); const l = row_('Leads', b.id, 'That lead is gone.'); need_(String(l.Status) === 'on', 'This sign-in is paused.'); return { token: token_(l, true), me: leadMe_(l, 'o') }; },
  roleRemove: function (me, b) { need_(me.admin); remove_('Leads', row_('Leads', b.id, 'That lead is gone.').Id); stale_(); return HUB.rolesLoad(me); },
  hubDecide: function (me, b) {
    need_(me.admin); const c = changeRow_(b.id); need_(c.Status === 'waiting', 'That one was already taken care of.');
    if (!b.yes) { update_('Hub changes', c.Id, { Status: 'declined', Decided: Date.now(), Note: clip_(b.note, 300) }); return HUB.rolesLoad(me); }
    const key = c.File + ':' + c.Part, now = live_(key); if (!b.force && !same_(now, unzip_(c.Before))) return { conflict: 'This page changed after they sent it. Approving replaces the newer version.' };
    setLive_(key, unzip_(c.After), String(c.Who)); update_('Hub changes', c.Id, { Status: 'live', Decided: Date.now(), Before: zip_(now), Note: 'Approved' }); return HUB.rolesLoad(me);
  },
  hubUndo: function (me, b) {
    need_(me.admin); const c = changeRow_(b.id), key = c.File + ':' + c.Part; need_(c.Status === 'live', "That change isn't live."); need_(c.Before !== 'big' && c.After !== 'big', 'That page is too big to undo here.');
    const now = live_(key); if (!b.force && !same_(now, unzip_(c.After))) return { conflict: 'This has changed again since then. Undoing also removes the newer changes.' };
    setLive_(key, unzip_(c.Before), me.name); update_('Hub changes', c.Id, { Status: 'undone', Decided: Date.now() }); return HUB.rolesLoad(me);
  }
};
