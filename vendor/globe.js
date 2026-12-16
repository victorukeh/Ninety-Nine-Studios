/* =============================================================================
   globe.js — the spinnable globe in the homepage hero.

   No dependencies and no WebGL: a sphere drawn in 2D canvas with a proper
   orthographic projection, so points on the far side are genuinely hidden.
   Drag or swipe to spin it. Markers mark the countries I take clients in;
   click, tap or tab to one to expand it.

   Markup it expects:
     <div class="globe" data-globe>
       <canvas class="globe__canvas"></canvas>
       <div class="globe__hits"></div>      <- buttons are generated into here
       <div class="globe__card" hidden>...</div>
     </div>
   ============================================================================= */
(function () {
  "use strict";

  var root = document.querySelector("[data-globe]");
  if (!root) return;

  var canvas = root.querySelector(".globe__canvas");
  var hits = root.querySelector(".globe__hits");
  var card = root.querySelector(".globe__card");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- the places ---------------------------------------------------------- */

  var HOME = {
    id: "ng", name: "Nigeria", lat: 6.52, lon: 3.38, base: true,
    note: "Where I work from. UTC+1, so I am online through your working day rather than catching up on it overnight."
  };

  /* ISO A3 codes of the countries I take clients in (1) and home (2). These
     are picked out in the accent colour; everything else is quiet land. */
  var LIT = { USA: 1, CAN: 1, GBR: 1, IRL: 1, DEU: 1, FRA: 1, NLD: 1, BEL: 1,
              ESP: 1, PRT: 1, ITA: 1, POL: 1, SWE: 1, DNK: 1, NGA: 2 };

  var PLACES = [
    { id: "us", name: "United States", lat: 39.0, lon: -98.0,
      note: "Our mornings are your morning. Most calls land before noon Eastern." },
    { id: "ca", name: "Canada", lat: 56.0, lon: -106.0,
      note: "Same working overlap as the US, same published prices in USD." },
    { id: "uk", name: "United Kingdom", lat: 54.0, lon: -2.5,
      note: "One hour behind us, so the whole working day overlaps. Priced in GBP if you prefer." },
    { id: "ie", name: "Ireland", lat: 53.4, lon: -8.0,
      note: "Full working-day overlap, and GDPR handled the way Irish clients expect." },
    { id: "eu", name: "Europe", lat: 50.0, lon: 9.5,
      note: "An hour or two either side of us, so the whole working day overlaps. GDPR handled the way European clients expect." },
    HOME
  ];

  /* Arcs run outward from Lagos, so Lagos is not itself a destination. */
  var DESTS = PLACES.filter(function (p) { return !p.base; });

  /* ---- maths --------------------------------------------------------------- */

  var RAD = Math.PI / 180;

  function toVec(lat, lon) {
    var p = lat * RAD, l = lon * RAD;
    return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
  }

  function slerp(a, b, t) {
    var dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    var o = Math.acos(dot);
    if (o < 1e-6) return a.slice();
    var s = Math.sin(o), c1 = Math.sin((1 - t) * o) / s, c2 = Math.sin(t * o) / s;
    return [a[0] * c1 + b[0] * c2, a[1] * c1 + b[1] * c2, a[2] * c1 + b[2] * c2];
  }

  /* View state. yaw spins the globe, pitch tilts it, both in radians. */
  var hovered = null;
  var yaw = 0.61, pitch = 0.38, spin = reduced ? 0 : 0.0016, drag = null, inertia = 0;

  /* Rotate a geographic vector into view space and project it. Returns screen
     x and y plus z, where z > 0 means the point is on the side facing us. */
  function project(v, cx, cy, r) {
    var cy_ = Math.cos(yaw), sy = Math.sin(yaw);
    var x = v[0] * cy_ + v[2] * sy;
    var z0 = -v[0] * sy + v[2] * cy_;
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var y = v[1] * cp - z0 * sp;
    var z = v[1] * sp + z0 * cp;
    return { x: cx + x * r, y: cy - y * r, z: z };
  }

  /* ---- colours, read from the stylesheet so both themes work ---------------- */

  var ink = {};
  var probe = document.createElement("canvas").getContext("2d");

  /* Turn any CSS colour into "r, g, b" by letting the canvas normalise it.
     That gives real alpha and gradients rather than fighting globalAlpha. */
  function rgb(colour, fallback) {
    probe.fillStyle = fallback || "#888";
    try { probe.fillStyle = colour; } catch (e) {}
    var v = probe.fillStyle;
    if (v.charAt(0) === "#") {
      var h = v.length === 4
        ? v[1] + v[1] + v[2] + v[2] + v[3] + v[3]
        : v.slice(1);
      return parseInt(h.slice(0, 2), 16) + ", " +
             parseInt(h.slice(2, 4), 16) + ", " +
             parseInt(h.slice(4, 6), 16);
    }
    var m = v.match(/[\d.]+/g) || [136, 136, 136];
    return m[0] + ", " + m[1] + ", " + m[2];
  }

  function readColours() {
    var cs = getComputedStyle(document.documentElement);
    ink.signal = rgb(cs.getPropertyValue("--signal").trim(), "#f0a020");
    ink.slate = rgb(cs.getPropertyValue("--slate").trim(), "#8a95a3");
    ink.paper = rgb(cs.getPropertyValue("--paper").trim(), "#e8edf3");
    ink.plate = rgb(cs.getPropertyValue("--plate").trim(), "#131a21");
    ink.dark = (probe.fillStyle = cs.getPropertyValue("--paper").trim() || "#fff",
                parseInt(rgb(cs.getPropertyValue("--ink").trim(), "#0a0e13").split(",")[0], 10) < 128);
  }
  function sig(a) { return "rgba(" + ink.signal + ", " + a + ")"; }
  function sl(a) { return "rgba(" + ink.slate + ", " + a + ")"; }
  readColours();
  new MutationObserver(readColours).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-theme"]
  });

  /* ---- sizing -------------------------------------------------------------- */

  var W = 0, H = 0, R = 0, CX = 0, CY = 0;

  function resize() {
    var rect = root.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W, H) * 0.42;
    CX = W / 2;
    CY = H / 2;
  }

  /* ---- hit targets: a real button per place, for keyboard and screen readers */

  var buttons = PLACES.map(function (place) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "globe__hit";
    b.setAttribute("aria-pressed", "false");
    /* "Available in", not "Clients in": the Work page is honest that there
       are no client case studies yet, and the globe must not contradict it.
       Buyers are handing us money data; a claim we can't back costs more than
       it wins. */
    b.innerHTML = '<span class="u-sr">Available in </span>' + place.name;
    b.addEventListener("click", function () { select(place.id); });
    b.addEventListener("focus", function () { select(place.id, true); });
    hits.appendChild(b);
    place.btn = b;
    return b;
  });

  var selected = null;

  function select(id, keepSpin) {
    selected = selected === id ? null : id;
    PLACES.forEach(function (p) {
      p.btn.setAttribute("aria-pressed", p.id === selected ? "true" : "false");
    });
    var place = PLACES.filter(function (p) { return p.id === selected; })[0];
    if (place) {
      card.hidden = false;
      card.querySelector(".globe__card-name").textContent = place.name;
      card.querySelector(".globe__card-note").textContent = place.note;
      /* Turn the chosen country to the front so the marker is actually visible. */
      if (!keepSpin) {
        yaw = -place.lon * RAD;
        pitch = Math.max(-0.6, Math.min(0.6, place.lat * RAD * 0.7));
      }
      spin = 0;
    } else {
      card.hidden = true;
      spin = reduced ? 0 : 0.0016;
    }
  }

  /* ---- dragging ------------------------------------------------------------ */

  canvas.addEventListener("pointerdown", function (e) {
    drag = { x: e.clientX, y: e.clientY };
    inertia = 0;
    spin = 0;
    canvas.setPointerCapture(e.pointerId);
    root.classList.add("is-dragging");
  });

  function nearestMarker(e) {
    var rect = canvas.getBoundingClientRect();
    var px = e.clientX - rect.left, py = e.clientY - rect.top;
    var best = null, bestD = 22;
    PLACES.forEach(function (p) {
      var s = project(toVec(p.lat, p.lon), CX, CY, R);
      if (s.z <= 0) return;
      var d = Math.hypot(s.x - px, s.y - py);
      if (d < bestD) { bestD = d; best = p; }
    });
    return best;
  }

  canvas.addEventListener("pointermove", function (e) {
    if (!drag) {
      var near = nearestMarker(e);
      hovered = near ? near.id : null;
      canvas.style.cursor = near ? "pointer" : "";
      return;
    }
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    yaw += dx * 0.006;
    pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * 0.005));
    inertia = dx * 0.006;
  });

  function endDrag() {
    if (!drag) return;
    drag = null;
    root.classList.remove("is-dragging");
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  /* A tap rather than a drag, landing on a marker, selects it. */
  canvas.addEventListener("click", function (e) {
    var best = nearestMarker(e);
    if (best) select(best.id);
  });

  /* ---- drawing ------------------------------------------------------------- */

  function drawSphere() {
    /* Lit from the upper left, with a soft rim, so the disc reads as a ball. */
    var g = ctx.createRadialGradient(
      CX - R * 0.4, CY - R * 0.45, R * 0.05,
      CX, CY, R * 1.05
    );
    g.addColorStop(0, sig(ink.dark ? 0.16 : 0.1));
    g.addColorStop(0.55, sig(ink.dark ? 0.06 : 0.04));
    g.addColorStop(1, sl(ink.dark ? 0.1 : 0.07));
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  }

  function drawLand() {
    var world = window.WORLD;
    if (!world) return;

    for (var c = 0; c < world.length; c++) {
      var country = world[c];
      var lit = LIT[country.i];

      for (var g = 0; g < country.r.length; g++) {
        var ring = country.r[g];
        var started = false;
        ctx.beginPath();

        for (var k = 0; k < ring.length; k++) {
          var pt = project(toVec(ring[k][1], ring[k][0]), CX, CY, R);
          /* A country straddling the horizon is drawn as its visible run
             only; the hidden part simply stops at the limb. */
          if (pt.z <= 0) { started = false; continue; }
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        }

        if (!started) continue;
        ctx.closePath();
        ctx.fillStyle = lit === 1 ? sig(0.34)
                      : lit === 2 ? sig(0.2)
                      : sl(0.2);
        ctx.fill();
        ctx.strokeStyle = lit ? sig(0.75) : sl(0.38);
        ctx.lineWidth = lit ? 1 : 0.6;
        ctx.stroke();
      }
    }
  }

  function drawGraticule() {
    ctx.lineWidth = 1;
    var lon, lat, first, s, i;

    for (lon = -180; lon < 180; lon += 20) {
      ctx.beginPath();
      first = true;
      for (lat = -90; lat <= 90; lat += 3) {
        s = project(toVec(lat, lon), CX, CY, R);
        if (s.z <= 0) { first = true; continue; }
        if (first) { ctx.moveTo(s.x, s.y); first = false; }
        else ctx.lineTo(s.x, s.y);
      }
      ctx.strokeStyle = sl(0.14);
      ctx.stroke();
    }

    for (lat = -60; lat <= 60; lat += 20) {
      ctx.beginPath();
      first = true;
      for (i = -180; i <= 180; i += 3) {
        s = project(toVec(lat, i), CX, CY, R);
        if (s.z <= 0) { first = true; continue; }
        if (first) { ctx.moveTo(s.x, s.y); first = false; }
        else ctx.lineTo(s.x, s.y);
      }
      ctx.strokeStyle = sl(lat === 0 ? 0.22 : 0.12);
      ctx.stroke();
    }
  }

  function drawLimb() {
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.strokeStyle = sl(0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  function drawArc(place, t) {
    var a = toVec(HOME.lat, HOME.lon), b = toVec(place.lat, place.lon);
    var steps = 48, drawn = Math.max(2, Math.round(steps * t));
    ctx.beginPath();
    var first = true;
    for (var i = 0; i <= drawn; i++) {
      var u = i / steps;
      var v = slerp(a, b, u);
      var lift = 1 + 0.17 * Math.sin(Math.PI * u);
      var s = project(v, CX, CY, R * lift);
      /* Hide the stretch of arc that passes behind the sphere. */
      if (s.z <= 0) { first = true; continue; }
      if (first) { ctx.moveTo(s.x, s.y); first = false; }
      else ctx.lineTo(s.x, s.y);
    }
    var on = selected === place.id || hovered === place.id;
    ctx.strokeStyle = sig(on ? 0.9 : 0.38);
    ctx.lineWidth = on ? 1.8 : 1.1;
    ctx.stroke();
  }

  function drawMarker(place, s, pulse) {
    var on = selected === place.id || hovered === place.id;
    /* Markers near the edge of the disc are nearly edge-on, so fade them. */
    var fade = Math.min(1, s.z * 3);

    if (!reduced) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 4 + pulse * 11, 0, Math.PI * 2);
      ctx.strokeStyle = sig((1 - pulse) * 0.5 * fade);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(s.x, s.y, on ? 5.5 : 4, 0, Math.PI * 2);
    ctx.fillStyle = sig(fade);
    ctx.fill();

    /* Lagos is where the work comes from rather than a market, so it reads
       as a target rather than another dot. */
    if (place.base) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 8.5, 0, Math.PI * 2);
      ctx.strokeStyle = sig(0.8 * fade);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    if (on) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 10, 0, Math.PI * 2);
      ctx.strokeStyle = sig(1);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  /* Labels are laid out as a group once every marker position is known.
     Without this, Ireland and the United Kingdom print on top of each other. */
  function drawLabels(items) {
    var LH = 13;
    var placed = [];

    items.sort(function (a, b) { return a.s.y - b.s.y; });

    ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";

    items.forEach(function (it) {
      var on = selected === it.place.id || hovered === it.place.id;
      var fade = Math.min(1, it.s.z * 3);
      var w = ctx.measureText(it.place.name).width;
      /* Point the label inward when the marker sits near the right edge, so it
         never runs off the canvas. */
      var left = it.s.x + w + 18 > W;
      var x = left ? it.s.x - 12 - w : it.s.x + 12;
      var y = it.s.y;

      while (placed.some(function (q) {
        return Math.abs(q.y - y) < LH && !(x + w < q.x - 4 || q.x + q.w < x - 4);
      })) {
        y += LH;
      }
      placed.push({ x: x, y: y, w: w });

      /* A leader line, when the label had to be nudged off its marker. */
      if (Math.abs(y - it.s.y) > 2) {
        ctx.beginPath();
        ctx.moveTo(it.s.x + (left ? -6 : 6), it.s.y);
        ctx.lineTo(left ? x + w + 3 : x - 3, y);
        ctx.strokeStyle = sl(0.45 * fade);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      /* A plate behind the text keeps it readable over the graticule. */
      ctx.fillStyle = "rgba(" + ink.plate + ", " + 0.72 * fade + ")";
      ctx.fillRect(x - 3, y - 7, w + 6, 14);

      ctx.fillStyle = on
        ? "rgba(" + ink.signal + ", " + fade + ")"
        : "rgba(" + ink.paper + ", " + 0.82 * fade + ")";
      ctx.fillText(it.place.name, x, y);
    });
  }

  /* ---- loop ---------------------------------------------------------------- */

  var start = performance.now();

  function frame(now) {
    var t = (now - start) / 1000;

    if (!drag) {
      if (Math.abs(inertia) > 0.0004) {
        yaw += inertia;
        inertia *= 0.95;
      } else {
        inertia = 0;
        yaw += spin;
      }
    }

    ctx.clearRect(0, 0, W, H);
    drawSphere();
    drawGraticule();
    drawLand();
    drawLimb();

    /* Arcs draw themselves in over the first few seconds, staggered. */
    DESTS.forEach(function (p, i) {
      /* No arc to a country that is currently round the back: the lifted part
         would hang outside the limb with nothing on the end of it. */
      if (project(toVec(p.lat, p.lon), CX, CY, R).z <= 0.02) return;
      var reveal = reduced ? 1 : Math.max(0, Math.min(1, (t - 0.4 - i * 0.22) / 1.1));
      if (reveal > 0) drawArc(p, reveal);
    });

    var pulse = reduced ? 0 : (t % 2.4) / 2.4;

    var visible = [];
    PLACES.forEach(function (p) {
      var s = project(toVec(p.lat, p.lon), CX, CY, R);
      if (s.z > 0.02) {
        drawMarker(p, s, pulse);
        visible.push({ place: p, s: s });
      }
      /* Keep the invisible hit target under the marker it belongs to. */
      p.btn.style.left = s.x + "px";
      p.btn.style.top = s.y + "px";
      p.btn.style.visibility = s.z > 0.02 ? "visible" : "hidden";
    });
    drawLabels(visible);

    requestAnimationFrame(frame);
  }

  var ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();
  requestAnimationFrame(frame);
})();
