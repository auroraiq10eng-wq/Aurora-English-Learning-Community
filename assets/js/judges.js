/* Aurora – judges (judges.html): the panel enters its agreed top 5, in order */
(function () {
  "use strict";
  var A = window.AURORA || {}, EP = (A.vote || {}).endpoint || "";
  var $ = function (id) { return document.getElementById(id); };
  var LIVE = /^https:\/\/script\.google\.com\//.test(EP);
  var KEY_STORE = "aurora-staff";   /* same key and storage as the team page */
  var key = "", people = [], byId = {}, top = [null, null, null, null, null], saved = [], q = "", group = "";
  var TONES = ["#F4C98B", "#D9DEEA", "#E3A46F", "#72D6B0", "#B9A3F5"];
  var PLACES = ["المركز الأول", "المركز الثاني", "المركز الثالث", "المركز الرابع", "المركز الخامس"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) {} }
  function norm(s) { return String(s).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim(); }
  function post(body) {
    body.key = key;
    return fetch(EP, { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: "net" }; });
  }

  function login(msg) {
    $("bar").hidden = true;
    $("app").innerHTML = '<div class="login"><h1>صفحة الحكام ⚖️</h1><p class="lead">ادخل برمز التيم.</p>' +
      '<form id="lf"><input class="search" id="k" type="password" autocomplete="current-password" placeholder="الرمز السري" required>' +
      '<button class="vote" type="submit" id="lb">دخول</button></form><p class="err" id="le">' + esc(msg || "") + "</p></div>";
    $("lf").onsubmit = function (e) { e.preventDefault(); key = $("k").value.trim(); if (key) load(); };
  }
  function load() {
    var b = $("lb"); if (b) { b.disabled = true; b.textContent = "لحظة…"; }
    post({ op: "getJudges" }).then(function (r) {
      if (r && r.ok) {
        sset(KEY_STORE, key);
        people = r.people || []; byId = {}; people.forEach(function (p) { byId[p.id] = p; });
        saved = (r.top || []).slice(0, 5);
        top = [0, 1, 2, 3, 4].map(function (i) { return saved[i] && byId[saved[i]] ? saved[i] : null; });
        return main();
      }
      sset(KEY_STORE, "");
      login(r && r.error === "key" ? "الرمز غلط." : "ما گدرنا نوصل. تأكد من النت وجرب مرة ثانية.");
    });
  }

  function main() {
    $("app").innerHTML = '<h1>التوب 5 ⚖️</h1>' +
      '<p class="lead">الحكام لجنة وحدة: دخّلوا الترتيب اللي اتفقتوا عليه. دوس على اسم حتى ينحط بأول مكان فارغ، ودوس على المركز حتى تفرّغه.</p>' +
      '<div class="slots" id="slots"></div>' +
      '<h3 class="h3">المتسابقين</h3>' +
      '<div class="tools"><input class="search" id="q" type="search" placeholder="دوّر باسم المتسابق" autocomplete="off">' +
      '<div class="chips" id="chips"><button type="button" data-g="" aria-pressed="true">الكل</button>' +
      '<button type="button" data-g="A" style="--c:var(--A)" aria-pressed="false">كروب A</button>' +
      '<button type="button" data-g="B" style="--c:var(--B)" aria-pressed="false">كروب B</button>' +
      '<button type="button" data-g="C" style="--c:var(--C)" aria-pressed="false">كروب C</button></div></div>' +
      '<div class="list" id="list"></div>' +
      '<p style="text-align:center;margin-top:20px"><button class="ghost" id="out" type="button">خروج</button></p>';
    $("bar").hidden = false;
    $("q").addEventListener("input", function () { q = this.value; list(); });
    $("chips").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      group = b.dataset.g;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      list();
    });
    $("slots").addEventListener("click", function (e) {
      var s = e.target.closest(".slot"); if (!s) return;
      top[+s.dataset.i] = null; draw();
    });
    $("list").addEventListener("click", function (e) {
      var c = e.target.closest(".card"); if (!c) return;
      var id = c.dataset.id, at = top.indexOf(id);
      if (at >= 0) top[at] = null;
      else { var free = top.indexOf(null); if (free < 0) { $("err").textContent = "التوب 5 كامل. دوس على مركز حتى تفرّغه."; return; } top[free] = id; }
      draw();
    });
    $("out").onclick = function () { sset(KEY_STORE, ""); key = ""; login(); };
    draw();
  }
  function draw() { slots(); list(); status(); }
  function slots() {
    $("slots").innerHTML = top.map(function (id, i) {
      var p = id && byId[id];
      return '<button type="button" class="slot' + (p ? " full" : "") + '" data-i="' + i + '" style="--tone:' + TONES[i] + '">' +
        '<span class="n">' + (i + 1) + '</span><span><span class="nm' + (p ? "" : " e") + '">' + (p ? esc(p.name) : PLACES[i] + " (فارغ)") + "</span>" +
        (p && p.group ? '<br><small style="color:var(--muted)">كروب ' + esc(p.group) + "</small>" : "") + "</span>" +
        '<span class="x">' + (p ? "✕ شيله" : "") + "</span></button>";
    }).join("");
  }
  function list() {
    var items = people.filter(function (p) { return (!group || p.group === group) && (!q || norm(p.name).indexOf(norm(q)) >= 0); });
    $("list").innerHTML = items.length ? items.map(function (p) {
      var at = top.indexOf(p.id), g = /^[ABC]$/.test(p.group) ? p.group : "B";
      return '<button type="button" class="card" style="--g:var(--' + g + ')" data-id="' + esc(p.id) + '" aria-pressed="' + (at >= 0) + '">' +
        '<span class="av">' + (at >= 0 ? at + 1 : esc(p.name.charAt(0))) + '</span><span><b>' + esc(p.name) + '</b><small>' + (p.group ? "كروب " + esc(p.group) : "") + '</small></span><span class="tick">✓</span></button>';
    }).join("") : '<p class="empty">ماكو اسم هيج.</p>';
  }
  function status() {
    var full = top.every(Boolean), same = full && top.join() === saved.join();
    $("err").textContent = "";
    $("saved").textContent = same ? "✓ التوب 5 محفوظ" : "";
    var b = $("save"); b.disabled = !full || same;
    b.textContent = !full ? "اختار " + top.filter(function (x) { return !x; }).length + " بعد" : same ? "محفوظ ✓" : "احفظ التوب 5";
  }
  $("save").onclick = function () {
    var b = this; if (b.disabled) return;
    b.disabled = true; b.textContent = "لحظة…";
    post({ op: "judges", top: top }).then(function (r) {
      if (r && r.ok) { saved = top.slice(); return status(); }
      status();
      $("err").textContent = r && r.error === "key" ? "الرمز ما بقى يشتغل. اطلع وادخل مرة ثانية." : "ما انحفظ. تأكد من النت وجرب مرة ثانية.";
    });
  };

  if (!LIVE) { $("app").innerHTML = '<div class="wait"><div class="ic">🛠️</div><h2>صفحة الحكام بعدها مو جاهزة</h2><p>بعدها ما انربطت بشيت التصويت.</p></div>'; return; }
  key = sget(KEY_STORE) || "";
  if (key) load(); else login();
})();
