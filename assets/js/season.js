/* Aurora – seasonal theme for the ticket and team pages (same switch as the main site: content.js season.theme) */
(function () {
  "use strict";
  var A = window.AURORA || {};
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
})();
