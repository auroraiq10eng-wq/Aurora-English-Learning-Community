/* Aurora – school registration: one teacher + up to N students (schools.html) */
(function () {
  "use strict";
  var A = window.AURORA || {}, C = A.competition || {}, SC = C.schools || {};
  var $ = function (id) { return document.getElementById(id); };
  var qsa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var MAX = Math.max(1, parseInt(SC.maxStudents, 10) || 3);
  var GRADES = ["أول متوسط", "ثاني متوسط", "ثالث متوسط", "رابع إعدادي", "خامس إعدادي", "سادس إعدادي"];
  var LIVE = /^https:\/\/script\.google\.com\//.test(C.endpoint || "");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function L(v) { return v && typeof v === "object" ? (v.ar || "") : (v || ""); }
  function phone(v) {
    v = String(v || "").replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/\D/g, "");
    if (v.indexOf("964") === 0) v = "0" + v.slice(3);
    if (v.length === 10 && v[0] === "7") v = "0" + v;
    return /^07\d{9}$/.test(v) ? v : "";
  }

  /* ---------- page text ---------- */
  var pt = C.partner || {};
  if (L(pt.name)) {
    var pb = $("cPartner"); pb.hidden = false;
    pb.innerHTML = "<span>" + esc(L(C.name)) + " · بالتعاون مع " + esc(L(pt.name)) + "</span>";
    if (pt.logo) { $("cPLogo").src = pt.logo; $("cPLogo").alt = L(pt.name); $("cPLogo").hidden = false; $("cX").hidden = false; }
  }
  $("sIntro").textContent = "الأستاذ المرافق يسجل نفسه ويا طلابه (لحد " + MAX + " طلاب). المشاركة مجانية، وكل واحد تطلعله تذكرة QR يدخل بيها.";
  $("maxNote").textContent = "(لحد " + MAX + ")";
  $("cRules").innerHTML = (C.rules || []).map(function (r) { return "<li>" + esc(L(r)) + "</li>"; }).join("");

  /* ---------- students ---------- */
  var box = $("students"), uid = 0;
  function studentCard() {
    uid++;
    var n = uid;
    var d = document.createElement("div");
    d.className = "s-card";
    d.innerHTML =
      '<div class="s-card-head"><b class="s-num"></b><button type="button" class="s-del" aria-label="احذف الطالب">حذف</button></div>' +
      '<div class="c-field"><label for="stName' + n + '">اسم الطالب الثلاثي</label><input id="stName' + n + '" class="st-name" type="text" maxlength="80" required></div>' +
      '<div class="c-row">' +
        '<div class="c-field"><label for="stGrade' + n + '">المرحلة الدراسية</label><select id="stGrade' + n + '" class="st-grade" required><option value="">اختار</option>' +
          GRADES.map(function (g) { return "<option>" + g + "</option>"; }).join("") + "</select></div>" +
        '<div class="c-field"><label for="stAge' + n + '">العمر</label><select id="stAge' + n + '" class="st-age" required><option value="">اختار</option>' +
          [12, 13, 14, 15, 16, 17, 18].map(function (a) { return "<option>" + a + "</option>"; }).join("") + "</select></div>" +
      "</div>" +
      '<div class="c-field"><label for="stPhone' + n + '">رقم الطالب أو ولي أمره (واتساب)</label><input id="stPhone' + n + '" class="st-phone" type="tel" inputmode="tel" dir="ltr" placeholder="07xx xxx xxxx" required></div>';
    d.querySelector(".s-del").addEventListener("click", function () { d.remove(); renumber(); });
    box.appendChild(d);
    renumber();
    return d;
  }
  function renumber() {
    var cards = qsa(".s-card", box);
    cards.forEach(function (c, i) {
      c.querySelector(".s-num").textContent = "الطالب " + (i + 1);
      c.querySelector(".s-del").hidden = cards.length === 1;
    });
    $("addStudent").hidden = cards.length >= MAX;
  }
  $("addStudent").addEventListener("click", function () {
    if (qsa(".s-card", box).length >= MAX) return;
    studentCard().querySelector("input").focus();
  });
  studentCard();

  /* ---------- open / closed ---------- */
  function closed(msg) {
    $("regBox").innerHTML = '<div class="c-closed"><p>' + esc(msg) + "</p></div>";
  }
  var ended = C.closesAt && Date.now() >= Date.parse(C.closesAt);
  if (SC.open === false) closed("تسجيل المدارس مسدود هسه.");
  else if (ended) closed("انتهى التسجيل. نشوفكم بالمسابقة!");

  /* ---------- send ---------- */
  var ERR = {
    invalid: "اكو معلومة ناقصة أو غلط. تأكد منها وجرب مرة ثانية.",
    count: "عدد الطلاب لازم يكون من 1 لحد " + MAX + ".",
    closed: "تسجيل المدارس مسدود هسه.",
    net: "ما گدرنا نوصل. تأكد من النت وجرب مرة ثانية.",
    server: "صار خطأ بالنظام. جرب مرة ثانية."
  };
  function check() {
    if (!$("sSchool").value.trim()) return "اكتب اسم المدرسة.";
    if ($("sTeacher").value.trim().split(/\s+/).length < 3) return "اكتب اسم الأستاذ الثلاثي.";
    if (!phone($("sTeacherPhone").value)) return "اكتب رقم واتساب الأستاذ صحيح، مثل 07701234567.";
    var cards = qsa(".s-card", box);
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], k = "الطالب " + (i + 1) + ": ";
      if (c.querySelector(".st-name").value.trim().split(/\s+/).length < 3) return k + "اكتب اسمه الثلاثي.";
      if (!c.querySelector(".st-grade").value) return k + "اختار المرحلة.";
      if (!c.querySelector(".st-age").value) return k + "اختار العمر.";
      if (!phone(c.querySelector(".st-phone").value)) return k + "اكتب رقم واتساب صحيح، مثل 07701234567.";
    }
    if (!$("okParents").checked) return "أشّر إن أولياء أمور الطلاب موافقين.";
    if (!$("okRules").checked) return "أشّر إنكم قريتوا الشروط.";
    return "";
  }
  function waLink(num, name, t) {
    var n = phone(num); if (!n) return "";
    var url = new URL("ticket.html?t=" + t, location.href).href;
    var msg = "هلا " + String(name).split(/\s+/)[0] + " 👋\nتم تسجيلك بـ" + L(C.name) + " ✅\nهذا رابط تذكرتك، افتحه وراوي الـ QR على الباب يوم المسابقة:\n" + url;
    return "https://wa.me/964" + n.slice(1) + "?text=" + encodeURIComponent(msg);
  }
  $("schoolForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var m = check(); $("sErr").textContent = m; if (m) return;
    var students = qsa(".s-card", box).map(function (c) {
      return { name: c.querySelector(".st-name").value.trim(), grade: c.querySelector(".st-grade").value,
               age: c.querySelector(".st-age").value, phone: phone(c.querySelector(".st-phone").value) };
    });
    var body = { type: "school", school: $("sSchool").value.trim(), teacher: $("sTeacher").value.trim(),
                 teacherPhone: phone($("sTeacherPhone").value), students: students, consent: true, website: $("sWebsite").value };
    var b = $("sSend"); b.disabled = true; b.textContent = "جاري التسجيل…";
    var req = LIVE
      ? fetch(C.endpoint, { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: "net" }; })
      : Promise.resolve({ ok: true, group: "G-DEMO", people: [] });
    req.then(function (r) {
      if (!r || !r.ok) { b.disabled = false; b.textContent = "سجّل المدرسة"; $("sErr").textContent = ERR[(r && r.error) || "net"] || ERR.server; return; }
      var phones = [body.teacherPhone].concat(students.map(function (s) { return s.phone; }));
      var rows = (r.people || []).map(function (p, i) {
        var ok = /^[a-f0-9]{32}$/.test(p.t || "");
        var wa = ok && p.role !== "أستاذ" ? waLink(phones[i], p.name, p.t) : "";
        var url = ok ? new URL("ticket.html?t=" + p.t, location.href).href : "";
        return '<li class="s-done-row"><div><b>' + esc(p.name) + '</b><span>' + esc(p.role) + ' · <span dir="ltr">' + esc(p.code) + "</span></span></div>" +
          '<div class="c-acts">' + (ok ? '<a class="btn btn-ghost tm-sm" href="ticket.html?t=' + p.t + '" target="_blank" rel="noopener">افتح التذكرة</a>' +
            '<button class="btn btn-ghost tm-sm" type="button" data-copy-link="' + esc(url) + '">نسخ الرابط</button>' : "") +
          (wa ? '<a class="btn btn-green tm-sm" href="' + esc(wa) + '" target="_blank" rel="noopener">دزها للطالب</a>' : "") + "</div>" +
          (ok ? '<p class="c-tk-url" dir="ltr">' + esc(url) + "</p>" : "") + "</li>";
      }).join("");
      $("regBox").innerHTML =
        '<div class="c-done" role="status" tabindex="-1">' +
          '<div class="c-tick" aria-hidden="true">✓</div>' +
          "<h3>تم تسجيل المدرسة!</h3>" +
          '<p class="c-code">رقم المجموعة: <b dir="ltr">' + esc(r.group) + "</b></p>" +
          "<p>هذني تذاكر الأستاذ والطلاب. افتحوا كل تذكرة وخذوا سكرين شوت للـ QR ويا تفاصيلها، ودزوا لكل طالب تذكرته. وكل واحد يراوي الـ QR مالته على الباب.</p>" +
          '<p class="c-small">وهذني روابط التذاكر، احفظوها عندكم:</p>' +
          '<ul class="s-done-list">' + rows + "</ul>" +
          '<p class="c-muted c-small">صوّروا هالشاشة حتى تبقى عندكم أرقام الطلبات.</p>' +
        "</div>";
      var d = $("regBox").querySelector(".c-done"); d.focus(); d.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy-link]");
    if (!b) return;
    var url = b.getAttribute("data-copy-link"), o = b.textContent;
    function done() { b.textContent = "انتسخ ✓"; setTimeout(function () { b.textContent = o; }, 2000); }
    function select() { var box = b.closest("li").querySelector(".c-tk-url"); if (!box) return; var r = document.createRange(); r.selectNodeContents(box); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, select); else select();
  });
  document.addEventListener("contextmenu", function (e) { if (e.target.tagName === "IMG") e.preventDefault(); });
})();
