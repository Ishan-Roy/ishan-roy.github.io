/* Route behaviour: sticky bar edge, margin rail, route fill, remembered visited junctions. */
(function () {
  "use strict";

  var KEY = "ir-visited";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* private mode: skip */ }
  }
  var visited = load();

  var bar = document.getElementById("bar");
  var rail = document.getElementById("rail");
  var opening = document.getElementById("opening");
  var stopsEl = document.getElementById("stops");
  var stops = Array.prototype.slice.call(document.querySelectorAll("[data-stop]"));
  var contact = document.getElementById("contact");

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* Visited marks: on the map junctions and in the rail. */
  function paintVisited() {
    visited.forEach(function (id) {
      var j = document.querySelector('.junction[data-visit="' + id + '"]');
      if (j) j.classList.add("is-visited");
      var r = rail && rail.querySelector('a[href="#' + id + '"]');
      if (r && r.parentNode) r.parentNode.classList.add("is-visited");
    });
  }
  function mark(id) {
    if (visited.indexOf(id) === -1) {
      visited.push(id);
      save(visited);
      paintVisited();
    }
  }
  paintVisited();

  /* Where you are: rail highlight, and visited once a stop has been read. */
  function setCurrent(href) {
    if (!rail) return;
    Array.prototype.forEach.call(rail.querySelectorAll("a"), function (a) {
      if (a.getAttribute("href") === href) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    var seen = {};
    var stopObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var id = e.target.getAttribute("data-stop");
        if (e.isIntersecting) {
          setCurrent("#" + id);
          seen[id] = true;
        } else if (seen[id] && e.boundingClientRect.top < 0) {
          mark(id); /* scrolled past it */
        }
      });
    }, { rootMargin: "-40% 0px -45% 0px", threshold: 0 });
    stops.forEach(function (s) { stopObserver.observe(s); });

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

  /* Bar edge and the route that fills as you travel down the work section. */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (bar) bar.classList.toggle("is-stuck", window.scrollY > 8);
      if (stopsEl) {
        var r = stopsEl.getBoundingClientRect();
        var vh = window.innerHeight;
        var p = (vh * 0.6 - r.top) / r.height;
        stopsEl.style.setProperty("--progress", Math.max(0, Math.min(1, p)).toFixed(3));
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* A clicked junction also counts as visited, so keyboard users get the mark too. */
  Array.prototype.forEach.call(document.querySelectorAll(".junction[data-visit]"), function (a) {
    a.addEventListener("click", function () { mark(a.getAttribute("data-visit")); });
  });

  if (reduce) document.documentElement.style.scrollBehavior = "auto";
})();
