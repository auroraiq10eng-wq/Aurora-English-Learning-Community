/**
 * أورورا – نظام تسجيل مسابقة الخطابة
 * ------------------------------------
 * هذا الكود ينلصق بـ Google Apps Script من حساب أورورا (auroraiq10.eng@gmail.com).
 * يستلم التسجيلات من الموقع، ويحفظها بجدول، ويحفظ صور الوصولات بمجلد خاص بـ Drive.
 *
 * الإعدادات اللي تكدر تغيرها موجودة بالأسفل بـ SETTINGS.
 */

var SETTINGS = {
  participantsOpen: true,     // تسجيل المتسابقين مفتوح؟
  audienceOpen: true,         // تسجيل الجمهور مفتوح؟
  maxParticipants: 0,         // الحد الأقصى للمتسابقين (0 = بلا حد)
  maxAudience: 0,             // الحد الأقصى للجمهور (0 = بلا حد)
  folderName: "Aurora – وصولات المسابقة",
  maxImageBytes: 4 * 1024 * 1024
};

var P_SHEET = "المتسابقين";
var A_SHEET = "الجمهور";
var P_HEAD = ["رقم الطلب", "وقت التسجيل", "الاسم", "العمر", "رقم الواتساب", "رقم ولي الأمر", "المدرسة / المرحلة", "طريقة الدفع", "رابط الوصل", "الحالة", "ملاحظات الفريق", "رمز التذكرة", "وقت الدخول"];
var A_HEAD = ["رقم الطلب", "وقت التسجيل", "الاسم", "رقم الواتساب", "العمر", "الحالة", "رمز التذكرة", "وقت الدخول"];

/* ---------- الإعداد لأول مرة: شغّل هاي الدالة مرة وحدة ---------- */
function setup() {
  var ss = SpreadsheetApp.getActive();
  sheet_(ss, P_SHEET, P_HEAD);
  sheet_(ss, A_SHEET, A_HEAD);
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

/* ---------- الموقع يسأل: التسجيل مفتوح؟ ---------- */
function doGet(e) {
  var ss = SpreadsheetApp.getActive();
  var p = Math.max(0, ss.getSheetByName(P_SHEET).getLastRow() - 1);
  var a = Math.max(0, ss.getSheetByName(A_SHEET).getLastRow() - 1);
  return json_({
    ok: true,
    participants: { open: SETTINGS.participantsOpen, full: SETTINGS.maxParticipants > 0 && p >= SETTINGS.maxParticipants },
    audience: { open: SETTINGS.audienceOpen, full: SETTINGS.maxAudience > 0 && a >= SETTINGS.maxAudience }
  });
}

/* ---------- الموقع يدز تسجيل ---------- */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents || "{}");
    if (d.website) return json_({ ok: true, code: "X" });          // فخ للروبوتات
    if (d.type === "participant") return participant_(d);
    if (d.type === "audience") return audience_(d);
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
  var method = d.method === "cash" ? "نقداً – مكتبة كنانة" : "إلكتروني – سوبر كي";
  if (!name || phone.length < 10 || guardian.length < 10 || !(age >= 12 && age <= 18) || !d.consent) return json_({ ok: false, error: "invalid" });
  if (exists_(sh, 5, phone)) return json_({ ok: false, error: "duplicate" });

  var m = String(d.image || "").match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) return json_({ ok: false, error: "no_image" });
  var bytes = Utilities.base64Decode(m[2]);
  if (bytes.length > SETTINGS.maxImageBytes) return json_({ ok: false, error: "too_big" });

  var code = "P-" + pad_(count + 1);
  var file = folder_().createFile(Utilities.newBlob(bytes, m[1], code + " – " + name + "." + m[1].split("/")[1]));
  sh.appendRow([code, new Date(), name, age, "'" + phone, "'" + guardian, school, method, file.getUrl(), "بانتظار المراجعة", "", token_(), ""]);
  return json_({ ok: true, code: code });
}

function audience_(d) {
  if (!SETTINGS.audienceOpen) return json_({ ok: false, error: "closed" });
  var sh = SpreadsheetApp.getActive().getSheetByName(A_SHEET);
  var count = Math.max(0, sh.getLastRow() - 1);
  if (SETTINGS.maxAudience > 0 && count >= SETTINGS.maxAudience) return json_({ ok: false, error: "full" });

  var name = clean_(d.name, 80), phone = digits_(d.phone), age = clean_(d.age, 3);
  if (!name || phone.length < 10) return json_({ ok: false, error: "invalid" });
  if (exists_(sh, 4, phone)) return json_({ ok: false, error: "duplicate" });

  var code = "A-" + pad_(count + 1);
  sh.appendRow([code, new Date(), name, "'" + phone, age, "مؤكد", token_(), ""]);
  return json_({ ok: true, code: code });
}

/* ---------- أدوات صغيرة ---------- */
function exists_(sh, col, phone) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return false;
  var vals = sh.getRange(2, col, n, 1).getValues();
  for (var i = 0; i < vals.length; i++) if (digits_(vals[i][0]) === phone) return true;
  return false;
}
function clean_(v, max) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().replace(/^[=+\-@]+/, "").slice(0, max); }
function digits_(v) { return String(v == null ? "" : v).replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/\D/g, "").slice(0, 15); }
function pad_(n) { return ("000" + n).slice(-4); }
function token_() { return Utilities.getUuid().replace(/-/g, ""); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
