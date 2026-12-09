/**
 * signal-field.js — WebGL backdrop for the rescue-positioning hero.
 *
 * A domain-warped noise field rendered as *contour lines* rather than clouds.
 * The isoline look is deliberate: topographic banding reads as instrumentation
 * and depth charting, which is the promise the copy makes, where soft gradient
 * haze would read as a generic AI landing page — the thing this site sells
 * against. A probe glow tracks the cursor and brightens the contours it passes
 * over, so the field responds without ever animating the layout.
 *
 * Renders at a capped device ratio, pauses when hidden or scrolled away, and
 * never animates at all under prefers-reduced-motion (it paints one static
 * frame instead, so the composition survives). If WebGL is missing the canvas
 * stays empty and the CSS gradient underneath carries the hero.
 *
 * Public API:
 *   SignalField.create({ canvas, theme })
 *     → { setTheme(name), setCursor(x, y), setIntensity(n),
 *         pause(), resume(), destroy() }
 *   where setCursor takes viewport-relative 0..1 coordinates.
 */
(function (global) {
  "use strict";

  var VS = [
    "attribute vec2 aPos;",
    "varying vec2 vUv;",
    "void main() {",
    "  vUv = aPos * 0.5 + 0.5;",
    "  gl_Position = vec4(aPos, 0.0, 1.0);",
    "}",
  ].join("\n");

  var FS = [
    "precision highp float;",
    "uniform vec2 uResolution;",
    "uniform float uTime;",
    "uniform vec2 uCursor;",
    "uniform float uIntensity;",
    "uniform vec3 uBase;", // field floor, matches --plate
    "uniform vec3 uLine;", // contour ink, matches --signal
    "uniform vec3 uCool;", // secondary ink for the far bands
    "uniform float uDark;", // 1.0 dark theme, 0.0 light
    "varying vec2 vUv;",
    "",
    "float hash(vec2 p) {",
    "  p = fract(p * vec2(234.34, 435.21));",
    "  p += dot(p, p + 45.32);",
    "  return fract(p.x * p.y);",
    "}",
    "",
    "float noise(vec2 p) {",
    "  vec2 i = floor(p);",
    "  vec2 f = fract(p);",
    "  vec2 u = f * f * (3.0 - 2.0 * f);",
    "  return mix(",
    "    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),",
    "    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),",
    "    u.y",
    "  );",
    "}",
    "",
    "float fbm(vec2 p) {",
    "  float v = 0.0;",
    "  float a = 0.5;",
    "  for (int i = 0; i < 5; i++) {",
    "    v += a * noise(p);",
    "    p = p * 2.02 + 17.3;",
    "    a *= 0.5;",
    "  }",
    "  return v;",
    "}",
    "",
    "void main() {",
    "  float aspect = uResolution.x / max(uResolution.y, 1.0);",
    "  vec2 p = vec2(vUv.x * aspect, vUv.y);",
    "  float t = uTime * 0.035;",
    "",
    // Two-stage domain warp. The second stage uses the first as its offset,
    // which is what bends the contours into folded ridges instead of rings.
    "  vec2 q = vec2(fbm(p * 1.6 + vec2(0.0, t)), fbm(p * 1.6 + vec2(4.7, -t)));",
    "  vec2 r = vec2(",
    "    fbm(p * 2.1 + 3.4 * q + vec2(1.7 + t * 0.6, 9.2)),",
    "    fbm(p * 2.1 + 3.4 * q + vec2(8.3, 2.8 - t * 0.5))",
    "  );",
    "  float field = fbm(p * 2.4 + 2.6 * r);",
    "",
    // Isolines. fwidth keeps every band one screen-pixel wide no matter how
    // steep the field gets locally, so nothing aliases into moire.
    "  float bands = field * 11.0;",
    "  float d = abs(fract(bands) - 0.5);",
    "  float w = fwidth(bands) * 1.1;",
    "  float line = 1.0 - smoothstep(0.0, w, d);",
    "",
    // Probe glow. Cursor comes in as 0..1 viewport space; match the field's
    // aspect-corrected space before measuring distance or it reads as an oval.
    "  vec2 cur = vec2(uCursor.x * aspect, uCursor.y);",
    "  float probe = 1.0 - smoothstep(0.0, 0.42, distance(p, cur));",
    "  probe = pow(probe, 2.0);",
    "",
    // Depth: the ridge value itself tints which ink a band is drawn in, so the
    // field has a near/far read rather than one flat colour.
    "  float depth = smoothstep(0.25, 0.75, field);",
    "  vec3 ink = mix(uCool, uLine, depth);",
    "",
    "  float strength = line * (0.38 + 0.9 * probe) * uIntensity;",
    "  vec3 col = uBase;",
    "  col = mix(col, ink, clamp(strength, 0.0, 1.0));",
    "",
    // A faint wash of the warm ink in the probe's neighbourhood, so moving the
    // cursor lifts the whole region and not only the lines crossing it.
    "  col += uLine * probe * 0.05 * uIntensity;",
    "",
    // Vignette toward the top-right, matching the CSS instrument-grid mask so
    // the two layers fade out together instead of fighting.
    "  float vig = 1.0 - smoothstep(0.1, 1.15, distance(vUv, vec2(0.82, 0.08)));",
    "  col = mix(uBase, col, clamp(vig + 0.12, 0.0, 1.0));",
    "",
    // Dither. Banding is very visible on near-black fills on wide-gamut
    // displays; a sub-LSB of noise costs nothing and removes it.
    "  float grain = (hash(vUv * uResolution + fract(uTime)) - 0.5) / 255.0;",
    "  col += grain * mix(1.0, 2.0, uDark);",
    "",
    "  gl_FragColor = vec4(col, 1.0);",
    "}",
  ].join("\n");

  // Palettes mirror console.css tokens. Kept here as linear-ish sRGB triples
  // rather than read from getComputedStyle so a first frame can paint before
  // the stylesheet settles.
  var THEMES = {
    dark: {
      base: [0.039, 0.055, 0.075], // --ink #0a0e13
      line: [0.941, 0.627, 0.125], // --signal #f0a020
      cool: [0.231, 0.322, 0.42],
      dark: 1,
    },
    light: {
      base: [0.964, 0.969, 0.976], // --ink #f6f7f9
      line: [0.604, 0.349, 0.012], // --signal #9a5903
      cool: [0.47, 0.53, 0.6],
      dark: 0,
    },
  };

  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function create(opts) {
    var canvas = opts && opts.canvas;
    if (!canvas) return null;

    var gl =
      canvas.getContext("webgl", { antialias: false, alpha: false, depth: false }) ||
      canvas.getContext("experimental-webgl", { antialias: false, alpha: false, depth: false });
    if (!gl) return null;

    // fwidth() is the whole contour technique. Without the derivatives
    // extension on WebGL1 the lines alias badly, so bail to the CSS fallback.
    if (!gl.getExtension("OES_standard_derivatives")) return null;

    var vs = compile(gl, gl.VERTEX_SHADER, VS);
    var fs = compile(gl, gl.FRAGMENT_SHADER, "#extension GL_OES_standard_derivatives : enable\n" + FS);
    if (!vs || !fs) return null;

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var u = {};
    ["uResolution", "uTime", "uCursor", "uIntensity", "uBase", "uLine", "uCool", "uDark"].forEach(
      function (n) {
        u[n] = gl.getUniformLocation(prog, n);
      }
    );

    var reduced = global.matchMedia
      ? global.matchMedia("(prefers-reduced-motion: reduce)")
      : { matches: false };

    var theme = THEMES[opts.theme] || THEMES.dark;
    var intensity = 1;
    // Cursor rests off the top-right, where the grid mask is brightest, so the
    // composition is already lit before the pointer ever moves (and stays lit
    // on touch devices, which never send one).
    var cursor = { x: 0.78, y: 0.72 };
    var target = { x: 0.78, y: 0.72 };
    var raf = 0;
    var running = false;
    var visible = true;
    var start = 0;
    var dead = false;

    function size() {
      var ratio = Math.min(global.devicePixelRatio || 1, 1.75);
      var w = Math.max(1, Math.round(canvas.clientWidth * ratio));
      var h = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }

    function draw(time) {
      size();
      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform2f(u.uCursor, cursor.x, cursor.y);
      gl.uniform1f(u.uIntensity, intensity);
      gl.uniform3fv(u.uBase, theme.base);
      gl.uniform3fv(u.uLine, theme.line);
      gl.uniform3fv(u.uCool, theme.cool);
      gl.uniform1f(u.uDark, theme.dark);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function frame(now) {
      if (dead) return;
      if (!start) start = now;
      // Ease toward the pointer instead of snapping. The lag is what makes the
      // probe feel like it has mass rather than being glued to the cursor.
      cursor.x += (target.x - cursor.x) * 0.06;
      cursor.y += (target.y - cursor.y) * 0.06;
      draw((now - start) / 1000);
      raf = global.requestAnimationFrame(frame);
    }

    function resume() {
      if (dead || running || !visible) return;
      if (reduced.matches) {
        // One static frame: the field still composes, it just holds still.
        cursor.x = target.x;
        cursor.y = target.y;
        draw(12.5);
        return;
      }
      running = true;
      start = 0;
      raf = global.requestAnimationFrame(frame);
    }

    function pause() {
      running = false;
      if (raf) global.cancelAnimationFrame(raf);
      raf = 0;
    }

    function onVisibility() {
      visible = !global.document.hidden;
      if (visible) resume();
      else pause();
    }
    global.document.addEventListener("visibilitychange", onVisibility);

    var onResize = function () {
      if (!running) resume();
    };
    global.addEventListener("resize", onResize);

    // Stop burning frames once the hero is off screen.
    var io = null;
    if ("IntersectionObserver" in global) {
      io = new global.IntersectionObserver(
        function (entries) {
          visible = entries[0].isIntersecting && !global.document.hidden;
          if (visible) resume();
          else pause();
        },
        { rootMargin: "120px" }
      );
      io.observe(canvas);
    }

    resume();

    return {
      setTheme: function (name) {
        theme = THEMES[name] || THEMES.dark;
        if (!running) resume();
      },
      setCursor: function (x, y) {
        target.x = x;
        target.y = y;
        if (!running) resume();
      },
      setIntensity: function (n) {
        intensity = n;
        if (!running) resume();
      },
      pause: pause,
      resume: resume,
      destroy: function () {
        dead = true;
        pause();
        global.document.removeEventListener("visibilitychange", onVisibility);
        global.removeEventListener("resize", onResize);
        if (io) io.disconnect();
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      },
    };
  }

  global.SignalField = { create: create };
})(window);
