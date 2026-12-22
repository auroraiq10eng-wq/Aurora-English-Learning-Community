/**
 * أورورا – نظام تسجيل الجلسات (النسخة 1.1: + حساب الإنستا)
 * شيت منفصل عن المسابقة: يستلم تسجيلات الجلسة من الموقع، ويطلع تذاكر QR،
 * ويسجل الدخول يوم الجلسة من صفحة التيم.
 *
 * لكل جلسة جديدة: غيّر sessionName تحت، وتنسوي صفحة (تبويب) جديدة بالشيت لحالها،
 * والجلسات القديمة تبقى محفوظة.
 */

var SETTINGS = {
  open: true,                 // التسجيل مفتوح؟  (false = مسدود)
  max: 0,                     // الحد الأقصى للحضور (0 = بلا حد)
  sessionName: "جلسة الخميس 24-12",   // اسم الجلسة = اسم الصفحة بالشيت
  staffKey: ""                // اكتب هنا نفس الرمز السري مال التيم اللي بكود المسابقة
};

var HEAD = ["رقم الطلب", "وقت التسجيل", "الاسم", "العمر", "رقم الواتساب", "الحالة", "رمز التذكرة", "وقت الدخول", "حساب الإنستا"];
var M = { code: 0, name: 2, age: 3, phone: 4, status: 5, token: 6, inAt: 7, insta: 8 };
var CONFIRMED = "مؤكد";

function setup() { sheet_(); }

function sheet_() {
  var ss = SpreadsheetApp.getActive(), name = String(SETTINGS.sessionName || "الجلسة").slice(0, 90);
  var sh = ss.getSheetByName(name) || ss.insertSheet(name, 0);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight("bold").setBackground("#30283F").setFontColor("#F5F1FF");
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
  }
  if (!sh.getRange(1, HEAD.length).getValue()) {   /* صفحة قديمة بدون عمود الإنستا */
    sh.getRange(1, HEAD.length).setValue(HEAD[HEAD.length - 1]).setFontWeight("bold").setBackground("#30283F").setFontColor("#F5F1FF");
  }
  return sh;
}

function doGet(e) {
  var prm = (e && e.parameter) || {};
  if (prm.t) return json_(ticket_(String(prm.t)));
  var n = Math.max(0, sheet_().getLastRow() - 1);
  return json_({ ok: true, open: SETTINGS.open, full: SETTINGS.max > 0 && n >= SETTINGS.max });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents || "{}");
    if (d.action === "staff") return json_(staff_(d));
    if (d.website) return json_({ ok: true, code: "X" });
    if (d.type === "session") return json_(register_(d));
    return json_({ ok: false, error: "bad_request" });
  } catch (err) {
    return json_({ ok: false, error: "server", detail: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function register_(d) {
  if (!SETTINGS.open) return { ok: false, error: "closed" };
  var sh = sheet_();
  if (SETTINGS.max > 0 && sh.getLastRow() - 1 >= SETTINGS.max) return { ok: false, error: "full" };
  var name = clean_(d.name, 80), phone = digits_(d.phone), age = parseInt(digits_(d.age), 10), insta = ig_(d.insta);
  if (!name || name.split(" ").length < 3 || phone.length < 10 || !(age >= 6 && age <= 99) || !insta) return { ok: false, error: "invalid" };
  if (exists_(sh, phone)) return { ok: false, error: "duplicate" };
  var code = next_(sh), tok = token_();
  sh.appendRow([code, new Date(), name, age, "'" + phone, CONFIRMED, tok, "", "@" + insta]);
  return { ok: true, code: code, t: tok };
}

function ticket_(t) {
  if (!/^[a-f0-9]{32}$/.test(t)) return { ok: false, error: "invalid" };
  var f = find_(function (r) { return String(r[M.token]) === t; });
  if (!f || String(f.row[M.status]).trim() !== CONFIRMED) return { ok: false, error: "invalid" };
  return { ok: true, type: "session", name: String(f.row[M.name]), code: String(f.row[M.code]), session: SETTINGS.sessionName };
}

function staff_(d) {
  var cache = CacheService.getScriptCache();
  var fails = parseInt(cache.get("staffFails") || "0", 10);
  if (fails >= 15) return { ok: false, error: "locked" };
  if (!SETTINGS.staffKey || String(SETTINGS.staffKey).length < 8 || d.key !== SETTINGS.staffKey) {
    cache.put("staffFails", String(fails + 1), 600);
    return { ok: false, error: "key" };
  }
  if (d.op === "list") return list_();
  if (d.op === "checkin") return checkin_(d);
  return { ok: true };
}

function list_() {
  var v = sheet_().getDataRange().getValues().slice(1).filter(function (r) { return r[M.code]; });
  return { ok: true, session: SETTINGS.sessionName, people: v.map(function (r) {
    var st = String(r[M.status]).trim();
    return { type: "session", code: String(r[M.code]), name: String(r[M.name]), phone: digits_(r[M.phone]), age: String(r[M.age]),
             status: st, confirmed: st === CONFIRMED, token: String(r[M.token]), inAt: time_(r[M.inAt]), insta: ig_(r[M.insta]) };
  }) };
}

function checkin_(d) {
  var t = String(d.t || ""), code = String(d.code || "").toUpperCase().replace(/\s/g, "");
  if (!t && !code) return { ok: true, result: "invalid" };
  var f = find_(function (r) { return (t && String(r[M.token]) === t) || (code && String(r[M.code]).toUpperCase() === code); });
  if (!f) return { ok: true, result: "invalid" };
  var out = { ok: true, type: "session", name: String(f.row[M.name]), code: String(f.row[M.code]) };
  var st = String(f.row[M.status]).trim();
  if (st !== CONFIRMED) { out.result = "pending"; out.status = st; return out; }
  var cell = f.sheet.getRange(f.index + 2, M.inAt + 1), was = cell.getValue();
  if (was) { out.result = "again"; out.at = time_(was); return out; }
  cell.setValue(new Date());
  out.result = "ok";
  return out;
}

function find_(test) {
  var sh = sheet_(), v = sh.getDataRange().getValues().slice(1);
  for (var i = 0; i < v.length; i++) if (test(v[i])) return { sheet: sh, row: v[i], index: i };
  return null;
}
function time_(v) { return v instanceof Date ? Utilities.formatDate(v, "Asia/Baghdad", "HH:mm") : (v ? String(v) : ""); }
function exists_(sh, phone) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return false;
  var vals = sh.getRange(2, M.phone + 1, n, 1).getValues();
  for (var i = 0; i < vals.length; i++) if (digits_(vals[i][0]) === phone) return true;
  return false;
}
function clean_(v, max) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().replace(/^[=+\-@]+/, "").slice(0, max); }
function digits_(v) { return String(v == null ? "" : v).replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/\D/g, "").slice(0, 15); }
/* رقم الطلب الجاي = أكبر رقم موجود + 1، حتى لو انمسحت صفوف */
function next_(sh) {
  var n = sh.getLastRow() - 1, max = 0;
  if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(function (r) {
    var m = String(r[0]).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  });
  return "J-" + ("000" + (max + 1)).slice(-4);
}
/* يوزر الإنستا: نقبل @user أو رابط الحساب، ونحفظ اليوزر بس */
function ig_(v) {
  var s = String(v == null ? "" : v).trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/[\/?#].*$/, "").replace(/^@+/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(s) ? s : "";
}
function token_() { return Utilities.getUuid().replace(/-/g, ""); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
