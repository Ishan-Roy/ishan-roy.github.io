/* Route behaviour: sticky bar edge, margin rail, scroll-linked spine, one reveal, remembered visited junctions,
   the signpost and the route plates pointing at each other, copy-the-address. No libraries. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;
  clearTimeout(window.__irRv);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- visited junctions, remembered on this device ---------- */
  var KEY = "ir-visited";
  var IDS = ["p1", "p2", "p3", "p4", "p5", "p6"];
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* private mode: skip */ }
  }
  var visited = load();
  var rail = $("#rail");
  var done = $("#done");
  function paint() {
    visited.forEach(function (id) {
      var j = $('.junction[data-visit="' + id + '"]');
      if (j) j.classList.add("is-visited");
      var r = rail && rail.querySelector('a[href="#' + id + '"]');
      if (r) r.classList.add("is-visited");
    });
    var all = IDS.every(function (id) { return visited.indexOf(id) > -1; });
    if (done) done.hidden = !all;
  }
  function mark(id) {
    if (visited.indexOf(id) === -1) {
      visited.push(id);
      save(visited);
      paint();
    }
  }
  paint();

  /* ---------- one reveal ---------- */
  if (hasIO) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".rv").forEach(function (el) { reveal.observe(el); });
  } else {
    document.documentElement.classList.remove("rv-on");
  }

  /* ---------- where you are: rail, current stop, visited once passed ---------- */
  var opening = $("#opening");
  var contact = $("#contact");
  var stops = $$("[data-stop]");
  function setCurrent(href) {
    if (!rail) return;
    $$("a", rail).forEach(function (a) {
      if (a.getAttribute("href") === href) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  if (hasIO) {
    var seen = {};
    var stopObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var id = e.target.getAttribute("data-stop");
        if (e.isIntersecting) { setCurrent("#" + id); seen[id] = true; }
        else if (seen[id] && e.boundingClientRect.top < 0) { mark(id); }
      });
    }, { rootMargin: "-40% 0px -45% 0px", threshold: 0 });
    stops.forEach(function (s) { stopObserver.observe(s); });

    /* the thesis plate is current in Experience only; About, the Master's, skills and education have no plate */
    [["#experience", "#experience"], ["#about", null], ["#msc", null], ["#build", null], ["#education", null]].forEach(function (pair) {
      var el = $(pair[0]);
      if (!el) return;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) setCurrent(pair[1]); });
      }, { rootMargin: "-40% 0px -45% 0px" }).observe(el);
    });

    if (contact) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) setCurrent("#contact"); });
      }, { rootMargin: "-40% 0px -40% 0px" }).observe(contact);
    }
    if (opening && rail) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          rail.classList.toggle("is-on", !e.isIntersecting);
          if (e.isIntersecting) setCurrent(null);
        });
      }, { threshold: 0.2 }).observe(opening);
    }
  }

  /* ---------- bar edge and the spine that fills as you travel down the work ---------- */
  var bar = $("#bar");
  var stopsEl = $("#stops");
  var spine = $("#spine");
  var fill = $("#spine-fill");
  function trimSpine() {
    if (!stopsEl || !spine || !stops.length) return;
    var last = stops[stops.length - 1];
    var plate = $(".plate", last);
    var half = plate ? plate.offsetHeight / 2 : 0;
    var below = stopsEl.getBoundingClientRect().bottom - (last.getBoundingClientRect().top + half);
    spine.style.bottom = Math.max(0, below) + "px";
  }
  function spineProgress() {
    if (!spine || !fill) return;
    var r = spine.getBoundingClientRect();
    if (!r.height) return;
    var p = (window.innerHeight * 0.6 - r.top) / r.height;
    fill.style.transform = "scaleY(" + Math.max(0, Math.min(1, p)).toFixed(4) + ")";
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (bar) bar.classList.toggle("is-stuck", window.scrollY > 8);
      spineProgress();
    });
  }
  function onResize() { trimSpine(); onScroll(); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  if (stopsEl && "ResizeObserver" in window) new ResizeObserver(onResize).observe(stopsEl);
  onResize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);

  /* ---------- the signpost and the plates point at each other ---------- */
  var sp = window.IRSignpost;
  var junctions = $$(".route .junction[data-visit]");
  var readEl = $("#sp-read");
  var readN = $("#sp-n");
  var readName = $("#sp-name");
  var names = junctions.map(function (j) { return $(".junction__label", j).textContent; });
  var introTimers = [];
  function cancelIntro() {
    introTimers.forEach(clearTimeout);
    introTimers.length = 0;
  }
  function go(i) {
    var id = "p" + (i + 1);
    mark(id);
    window.location.hash = "#" + id;
  }
  function pointed(i) {
    junctions.forEach(function (j, k) { j.classList.toggle("is-pointed", k === i); });
    if (!readEl) return;
    if (i < 0) { readEl.classList.remove("is-on"); return; }
    readN.textContent = String(i + 1);
    readName.textContent = names[i];
    readEl.classList.add("is-on");
  }
  junctions.forEach(function (j) {
    j.addEventListener("click", function () { mark(j.getAttribute("data-visit")); });
  });
  if (sp) {
    sp.on(pointed);
    junctions.forEach(function (j, k) {
      j.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { cancelIntro(); sp.point(k); } });
      j.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") sp.point(-1); });
      j.addEventListener("focus", function () { cancelIntro(); sp.point(k); });
      j.addEventListener("blur", function () { sp.point(-1); });
    });
    /* clicking or tapping an arm opens its project; dragging across the arms only points */
    sp.stage.addEventListener("pointerdown", cancelIntro);
    sp.stage.addEventListener("pointerenter", cancelIntro);
    sp.stage.addEventListener("click", function () {
      var i = sp.current;
      if (i >= 0) go(i);
    });
    /* the one authored moment: the arms read the route as it draws */
    if (!reduce) {
      var t0 = 380, step = 130;
      for (var k = 0; k < junctions.length; k++) {
        (function (n) { introTimers.push(setTimeout(function () { sp.point(n); }, t0 + n * step)); })(k);
      }
      introTimers.push(setTimeout(function () { sp.point(-1); }, t0 + junctions.length * step + 200));
    }
  }

  /* ---------- contact: copy the address in place ---------- */
  var copy = $("#copy");
  var mail = $("#mail");
  var label = $("#copy-label");
  if (copy && mail && label) {
    copy.hidden = false;
    var addr = mail.textContent.trim();
    var iconEl = $(".icon", copy);
    var timer;
    /* a short blur bridges the swap, and the button keeps its width so the links beside it hold still */
    function swap(text, icon) {
      if (!copy.style.minWidth) copy.style.minWidth = copy.offsetWidth + "px";
      label.textContent = text;
      iconEl.textContent = icon;
      if (reduce || !copy.animate) return;
      [iconEl, label].forEach(function (el) {
        el.animate([{ opacity: 0, filter: "blur(2px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 170, easing: "cubic-bezier(0.24, 1, 0.4, 1)" });
      });
    }
    function flash(text, icon) {
      swap(text, icon);
      clearTimeout(timer);
      timer = setTimeout(function () { swap("Copy address", "content_copy"); }, 1800);
    }
    function select() {
      var range = document.createRange();
      range.selectNodeContents(mail);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(range);
    }
    copy.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(
          function () { flash("Copied", "check"); },
          function () { select(); flash("Selected, now copy", "content_copy"); }
        );
      } else {
        select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        flash(ok ? "Copied" : "Selected, now copy", ok ? "check" : "content_copy");
      }
    });
  }
})();
