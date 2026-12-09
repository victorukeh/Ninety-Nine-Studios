(function () {
  /* Marks that JS is running, before first paint. console.css only hides
     reveal elements under :root.js, so a no-JS visitor (or a crawler, or a
     failed script) sees the full page instead of a blank one. */
  try { document.documentElement.classList.add("js"); } catch (e) {}

  var KEY = "vu-theme";
  var root = document.documentElement;

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function systemTheme() {
    try {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (e) {
      return "light";
    }
  }

  /* Runs before paint, so the first frame is already the right theme and
     there is no flash. A saved choice wins; otherwise follow the OS. */
  function apply(theme) {
    try { root.setAttribute("data-theme", theme === "dark" ? "dark" : "light"); } catch (e) {}
  }

  apply(stored() || systemTheme());

  /* Keep following the OS until the visitor makes a choice of their own. */
  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      if (!stored()) apply(e.matches ? "dark" : "light");
    });
  } catch (e) {}

  function bind() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      btn.setAttribute("aria-label", next === "dark" ? "Switch to light theme" : "Switch to dark theme");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
})();
