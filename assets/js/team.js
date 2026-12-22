/* Aurora – team page: registrant lists, WhatsApp tickets, QR check-in at the door */
(function () {
  "use strict";
  var A = window.AURORA || {}, C = A.competition || {};
  var $ = function (id) { return document.getElementById(id); };
  var qsa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var END = C.endpoint || "", J = A.session || {}, SEND = J.endpoint || "";
  var LIVE_S = /^https:\/\/script\.google\.com\//.test(SEND);
  var MODE_STORE = "aurora-staff-mode", mode = sget(MODE_STORE) === "sess" ? "sess" : "comp", sessErr = "";
  var KEY_STORE = "aurora-staff";
  /* one colour per group: speakers purple, audience green, school students gold, teachers red */
  var TYPE = { participant: "متسابق", audience: "جمهور", student: "طالب مدرسة", teacher: "أستاذ مرافق", session: "حضور الجلسة" };
  var key = "", db = { participants: [], audience: [], schools: [], session: [] }, sessName = "", tab = "scan";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function L(v) { return v && typeof v === "object" ? (v.ar || "") : (v || ""); }
  function plain(s) { return String(s || "").replace(/[⁦-⁩]/g, ""); }
  function callS(op, extra) { return LIVE_S ? call(op, extra, SEND) : Promise.resolve({ ok: false, error: "nolink" }); }
  /* both lists with one key: the competition sheet and the sessions sheet */
  function loadAll() {
    return Promise.all([call("list"), callS("list")]).then(function (rs) {
      var c = rs[0], j = rs[1];
      if (c && c.ok) { db.participants = c.participants || []; db.audience = c.audience || []; db.schools = c.schools || []; }
      if (j && j.ok) { db.session = j.people || []; sessName = j.session || ""; sessErr = ""; }
      else sessErr = !LIVE_S ? "صفحة الجلسات بعدها مو مربوطة بالشيت مالها."
        : j && j.error === "key" ? "رمز التيم بكود الجلسات مو نفس رمز المسابقة. خلّيه نفسه."
        : j && j.error === "locked" ? "كود الجلسات قفل الدخول 10 دقايق بسبب محاولات غلط كثيرة. انطر 10 دقايق بدون ما تحاول، وبعدين اطلع وادخل."
        : j && j.error === "server" ? "صار خطأ بكود الجلسات: " + (j.detail || "") 
        : "ما گدرنا نوصل لكود الجلسات. تأكد بالنشر إن Who has access = Anyone. (" + ((j && j.error) || "net") + ")";
      return (c && c.ok) || (j && j.ok) ? { ok: true } : (c || j || { ok: false, error: "net" });
    });
  }
  function sget(k) { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function sset(k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) {} }

  function call(op, extra, end) {
    var body = { action: "staff", key: key, op: op };
    for (var k in extra || {}) body[k] = extra[k];
    return fetch(end || END, { method: "POST", body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: "net" }; });
  }

  /* ---------- login ---------- */
  var ERR = {
    key: "الرمز غلط.",
    locked: "انقفل الدخول 10 دقايق بسبب محاولات غلط كثيرة. جرب بعدين.",
    net: "ما گدرنا نوصل. تأكد من النت وجرب مرة ثانية.",
    server: "صار خطأ بالنظام. جرب مرة ثانية."
  };
  function showApp(on) {
    $("loginBox").hidden = on; $("appBox").hidden = !on; $("logoutBtn").hidden = !on;
  }
  function login(k) {
    key = k;
    $("loginBtn").disabled = true; $("loginErr").textContent = "";
    return loadAll().then(function (r) {
      $("loginBtn").disabled = false;
      if (r && r.ok) { sset(KEY_STORE, key); showApp(true); setMode(mode); return; }
      key = ""; sset(KEY_STORE, "");
      showApp(false);
      $("loginErr").textContent = ERR[(r && r.error) || "net"] || ERR.server;
    });
  }
  $("loginForm").addEventListener("submit", function (e) { e.preventDefault(); login($("keyInput").value.trim()); });
  $("logoutBtn").addEventListener("click", function () { stopCam(); key = ""; sset(KEY_STORE, ""); $("keyInput").value = ""; showApp(false); });

  /* ---------- stats ---------- */
  function renderStats() {
    if (mode === "sess") {
      var j = db.session || [], jin = j.filter(function (x) { return x.inAt; }).length;
      $("stats").innerHTML = '<div class="tm-stat tm-stat-j" style="grid-column:1/-1"><b>' + esc(sessName || L(J.title) || "الجلسة") + "</b><span><i>" + j.length + "</i> سجّلوا</span><span><i>" + jin + "</i> دخلوا</span></div>" +
        (sessErr ? '<p class="c-err tm-note-j" style="grid-column:1/-1">' + esc(sessErr) + "</p>" : "");
      return;
    }
    var p = db.participants, a = db.audience;
    var pc = p.filter(function (x) { return x.confirmed; }).length;
    var pin = p.filter(function (x) { return x.inAt; }).length, ain = a.filter(function (x) { return x.inAt; }).length;
    var sc = db.schools || [], ss = sc.filter(function (x) { return x.type === "student"; }).length, sin = sc.filter(function (x) { return x.type === "student" && x.inAt; }).length;
    var tin = sc.filter(function (x) { return x.type === "teacher" && x.inAt; }).length;
    var sg = sc.filter(function (x) { return x.type === "teacher"; }).length;
    $("stats").innerHTML =
      '<div class="tm-stat tm-stat-p"><b>المتسابقين</b><span><i>' + p.length + "</i> سجّلوا</span><span><i>" + pc + "</i> مؤكد</span><span><i>" + pin + "</i> دخلوا</span></div>" +
      '<div class="tm-stat tm-stat-a"><b>الجمهور</b><span><i>' + a.length + "</i> حجزوا</span><span><i>" + ain + "</i> دخلوا</span></div>" +
      '<div class="tm-stat tm-stat-s"><b>طلاب المدارس</b><span><i>' + ss + "</i> طالب</span><span><i>" + sin + "</i> دخلوا</span></div>" +
      '<div class="tm-stat tm-stat-t"><b>الأساتذة</b><span><i>' + sg + "</i> أستاذ</span><span><i>" + tin + "</i> دخلوا</span></div>";
  }

  /* ---------- lists ---------- */
  function ticketUrl(x) { return new URL("ticket.html?" + (x.type === "session" ? "k=s&" : "") + "t=" + x.token, location.href).href; }
  var DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  function jWhen() {
    var out = [], m = String(J.date || "").match(/^(\d{4})-(\d{2})-(\d{2})$/), tm = String(J.time || "").match(/^(\d{1,2}):(\d{2})$/);
    if (m) out.push(DAYS[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + " " + (+m[3]) + " " + MONTHS[+m[2] - 1]);
    function h(x) { return ((+x[1]) % 12 || 12) + ":" + x[2] + " " + (+x[1] < 12 ? "الصبح" : +x[1] < 17 ? "العصر" : "المساء"); }
    var te = String(J.timeEnd || "").match(/^(\d{1,2}):(\d{2})$/);
    if (tm) out.push("من الساعة " + h(tm) + (te ? " لـ " + h(te) : ""));
    return out.join(" ");
  }
  function waLink(x) {
    var n = String(x.phone || "").replace(/\D/g, "");
    if (n[0] === "0") n = "964" + n.slice(1);
    if (!/^9647\d{9}$/.test(n)) return "";
    var first = String(x.name || "").split(/\s+/)[0];
    if (x.type === "session") {
      var jl = ["هلا " + first + " 👋", "تم حجز مكانك بـ" + L(J.title) + (L(J.topic) ? " (" + L(J.topic) + ")" : "") + " ✅", "",
                "هذا رابط تذكرتك، افتحه وراوي الـ QR على الباب يوم الجلسة:", ticketUrl(x), ""];
      if (jWhen()) jl.push("📅 " + jWhen());
      if (L(J.place)) jl.push("📍 " + plain(L(J.place)) + (J.placeMap ? "\n" + J.placeMap : ""));
      if (L(J.fee)) jl.push("💵 الرسوم: " + plain(L(J.fee)));
      jl.push("", "تذكرتك تدخّل شخص واحد بس، فلا تشاركها ويا أحد.");
      return "https://wa.me/" + n + "?text=" + encodeURIComponent(jl.join("\n"));
    }
    var when = (C.stages && C.stages.length)
      ? C.stages.filter(function (st) { return L(st.when); }).map(function (st) { return plain(L(st.name) + ": " + L(st.when)); }).join("، ")
      : plain([L(C.date), L(C.time)].filter(Boolean).join(" "));
    var lines = [
      "هلا " + first + " 👋",
      x.type === "participant" || x.type === "student"
        ? "تم تأكيد تسجيلك كمتسابق بـ" + L(C.name) + " ✅"
        : x.type === "teacher"
        ? "تم تأكيد تسجيلك كأستاذ مرافق لطلاب " + (x.school || "مدرستكم") + " بـ" + L(C.name) + " ✅"
        : "تم حجز مقعدك كجمهور بـ" + L(C.name) + " ✅",
      "",
      "هذا رابط تذكرتك، افتحه وراوي الـ QR على الباب يوم المسابقة:",
      ticketUrl(x),
      ""
    ];
    if (when) lines.push("📅 " + when);
    if (L(C.place)) lines.push("📍 " + plain(L(C.place)) + (C.placeMap ? "\n" + C.placeMap : ""));
    lines.push("", "تذكرتك تدخّل شخص واحد بس، فلا تشاركها ويا أحد.");
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(lines.join("\n"));
  }
  function statusPill(x) {
    if (x.inAt) return '<span class="tm-pill tm-in">دخل ' + esc(x.inAt) + "</span>";
    if (x.confirmed) return '<span class="tm-pill tm-ok">مؤكد</span>';
    if (x.status === "مرفوض") return '<span class="tm-pill tm-no">مرفوض</span>';
    return '<span class="tm-pill tm-wait">' + esc(x.status || "بانتظار المراجعة") + "</span>";
  }
  function renderList() {
    if (tab === "scan") return;
    var items = tab === "participant" ? db.participants : tab === "schools" ? (db.schools || []) : tab === "session" ? (db.session || []) : db.audience;
    var q = $("search").value.trim().toLowerCase();
    if (q) items = items.filter(function (x) { return (x.name + " " + x.code + " " + x.phone + " " + (x.school || "") + " " + (x.insta || "")).toLowerCase().indexOf(q) >= 0; });
    $("listHint").textContent = tab === "participant"
      ? "المتسابقين الجدد يتأكدون تلقائياً. التذكرة تطلع بس للي حالته «مؤكد»، فإذا أحد حالته غير هيچ، غيّرها من الجدول واضغط «تحديث»."
      : tab === "session" ? (sessErr || "الكل تذاكرهم جاهزة. دز لكل واحد تذكرته بالواتساب.")
      : tab === "schools" ? "كل مدرسة: الأستاذ المرافق وطلابه. تذاكرهم جاهزة كلها، وكل واحد تنبعث تذكرته على رقمه."
      : "تذاكر الجمهور جاهزة كلها.";
    $("list").innerHTML = items.length ? items.map(function (x) {
      var wa = x.confirmed ? waLink(x) : "";
      return '<li class="tm-row tm-t-' + esc(x.type) + '">' +
        '<div class="tm-who"><b>' + esc(x.name) + ' <small class="tm-type tm-type-' + esc(x.type) + '">' + esc(TYPE[x.type] || "") + "</small></b>" +
          (x.school ? "<span>" + esc(x.school) + (x.grade ? " · " + esc(x.grade) : "") + "</span>" : "") +
          (x.type === "session" && x.age ? "<span>العمر " + esc(x.age) + "</span>" : "") +
          (x.insta ? '<span><a class="tm-ig" href="https://instagram.com/' + encodeURIComponent(x.insta) + '" target="_blank" rel="noopener" dir="ltr">@' + esc(x.insta) + "</a></span>" : "") +
          '<span dir="ltr">' + esc(x.code) + (x.group ? " · " + esc(x.group) : "") + "</span></div>" +
        statusPill(x) +
        '<div class="tm-acts">' +
          (wa ? '<a class="btn btn-green tm-sm" href="' + esc(wa) + '" target="_blank" rel="noopener">دز التذكرة بالواتساب</a>' : "") +
          (x.confirmed ? '<button class="btn btn-ghost tm-sm" type="button" data-copy="' + esc(ticketUrl(x)) + '">نسخ الرابط</button>' : "") +
        "</div></li>";
    }).join("") : '<li class="tm-empty">ماكو أحد هنا بعد.</li>';
  }
  function renderAll() { renderStats(); renderList(); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (!b) return;
    var v = b.getAttribute("data-copy");
    var done = function () { var o = b.textContent; b.textContent = "انتسخ ✓"; setTimeout(function () { b.textContent = o; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { prompt("انسخ الرابط:", v); });
    else prompt("انسخ الرابط:", v);
  });
  $("search").addEventListener("input", renderList);
  $("refreshBtn").addEventListener("click", function () {
    var b = this; b.disabled = true; b.textContent = "لحظة…";
    loadAll().then(function (r) {
      b.disabled = false; b.textContent = "تحديث";
      if (r && r.ok) renderAll(); else if (r && r.error === "key") $("logoutBtn").click();
    });
  });

  /* ---------- competition / sessions ---------- */
  function setMode(m) {
    mode = m === "sess" ? "sess" : "comp"; sset(MODE_STORE, mode);
    qsa("[data-mode]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode") === mode ? "true" : "false"); });
    qsa(".tm-tabs [data-m]").forEach(function (b) { var v = b.getAttribute("data-m"); b.hidden = !(v === "both" || v === mode); });
    $("tabs").classList.toggle("tm-sess-tabs", mode === "sess");
    $("manualCode").placeholder = mode === "sess" ? "J-0001" : "P-0001 / A-0001 / S-0001";
    var cur = document.querySelector('.tm-tabs [data-tab="' + tab + '"]');
    if (!cur || cur.hidden) document.querySelector('.tm-tabs [data-tab="scan"]').click();
    renderAll();
  }
  qsa("[data-mode]").forEach(function (b) { b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); }); });

  /* ---------- tabs ---------- */
  qsa("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      tab = b.getAttribute("data-tab");
      qsa("[data-tab]").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      qsa("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== (tab === "scan" ? "scan" : "list"); });
      if (tab !== "scan") { stopCam(); $("search").value = ""; renderList(); }
    });
  });

  /* ---------- check-in ---------- */
  var busy = false, lastText = "", lastAt = 0, resumeTimer = 0;
  function show(kind, title, sub, type) {
    var r = $("result");
    r.className = "tm-result tm-r-" + kind;
    r.innerHTML = '<div class="tm-r-icon" aria-hidden="true">' + ({ ok: "✓", again: "!", no: "✕" }[kind]) + "</div>" +
      (type && TYPE[type] ? '<span class="tm-type tm-type-' + type + '">' + esc(TYPE[type]) + "</span>" : "") +
      "<b>" + esc(title) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") +
      '<button class="btn btn-ghost tm-sm" type="button" id="nextBtn">امسح الجاي</button>';
    r.hidden = false;
    if (navigator.vibrate) navigator.vibrate(kind === "ok" ? 80 : [60, 60, 60]);
    $("nextBtn").onclick = resume;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(resume, kind === "ok" ? 2500 : 5000);
  }
  function resume() { clearTimeout(resumeTimer); $("result").hidden = true; busy = false; }
  function checkin(payload) {
    busy = true;
    show("again", "لحظة…", "");
    clearTimeout(resumeTimer);
    var toSess = payload.sess; delete payload.sess;
    return (toSess ? callS("checkin", payload) : call("checkin", payload)).then(function (r) {
      if (!r || !r.ok) {
        if (r && r.error === "key") { $("logoutBtn").click(); return; }
        show("no", "ما گدرنا نوصل", "تأكد من النت وجرب مرة ثانية.");
        return;
      }
      var who = (r.name || "") + (r.type ? " · " + TYPE[r.type] : "");
      if (r.result === "ok") show("ok", "أهلاً " + r.name + "!", (r.school ? r.school + " · " : "") + r.code + " · خلّيه يدخل", r.type);
      else if (r.result === "again") show("again", "هالتذكرة انمسحت قبل الساعة " + r.at, who + " · تأكد إنه نفس الشخص", r.type);
      else if (r.result === "pending") show("no", "التسجيل بعده ما متأكد", who + " · حالته: " + (r.status || "بانتظار المراجعة"), r.type);
      else show("no", "تذكرة غير صالحة", "هذا مو QR تذكرة أورورا، أو التذكرة مو موجودة.");
      if (r.result === "ok") {
        var list = r.type === "participant" ? db.participants : r.type === "audience" ? db.audience : r.type === "session" ? (db.session || []) : (db.schools || []);
        list.forEach(function (x) { if (x.code === r.code) x.inAt = new Date().toTimeString().slice(0, 5); });
        renderStats();
      }
    });
  }
  function onText(text) {
    var now = Date.now();
    if (busy || (text === lastText && now - lastAt < 60000)) return;   /* the same QR still in front of the camera */
    lastText = text; lastAt = now;
    var m = String(text).match(/[?&]t=([a-f0-9]{32})/) || String(text).match(/^([a-f0-9]{32})$/);
    if (!m) { busy = true; show("no", "تذكرة غير صالحة", "هذا مو QR تذكرة أورورا."); return; }
    checkin({ t: m[1], sess: /[?&]k=s(&|$)/.test(String(text)) });
  }
  $("manualForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("manualCode").value.trim().toUpperCase().replace(/\s/g, "");
    if (!/^[PASJ]-?\d{1,4}$/.test(v)) { $("camErr").textContent = "اكتب رقم الطلب مثل P-0001 أو A-0001 أو S-0001 أو J-0001 (الجلسة)."; return; }
    $("camErr").textContent = "";
    var m = v.match(/^([PASJ])-?(\d{1,4})$/);
    v = m[1] + "-" + ("000" + m[2]).slice(-4);
    $("manualCode").value = "";
    checkin({ code: v, sess: m[1] === "J" });
  });

  /* ---------- camera ---------- */
  var stream = null, detector = null, timer = 0, canvas = null, ctx = null;
  function loadJsQR() {
    return new Promise(function (ok, fail) {
      if (window.jsQR) return ok();
      var s = document.createElement("script");
      s.src = "assets/vendor/jsQR.min.js?v=20261213-1"; s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  function pickDetector() {
    if (!("BarcodeDetector" in window)) return loadJsQR();
    return window.BarcodeDetector.getSupportedFormats().then(function (f) {
      if (f.indexOf("qr_code") >= 0) { detector = new window.BarcodeDetector({ formats: ["qr_code"] }); return; }
      return loadJsQR();
    }, loadJsQR);
  }
  function tick() {
    var v = $("video");
    if (!stream) return;
    if (!busy && v.readyState >= 2) {
      if (detector) {
        detector.detect(v).then(function (codes) { if (codes && codes[0]) onText(codes[0].rawValue); }, function () {});
      } else if (window.jsQR) {
        var w = v.videoWidth, h = v.videoHeight, k = Math.min(1, 640 / Math.max(w, h));
        if (w && h) {
          canvas = canvas || document.createElement("canvas"); ctx = ctx || canvas.getContext("2d", { willReadFrequently: true });
          canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          var img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          var code = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
          if (code && code.data) onText(code.data);
        }
      }
    }
    timer = setTimeout(tick, 220);
  }
  function startCam() {
    $("camErr").textContent = "";
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $("camErr").textContent = "هالمتصفح ما يدعم الكاميرا. افتح الصفحة بـ Chrome أو Safari، أو اكتب رقم الطلب.";
      return;
    }
    $("camBtn").disabled = true; $("camBtn").textContent = "لحظة…";
    pickDetector().then(function () {
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    }).then(function (s) {
      stream = s;
      var v = $("video"); v.srcObject = s; v.setAttribute("playsinline", ""); v.play();
      $("cam").classList.add("on");
      $("camBtn").hidden = true;
      tick();
    }).catch(function (err) {
      $("camBtn").disabled = false; $("camBtn").textContent = "شغّل الكاميرا";
      $("camErr").textContent = err && err.name === "NotAllowedError"
        ? "ما سمحت للكاميرا. اضغط على القفل جنب الرابط واسمح بالكاميرا، وبعدين حدّث الصفحة."
        : "ما گدرنا نشغّل الكاميرا. جرب متصفح ثاني، أو اكتب رقم الطلب.";
    });
  }
  function stopCam() {
    clearTimeout(timer);
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    $("video").srcObject = null;
    $("cam").classList.remove("on");
    $("camBtn").hidden = false; $("camBtn").disabled = false; $("camBtn").textContent = "شغّل الكاميرا";
  }
  $("camBtn").addEventListener("click", startCam);
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopCam(); });

  /* ---------- start ---------- */
  if (!/^https:\/\/script\.google\.com\//.test(END)) $("loginErr").textContent = "الصفحة مو مربوطة بالنظام بعد.";
  var saved = sget(KEY_STORE);
  if (saved) login(saved); else showApp(false);
})();
