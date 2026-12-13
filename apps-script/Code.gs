/**
 * أورورا – نظام تسجيل مسابقة الخطابة (النسخة 2.3: مجانية + المدارس + التذاكر و QR)
 * يستلم التسجيلات من الموقع، ويحفظها بجدول، ويحفظ صور الوصولات بمجلد خاص بـ Drive،
 * ويطلع تذاكر QR، ويسجل الدخول يوم المسابقة.
 */

var SETTINGS = {
  participantsOpen: true,     // تسجيل المتسابقين مفتوح؟
  audienceOpen: true,         // تسجيل الجمهور مفتوح؟
  maxParticipants: 0,         // الحد الأقصى للمتسابقين (0 = بلا حد)
  maxAudience: 0,             // الحد الأقصى للجمهور (0 = بلا حد)
  requireReceipt: false,      // المسابقة مجانية: ما نطلب صورة وصل
  autoConfirm: true,          // المتسابق يتأكد تلقائياً وتطلعله تذكرته مباشرة
  schoolsOpen: true,          // تسجيل المدارس مفتوح؟
  maxStudentsPerTeacher: 5,   // أقصى عدد طلاب ويا كل أستاذ
  staffKey: "",               // اكتب هنا الرمز السري للتيم بين العلامتين (8 حروف أو أرقام أو أكثر)
  folderName: "Aurora – وصولات المسابقة",
  maxImageBytes: 4 * 1024 * 1024
};

var P_SHEET = "المتسابقين";
var A_SHEET = "الجمهور";
var P_HEAD = ["رقم الطلب", "وقت التسجيل", "الاسم", "العمر", "رقم الواتساب", "رقم ولي الأمر", "المدرسة / المرحلة", "طريقة الدفع", "رابط الوصل", "الحالة", "ملاحظات الفريق", "رمز التذكرة", "وقت الدخول"];
var A_HEAD = ["رقم الطلب", "وقت التسجيل", "الاسم", "رقم الواتساب", "العمر", "الحالة", "رمز التذكرة", "وقت الدخول"];
var S_SHEET = "طلاب المدارس";
var S_HEAD = ["رقم الطلب", "وقت التسجيل", "رقم المجموعة", "الصفة", "المدرسة", "اسم الأستاذ", "رقم الأستاذ", "الاسم", "المرحلة", "العمر", "رقم الواتساب", "الحالة", "رمز التذكرة", "وقت الدخول"];
var P = { code: 0, name: 2, phone: 4, status: 9, token: 11, inAt: 12 };
var A = { code: 0, name: 2, phone: 3, status: 5, token: 6, inAt: 7 };
var S = { code: 0, group: 2, role: 3, school: 4, teacher: 5, name: 7, grade: 8, phone: 10, status: 11, token: 12, inAt: 13 };
var CONFIRMED = "مؤكد";

function setup() {
  var ss = SpreadsheetApp.getActive();
  sheet_(ss, P_SHEET, P_HEAD);
  sheet_(ss, A_SHEET, A_HEAD);
  sheet_(ss, S_SHEET, S_HEAD);
  folder_();
  var p = ss.getSheetByName(P_SHEET);
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["بانتظار المراجعة", "مؤكد", "مرفوض"], true).build();
  p.getRange(2, 10, 1000, 1).setDataValidation(rule);
}

function sheet_(ss, name, head) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight("bold").setBackground("#30283F").setFontColor("#F5F1FF");
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
  }
  return sh;
}

function folder_() {
  var it = DriveApp.getFoldersByName(SETTINGS.folderName);
  return it.hasNext() ? it.next() : DriveApp.createFolder(SETTINGS.folderName);
}

function doGet(e) {
  var prm = (e && e.parameter) || {};
  if (prm.t) return json_(ticket_(String(prm.t)));
  var ss = SpreadsheetApp.getActive();
  var p = Math.max(0, ss.getSheetByName(P_SHEET).getLastRow() - 1);
  var a = Math.max(0, ss.getSheetByName(A_SHEET).getLastRow() - 1);
  return json_({
    ok: true,
    participants: { open: SETTINGS.participantsOpen, full: SETTINGS.maxParticipants > 0 && p >= SETTINGS.maxParticipants },
    audience: { open: SETTINGS.audienceOpen, full: SETTINGS.maxAudience > 0 && a >= SETTINGS.maxAudience }
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents || "{}");
    if (d.action === "staff") return json_(staff_(d));
    if (d.website) return json_({ ok: true, code: "X" });
    if (d.type === "participant") return participant_(d);
    if (d.type === "audience") return audience_(d);
    if (d.type === "school") return school_(d);
    return json_({ ok: false, error: "bad_request" });
  } catch (err) {
    return json_({ ok: false, error: "server", detail: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function participant_(d) {
  if (!SETTINGS.participantsOpen) return json_({ ok: false, error: "closed" });
  var sh = SpreadsheetApp.getActive().getSheetByName(P_SHEET);
  var count = Math.max(0, sh.getLastRow() - 1);
  if (SETTINGS.maxParticipants > 0 && count >= SETTINGS.maxParticipants) return json_({ ok: false, error: "full" });

  var name = clean_(d.name, 80), phone = digits_(d.phone), guardian = digits_(d.guardian);
  var age = parseInt(d.age, 10), school = clean_(d.school, 80);
  var method = d.method === "cash" ? "نقداً – مكتبة كنانة" : d.method === "online" ? "إلكتروني – سوبر كي" : "مجاني";
  if (!name || phone.length < 10 || guardian.length < 10 || !(age >= 12 && age <= 18) || !d.consent) return json_({ ok: false, error: "invalid" });
  if (exists_(sh, 5, phone)) return json_({ ok: false, error: "duplicate" });

  var code = next_(sh, "P"), link = "";
  var m = String(d.image || "").match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (m) {
    var bytes = Utilities.base64Decode(m[2]);
    if (bytes.length > SETTINGS.maxImageBytes) return json_({ ok: false, error: "too_big" });
    link = folder_().createFile(Utilities.newBlob(bytes, m[1], code + " – " + name + "." + m[1].split("/")[1])).getUrl();
  } else if (SETTINGS.requireReceipt) return json_({ ok: false, error: "no_image" });

  var tok = token_(), confirmed = SETTINGS.autoConfirm && !SETTINGS.requireReceipt;
  sh.appendRow([code, new Date(), name, age, "'" + phone, "'" + guardian, school, method, link, confirmed ? CONFIRMED : "بانتظار المراجعة", "", tok, ""]);
  return json_(confirmed ? { ok: true, code: code, t: tok } : { ok: true, code: code });
}

function audience_(d) {
  if (!SETTINGS.audienceOpen) return json_({ ok: false, error: "closed" });
  var sh = SpreadsheetApp.getActive().getSheetByName(A_SHEET);
  var count = Math.max(0, sh.getLastRow() - 1);
  if (SETTINGS.maxAudience > 0 && count >= SETTINGS.maxAudience) return json_({ ok: false, error: "full" });

  var name = clean_(d.name, 80), phone = digits_(d.phone), age = clean_(d.age, 3);
  if (!name || phone.length < 10) return json_({ ok: false, error: "invalid" });
  if (exists_(sh, 4, phone)) return json_({ ok: false, error: "duplicate" });

  var code = next_(sh, "A"), tok = token_();
  sh.appendRow([code, new Date(), name, "'" + phone, age, CONFIRMED, tok, ""]);
  return json_({ ok: true, code: code, t: tok });
}


/* ---------- تسجيل المدارس: أستاذ + طلابه ---------- */
function school_(d) {
  if (!SETTINGS.schoolsOpen) return json_({ ok: false, error: "closed" });
  var sh = sheet_(SpreadsheetApp.getActive(), S_SHEET, S_HEAD);
  var school = clean_(d.school, 100), teacher = clean_(d.teacher, 80), tphone = digits_(d.teacherPhone);
  var list = Array.isArray(d.students) ? d.students : [];
  if (!school || !teacher || tphone.length < 10 || !d.consent) return json_({ ok: false, error: "invalid" });
  if (list.length < 1 || list.length > SETTINGS.maxStudentsPerTeacher) return json_({ ok: false, error: "count" });
  var students = [];
  for (var i = 0; i < list.length; i++) {
    var st = list[i] || {}, nm = clean_(st.name, 80), gr = clean_(st.grade, 40), ag = parseInt(st.age, 10), ph = digits_(st.phone);
    if (!nm || !gr || !(ag >= 12 && ag <= 18) || ph.length < 10) return json_({ ok: false, error: "invalid" });
    students.push({ name: nm, grade: gr, age: ag, phone: ph });
  }
  var group = nextGroup_(sh), now = new Date(), people = [];
  function add(role, name, grade, age, phone) {
    var code = next_(sh, "S"), tok = token_();
    sh.appendRow([code, now, group, role, school, teacher, "'" + tphone, name, grade, age, "'" + phone, CONFIRMED, tok, ""]);
    people.push({ role: role, name: name, code: code, t: tok });
  }
  add("أستاذ", teacher, "", "", tphone);
  students.forEach(function (st) { add("طالب", st.name, st.grade, st.age, st.phone); });
  return json_({ ok: true, group: group, people: people });
}
function nextGroup_(sh) {
  var n = sh.getLastRow() - 1, max = 0;
  if (n > 0) sh.getRange(2, 3, n, 1).getValues().forEach(function (r) {
    var m = String(r[0]).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  });
  return "G-" + pad_(max + 1);
}

function ticket_(t) {
  if (!/^[a-f0-9]{32}$/.test(t)) return { ok: false, error: "invalid" };
  var f = find_(function (row, M) { return String(row[M.token]) === t; });
  if (!f) return { ok: false, error: "invalid" };
  if (!isConfirmed_(f)) return { ok: false, error: f.type === "participant" && status_(f) !== "مرفوض" ? "pending" : "invalid" };
  var out = { ok: true, type: typeOf_(f), name: String(f.row[f.M.name]), code: String(f.row[f.M.code]) };
  if (f.M === S) out.school = String(f.row[S.school]);
  return out;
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
  var ss = SpreadsheetApp.getActive();
  function rows(name, M, type) {
    var v = ss.getSheetByName(name).getDataRange().getValues().slice(1);
    return v.filter(function (r) { return r[M.code]; }).map(function (r) {
      return { type: type, code: String(r[M.code]), name: String(r[M.name]), phone: digits_(r[M.phone]),
               status: String(r[M.status]).trim(), confirmed: String(r[M.status]).trim() === CONFIRMED,
               token: String(r[M.token]), inAt: time_(r[M.inAt]) };
    });
  }
  var sv = sheet_(ss, S_SHEET, S_HEAD).getDataRange().getValues().slice(1).filter(function (r) { return r[S.code]; });
  var schools = sv.map(function (r) {
    return { type: r[S.role] === "أستاذ" ? "teacher" : "student", code: String(r[S.code]), name: String(r[S.name]), phone: digits_(r[S.phone]),
             status: String(r[S.status]).trim(), confirmed: String(r[S.status]).trim() === CONFIRMED, token: String(r[S.token]), inAt: time_(r[S.inAt]),
             group: String(r[S.group]), school: String(r[S.school]), teacher: String(r[S.teacher]), grade: String(r[S.grade]) };
  });
  return { ok: true, participants: rows(P_SHEET, P, "participant"), audience: rows(A_SHEET, A, "audience"), schools: schools };
}

function checkin_(d) {
  var t = String(d.t || ""), code = String(d.code || "").toUpperCase().replace(/\s/g, "");
  if (!t && !code) return { ok: true, result: "invalid" };
  var f = find_(function (row, M) {
    return (t && String(row[M.token]) === t) || (code && String(row[M.code]).toUpperCase() === code);
  });
  if (!f) return { ok: true, result: "invalid" };
  var out = { ok: true, type: typeOf_(f), name: String(f.row[f.M.name]), code: String(f.row[f.M.code]) };
  if (f.M === S) out.school = String(f.row[S.school]);
  if (!isConfirmed_(f)) { out.result = "pending"; out.status = status_(f); return out; }
  var cell = f.sheet.getRange(f.index + 2, f.M.inAt + 1);
  var was = cell.getValue();
  if (was) { out.result = "again"; out.at = time_(was); return out; }
  cell.setValue(new Date());
  out.result = "ok";
  return out;
}

function find_(test) {
  var ss = SpreadsheetApp.getActive();
  var sets = [[P_SHEET, P, "participant"], [A_SHEET, A, "audience"], [S_SHEET, S, "school"]];
  for (var s = 0; s < sets.length; s++) {
    var sh = ss.getSheetByName(sets[s][0]), M = sets[s][1];
    if (!sh) continue;
    var v = sh.getDataRange().getValues().slice(1);
    for (var i = 0; i < v.length; i++) if (test(v[i], M)) return { sheet: sh, row: v[i], index: i, M: M, type: sets[s][2] };
  }
  return null;
}
function typeOf_(f) { return f.M === S ? (String(f.row[S.role]) === "أستاذ" ? "teacher" : "student") : f.type; }
function status_(f) { return String(f.row[f.M.status]).trim(); }
function isConfirmed_(f) { return status_(f) === CONFIRMED; }
function time_(v) { return v instanceof Date ? Utilities.formatDate(v, "Asia/Baghdad", "HH:mm") : (v ? String(v) : ""); }
function exists_(sh, col, phone) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return false;
  var vals = sh.getRange(2, col, n, 1).getValues();
  for (var i = 0; i < vals.length; i++) if (digits_(vals[i][0]) === phone) return true;
  return false;
}
function clean_(v, max) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().replace(/^[=+\-@]+/, "").slice(0, max); }
function digits_(v) { return String(v == null ? "" : v).replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/\D/g, "").slice(0, 15); }
/* رقم الطلب الجاي = أكبر رقم موجود + 1، حتى لو انمسحت صفوف */
function next_(sh, prefix) {
  var n = sh.getLastRow() - 1, max = 0;
  if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach(function (r) {
    var m = String(r[0]).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  });
  return prefix + "-" + pad_(max + 1);
}
function pad_(n) { return ("000" + n).slice(-4); }
function token_() { return Utilities.getUuid().replace(/-/g, ""); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
