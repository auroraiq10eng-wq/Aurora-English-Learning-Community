/* Aurora – audience voting (vote.html): one vote per phone, opens and closes with the big screen */
(function () {
  "use strict";
  var A = window.AURORA || {}, EP = (A.vote || {}).endpoint || "";
  var $ = function (id) { return document.getElementById(id); };
  var LIVE = /^https:\/\/script\.google\.com\//.test(EP);
  var people = [], byId = {}, pick = null, group = "", q = "", state = "", endAt = 0, offset = 0, timer = 0, poll = 0;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function now() { return Date.now() + offset; }
  function norm(s) { return String(s).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim(); }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + s % 60).slice(-2); }

  /* this phone's id (kept in the browser) */
  var device = sget("aurora-device");
  if (!device) {
    device = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ("d" + Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2));
    sset("aurora-device", device);
  }
  /* what this phone voted for in this round (a round = one opening of the vote) */
  function myVote() { try { var v = JSON.parse(sget("aurora-voted") || "null"); return v && v.round === endAt ? v.name : null; } catch (e) { return null; } }
  function saveVote(name) { sset("aurora-voted", JSON.stringify({ round: endAt, name: name })); }

  function get(list) {
    return fetch(EP + (list ? "?op=list" : ""), { cache: "no-store" }).then(function (r) { return r.json(); });
  }
  function apply(r) {
    if (!r || !r.ok) return false;
    offset = (r.now || Date.now()) - Date.now();
    if (r.people) { people = r.people; byId = {}; people.forEach(function (p) { byId[p.id] = p; }); }
    var changed = r.state !== state || r.endAt !== endAt;
    state = r.state; endAt = r.endAt || 0;
    return changed;
  }

  function page(html) { $("app").innerHTML = html; }
  function waitScreen(ic, h, p) { $("bar").hidden = true; page('<div class="wait"><div class="ic">' + ic + "</div><h2>" + h + "</h2><p>" + p + "</p></div>"); }

  function show() {
    clearInterval(timer);
    if (state === "idle") return waitScreen("⏳", "التصويت بعده ما بدأ", "خلّي الصفحة مفتوحة. أول ما يبدي التصويت على الشاشة الكبيرة، تنفتح هنا وحدها.");
    if (state === "closed" || now() >= endAt) return closedScreen();
    var mine = myVote();
    if (mine) return doneScreen(mine);
    voteScreen();
  }

  function tickChip(el) {
    timer = setInterval(function () {
      var left = endAt - now();
      if (left <= 0) { clearInterval(timer); state = "closed"; return show(); }
      if (el) el.textContent = "التصويت مفتوح، باقي " + mmss(left);
    }, 500);
  }

  function voteScreen() {
    page('<h1>صوّت لمتسابقك المفضّل 🎤</h1>' +
      '<p class="lead">اختار متسابق واحد بس. صوتك يدخل بـ 35% من النتيجة، والـ 65% للحكام.</p>' +
      '<span class="open" id="openTag">التصويت مفتوح</span>' +
      '<div class="tools"><input class="search" id="q" type="search" placeholder="دوّر باسم المتسابق" autocomplete="off">' +
      '<div class="chips" id="chips"><button type="button" data-g="" aria-pressed="true">الكل</button>' +
      '<button type="button" data-g="A" style="--c:var(--A)" aria-pressed="false">كروب A</button>' +
      '<button type="button" data-g="B" style="--c:var(--B)" aria-pressed="false">كروب B</button>' +
      '<button type="button" data-g="C" style="--c:var(--C)" aria-pressed="false">كروب C</button></div></div>' +
      '<div class="list" id="list"></div>');
    $("bar").hidden = false; $("err").textContent = "";
    $("q").addEventListener("input", function () { q = this.value; list(); });
    $("chips").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      group = b.dataset.g;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      list();
    });
    $("list").addEventListener("click", function (e) {
      var c = e.target.closest(".card"); if (!c) return;
      pick = pick === c.dataset.id ? null : c.dataset.id; list();
    });
    list(); tickChip($("openTag"));
  }
  function list() {
    var items = people.filter(function (p) { return (!group || p.group === group) && (!q || norm(p.name).indexOf(norm(q)) >= 0); });
    $("list").innerHTML = items.length ? items.map(function (p) {
      var g = /^[ABC]$/.test(p.group) ? p.group : "B";
      return '<button type="button" class="card" style="--g:var(--' + g + ')" data-id="' + esc(p.id) + '" aria-pressed="' + (pick === p.id) + '">' +
        '<span class="av">' + esc(p.name.charAt(0)) + '</span><span><b>' + esc(p.name) + '</b><small>' + (p.group ? "كروب " + esc(p.group) : "") + '</small></span><span class="tick">✓</span></button>';
    }).join("") : '<p class="empty">ماكو اسم هيج. جرّب تكتب جزء من الاسم.</p>';
    var v = $("vote"); v.disabled = !pick; v.textContent = pick ? "صوّت لـ " + byId[pick].name : "اختار متسابق";
  }

  $("vote").onclick = function () { if (!pick) return; $("shName").textContent = byId[pick].name; $("sheet").hidden = false; $("yes").focus(); };
  $("no").onclick = function () { $("sheet").hidden = true; };
  $("sheet").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });
  $("yes").onclick = function () {
    var b = this; if (b.disabled) return;
    b.disabled = true; b.textContent = "لحظة…";
    var id = pick;
    fetch(EP, { method: "POST", body: JSON.stringify({ op: "vote", device: device, cid: id }) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: "net" }; })
      .then(function (r) {
        b.disabled = false; b.textContent = "إي، صوّت"; $("sheet").hidden = true;
        if (r && r.ok) { saveVote(byId[id].name); return doneScreen(byId[id].name); }
        if (r && r.error === "duplicate") { var n = (byId[r.cid] || {}).name || ""; saveVote(n); return doneScreen(n, true); }
        if (r && (r.error === "closed" || r.error === "notyet")) { state = r.error === "closed" ? "closed" : "idle"; return show(); }
        $("err").textContent = r && r.error === "net" ? "ما گدرنا نوصل. تأكد من النت وجرب مرة ثانية." : "صار خطأ. جرب مرة ثانية.";
      });
  };

  function doneScreen(name, before) {
    $("bar").hidden = true; clearInterval(timer);
    page('<div class="done"><div class="ok">✓</div><h2>' + (before ? "صوّتت قبل" : "انحسب صوتك!") + '</h2>' +
      (name ? '<p>صوّتت لـ</p><p class="who">' + esc(name) + '</p>' : "") +
      '<p>شكراً إلك 💜 النتيجة تنعلن على الشاشة الكبيرة أول ما يخلص التصويت.</p>' +
      '<p class="open" id="openTag" style="margin-top:14px"></p></div>');
    tickChip($("openTag"));
  }
  function closedScreen() {
    $("bar").hidden = true; clearInterval(timer);
    var mine = myVote();
    page('<div class="done"><div class="ok" style="background:#F4C98B">⏰</div><h2>انتهى التصويت!</h2>' +
      (mine ? '<p>صوتك لـ <b class="who">' + esc(mine) + '</b> انحسب 💜</p>' : "<p>خلص وقت التصويت.</p>") +
      '<p>النتائج هسه تنعلن على الشاشة الكبيرة 👀</p></div>');
  }

  /* ---------- start + keep in step with the big screen ---------- */
  if (!LIVE) { waitScreen("🛠️", "التصويت بعده مو جاهز", "صفحة التصويت بعدها ما انربطت بالشيت."); return; }
  function refresh(list) {
    return get(list).then(function (r) { if (apply(r)) show(); }).catch(function () {});
  }
  get(true).then(function (r) {
    if (!apply(r)) return waitScreen("📶", "ما گدرنا نوصل", "تأكد من النت وحدّث الصفحة.");
    show();
  }).catch(function () { waitScreen("📶", "ما گدرنا نوصل", "تأكد من النت وحدّث الصفحة."); });
  /* check the state now and then: every 6 s while waiting to open, every 20 s while open */
  (function loop() {
    poll = setTimeout(function () { refresh(state === "idle" && !people.length).then(loop); }, state === "idle" ? 4000 : 20000);
  })();
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(!people.length); });
})();
