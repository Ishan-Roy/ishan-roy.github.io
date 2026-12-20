/* Work sketches: shrink a photo, the live AYNA site in place, an SOS to three people, a countdown.
   Each one is a browser sketch of the real project, labelled as such on the page. No libraries, nothing is uploaded. */
(function () {
  "use strict";

  function $(s, r) { return (r || document).querySelector(s); }

  /* ---------- ShrinkPic: re-encode a JPEG at the chosen quality, in this tab ---------- */
  (function () {
    var root = $("[data-shrink]");
    if (!root || !window.createImageBitmap || !window.fetch) return;
    var view = $("#shrink-view"), now = $("#shrink-now"), orig = $("#shrink-orig"), panel = $("#shrink-panel");
    var q = $("#shrink-q"), qv = $("#shrink-qv"), fa = $("#shrink-a"), fb = $("#shrink-b"), fc = $("#shrink-c");
    var hold = $("#shrink-hold"), pick = $("#shrink-pick"), file = $("#shrink-file"), note = $("#shrink-note");
    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d");
    var MAX = 4000;
    var busy = false, again = false, ready = false, started = false;
    var origBytes = 0, urlNow = null, urlOrig = null;

    function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + "\u00a0MB" : Math.round(n / 1024) + "\u00a0KB"; }
    function fillBar() {
      var p = (q.value - q.min) / (q.max - q.min) * 100;
      q.style.setProperty("--p", p + "%");
      qv.textContent = q.value;
    }
    function encode() {
      if (busy) { again = true; return; }
      busy = true;
      canvas.toBlob(function (blob) {
        busy = false;
        if (blob) {
          if (urlNow) URL.revokeObjectURL(urlNow);
          urlNow = URL.createObjectURL(blob);
          now.src = urlNow;
          fb.textContent = size(blob.size);
          var pct = Math.round((1 - blob.size / origBytes) * 100);
          fc.textContent = pct >= 0 ? pct + "% smaller" : Math.abs(pct) + "% bigger";
        }
        if (again) { again = false; encode(); }
      }, "image/jpeg", q.value / 100);
    }
    function use(blob, mine) {
      return createImageBitmap(blob).then(function (bm) {
        var scale = Math.min(1, MAX / Math.max(bm.width, bm.height));
        canvas.width = Math.round(bm.width * scale);
        canvas.height = Math.round(bm.height * scale);
        ctx.drawImage(bm, 0, 0, canvas.width, canvas.height);
        if (bm.close) bm.close();
        origBytes = blob.size;
        if (urlOrig) URL.revokeObjectURL(urlOrig);
        urlOrig = URL.createObjectURL(blob);
        orig.src = urlOrig;
        fa.textContent = size(blob.size);
        now.alt = mine ? "Your photo, shown at actual size" : "A close crop of the photo, shown at actual size";
        now.style.objectPosition = mine ? "50% 50%" : "";
        orig.style.objectPosition = mine ? "50% 50%" : "";
        panel.hidden = false;
        if (note) note.hidden = false;
        ready = true;
        fillBar();
        encode();
      });
    }
    function start() {
      if (started) return;
      started = true;
      fetch(now.currentSrc || now.src).then(function (r) { return r.blob(); }).then(function (b) { return use(b, false); }).catch(function () { started = false; });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { start(); io.disconnect(); }
      }, { rootMargin: "400px 0px" });
      io.observe(root);
    } else { start(); }

    q.addEventListener("input", function () { fillBar(); if (ready) encode(); });

    function show(on) { view.classList.toggle("is-orig", on); }
    hold.addEventListener("pointerdown", function (e) { show(true); try { hold.setPointerCapture(e.pointerId); } catch (err) { /* no active pointer: keep going */ } });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { hold.addEventListener(t, function () { show(false); }); });
    hold.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); show(true); } });
    hold.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); show(false); } });
    hold.addEventListener("blur", function () { show(false); });

    pick.addEventListener("click", function () { file.click(); });
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      use(f, true).catch(function () { fc.textContent = "Could not read that file"; });
      file.value = "";
    });
  })();

  /* ---------- AYNA: swap the screenshot for the live site, in place ---------- */
  (function () {
    var btn = $("#ayna-live"), frame = $("#ayna-frame"), cap = $("#ayna-cap");
    if (!btn || !frame || !cap) return;
    btn.hidden = false;
    var shot = frame.innerHTML, live = false;
    btn.addEventListener("click", function () {
      if (!live) {
        var f = document.createElement("iframe");
        f.src = "https://royishan.github.io/AYNA/";
        f.title = "AYNA, the live website";
        f.loading = "lazy";
        frame.replaceChildren(f);
        btn.textContent = "Back to the screenshot";
        cap.firstChild.nodeValue = "The live site, scroll it. ";
      } else {
        frame.innerHTML = shot;
        btn.textContent = "Load the live site here";
        cap.firstChild.nodeValue = "On a laptop. ";
      }
      live = !live;
    });
  })();

  /* ---------- GeoPos: an SOS goes to three people ---------- */
  (function () {
    var root = $("#sos");
    if (!root) return;
    root.hidden = false;
    var btn = $("#sos-btn"), status = $("#sos-status");
    btn.addEventListener("click", function () {
      var sent = !root.classList.contains("is-sent");
      root.classList.toggle("is-sent", sent);
      btn.setAttribute("aria-pressed", sent ? "true" : "false");
      status.textContent = sent ? "Three people informed. Press SOS again to reset." : "Press SOS to see who gets told.";
    });
  })();

  /* ---------- CountDown: a timer that uses the clock, not the frame count ---------- */
  (function () {
    var root = $("#timer");
    if (!root) return;
    root.hidden = false;
    var time = $("#timer-time"), bar = $("#timer-bar"), go = $("#timer-go"), reset = $("#timer-reset"), status = $("#timer-status");
    var chips = Array.prototype.slice.call(root.querySelectorAll(".chip"));
    var total = 300, left = 300, running = false, endAt = 0, raf = 0, shown = "";
    function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r; }
    function paint() {
      var t = fmt(Math.ceil(left));
      if (t !== shown) { time.textContent = t; shown = t; }
      bar.style.transform = "scaleX(" + Math.max(0, left / total).toFixed(4) + ")";
    }
    function finish() {
      running = false;
      cancelAnimationFrame(raf);
      left = 0;
      paint();
      go.textContent = "Start";
      status.textContent = "Time is up.";
      root.classList.remove("is-done");
      void root.offsetWidth;
      root.classList.add("is-done");
    }
    function tick() {
      left = Math.max(0, (endAt - performance.now()) / 1000);
      paint();
      if (left <= 0) finish(); else raf = requestAnimationFrame(tick);
    }
    function start() {
      if (left <= 0) left = total;
      endAt = performance.now() + left * 1000;
      running = true;
      go.textContent = "Pause";
      status.textContent = "";
      root.classList.remove("is-done");
      raf = requestAnimationFrame(tick);
    }
    function pause() {
      running = false;
      cancelAnimationFrame(raf);
      left = Math.max(0, (endAt - performance.now()) / 1000);
      go.textContent = "Resume";
      paint();
    }
    function setTotal(min) {
      total = min * 60;
      left = total;
      running = false;
      cancelAnimationFrame(raf);
      go.textContent = "Start";
      status.textContent = "";
      root.classList.remove("is-done");
      chips.forEach(function (c) { c.setAttribute("aria-pressed", Number(c.getAttribute("data-min")) === min ? "true" : "false"); });
      paint();
    }
    go.addEventListener("click", function () { if (running) pause(); else start(); });
    reset.addEventListener("click", function () { setTotal(total / 60); });
    chips.forEach(function (c) { c.addEventListener("click", function () { setTotal(Number(c.getAttribute("data-min"))); }); });
    paint();
  })();
})();
