/* Aurora – personal entry ticket with QR (ticket.html?t=TOKEN) */
(function () {
  "use strict";
  var A = window.AURORA || {}, links = A.links || {};
  /* ?k=s = a ticket for an Aurora session (its own sheet), otherwise the competition */
  var SESS = /[?&]k=s(&|$)/.test(location.search);
  var J = A.session || {};
  var C = SESS ? { endpoint: J.endpoint, name: J.title, date: J.date, time: J.time, timeEnd: J.timeEnd, place: J.place, placeMap: J.placeMap, topic: J.topic, fee: J.fee } : (A.competition || {});
  var $ = function (id) { return document.getElementById(id); };
  var lang = "ar";
  var token = (location.search.match(/[?&]t=([a-f0-9]{32})/) || [])[1] || "";
  var data = null, state = "loading";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function L(v) { return v && typeof v === "object" ? (v[lang] || v.ar || "") : (v || ""); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var T = {
    title:     { ar: "تذكرتك | أورورا", en: "Your ticket | Aurora" },
    kicker:    { ar: "تذكرة دخول", en: "Entry ticket" },
    participant: { ar: "متسابق", en: "Speaker" },
    audience:  { ar: "جمهور", en: "Audience" },
    student:   { ar: "طالب", en: "Student" },
    teacher:   { ar: "أستاذ مرافق", en: "Accompanying teacher" },
    session:   { ar: "حضور الجلسة", en: "Session guest" },
    fee:       { ar: "الرسوم", en: "Fee" },
    showJ:     { ar: "راوي هالـ QR على الباب يوم الجلسة. وخذ سكرين شوت حتى تبقى عندك حتى بدون نت.", en: "Show this QR at the door on the day. Take a screenshot so you have it even without internet." },
    map:       { ar: "افتح الخريطة", en: "Open the map" },
    with:      { ar: "بالتعاون مع", en: "In partnership with" },
    copy:      { ar: "نسخ رابط التذكرة", en: "Copy ticket link" },
    copied:    { ar: "انتسخ الرابط ✓", en: "Link copied ✓" },
    keepLink:  { ar: "واحفظ رابط هالصفحة عندك، حتى ترجعلها بأي وقت.", en: "Keep this page's link so you can come back to it any time." },
    when:      { ar: "الموعد", en: "When" },
    where:     { ar: "المكان", en: "Where" },
    soon:      { ar: "يُعلن قريباً", en: "To be announced" },
    show:      { ar: "راوي هالـ QR على الباب يوم المسابقة. وخذ سكرين شوت حتى تبقى عندك حتى بدون نت.", en: "Show this QR at the door on the day. Take a screenshot so you have it even without internet." },
    keep:      { ar: "التذكرة تدخّل شخص واحد ومرة وحدة، فلا تشاركها ويا أحد.", en: "Each ticket lets one person in, once, so please don't share it." },
    loading:   { ar: "لحظة، نجيب تذكرتك…", en: "One moment, getting your ticket…" },
    pendingT:  { ar: "تذكرتك بعدها ما جاهزة", en: "Your ticket isn't ready yet" },
    pending:   { ar: "بعدنا نراجع الدفع مالتك. أول ما نأكده، تشتغل تذكرتك على نفس هذا الرابط.", en: "We're still checking your payment. As soon as it's confirmed, your ticket will work on this same link." },
    invalidT:  { ar: "التذكرة مو موجودة", en: "Ticket not found" },
    invalid:   { ar: "تأكد إنك فاتح الرابط كامل مثل ما وصلك. وإذا المشكلة بقت، راسلنا على الواتساب.", en: "Make sure you opened the full link you received. If it still doesn't work, message us on WhatsApp." },
    netT:      { ar: "ما گدرنا نجيب التذكرة", en: "We couldn't load the ticket" },
    net:       { ar: "تأكد من النت وحدّث الصفحة.", en: "Check your connection and refresh the page." },
    retry:     { ar: "حاول مرة ثانية", en: "Try again" },
    wa:        { ar: "راسلنا على الواتساب", en: "Message us on WhatsApp" }
  };
  function t(k) { return (T[k] && T[k][lang]) || ""; }

  function waHref() {
    var n = String(links.whatsapp || "").replace(/\D/g, "");
    if (n[0] === "0") n = "964" + n.slice(1);
    return n ? "https://wa.me/" + n : "";
  }

  var DAYS = { ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
  var MONTHS = { ar: ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
  function fmtDate(d) {
    var m = String(d || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return d || "";
    var x = new Date(+m[1], +m[2] - 1, +m[3]);
    return lang === "ar" ? DAYS.ar[x.getDay()] + " " + (+m[3]) + " " + MONTHS.ar[+m[2] - 1] : DAYS.en[x.getDay()] + ", " + MONTHS.en[+m[2] - 1] + " " + (+m[3]);
  }
  function fmtTime(tm) {
    var m = String(tm || "").match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return tm || "";
    var h = +m[1];
    return (h % 12 || 12) + ":" + m[2] + " " + (lang === "ar" ? (h < 12 ? "الصبح" : h < 17 ? "العصر" : "المساء") : (h < 12 ? "AM" : "PM"));
  }
  function qrSvg(text) {
    if (typeof qrcode !== "function") return "";
    var q = qrcode(0, "M"); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  function message(titleKey, textKey, retry) {
    var wa = waHref();
    return '<div class="tk-msg">' +
      "<h1>" + esc(t(titleKey)) + "</h1><p>" + esc(t(textKey)) + "</p>" +
      '<div class="tk-acts">' +
        (retry ? '<button class="btn btn-primary" type="button" id="tkRetry">' + esc(t("retry")) + "</button>" : "") +
        (wa ? '<a class="btn btn-ghost" href="' + esc(wa) + '" target="_blank" rel="noopener">' + esc(t("wa")) + "</a>" : "") +
      "</div></div>";
  }

  function render() {
    document.title = t("title");
    var box = $("tkBox");
    if (state === "loading") { box.innerHTML = '<p class="tk-loading">' + esc(t("loading")) + "</p>"; return; }
    if (state === "pending") { box.innerHTML = message("pendingT", "pending"); return; }
    if (state === "invalid") { box.innerHTML = message("invalidT", "invalid"); return; }
    if (state === "net") { box.innerHTML = message("netT", "net", true); $("tkRetry").onclick = load; return; }

    var url = location.href.split("?")[0].split("#")[0] + "?" + (SESS ? "k=s&" : "") + "t=" + token;
    var when = SESS ? [fmtDate(C.date), fmtTime(C.time) + (C.timeEnd ? " – " + fmtTime(C.timeEnd) : "")].filter(Boolean).join(" · ") : (C.stages && C.stages.length)
      ? C.stages.map(function (st) { return L(st.name) + ": " + (L(st.when) || t("soon")); }).join("\n")
      : [L(C.date), L(C.time)].filter(Boolean).join(" · ");
    var place = esc(L(C.place) || t("soon"));
    if (SESS && L(C.place) && C.placeMap) place = '<a class="tk-map" href="' + esc(C.placeMap) + '" target="_blank" rel="noopener">' + esc(L(C.place)) + " ↗</a>";
    else if (L(C.place) && C.placeMap) place += '<br><a class="tk-map" href="' + esc(C.placeMap) + '" target="_blank" rel="noopener">' + esc(t("map")) + " ↗</a>";
    box.innerHTML =
      '<article class="tk-card tk-' + esc(data.type) + '">' +
        '<header class="tk-head">' +
          '<p class="tk-kicker">' + esc(t("kicker")) + "</p>" +
          '<p class="tk-event">' + esc(L(C.name)) + "</p>" +
          (SESS && L(C.topic) ? '<p class="tk-partner"><span>' + esc(L(C.topic)) + "</span></p>" : "") +
          ((C.partner && L(C.partner.name)) ? '<p class="tk-partner">' + ((C.partner.logo) ? '<img src="' + esc(C.partner.logo) + '" alt="" draggable="false">' : "") + "<span>" + esc(t("with")) + " " + esc(L(C.partner.name)) + "</span></p>" : "") +
        "</header>" +
        '<div class="tk-body">' +
          '<span class="tk-badge">' + esc(t(data.type)) + "</span>" +
          '<h1 class="tk-name">' + esc(data.name) + "</h1>" +
          (data.school ? '<p class="tk-school">' + esc(data.school) + "</p>" : "") +
          '<div class="tk-qr" role="img" aria-label="QR">' + qrSvg(url) + "</div>" +
          '<p class="tk-code" dir="ltr">' + esc(data.code) + "</p>" +
        "</div>" +
        '<div class="tk-cut" aria-hidden="true"></div>' +
        '<dl class="tk-facts">' +
          "<div><dt>" + esc(t("when")) + "</dt><dd>" + esc(when || t("soon")) + "</dd></div>" +
          "<div><dt>" + esc(t("where")) + "</dt><dd>" + place + "</dd></div>" +
          (SESS && L(C.fee) ? "<div><dt>" + esc(t("fee")) + "</dt><dd>" + esc(L(C.fee)) + "</dd></div>" : "") +
        "</dl>" +
      "</article>" +
      '<p class="tk-note">' + esc(t(SESS ? "showJ" : "show")) + "</p>" +
      '<p class="tk-note">' + esc(t("keepLink")) + "</p>" +
      '<div class="tk-acts"><button class="btn btn-ghost" type="button" id="tkCopy">' + esc(t("copy")) + "</button></div>" +
      '<p class="tk-note tk-faint">' + esc(t("keep")) + "</p>";
    $("tkCopy").onclick = function () {
      var b = this;
      function done() { b.textContent = t("copied"); setTimeout(function () { b.textContent = t("copy"); }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { prompt("", url); });
      else prompt("", url);
    };
  }

  function load() {
    state = "loading"; render();
    if (!token) { state = "invalid"; render(); return; }
    if (!/^https:\/\/script\.google\.com\//.test(C.endpoint || "")) { state = "net"; render(); return; }
    fetch(C.endpoint + "?t=" + token)
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (r && r.ok && r.type && r.name) { data = r; state = "ok"; }
        else state = r && r.error === "pending" ? "pending" : "invalid";
        render();
      })
      .catch(function () { state = "net"; render(); });
  }

  /* language (same choice as the rest of the site) */
  var langBtn = $("langBtn");
  function setLang(next) {
    lang = next === "en" ? "en" : "ar";
    var root = document.documentElement;
    root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr";
    langBtn.textContent = lang === "ar" ? "English" : "العربية";
    langBtn.setAttribute("lang", lang === "ar" ? "en" : "ar");
    store("aurora-lang", lang);
    render();
  }
  langBtn.addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar"); });
  lang = store("aurora-lang") === "en" ? "en" : "ar";
  setLang(lang);
  load();
})();
