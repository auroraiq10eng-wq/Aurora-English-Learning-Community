/* Aurora – competition page: participant + audience registration */
(function () {
  "use strict";
  var A = window.AURORA || {}, C = A.competition || {}, links = A.links || {};
  var $ = function (id) { return document.getElementById(id); };
  var qs = function (s, r) { return (r || document).querySelector(s); };
  var qsa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SOON = "يُعلن قريباً";
  var DEMO = !/^https:\/\/script\.google\.com\//.test(C.endpoint || "");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function text(id, v) { var el = $(id); if (el) el.textContent = v || ""; }

  /* ---------- page text ---------- */
  text("cName", C.name);
  text("cIntro", C.intro);
  text("cJudging", C.judging);
  text("cFee", (C.fee || "") + " للمتسابق الواحد");
  text("feeInline", C.fee);
  qsa(".js-fee").forEach(function (el) { el.textContent = C.fee || ""; });
  text("pickJoinSub", C.fee ? "الرسوم " + C.fee : "");
  text("year", new Date().getFullYear());
  $("cRules").innerHTML = (C.rules || []).map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("");
  $("cFacts").innerHTML = [["الموعد", [C.date, C.time].filter(Boolean).join(" · ")], ["المكان", C.place], ["آخر يوم للتسجيل", C.deadline]]
    .map(function (f) { return "<div><dt>" + f[0] + "</dt><dd" + (f[1] ? "" : ' class="soon"') + ">" + esc(f[1] || SOON) + "</dd></div>"; }).join("");

  var pay = C.pay || {}, on = pay.online || {}, cash = pay.cash || {};
  text("payNum", on.number);
  text("payHolder", on.holder ? "باسم: " + on.holder + " (تأكد يطلعلك نفس الاسم قبل ما تحوّل)" : "");
  text("cashPlace", cash.place);
  text("cashShort", cash.place);
  text("cashHours", cash.hours ? "الأوقات: " + cash.hours : "");

  /* ---------- copy number ---------- */
  $("copyNum").addEventListener("click", function () {
    var b = this, n = on.number || "";
    function done() { b.textContent = "انتسخ ✓"; setTimeout(function () { b.textContent = "نسخ الرقم"; }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(n).then(done, select);
    else select();
    function select() { var r = document.createRange(); r.selectNodeContents($("payNum")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  });

  /* ---------- helpers ---------- */
  function phone(v) {
    v = String(v || "").replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/\D/g, "");
    if (v.indexOf("964") === 0) v = "0" + v.slice(3);
    if (v.length === 10 && v[0] === "7") v = "0" + v;
    return /^07\d{9}$/.test(v) ? v : "";
  }
  var ERR = {
    duplicate: "هذا الرقم مسجّل قبل. إذا تريد تعدّل شي، راسلنا على الواتساب.",
    full: "اكتمل العدد، شكراً لاهتمامك! تابعنا على الإنستا للفعاليات الجاية.",
    closed: "التسجيل مسدود هسه.",
    invalid: "اكو معلومة ناقصة أو غلط، تأكد منها وجرب مرة ثانية.",
    no_image: "لازم ترفع صورة الوصل.",
    too_big: "الصورة كبيرة، جرب صورة ثانية.",
    net: "ما گدرنا نوصل، تأكد من النت وجرب مرة ثانية."
  };
  function send(data) {
    if (DEMO) return new Promise(function (ok) { setTimeout(function () { ok({ ok: true, code: (data.type === "audience" ? "A" : "P") + "-DEMO", demo: true }); }, 900); });
    return fetch(C.endpoint, { method: "POST", body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: "net" }; });
  }
  function doneBox(box, title, code, lines) {
    box.innerHTML =
      '<div class="c-done" role="status" tabindex="-1">' +
        '<div class="c-tick" aria-hidden="true">✓</div>' +
        "<h3>" + esc(title) + "</h3>" +
        '<p class="c-code">رقم طلبك: <b dir="ltr">' + esc(code) + "</b></p>" +
        lines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") +
        '<p class="c-muted c-small">صوّر هالشاشة واحتفظ برقم طلبك.</p>' +
      "</div>";
    var d = qs(".c-done", box); d.focus(); d.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function closedBox(box, msg) {
    box.innerHTML = '<div class="c-closed"><p>' + esc(msg) + "</p>" +
      (links.instagram ? '<a class="btn btn-ghost" href="' + esc(links.instagram) + '" target="_blank" rel="noopener">تابعنا على إنستغرام</a>' : "") + "</div>";
  }

  /* ---------- open / closed ---------- */
  function applyStatus(s) {
    if (s.p === "closed") { closedBox($("joinBox"), "تسجيل المتسابقين مسدود هسه."); $("pickJoin").classList.add("is-off"); text("pickJoinSub", "التسجيل مسدود"); }
    if (s.p === "full") { closedBox($("joinBox"), ERR.full); $("pickJoin").classList.add("is-off"); text("pickJoinSub", "اكتمل العدد"); }
    if (s.a === "closed") { closedBox($("seatBox"), "حجز مقاعد الجمهور مسدود هسه."); $("pickSeat").classList.add("is-off"); }
    if (s.a === "full") { closedBox($("seatBox"), "اكتملت مقاعد الجمهور، شكراً لاهتمامك!"); $("pickSeat").classList.add("is-off"); }
  }
  var ended = C.closesAt && Date.now() >= Date.parse(C.closesAt);
  if (ended) { closedBox($("joinBox"), "انتهى تسجيل المتسابقين. نشوفكم بالمسابقة!"); $("pickJoin").classList.add("is-off"); text("pickJoinSub", "انتهى التسجيل"); }
  applyStatus({ p: C.participantsOpen === false ? "closed" : "", a: C.audienceOpen === false ? "closed" : "" });
  if (!DEMO) {
    fetch(C.endpoint).then(function (r) { return r.json(); }).then(function (s) {
      if (!s || !s.ok || ended) return;
      applyStatus({
        p: !s.participants.open ? "closed" : s.participants.full ? "full" : "",
        a: !s.audience.open ? "closed" : s.audience.full ? "full" : ""
      });
    }).catch(function () {});
  }
  if (DEMO) {
    var note = document.createElement("p");
    note.className = "c-demo";
    note.textContent = "نسخة تجريبية: التسجيل هنا ما ينحفظ.";
    document.body.insertBefore(note, document.body.firstChild.nextSibling);
  }

  /* ---------- participant wizard ---------- */
  var form = $("joinForm");
  if (form) {
    var step = 1, image = "";
    var err = function (n, m) { var el = qs('[data-err="' + n + '"]', form); if (el) el.textContent = m || ""; };
    var show = function (n) {
      step = n;
      qsa(".c-step", form).forEach(function (f) { f.hidden = +f.getAttribute("data-step") !== n; });
      qsa(".c-steps li").forEach(function (li) {
        var k = +li.getAttribute("data-step");
        li.classList.toggle("done", k < n);
        if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
      $("join").scrollIntoView({ behavior: "smooth", block: "start" });
      var first = qs('.c-step[data-step="' + n + '"] input, .c-step[data-step="' + n + '"] select', form);
      if (first && n !== 3) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
    };
    var method = function () { var r = qs('input[name="method"]:checked', form); return r ? r.value : ""; };

    function check1() {
      if (!$("pName").value.trim() || $("pName").value.trim().split(/\s+/).length < 3) return "اكتب اسمك الثلاثي.";
      if (!$("pAge").value) return "اختار عمرك.";
      if (!phone($("pPhone").value)) return "اكتب رقم واتساب عراقي صحيح، مثل 07701234567.";
      if (!phone($("pGuardian").value)) return "اكتب رقم ولي الأمر صحيح، مثل 07701234567.";
      return "";
    }
    qsa("[data-next]", form).forEach(function (b) {
      b.addEventListener("click", function () {
        var to = +b.getAttribute("data-next");
        if (to === 2) { var e1 = check1(); err(1, e1); if (e1) return; }
        if (to === 3) {
          if (!method()) { err(2, "اختار طريقة الدفع."); return; }
          err(2, "");
          text("proofLegend", method() === "cash" ? "ارفع صورة استمارة مكتبة كنانة" : "ارفع سكرين شوت التحويل");
        }
        show(to);
      });
    });
    qsa("[data-back]", form).forEach(function (b) { b.addEventListener("click", function () { show(+b.getAttribute("data-back")); }); });
    qsa('input[name="method"]', form).forEach(function (r) {
      r.addEventListener("change", function () {
        qsa(".c-pay", form).forEach(function (p) { p.hidden = p.getAttribute("data-pay") !== r.value; });
        err(2, "");
      });
    });

    function ready() { $("joinSend").disabled = !(image && $("cGuardian").checked && $("cRulesOk").checked); }
    $("cGuardian").addEventListener("change", ready);
    $("cRulesOk").addEventListener("change", ready);

    /* shrink the photo + drop EXIF/GPS by redrawing it on a canvas */
    $("proof").addEventListener("change", function () {
      var f = this.files && this.files[0];
      image = ""; ready(); err(3, "");
      if (!f) return;
      if (!/^image\//.test(f.type)) { err(3, "اختار صورة، مو ملف ثاني."); return; }
      text("dropText", "لحظة، نجهّز الصورة…");
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () {
        var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
        image = cv.toDataURL("image/jpeg", 0.82);
        URL.revokeObjectURL(url);
        $("proofPrev").src = image; $("proofPrev").hidden = false;
        $("drop").classList.add("has-img");
        text("dropText", "✓ تمام. تريد تغيرها؟ اضغط مرة ثانية");
        ready();
      };
      img.onerror = function () { URL.revokeObjectURL(url); text("dropText", "اضغط هنا واختار الصورة"); err(3, "ما گدرنا نفتح الصورة. جرب سكرين شوت أو صورة ثانية."); };
      img.src = url;
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (step !== 3 || $("joinSend").disabled) return;
      var b = $("joinSend"); b.disabled = true; b.textContent = "جاري الإرسال…"; err(3, "");
      send({
        type: "participant",
        name: $("pName").value.trim(), age: $("pAge").value, school: $("pSchool").value.trim(),
        phone: phone($("pPhone").value), guardian: phone($("pGuardian").value),
        method: method(), image: image, consent: true, website: $("pWebsite").value
      }).then(function (r) {
        if (r && r.ok) {
          doneBox($("joinBox"), "استلمنا طلبك والوصل!", r.code, [
            "راح نراجع الدفع ونأكدلك تسجيلك على الواتساب.",
            "بعد التأكيد توصلك تذكرتك (QR) حتى تدخل بيها يوم المسابقة."
          ]);
        } else {
          b.disabled = false; b.textContent = "أرسل التسجيل";
          err(3, ERR[(r && r.error) || "net"] || ERR.net);
        }
      });
    });
  }

  /* ---------- audience ---------- */
  var sf = $("seatForm");
  if (sf) {
    sf.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("aName").value.trim(), ph = phone($("aPhone").value), el = $("seatErr");
      if (!name) { el.textContent = "اكتب اسمك."; return; }
      if (!ph) { el.textContent = "اكتب رقم واتساب عراقي صحيح، مثل 07701234567."; return; }
      el.textContent = "";
      var b = $("seatSend"); b.disabled = true; b.textContent = "جاري الحجز…";
      send({ type: "audience", name: name, phone: ph, age: $("aAge").value.replace(/\D/g, ""), website: $("aWebsite").value })
        .then(function (r) {
          if (r && r.ok) {
            doneBox($("seatBox"), "تم حجز مقعدك!", r.code, ["تذكرتك (QR) توصلك على الواتساب قبل المسابقة، وتدخل بيها من الباب."]);
          } else {
            b.disabled = false; b.textContent = "احجز مقعدي";
            el.textContent = ERR[(r && r.error) || "net"] || ERR.net;
          }
        });
    });
  }

  /* ---------- seasonal theme: same switch as the main site (content.js season.theme) ---------- */
  (function () {
    var q = (location.search.match(/[?&]theme=([a-z]+)/) || [])[1];
    var theme = q ? (q === "none" ? "" : q) : ((A.season && A.season.theme) || "");
    if (theme !== "christmas") return;
    document.documentElement.classList.add("theme-christmas");

    /* string of lights under the top bar */
    var lights = document.querySelector(".xmas-lights");
    function hangLights() {
      if (!lights) return;
      var n = Math.max(8, Math.round(innerWidth / 46)), html = "";
      for (var i = 0; i < n; i++) html += '<i style="--i:' + i + ';inset-inline-start:' + ((i + .5) * 100 / n).toFixed(2) + '%"></i>';
      lights.innerHTML = html;
    }
    hangLights(); addEventListener("resize", hangLights);

    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var cv = document.createElement("canvas");
    cv.className = "snow"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), flakes = [], W = 0, H = 0, dpr = 1, raf = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, Math.max(28, W * H / 14000)));
      while (flakes.length < n) flakes.push(flake(true));
      flakes.length = n;
    }
    function flake(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: .8 + Math.random() * 2.2,
               v: .25 + Math.random() * .8, a: Math.random() * 6.28, s: .004 + Math.random() * .01, o: .35 + Math.random() * .5 };
    }
    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.a += f.s; f.y += f.v; f.x += Math.sin(f.a) * .4;
        if (f.y > H + 6 || f.x < -10 || f.x > W + 10) { flakes[i] = flake(false); continue; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fillStyle = "rgba(245,241,255," + f.o + ")"; ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    size(); tick();
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelAnimationFrame(raf); else { cancelAnimationFrame(raf); tick(); }
    });
  })();

  /* no long-press save on images */
  document.addEventListener("contextmenu", function (e) { if (e.target.tagName === "IMG") e.preventDefault(); });
})();
