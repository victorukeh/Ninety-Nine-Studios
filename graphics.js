/**
 * graphics.js — drives the showcase layer in graphics.css.
 *
 * Runs after console.js and never touches its state. Five independent
 * pieces, each of which no-ops cleanly if its markup is absent, so a page
 * can opt into any subset by including only the elements it wants:
 *
 *   1. the hero signal field (WebGL, via vendor/signal-field.js)
 *   2. pointer-tracked card sheens
 *   3. magnetic CTAs
 *   4. SVG diagram path measurement + in-view trigger
 *   5. count-up numerals
 *
 * Pointer work is batched into one rAF so a fast mouse across a grid of cards
 * writes styles once per frame rather than once per event.
 */
(function () {
  "use strict";

  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---- 1. hero signal field ------------------------------------------------- */

  (function field() {
    var canvas = $(".sigfield__canvas");
    if (!canvas || !window.SignalField) return;

    var currentTheme = function () {
      return doc.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    };

    var scene = window.SignalField.create({ canvas: canvas, theme: currentTheme() });
    if (!scene) return; // No WebGL: the CSS gradient under the canvas stands in.

    // Only now is there something worth looking at, so fade the canvas up over
    // the gradient it replaces.
    requestAnimationFrame(function () {
      canvas.classList.add("is-live");
    });

    // theme-boot.js and the header button both work by setting data-theme on
    // <html>; watching the attribute means this stays in step without needing
    // to know anything about the toggle itself.
    if (window.MutationObserver) {
      new MutationObserver(function () {
        scene.setTheme(currentTheme());
      }).observe(doc.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }

    if (finePointer.matches) {
      var pending = null;
      window.addEventListener(
        "pointermove",
        function (e) {
          if (pending) return;
          pending = requestAnimationFrame(function () {
            pending = null;
            // Shader wants 0..1 with y up; clientY is 0 at the top.
            scene.setCursor(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
          });
        },
        { passive: true }
      );
    }
  })();

  /* ---- 2. pointer-tracked sheens ------------------------------------------- */

  (function sheens() {
    var cards = $$(".sheen");
    if (!cards.length || !finePointer.matches) return;

    var queued = [];
    var ticking = false;

    function flush() {
      ticking = false;
      for (var i = 0; i < queued.length; i++) {
        var job = queued[i];
        job.el.style.setProperty("--mx", job.x + "%");
        job.el.style.setProperty("--my", job.y + "%");
      }
      queued.length = 0;
    }

    cards.forEach(function (el) {
      el.addEventListener(
        "pointermove",
        function (e) {
          var r = el.getBoundingClientRect();
          // getBoundingClientRect is a layout read; it is cheap here because
          // the writes are deferred to the rAF below, so the two never
          // interleave into a thrash loop.
          queued.push({
            el: el,
            x: (((e.clientX - r.left) / r.width) * 100).toFixed(1),
            y: (((e.clientY - r.top) / r.height) * 100).toFixed(1),
          });
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(flush);
          }
        },
        { passive: true }
      );
    });
  })();

  /* ---- 3. magnetic CTAs ---------------------------------------------------- */

  (function magnets() {
    if (reduced.matches || !finePointer.matches) return;

    var PULL = 0.22; // fraction of the offset from centre that is followed
    var MAX = 7; // px — stays inside the button's padding, so the pointer
    //              never ends up outside the element it is pulling

    $$(".magnetic").forEach(function (el) {
      var pending = null;

      el.addEventListener(
        "pointermove",
        function (e) {
          if (pending) return;
          pending = requestAnimationFrame(function () {
            pending = null;
            var r = el.getBoundingClientRect();
            var dx = (e.clientX - (r.left + r.width / 2)) * PULL;
            var dy = (e.clientY - (r.top + r.height / 2)) * PULL;
            el.style.setProperty("--dx", Math.max(-MAX, Math.min(MAX, dx)).toFixed(2) + "px");
            el.style.setProperty("--dy", Math.max(-MAX, Math.min(MAX, dy)).toFixed(2) + "px");
          });
        },
        { passive: true }
      );

      el.addEventListener("pointerleave", function () {
        // Clearing the props lets the CSS transition spring back to rest.
        el.style.removeProperty("--dx");
        el.style.removeProperty("--dy");
      });
    });
  })();

  /* ---- 4. the system diagram ----------------------------------------------- */

  (function diagram() {
    var dg = $(".diagram");
    if (!dg) return;

    // Measure every dashed path and publish its length as --len. CSS cannot
    // compute path length, and a hard-coded dasharray would leave a visible
    // gap or overshoot on any path whose geometry later changes.
    $$("[data-len]", dg).forEach(function (path, i) {
      var len = 0;
      try {
        len = path.getTotalLength();
      } catch (err) {
        len = 0;
      }
      if (!len) {
        // Unmeasurable path: drop the dash entirely so it renders as a plain
        // solid stroke instead of an invisible one.
        path.removeAttribute("data-len");
        return;
      }
      path.style.setProperty("--len", Math.ceil(len));
      if (!path.style.getPropertyValue("--i")) {
        path.style.setProperty("--i", i);
      }
    });

    $$(".dg-flag", dg).forEach(function (g, i) {
      g.style.setProperty("--i", i);
    });

    // One-shot: the draw-on reads as a reveal, and re-running it every time
    // the section scrolls past would turn a flourish into a tic.
    if (!("IntersectionObserver" in window)) {
      dg.classList.add("is-in");
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) {
          dg.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(dg);
  })();

  /* ---- 5. count-up numerals ------------------------------------------------ */

  (function ticks() {
    var els = $$("[data-tick]");
    if (!els.length) return;

    function settle(el) {
      el.textContent = el.dataset.tickPrefix || "";
      el.textContent += el.dataset.tick;
      el.textContent += el.dataset.tickSuffix || "";
    }

    if (reduced.matches || !("IntersectionObserver" in window)) {
      els.forEach(settle);
      return;
    }

    function run(el) {
      var target = parseFloat(el.dataset.tick);
      if (isNaN(target)) return settle(el);

      // Match the number's own formatting rather than guessing: "1.5" counts
      // with one decimal, "12" counts in whole numbers.
      var dot = String(el.dataset.tick).indexOf(".");
      var places = dot === -1 ? 0 : String(el.dataset.tick).length - dot - 1;
      var prefix = el.dataset.tickPrefix || "";
      var suffix = el.dataset.tickSuffix || "";
      var dur = 1100;
      var t0 = 0;

      function step(now) {
        if (!t0) t0 = now;
        var p = Math.min((now - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + (target * eased).toFixed(places) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else settle(el);
      }

      requestAnimationFrame(step);
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          run(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    els.forEach(function (el) {
      // Hold the final value in the DOM until the counter starts, so the
      // number is correct for crawlers and for a reader who never scrolls.
      settle(el);
      io.observe(el);
    });
  })();
})();
