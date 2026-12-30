/* Aurora – competition page: participant + audience registration (Arabic / English) */
(function () {
  "use strict";
  var A = window.AURORA || {}, C = A.competition || {}, links = A.links || {};
  var $ = function (id) { return document.getElementById(id); };
  var qs = function (s, r) { return (r || document).querySelector(s); };
  var qsa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DEMO = !/^https:\/\/script\.google\.com\//.test(C.endpoint || "");
  var lang = "ar";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function text(id, v) { var el = $(id); if (el) el.textContent = v || ""; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  /* a content value may be plain text or { ar, en } */
  function L(v) { return v && typeof v === "object" ? (v[lang] || v.ar || "") : (v || ""); }

  /* ---------- page words ---------- */
  var T = {
    "doc.title":   { ar: "مسابقة الخطابة | أورورا", en: "Public Speaking Competition | Aurora" },
    "nav.home":    { ar: "الموقع الرئيسي", en: "Main site" },
    "nav.homeShort": { ar: "الرئيسية", en: "Home" },
    "pick.joinK":  { ar: "متسابق", en: "Speaker" },
    "pick.joinT":  { ar: "سجّل بالمسابقة", en: "Join the competition" },
    "pick.seatK":  { ar: "جمهور", en: "Audience" },
    "pick.seatT":  { ar: "احجز مقعدك", en: "Book your seat" },
    "pick.free":   { ar: "الحضور مجاني", en: "Free entry" },
    "pick.fee":    { ar: "الرسوم {fee}", en: "Fee: {fee}" },
    "pick.closed": { ar: "التسجيل مسدود", en: "Registration closed" },
    "pick.full":   { ar: "اكتمل العدد", en: "Fully booked" },
    "pick.ended":  { ar: "انتهى التسجيل", en: "Registration ended" },
    "fact.date":   { ar: "الموعد", en: "When" },
    "fact.place":  { ar: "المكان", en: "Where" },
    "map":         { ar: "افتح الخريطة", en: "Open the map" },
    "grp.see":     { ar: "شوف الأسماء", en: "See the names" },
    "grp.close":   { ar: "سد", en: "Close" },
    "h.stages":    { ar: "الكروبات والمواعيد", en: "Groups and dates" },
    "stages.text": { ar: "قسّمنا المتسابقين على 3 كروبات، كل كروب إله يومه: كروب A الثلاثاء 5 كانون الثاني، كروب B الأربعاء 6 كانون الثاني، كروب C الخميس 7 كانون الثاني، كلهم الساعة 9 الصبح. والنهائي يوم الخميس 7 كانون الثاني الساعة 11 الصبح.", en: "Speakers are split into 3 groups, each on its own day: Group A on Tuesday 5 January, Group B on Wednesday 6 January, Group C on Thursday 7 January, all at 9 AM. The final is on Thursday 7 January at 11 AM." },
    "h.prizes":    { ar: "الجوائز", en: "Prizes" },
    "fact.deadline": { ar: "آخر يوم للتسجيل", en: "Register by" },
    "soon":        { ar: "يُعلن قريباً", en: "To be announced" },
    "h.rules":     { ar: "شروط المشاركة", en: "Who can take part" },
    "h.judging":   { ar: "شلون نختار الفائزين", en: "How we pick the winners" },
    "h.fee":       { ar: "الاشتراك", en: "Taking part" },
    "fee.free":    { ar: "مجاني للمتسابقين والجمهور", en: "Free for speakers and audience" },
    "pick.freeJoin": { ar: "المشاركة مجانية", en: "Free to enter" },
    "partner":     { ar: "بالتعاون مع {partner}", en: "In partnership with {partner}" },
    "d.open":      { ar: "افتح تذكرتك", en: "Open your ticket" },
    "d.copy":      { ar: "نسخ رابط التذكرة", en: "Copy ticket link" },
    "d.copied":    { ar: "انتسخ الرابط ✓", en: "Link copied ✓" },
    "d.linkNote":  { ar: "انسخ رابط تذكرتك واحفظه عندك، حتى ترجعلها بأي وقت.", en: "Copy your ticket link and keep it, so you can open it again any time." },
    "fee.per":     { ar: "{fee} للمتسابق الواحد", en: "{fee} per speaker" },
    "fee.audience": { ar: "الحضور كجمهور مجاني.", en: "Coming as audience is free." },
    "h.join":      { ar: "تسجيل المتسابقين", en: "Speaker registration" },
    "steps.label": { ar: "خطوات التسجيل", en: "Registration steps" },
    "step.1":      { ar: "معلوماتك", en: "Your details" },
    "step.2":      { ar: "الدفع", en: "Payment" },
    "step.3":      { ar: "الوصل", en: "Receipt" },
    "f.fullName":  { ar: "الاسم الثلاثي", en: "Full name (three names)" },
    "f.age":       { ar: "العمر", en: "Age" },
    "f.choose":    { ar: "اختار", en: "Choose" },
    "f.school":    { ar: "المدرسة أو المرحلة", en: "School or grade" },
    "f.schoolName": { ar: "اسم المدرسة", en: "School name" },
    "f.grade":     { ar: "المرحلة الدراسية", en: "School year" },
    "g.7":  { ar: "أول متوسط", en: "Year 7 (1st intermediate)" },
    "g.8":  { ar: "ثاني متوسط", en: "Year 8 (2nd intermediate)" },
    "g.9":  { ar: "ثالث متوسط", en: "Year 9 (3rd intermediate)" },
    "g.10": { ar: "رابع إعدادي", en: "Year 10 (4th preparatory)" },
    "g.11": { ar: "خامس إعدادي", en: "Year 11 (5th preparatory)" },
    "g.12": { ar: "سادس إعدادي", en: "Year 12 (6th preparatory)" },
    "e.grade":     { ar: "اختار مرحلتك الدراسية.", en: "Choose your school year." },
    "e.school":    { ar: "اكتب اسم مدرستك.", en: "Write your school's name." },
    "f.optional":  { ar: "(اختياري)", en: "(optional)" },
    "f.myPhone":   { ar: "رقم الواتساب مالتك", en: "Your WhatsApp number" },
    "f.guardian":  { ar: "رقم ولي الأمر", en: "Parent or guardian's number" },
    "f.name":      { ar: "الاسم", en: "Name" },
    "f.phone":     { ar: "رقم الواتساب", en: "WhatsApp number" },
    "b.next":      { ar: "التالي", en: "Next" },
    "b.back":      { ar: "رجوع", en: "Back" },
    "b.paid":      { ar: "دفعت، كمّل", en: "I've paid, continue" },
    "b.copy":      { ar: "نسخ الرقم", en: "Copy number" },
    "b.copied":    { ar: "انتسخ ✓", en: "Copied ✓" },
    "b.send":      { ar: "سجّلني بالمسابقة", en: "Register me" },
    "b.sending":   { ar: "جاري الإرسال…", en: "Sending…" },
    "b.seat":      { ar: "احجز مقعدي", en: "Book my seat" },
    "b.booking":   { ar: "جاري الحجز…", en: "Booking…" },
    "b.insta":     { ar: "تابعنا على إنستغرام", en: "Follow us on Instagram" },
    "pay.how":     { ar: "شلون راح تدفع {fee}؟", en: "How will you pay {fee}?" },
    "pay.online":  { ar: "إلكتروني", en: "Online" },
    "pay.onlineSub": { ar: "تحويل بسوبر كي", en: "Transfer with SuperQi" },
    "pay.cash":    { ar: "نقداً", en: "Cash" },
    "pay.cashSub": { ar: "{place}", en: "{place}" },
    "pay.sendTo":  { ar: "حوّل {fee} على هذا الرقم بسوبر كي:", en: "Transfer {fee} to this number with SuperQi:" },
    "pay.holder":  { ar: "باسم: {holder} (تأكد يطلعلك نفس الاسم قبل ما تحوّل)", en: "Name on the account: {holder} (make sure you see the same name before you transfer)" },
    "pay.afterOnline": { ar: "بعد ما تحوّل، <b>خذ سكرين شوت للتحويل</b> وكمّل للخطوة الجاية.", en: "After you transfer, <b>take a screenshot of the transfer</b> and go on to the next step." },
    "pay.cashAt":  { ar: "ادفع {fee} نقداً بـ {place}.", en: "Pay {fee} in cash at {place}." },
    "pay.hours":   { ar: "الأوقات: {hours}", en: "Opening hours: {hours}" },
    "pay.afterCash": { ar: "بعد ما تدفع، <b>صوّر الاستمارة</b> اللي تاخذها من المكتبة وكمّل للخطوة الجاية.", en: "After you pay, <b>take a photo of the form</b> the library gives you and go on to the next step." },
    "proof.any":   { ar: "ارفع صورة الوصل", en: "Upload a photo of the receipt" },
    "proof.cash":  { ar: "ارفع صورة استمارة مكتبة كنانة", en: "Upload a photo of the Kenana Library form" },
    "proof.online": { ar: "ارفع سكرين شوت التحويل", en: "Upload the transfer screenshot" },
    "proof.privacy": { ar: "صورتك تتصغّر وتنمسح منها معلومات الموقع (GPS) قبل ما تنرفع، وما يشوفها غير فريق أورورا.", en: "Your photo is made smaller and its location data (GPS) is removed before upload. Only the Aurora team can see it." },
    "drop.pick":   { ar: "اضغط هنا واختار الصورة", en: "Tap here and choose the photo" },
    "drop.wait":   { ar: "لحظة، نجهّز الصورة…", en: "One moment, preparing the photo…" },
    "drop.ok":     { ar: "✓ تمام. تريد تغيرها؟ اضغط مرة ثانية", en: "✓ Done. Want to change it? Tap again" },
    "ok.guardian": { ar: "ولي أمري يعرف وموافق على مشاركتي بالمسابقة", en: "My parent or guardian knows and agrees to my taking part" },
    "ok.rules":    { ar: "قرأت الشروط، وخطابي من كتابتي بدون ذكاء اصطناعي", en: "I've read the rules, and I wrote my speech myself without AI" },
    "h.seat":      { ar: "حجز مقعد للجمهور", en: "Book an audience seat" },
    "seat.note":   { ar: "الحضور مجاني، بس نحتاج نعرف العدد. كل شخص يحجز لنفسه.", en: "Entry is free, but we need to know the numbers. Everyone books for themselves." },
    "e.name3":     { ar: "اكتب اسمك الثلاثي.", en: "Write your full name (three names)." },
    "e.age":       { ar: "اختار عمرك.", en: "Choose your age." },
    "e.phone":     { ar: "اكتب رقم واتساب عراقي صحيح، مثل 07701234567.", en: "Enter a valid Iraqi WhatsApp number, like 07701234567." },
    "e.guardian":  { ar: "اكتب رقم ولي الأمر صحيح، مثل 07701234567.", en: "Enter a valid parent or guardian number, like 07701234567." },
    "e.method":    { ar: "اختار طريقة الدفع.", en: "Choose how you will pay." },
    "e.notImage":  { ar: "اختار صورة، مو ملف ثاني.", en: "Choose a photo, not another kind of file." },
    "e.badImage":  { ar: "ما گدرنا نفتح الصورة. جرب سكرين شوت أو صورة ثانية.", en: "We couldn't open that photo. Try a screenshot or another photo." },
    "e.name":      { ar: "اكتب اسمك.", en: "Write your name." },
    "e.ageNum":    { ar: "اكتب عمرك بالأرقام، مثل 17.", en: "Write your age in numbers, e.g. 17." },
    "e.okGuardian": { ar: "أشّر إن ولي أمرك موافق على مشاركتك.", en: "Tick the box to confirm your parent or guardian agrees." },
    "e.okRules":   { ar: "أشّر إنك قريت الشروط.", en: "Tick the box to confirm you've read the rules." },
    "e.duplicate": { ar: "هذا الرقم مسجّل قبل. إذا تريد تعدّل شي، راسلنا على الواتساب.", en: "This number is already registered. If you want to change something, message us on WhatsApp." },
    "e.full":      { ar: "تم اكتمال العدد! ننتظركم بمسابقات أخرى أو فعاليات قادمة 💜", en: "We're fully booked! We look forward to seeing you at our next competitions or upcoming events 💜" },
    "e.closed":    { ar: "التسجيل مسدود هسه.", en: "Registration is closed right now." },
    "e.invalid":   { ar: "اكو معلومة ناقصة أو غلط، تأكد منها وجرب مرة ثانية.", en: "Something is missing or wrong. Check your details and try again." },
    "e.no_image":  { ar: "لازم ترفع صورة الوصل.", en: "You need to upload a photo of the receipt." },
    "e.too_big":   { ar: "الصورة كبيرة، جرب صورة ثانية.", en: "The photo is too big. Try another one." },
    "e.net":       { ar: "ما گدرنا نوصل، تأكد من النت وجرب مرة ثانية.", en: "We couldn't connect. Check your internet and try again." },
    "x.joinClosed": { ar: "تسجيل المتسابقين مسدود هسه.", en: "Speaker registration is closed right now." },
    "x.joinEnded": { ar: "انتهى تسجيل المتسابقين. نشوفكم بالمسابقة!", en: "Speaker registration has ended. See you at the competition!" },
    "x.seatClosed": { ar: "حجز مقاعد الجمهور مسدود هسه.", en: "Audience booking is closed right now." },
    "x.seatFull":  { ar: "تم اكتمال العدد! ننتظركم بمسابقات أخرى أو فعاليات قادمة 💜", en: "We're fully booked! We look forward to seeing you at our next competitions or upcoming events 💜" },
    "d.code":      { ar: "رقم طلبك:", en: "Your request number:" },
    "d.keep":      { ar: "صوّر هالشاشة واحتفظ برقم طلبك.", en: "Take a screenshot of this screen and keep your request number." },
    "d.joinTitle": { ar: "تم تسجيلك بالمسابقة!", en: "You're registered for the competition!" },
    "d.join1":     { ar: "تذكرتك (QR) جاهزة! افتحها وخذ سكرين شوت للـ QR ويا تفاصيل التذكرة، وراويها على الباب يوم المسابقة.", en: "Your ticket (QR code) is ready! Open it, take a screenshot of the QR code with the ticket details, and show it at the door on competition day." },
    "d.seatTitle": { ar: "تم حجز مقعدك!", en: "Your seat is booked!" },
    "d.seat1":     { ar: "تذكرتك (QR) جاهزة! افتحها وخذ سكرين شوت للـ QR ويا تفاصيل التذكرة، وراويها على الباب.", en: "Your ticket (QR code) is ready! Open it, take a screenshot of the QR code with the ticket details, and show it at the door." },
    "demo":        { ar: "نسخة تجريبية: التسجيل هنا ما ينحفظ.", en: "Demo version: registrations here are not saved." }
  };
  function vars() {
    var pay = C.pay || {}, on = pay.online || {}, cash = pay.cash || {};
    return { fee: L(C.fee), place: L(cash.place), hours: L(cash.hours), holder: L(on.holder), partner: L((C.partner || {}).name) };
  }
  function t(k) { var e = T[k], v = vars(); return (e ? e[lang] : k).replace(/\{(\w+)\}/g, function (m, n) { return v[n] || ""; }); }
  function th(k) { var e = T[k], v = vars(); return (e ? e[lang] : esc(k)).replace(/\{(\w+)\}/g, function (m, n) { return "<b>" + esc(v[n] || "") + "</b>"; }); }
  /* tx: give an element a word key, so it follows the language switch */
  function tx(el, k) { if (typeof el === "string") el = $(el); if (!el) return; if (k) { el.setAttribute("data-t", k); el.textContent = t(k); } else { el.removeAttribute("data-t"); el.textContent = ""; } }

  /* ---------- page text ---------- */
  function renderPage() {
    document.title = t("doc.title");
    qsa("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    qsa("[data-h]").forEach(function (el) { el.innerHTML = th(el.getAttribute("data-h")); });
    qsa("[data-ta]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-ta"))); });
    text("cName", L(C.name));
    text("cIntro", L(C.intro));
    text("cJudging", L(C.judging));
    $("cRules").innerHTML = (C.rules || []).map(function (r) { return "<li>" + esc(L(r)) + "</li>"; }).join("");
    var facts = (C.stages && C.stages.length)
      ? C.stages.map(function (st) { return [L(st.name), L(st.when), null, st.image, st.color]; })
      : [[t("fact.date"), [L(C.date), L(C.time)].filter(Boolean).join(" · ")]];
    facts.push([t("fact.place"), L(C.place), C.placeMap]);
    if (L(C.deadline)) facts.push([t("fact.deadline"), L(C.deadline)]);
    var fn = $("cFinalNote");
    if (!fn) { fn = document.createElement("p"); fn.id = "cFinalNote"; fn.className = "c-final-note"; $("cFacts").insertAdjacentElement("afterend", fn); }
    fn.textContent = L(C.finalNote); fn.hidden = !L(C.finalNote);
    $("cFacts").innerHTML = facts.map(function (f) {
      var val = esc(f[1] || t("soon"));
      if (f[2] && f[1]) val = '<a class="c-map" href="' + esc(f[2]) + '" target="_blank" rel="noopener">' + val + ' <span aria-hidden="true">↗</span></a>';
      var col = /^#[0-9a-f]{3,8}$/i.test(f[4] || "") ? ' style="--g:' + f[4] + '"' : "";
      /* a group with a names picture: the whole tile is a button that opens it */
      if (f[3]) return '<div class="c-grp"' + col + '><button type="button" data-img="' + esc(f[3]) + '" data-alt="' + esc(f[0]) + '">' +
        "<dt>" + esc(f[0]) + "</dt><dd>" + val + '</dd><span class="c-grp-hint">' + esc(t("grp.see")) + "</span></button></div>";
      return "<div" + (col ? ' class="c-grp c-grp-plain"' + col : "") + "><dt>" + esc(f[0]) + "</dt><dd" + (f[1] ? "" : ' class="soon"') + ">" + val + "</dd></div>";
    }).join("");
    text("cPrizes", L(C.prizes));
    var pt = C.partner || {}, pb = $("cPartner");
    if (pb && L(pt.name)) {
      pb.hidden = false;
      pb.innerHTML = "<span>" + esc(t("partner")) + "</span>";
      if (pt.logo && $("cPLogo")) { $("cPLogo").src = pt.logo; $("cPLogo").alt = L(pt.name); $("cPLogo").hidden = false; $("cX").hidden = false; }
    }
  }
  /* ---------- group names picture (lightbox) ---------- */
  var lb = null, lbBack = null;
  function closeLb() { if (!lb) return; lb.hidden = true; document.body.style.overflow = ""; if (lbBack) lbBack.focus(); }
  function openLb(src, alt, from) {
    if (!lb) {
      lb = document.createElement("div");
      lb.className = "c-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
      lb.innerHTML = '<button type="button" class="c-lb-x"></button><a class="c-lb-a" target="_blank" rel="noopener"><img alt=""></a>';
      document.body.appendChild(lb);
      lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("c-lb-x")) closeLb(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
    }
    var x = qs(".c-lb-x", lb); x.textContent = "✕"; x.setAttribute("aria-label", t("grp.close"));
    var im = qs("img", lb); im.src = src; im.alt = alt; qs(".c-lb-a", lb).href = src;   /* tap the picture to open it full size and zoom */
    lb.setAttribute("aria-label", alt);
    lbBack = from; lb.hidden = false; document.body.style.overflow = "hidden"; x.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".c-grp button[data-img]");
    if (b) openLb(b.getAttribute("data-img"), b.getAttribute("data-alt"), b);
  });

  var pickSub = $("pickJoinSub");
  text("year", new Date().getFullYear());

  /* ---------- language switch ---------- */
  var langBtn = $("langBtn");
  function setLang(next) {
    lang = next === "en" ? "en" : "ar";
    var root = document.documentElement;
    root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr";
    langBtn.textContent = lang === "ar" ? "English" : "العربية";
    langBtn.setAttribute("lang", lang === "ar" ? "en" : "ar");
    langBtn.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    renderPage();
    store("aurora-lang", lang);   /* same choice as the main site */
  }
  langBtn.addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar"); });

  /* ---------- helpers ---------- */
  function phone(v) {
    v = String(v || "").replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/\D/g, "");
    if (v.indexOf("964") === 0) v = "0" + v.slice(3);
    if (v.length === 10 && v[0] === "7") v = "0" + v;
    return /^07\d{9}$/.test(v) ? v : "";
  }
  function errKey(r) { var k = "e." + ((r && r.error) || "net"); return T[k] ? k : "e.net"; }
  function send(data) {
    if (DEMO) return new Promise(function (ok) { setTimeout(function () { ok({ ok: true, code: (data.type === "audience" ? "A" : "P") + "-DEMO", demo: true, t: "" }); }, 900); });
    return fetch(C.endpoint, { method: "POST", body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: "net" }; });
  }
  function span(k) { return '<span data-t="' + k + '">' + esc(t(k)) + "</span>"; }
  /* open + copy the personal ticket link, and show the link itself so it can be saved */
  function ticketLinks(token) {
    var url = new URL("ticket.html?t=" + token, location.href).href;
    return '<div class="c-acts c-tk-acts"><a class="btn btn-green" href="ticket.html?t=' + token + '" data-t="d.open">' + esc(t("d.open")) + "</a>" +
      '<button class="btn btn-ghost" type="button" data-copy-link="' + esc(url) + '" data-t="d.copy">' + esc(t("d.copy")) + "</button></div>" +
      '<p class="c-small" data-t="d.linkNote">' + esc(t("d.linkNote")) + "</p>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy-link]");
    if (!b) return;
    var url = b.getAttribute("data-copy-link");
    function done() { tx(b, "d.copied"); setTimeout(function () { tx(b, "d.copy"); }, 2000); }
    function select() { prompt("", url); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, select); else select();
  });
  function doneBox(box, titleKey, code, lineKeys, token) {
    box.innerHTML =
      '<div class="c-done" role="status" tabindex="-1">' +
        '<div class="c-tick" aria-hidden="true">✓</div>' +
        '<h3 data-t="' + titleKey + '">' + esc(t(titleKey)) + "</h3>" +
        '<p class="c-code">' + span("d.code") + ' <b dir="ltr">' + esc(code) + "</b></p>" +
        lineKeys.map(function (k) { return '<p data-t="' + k + '">' + esc(t(k)) + "</p>"; }).join("") +
        (/^[a-f0-9]{32}$/.test(token || "") ? ticketLinks(token) : "") +
        '<p class="c-muted c-small" data-t="d.keep">' + esc(t("d.keep")) + "</p>" +
      "</div>";
    var d = qs(".c-done", box); d.focus(); d.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function closedBox(box, k) {
    box.innerHTML = '<div class="c-closed"><p data-t="' + k + '">' + esc(t(k)) + "</p>" +
      (links.instagram ? '<a class="btn btn-ghost" href="' + esc(links.instagram) + '" target="_blank" rel="noopener" data-t="b.insta">' + esc(t("b.insta")) + "</a>" : "") + "</div>";
  }

  var urlLang = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
  setLang(urlLang || store("aurora-lang") || "ar");

  /* ---------- open / closed ---------- */
  function applyStatus(s) {
    if (s.p === "closed") { closedBox($("joinBox"), "x.joinClosed"); $("pickJoin").classList.add("is-off"); tx(pickSub, "pick.closed"); }
    if (s.p === "full") { closedBox($("joinBox"), "e.full"); $("pickJoin").classList.add("is-off"); tx(pickSub, "pick.full"); }
    if (s.a === "closed") { closedBox($("seatBox"), "x.seatClosed"); $("pickSeat").classList.add("is-off"); }
    if (s.a === "full") { closedBox($("seatBox"), "x.seatFull"); $("pickSeat").classList.add("is-off"); tx(qs("#pickSeat .c-pick-s"), "pick.full"); }
  }
  var ended = C.closesAt && Date.now() >= Date.parse(C.closesAt);
  if (ended) { closedBox($("joinBox"), "x.joinEnded"); $("pickJoin").classList.add("is-off"); tx(pickSub, "pick.ended"); }
  /* closed by the team: "full" shows "fully booked, see you at the next competitions" */
  function off(v) { return v === false ? (C.closedAs === "full" ? "full" : "closed") : ""; }
  /* private invite link (?invite=…): the speaker form stays open for whoever has it, even while registration shows as closed */
  var INVITE = /[?&]invite=k8no4ajmee(&|$)/.test(location.search);
  applyStatus({ p: INVITE ? "" : off(C.participantsOpen), a: off(C.audienceOpen) });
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
    tx(note, "demo");
    document.body.insertBefore(note, document.body.firstChild.nextSibling);
  }

  /* ---------- participant registration (free, one step) ---------- */
  var form = $("joinForm");
  if (form) {
    var err = function (k) { tx(qs('[data-err="1"]', form), k); };
    function check() {
      if (!$("pName").value.trim() || $("pName").value.trim().split(/\s+/).length < 3) return "e.name3";
      if (!$("pAge").value) return "e.age";
      if (!$("pGrade").value) return "e.grade";
      if (!$("pSchool").value.trim()) return "e.school";
      if (!phone($("pPhone").value)) return "e.phone";
      if (!phone($("pGuardian").value)) return "e.guardian";
      if (!$("cGuardian").checked) return "e.okGuardian";
      if (!$("cRulesOk").checked) return "e.okRules";
      return "";
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var e1 = check(); err(e1); if (e1) return;
      var b = $("joinSend"); if (b.disabled) return;
      b.disabled = true; tx(b, "b.sending");
      send({
        type: "participant",
        name: $("pName").value.trim(), age: $("pAge").value, school: $("pSchool").value.trim() + " / " + $("pGrade").value,
        phone: phone($("pPhone").value), guardian: phone($("pGuardian").value),
        method: "free", consent: true, website: $("pWebsite").value
      }).then(function (r) {
        if (r && r.ok) {
          doneBox($("joinBox"), "d.joinTitle", r.code, ["d.join1"], r.t);
        } else {
          b.disabled = false; tx(b, "b.send");
          err(errKey(r));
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
      if (name.split(/\s+/).length < 3) { tx(el, "e.name3"); return; }
      var age = String($("aAge").value).replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/\D/g, "");
      if (!age || +age < 6 || +age > 99) { tx(el, "e.ageNum"); return; }
      if (!ph) { tx(el, "e.phone"); return; }
      tx(el, "");
      var b = $("seatSend"); b.disabled = true; tx(b, "b.booking");
      send({ type: "audience", name: name, phone: ph, age: age, website: $("aWebsite").value })
        .then(function (r) {
          if (r && r.ok) {
            doneBox($("seatBox"), "d.seatTitle", r.code, ["d.seat1"], r.t);
          } else {
            b.disabled = false; tx(b, "b.seat");
            tx(el, errKey(r));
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
    /* winter Aurora mark (with its own hat and lights) instead of the usual one */
    (function () {
      var X = "assets/img/aurora-mark-xmas.webp";
      Array.prototype.forEach.call(document.querySelectorAll('source[srcset*="aurora-mark."]'), function (s) { s.srcset = X; });
      Array.prototype.forEach.call(document.querySelectorAll('img[src*="aurora-mark."]'), function (i) { i.src = X; i.classList.add("mark-xmas"); i.removeAttribute("height"); });
      /* the written logo (top bar, footer), the small icons and the browser tab icon */
      var W = "assets/img/aurora-logo-xmas.webp";
      Array.prototype.forEach.call(document.querySelectorAll('source[srcset*="aurora-logo."]'), function (s) { s.srcset = W; });
      Array.prototype.forEach.call(document.querySelectorAll('img[src*="aurora-logo."]'), function (i) { i.src = W; i.classList.add("logo-xmas"); i.removeAttribute("height"); });
      Array.prototype.forEach.call(document.querySelectorAll('img[src*="favicon-32."]'), function (i) { i.src = "assets/img/favicon-xmas-32.png"; });
      Array.prototype.forEach.call(document.querySelectorAll('link[rel~="icon"]:not([sizes="any"]), link[rel="apple-touch-icon"]'), function (l) { l.href = "assets/img/favicon-xmas-192.png"; });
    })();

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
