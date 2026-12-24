/* Aurora – session registration (session.html): name, age, WhatsApp → QR ticket */
(function () {
  "use strict";
  var A = window.AURORA || {}, J = A.session || {}, links = A.links || {};
  var $ = function (id) { return document.getElementById(id); };
  var LIVE = /^https:\/\/script\.google\.com\//.test(J.endpoint || "");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function L(v) { return v && typeof v === "object" ? (v.ar || "") : (v || ""); }
  function num(v) { return String(v || "").replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }); }
  function phone(v) {
    v = num(v).replace(/\D/g, "");
    if (v.indexOf("964") === 0) v = "0" + v.slice(3);
    if (v.length === 10 && v[0] === "7") v = "0" + v;
    return /^07\d{9}$/.test(v) ? v : "";
  }
  var DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  function fmtDate(d) {
    var m = String(d || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return d || "";
    var x = new Date(+m[1], +m[2] - 1, +m[3]);
    return DAYS[x.getDay()] + " " + (+m[3]) + " " + MONTHS[+m[2] - 1];
  }
  function fmtTime(t) {
    var m = String(t || "").match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return t || "";
    var h = +m[1], ap = h < 12 ? "الصبح" : h < 17 ? "العصر" : "المساء";
    return (h % 12 || 12) + ":" + m[2] + " " + ap;
  }

  /* ---------- page text ---------- */
  $("jTitle").textContent = L(J.title) || "جلسة أورورا";
  if (L(J.topic)) { $("jTopic").textContent = L(J.topic); $("jTopic").hidden = false; }
  $("jIntro").textContent = L(J.intro);
  var f = "";
  if (J.date) f += "<div><dt>اليوم</dt><dd>" + esc(fmtDate(J.date)) + "</dd></div>";
  f += "<div><dt>الساعة</dt><dd" + (J.time ? ">" + esc(fmtTime(J.time) + (J.timeEnd ? " – " + fmtTime(J.timeEnd) : "")) : ' class="soon">تُعلن قريباً') + "</dd></div>";
  f += "<div><dt>المكان</dt><dd" + (L(J.place) ? ">" + (J.placeMap ? '<a class="c-map" href="' + esc(J.placeMap) + '" target="_blank" rel="noopener">' + esc(L(J.place)) + " ↗</a>" : esc(L(J.place))) : ' class="soon">يُعلن قريباً') + "</dd></div>";
  if (L(J.fee)) f += "<div><dt>الرسوم</dt><dd>" + esc(L(J.fee)) + "</dd></div>";
  $("jFacts").innerHTML = f;

  function closed(text) {
    $("regBox").innerHTML = '<div class="c-closed"><p>' + esc(text) + "</p>" +
      (links.instagram ? '<a class="btn btn-ghost" href="' + esc(links.instagram) + '" target="_blank" rel="noopener">تابعنا على إنستغرام</a>' : "") + "</div>";
  }
  var st = J.status || "soon";
  var m0 = String(J.date || "").match(/^\d{4}-\d{2}-\d{2}$/) && String(J.time || "").match(/^(\d{1,2}):(\d{2})$/);
  var start = m0 ? Date.parse(J.date + "T" + ("0" + m0[1]).slice(-2) + ":" + m0[2] + ":00+03:00") : NaN;
  if (!isNaN(start) && Date.now() >= start) closed("خلصت الجلسة، شكراً لكل اللي حضروا 💜 تابعونا حتى توصلكم الجلسة الجاية.");
  else if (st === "full") closed("تم اكتمال العدد! ننتظركم بالجلسات الجاية 💜");
  else if (st === "closed") closed("التسجيل بالجلسة مسدود.");
  else if (st !== "open" || !LIVE) closed("التسجيل ينفتح قريباً. تابعنا حتى توصلك أول.");
  else fetch(J.endpoint).then(function (r) { return r.json(); }).then(function (s) {
    if (s && s.ok && !s.open) closed("التسجيل بالجلسة مسدود.");
    else if (s && s.ok && s.full) closed("تم اكتمال العدد! ننتظركم بالجلسات الجاية 💜");
  }).catch(function () {});

  /* ---------- register ---------- */
  function ig(v) {
    var s = String(v || "").trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/[\/?#].*$/, "").replace(/^@+/, "");
    return /^[A-Za-z0-9._]{1,30}$/.test(s) ? s : "";
  }
  var ERR = {
    insta: "اكتب يوزر حسابك بالإنستا بالإنكليزي، مثل @aurora.iq",
    name3: "اكتب اسمك الثلاثي.",
    age: "اكتب عمرك بالأرقام.",
    phone: "اكتب رقم واتساب عراقي صحيح، مثل 07701234567.",
    duplicate: "هذا الرقم مسجّل قبل. إذا ضاعت تذكرتك راسلنا.",
    full: "تم اكتمال العدد، ننتظركم بالجلسات الجاية 💜",
    closed: "التسجيل بالجلسة مسدود.",
    invalid: "تأكد من المعلومات وجرب مرة ثانية.",
    net: "ما گدرنا نوصل. تأكد من النت وجرب مرة ثانية.",
    server: "صار خطأ بالنظام. جرب مرة ثانية."
  };
  var form = $("jForm");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("jName").value.trim().replace(/\s+/g, " "), age = num($("jAge").value).replace(/\D/g, ""), ph = phone($("jPhone").value), el = $("jErr");
    if (name.split(" ").length < 3) { el.textContent = ERR.name3; return; }
    if (!age || +age < 6 || +age > 99) { el.textContent = ERR.age; return; }
    if (!ph) { el.textContent = ERR.phone; return; }
    var insta = ig($("jInsta").value);
    if (!insta) { el.textContent = ERR.insta; return; }
    el.textContent = "";
    var b = $("jSend"); if (b.disabled) return;
    b.disabled = true; b.textContent = "لحظة…";
    fetch(J.endpoint, { method: "POST", body: JSON.stringify({ type: "session", name: name, age: age, phone: ph, insta: insta, website: $("jWebsite").value }) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: "net" }; })
      .then(function (r) {
        if (r && r.ok && /^[a-f0-9]{32}$/.test(r.t || "")) return done(r);
        b.disabled = false; b.textContent = "احجز مكانك";
        el.textContent = ERR[(r && r.error) || "net"] || ERR.server;
      });
  });

  function done(r) {
    var href = "ticket.html?k=s&t=" + r.t, url = new URL(href, location.href).href;
    $("regBox").innerHTML =
      '<div class="c-done" role="status" tabindex="-1">' +
        '<div class="c-tick" aria-hidden="true">✓</div>' +
        "<h3>انحجز مكانك بالجلسة!</h3>" +
        '<p class="c-code">رقم طلبك: <b dir="ltr">' + esc(r.code) + "</b></p>" +
        "<p>هاي تذكرتك، افتحها وراوي الـ QR على الباب يوم الجلسة.</p>" +
        '<div class="c-acts c-tk-acts"><a class="btn btn-green" href="' + esc(href) + '">افتح تذكرتك</a>' +
        '<button class="btn btn-ghost" type="button" id="jCopy">نسخ رابط التذكرة</button></div>' +
        '<p class="c-small">انسخ رابط تذكرتك واحفظه عندك، حتى ترجعلها بأي وقت.</p>' +
      "</div>";
    var d = $("regBox").querySelector(".c-done"); d.focus(); d.scrollIntoView({ behavior: "smooth", block: "center" });
    $("jCopy").onclick = function () {
      var b = this;
      function ok() { b.textContent = "انتسخ الرابط ✓"; setTimeout(function () { b.textContent = "نسخ رابط التذكرة"; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { prompt("", url); });
      else prompt("", url);
    };
  }
})();
