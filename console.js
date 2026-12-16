/* =============================================================================
   Behaviour for constantgrid.com — business automation and software pages.
   Loaded INSTEAD of script.js / i18n.js. No dependencies.
   ============================================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------------------------
     CONFIG — the one thing you need to change.

     BOOKING_URL: your PUBLIC scheduling link, from Calendly or Cal.com.
     In Calendly, open the event type and press "Copy link"; in Cal.com it is
     the link on the event type. Do NOT paste the calendly.com/app/... or
     cal.com/event-types/... URL from the address bar: those are the admin
     editors and visitors hit a login wall.

     Leave it empty and every "Book a call" button opens an email instead and
     says so underneath, and the contact page shows an email panel in place of
     the calendar. A dead calendar link is worse than no calendar: the earlier
     value here, calendly.com/victorukeh1/30min, returned 404.

     This points at the "30 Minute Meeting" event type rather than the account
     landing page, so a visitor lands straight on the time picker. The landing
     page (calendly.com/victorukeh) does not render in an inline embed.
     --------------------------------------------------------------------------- */
  var BOOKING_URL = "https://calendly.com/victorukeh/30min";

  var EMAIL = "support@constantgrid.com";

  var root = document.documentElement;
  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  };

  /* ---- nav drawer ---------------------------------------------------------- */

  var navToggle = $(".nav-toggle");
  var nav = $("#primary-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", open ? "false" : "true");
      navToggle.setAttribute("aria-expanded", open ? "false" : "true");
      navToggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.setAttribute("data-open", "false");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- industries dropdown ------------------------------------------------- */

  var dropBtn = $(".nav__menu-btn");
  var dropList = $(".nav__drop");
  if (dropBtn && dropList) {
    var setDrop = function (open) {
      dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
      dropList.hidden = !open;
    };

    setDrop(false);

    dropBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setDrop(dropBtn.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("click", function (e) {
      if (!dropBtn.parentNode.contains(e.target)) setDrop(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setDrop(false);
    });
  }

  /* ---- year ---------------------------------------------------------------- */

  $$("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---- reveals ------------------------------------------------------------- */

  var revealables = $$(".rv");
  if (!revealables.length) {
    /* nothing to do */
  } else if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---- booking CTAs -------------------------------------------------------- */

  function mailto(subject, body) {
    return (
      "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body)
    );
  }

  var DEFAULT_BRIEF = [
    "Name:",
    "",
    "Business and what it does:",
    "",
    "The task my team repeats every week:",
    "",
    "Roughly how many hours a week it takes:",
    "",
    "Tools we already use (CRM, inbox, booking system, Shopify, spreadsheets):",
    ""
  ].join("\n");

  $$("[data-booking]").forEach(function (el) {
    var kind = el.getAttribute("data-booking");
    if (BOOKING_URL) {
      var url = BOOKING_URL;
      /* data-booking="founding" tags the enquiry so we know which offer it
         came from. Swap this for a dedicated Calendly event type if you make one. */
      if (kind) url += (url.indexOf("?") === -1 ? "?" : "&") + "type=" + encodeURIComponent(kind);
      el.setAttribute("href", url);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      el.setAttribute("href", mailto("Discovery call", DEFAULT_BRIEF));
    }
  });

  /* With no scheduling link set, the buttons open email instead of a calendar.
     Say so next to them rather than letting the label imply a booking page. */
  $$("[data-booking-fallback]").forEach(function (el) {
    el.hidden = Boolean(BOOKING_URL);
  });

  $$("[data-email-brief]").forEach(function (el) {
    var subject = el.getAttribute("data-email-brief") || "Code Health Check";
    el.setAttribute("href", mailto(subject, DEFAULT_BRIEF));
  });

  /* ---- 1. failure-mode tablist (panels are authored in the HTML) ----------- */

  var tablist = $('[role="tablist"]');
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist);

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });

    select(tabs[0], false);
  }

  /* ---- 2. currency toggle -------------------------------------------------- */

  var ccy = $(".ccy");
  if (ccy) {
    var buttons = $$("button", ccy);

    function setCurrency(code) {
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-ccy") === code ? "true" : "false");
      });
      $$("[data-usd]").forEach(function (el) {
        el.textContent = el.getAttribute(code === "GBP" ? "data-gbp" : "data-usd");
      });
    }

    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        setCurrency(b.getAttribute("data-ccy"));
      });
    });

    setCurrency("GBP");
  }

  /* ---- booking embed -------------------------------------------------------
     The contact page carries an empty shell. Fill it with the real calendar
     when BOOKING_URL is set, otherwise leave the email panel that is already
     in the markup, so the page never shows a broken iframe. */

  var embed = $("[data-booking-embed]");
  if (embed && BOOKING_URL) {
    /* Calendly's inline embed needs their widget script: a bare iframe with
       embed_type=Inline waits forever for a handshake that never comes. The
       email panel underneath stays in the markup and is only hidden once the
       widget has actually painted, so a blocked script never leaves a blank
       box with no way to reach us. */
    var holder = document.createElement("div");
    holder.className = "calendly-inline-widget booking__frame";
    holder.setAttribute("data-url",
      BOOKING_URL + (BOOKING_URL.indexOf("?") === -1 ? "?" : "&") +
      "hide_gdpr_banner=1&hide_landing_page_details=1");
    embed.insertBefore(holder, embed.firstChild);

    var widget = document.createElement("script");
    widget.src = "https://assets.calendly.com/assets/external/widget.js";
    widget.async = true;
    document.body.appendChild(widget);

    /* Hide the email panel only once an iframe really exists inside the
       holder. Give it a few seconds, then leave the panel up if it did not. */
    var waited = 0;
    var poll = window.setInterval(function () {
      waited += 400;
      if (holder.querySelector("iframe")) {
        $$("[data-booking-missing]").forEach(function (el) { el.hidden = true; });
        window.clearInterval(poll);
      } else if (waited >= 8000) {
        holder.remove();
        window.clearInterval(poll);
      }
    }, 400);
  }

  /* ---- intake form ---------------------------------------------------------
     The form posts straight to Web3Forms so a brief is never lost to a visitor
     with no mail app configured, which is the single biggest source of silent
     drop-off on a contact page. Until the access key is filled in, the form
     composes an email draft instead, exactly as it used to.

     TO GO LIVE: get a free access key at https://web3forms.com (enter your
     email, they send the key back; there is no account to create), then put it
     in the access_key hidden input on #intake in contact.html. Nothing else
     needs to change: this script steps aside as soon as a real key is set.
     -------------------------------------------------------------------------- */

  var form = $("#intake");
  if (form) {
    var keyField = form.querySelector('input[name="access_key"]');
    var key = keyField ? (keyField.value || "").trim() : "";
    var wired = key && key.indexOf("ACCESS_KEY") === -1;

    if (!wired) {
      form.removeAttribute("action");
      form.removeAttribute("method");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var get = function (id) {
          var el = $("#" + id);
          return el ? el.value.trim() : "";
        };
        var workflow = get("workflow");
        if (!workflow) {
          var el = $("#workflow");
          if (el) el.focus();
          return;
        }
        /* These are the fields the form actually has. The previous list was
           left over from the old positioning and asked for an industry, an
           employee count and a tools list that no longer exist, so every
           draft carried six empty lines. */
        var body = [
          "Name: " + get("name"),
          "Work email: " + get("email"),
          "Company: " + get("company"),
          "Payment providers: " + get("providers"),
          "Rough monthly volume: " + get("volume"),
          "",
          "What's hurting most:",
          workflow,
          ""
        ].join("\n");
        window.location.href = mailto("Reconciliation Health Check request", body);
      });
    }

    $$("[data-form-note]").forEach(function (el) {
      el.hidden = wired ? el.getAttribute("data-form-note") === "mailto"
                        : el.getAttribute("data-form-note") === "hosted";
    });
  }

  /* ---- work list hover preview ---------------------------------------------- */

  var workWrap = $(".work-list-wrap");
  if (workWrap && window.matchMedia("(hover: hover)").matches) {
    var preview = document.createElement("div");
    preview.className = "work-preview";
    preview.setAttribute("aria-hidden", "true");
    var layerA = document.createElement("img");
    var layerB = document.createElement("img");
    layerA.className = "work-preview__img";
    layerB.className = "work-preview__img";
    layerA.alt = "";
    layerB.alt = "";
    preview.appendChild(layerA);
    preview.appendChild(layerB);
    workWrap.appendChild(preview);

    var activeRow = null;
    var cycleTimer = null;
    var layers = [layerA, layerB];
    var shown = 0; // index into layers of the currently visible one

    function showImage(src) {
      var next = layers[1 - shown];
      var current = layers[shown];
      next.src = src;
      next.classList.add("is-active");
      current.classList.remove("is-active");
      shown = 1 - shown;
    }

    function startCycle(row, images) {
      var i = 0;
      showImage(images[0]);
      if (images.length < 2) return;
      cycleTimer = window.setInterval(function () {
        i = (i + 1) % images.length;
        showImage(images[i]);
      }, 1800);
    }

    function stopCycle() {
      if (cycleTimer) {
        window.clearInterval(cycleTimer);
        cycleTimer = null;
      }
    }

    $$(".work-row", workWrap).forEach(function (row) {
      var raw = row.getAttribute("data-images");
      if (!raw) return;
      var images = raw.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      if (!images.length) return;
      var contain = row.getAttribute("data-fit") === "contain";

      row.addEventListener("mouseenter", function () {
        preview.classList.toggle("is-contain", contain);
        preview.classList.add("is-visible");
        activeRow = row;
        startCycle(row, images);
      });
      row.addEventListener("mouseleave", function () {
        preview.classList.remove("is-visible");
        activeRow = null;
        stopCycle();
      });
    });

    workWrap.addEventListener("mousemove", function (e) {
      if (!activeRow) return;
      var rect = workWrap.getBoundingClientRect();
      preview.style.left = (e.clientX - rect.left) + "px";
      preview.style.top = (e.clientY - rect.top) + "px";
    });
  }

  /* ---- video wells --------------------------------------------------------- */

  /* A frame with a YouTube id in data-yt gets a player; an empty data-yt keeps
     its placeholder, so the section can ship before the video does. */
  $$(".video-frame[data-yt]").forEach(function (frame) {
    var id = (frame.getAttribute("data-yt") || "").trim();
    if (!id || frame.querySelector("iframe")) return;
    var iframe = document.createElement("iframe");
    iframe.src =
      "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?rel=0";
    iframe.title = frame.getAttribute("data-title") || "Video";
    iframe.loading = "lazy";
    iframe.allow =
      "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    frame.innerHTML = "";
    frame.appendChild(iframe);
  });
})();
