/**
 * أورورا – نظام تصويت المسابقة (النسخة 1.1: يشتغل حتى لو الكود مو مفتوح من داخل الشيت)
 * الجمهور يصوّت من موبايله (صوت واحد لكل موبايل)، الحكام يدخلون التوب 5،
 * والشاشة الكبيرة تفتح التصويت وتسدّه وتعلن النتائج.
 * النتيجة = 65% ترتيب الحكام + 35% نسبة أصوات الجمهور.
 *
 * أول مرة: الصق الكود، اكتب staffKey، احفظ، شغّل setup، وبعدين Deploy.
 * أسماء المتسابقين بصفحة "المتسابقين" بالشيت: تكدر تعدّلها أو تبدّلها بأي وقت.
 */

var SETTINGS = {
  staffKey: ""      // اكتب هنا نفس الرمز السري مال التيم (للشاشة الكبيرة وصفحة الحكام)
};

var JUDGE_POINTS = [65, 52, 39, 26, 13];   // الأول، الثاني، الثالث، الرابع، الخامس
var CROWD_WEIGHT = 35;

/* أسماء تجريبية للبروفة. بعد البروفة بدّلها بالأسماء الحقيقية بصفحة "المتسابقين" */
var DEMO = [
  ["علي حسن محمد","A"],["سارة أحمد يونس","B"],["يوسف خالد عمر","C"],["مريم سعد جاسم","A"],
  ["حسين علي كاظم","B"],["نور محمد صالح","C"],["زيد عمار فاضل","A"],["رنا وليد حامد","B"],
  ["عمر فراس ناظم","C"],["هبة ماجد سالم","A"],["أحمد رعد يحيى","B"],["دعاء قاسم إبراهيم","C"],
  ["مصطفى نبيل طه","A"],["زينب حيدر عباس","B"],["كرار سامي نوري","C"],["تبارك أيمن غانم","A"],
  ["محمد ليث عادل","B"],["آية بشار حازم","C"],["سجاد مهند رياض","A"],["لمى عماد شاكر","B"]
];

/* the spreadsheet: the one this code is attached to, or (if the code was made from script.google.com)
   a sheet called "تصويت أورورا" that setup makes in your Drive and remembers */
function ss_() {
  var a = SpreadsheetApp.getActive();
  if (a) return a;
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("sheetId");
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  var n = SpreadsheetApp.create("تصويت أورورا");
  p.setProperty("sheetId", n.getId());
  return n;
}

function setup() {
  var ss = ss_();
  var c = sheet_("المتسابقين", ["الرقم", "الاسم", "الكروب"]);
  if (c.getLastRow() < 2) DEMO.forEach(function (p, i) { c.appendRow([i + 1, p[0], p[1]]); });
  sheet_("الأصوات", ["الوقت", "رمز الموبايل", "رقم المتسابق"]);
  sheet_("الحكام", ["المركز", "رقم المتسابق", "الاسم", "آخر تعديل"]);
  var d = ss.getSheetByName("Sheet1") || ss.getSheetByName("الورقة1") || ss.getSheetByName("ورقة1");
  if (d && ss.getSheets().length > 1 && d.getLastRow() === 0) ss.deleteSheet(d);
  Logger.log("الشيت جاهز: " + ss.getName() + "  " + ss.getUrl());
}

function sheet_(name, head) {
  var ss = ss_(), sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight("bold").setBackground("#30283F").setFontColor("#F5F1FF");
    sh.setFrozenRows(1); sh.setRightToLeft(true);
  }
  return sh;
}

/* ---------- state (open / closed, end time) ---------- */
function state_() {
  var p = PropertiesService.getScriptProperties();
  var st = p.getProperty("state") || "idle", end = +(p.getProperty("endAt") || 0);
  if (st === "open" && end && Date.now() >= end) st = "closed";   /* closes by itself when time is up */
  return { state: st, endAt: end };
}
function votesCount_() { return Math.max(0, sheet_("الأصوات", ["الوقت", "رمز الموبايل", "رقم المتسابق"]).getLastRow() - 1); }

function contestants_() {
  return sheet_("المتسابقين", ["الرقم", "الاسم", "الكروب"]).getDataRange().getValues().slice(1)
    .filter(function (r) { return r[0] !== "" && r[1]; })
    .map(function (r) { return { id: String(r[0]), name: String(r[1]).trim(), group: String(r[2] || "").trim().toUpperCase() }; });
}

function doGet(e) {
  var prm = (e && e.parameter) || {}, s = state_();
  var out = { ok: true, state: s.state, endAt: s.endAt, now: Date.now(), votes: votesCount_() };
  if (prm.op === "list") out.people = contestants_();
  return json_(out);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    var d = JSON.parse(e.postData.contents || "{}");
    if (d.op === "vote") return json_(vote_(d));
    if (!keyOk_(d.key)) return json_({ ok: false, error: "key" });
    if (d.op === "open") return json_(open_(d));
    if (d.op === "close") { PropertiesService.getScriptProperties().setProperty("state", "closed"); return json_({ ok: true, state: "closed" }); }
    if (d.op === "reset") return json_(reset_());
    if (d.op === "judges") return json_(judges_(d));
    if (d.op === "getJudges") return json_({ ok: true, top: judgesTop_(), people: contestants_() });
    if (d.op === "results") return json_(results_());
    if (d.op === "check") return json_({ ok: true });
    return json_({ ok: false, error: "bad_request" });
  } catch (err) {
    return json_({ ok: false, error: "server", detail: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function keyOk_(k) {
  var cache = CacheService.getScriptCache(), fails = parseInt(cache.get("fails") || "0", 10);
  if (fails >= 15) return false;
  if (SETTINGS.staffKey && String(SETTINGS.staffKey).length >= 8 && k === SETTINGS.staffKey) return true;
  cache.put("fails", String(fails + 1), 600);
  return false;
}

function vote_(d) {
  var s = state_();
  if (s.state !== "open") return { ok: false, error: s.state === "idle" ? "notyet" : "closed" };
  var dev = String(d.device || "").replace(/[^a-z0-9-]/gi, "").slice(0, 64), cid = String(d.cid || "");
  if (dev.length < 16) return { ok: false, error: "invalid" };
  var valid = contestants_().some(function (p) { return p.id === cid; });
  if (!valid) return { ok: false, error: "invalid" };
  var sh = sheet_("الأصوات", ["الوقت", "رمز الموبايل", "رقم المتسابق"]), n = sh.getLastRow() - 1;
  if (n > 0) {
    var devs = sh.getRange(2, 2, n, 1).getValues();
    for (var i = 0; i < devs.length; i++) if (String(devs[i][0]) === dev) return { ok: false, error: "duplicate", cid: String(sh.getRange(i + 2, 3).getValue()) };
  }
  sh.appendRow([new Date(), dev, cid]);
  return { ok: true };
}

function open_(d) {
  var m = Math.max(0.25, Math.min(60, +d.minutes || 5)), end = Date.now() + Math.round(m * 60000);
  var p = PropertiesService.getScriptProperties();
  p.setProperty("state", "open"); p.setProperty("endAt", String(end));
  return { ok: true, state: "open", endAt: end, now: Date.now() };
}

/* for rehearsals: wipe the votes and go back to "not started" */
function reset_() {
  var sh = sheet_("الأصوات", ["الوقت", "رمز الموبايل", "رقم المتسابق"]);
  if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  var p = PropertiesService.getScriptProperties();
  p.setProperty("state", "idle"); p.deleteProperty("endAt");
  return { ok: true, state: "idle" };
}

function judges_(d) {
  var top = (d.top || []).map(String).slice(0, 5), people = contestants_(), byId = {};
  people.forEach(function (p) { byId[p.id] = p; });
  if (top.length !== 5 || top.some(function (id) { return !byId[id]; }) || new Set(top).size !== 5) return { ok: false, error: "invalid" };
  var sh = sheet_("الحكام", ["المركز", "رقم المتسابق", "الاسم", "آخر تعديل"]);
  if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  top.forEach(function (id, i) { sh.appendRow([i + 1, id, byId[id].name, new Date()]); });
  return { ok: true, top: top };
}
function judgesTop_() {
  var v = sheet_("الحكام", ["المركز", "رقم المتسابق", "الاسم", "آخر تعديل"]).getDataRange().getValues().slice(1);
  v.sort(function (a, b) { return a[0] - b[0]; });
  return v.map(function (r) { return String(r[1]); }).slice(0, 5);
}

function results_() {
  var people = contestants_(), top = judgesTop_(), count = {}, total = 0;
  var sh = sheet_("الأصوات", ["الوقت", "رمز الموبايل", "رقم المتسابق"]), n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 3, n, 1).getValues().forEach(function (r) { var k = String(r[0]); count[k] = (count[k] || 0) + 1; total++; });
  var rows = people.map(function (p) {
    var k = top.indexOf(p.id), j = k >= 0 ? JUDGE_POINTS[k] : 0, v = count[p.id] || 0;
    var c = total ? CROWD_WEIGHT * v / total : 0;
    return { id: p.id, name: p.name, group: p.group, votes: v, j: j, c: c, t: j + c };
  });
  rows.sort(function (a, b) { return b.t - a.t || b.votes - a.votes || a.name.localeCompare(b.name); });
  return { ok: true, total: total, judgesReady: top.length === 5, state: state_().state, rows: rows };
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
