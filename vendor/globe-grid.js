/* Constant Grid globe. No dependencies.
   Add <div data-grid-globe class="grid-globe"> to the page and load this file with defer.
   Edit CITIES and ROUTES below. Colours come from CSS: --gg-accent, --gg-land, --gg-ink, --gg-line, --gg-paper, --gg-break. */
(() => {
  // [name, longitude, latitude, label x offset, label y offset]
  const CITIES = {
    ny:  ['New York', -74.0, 40.7, -10, 4, 'right'],
    ldn: ['London', -0.1, 51.5, -8, 9, 'right'],
    ber: ['Berlin', 13.4, 52.5, 10, -4, 'left'],
    lag: ['Lagos', 3.4, 6.5, 10, 5, 'left']
  };
  // from, to, amount, result. Sample figures: 'break' shows one payment that did not match.
  const ROUTES = [
    ['ldn', 'ny',  '£12,004.00', 'Matched'],
    ['ny',  'ber', '$48,210.55', 'Matched'],
    ['ldn', 'lag', '£9,330.10',  'Break', '£27.50 fee not posted'],
    ['ber', 'ldn', '€1,284.00',  'Matched']
  ];
  const TRAVEL = 2600, HOLD = 1900, TURN = -41, TILT = -27, SWAY = 7;
  const STEP = 1.75, FIRST = -56;
  // Land as a grid of squares: one entry per latitude row, runs of start + type + length (m = market served, l = other land).
  const ROWS = '|36l2|37l1|38l2|39l3 93l1|41l3|43l2 139l1|1l1 44l3 145l1|46l3 138l2 149l1|46l5 155l1|48l6 144l1 159l1|49l8 147l4 162l1|51l6 139l1 150l5|52l9 95l4 141l4 150l8|53l9 96l6 144l18|54l11 98l7 147l19|55l11 99l8 149l20|56l11 100l9 150l20|57l12 101l11 116l2 152l20|58l15 103l11 118l2 155l20|59l15 103l12 119l3 125l1 158l18|59l17 104l12 121l2 162l14|59l18 104l14 122l3 165l9 175l3|58l20 106l15 124l3 167l7 177l2 191l1|4l1 58l20 107l16 127l1 170l1 172l4 179l1|58l21 108l15 174l2|57l24 109l15 185l1|57l25 109l15 167l1 169l1 172l1 181l1 184l1|57l25 109l15 162l5 181l4|56l26 109l16 162l1 170l1 172l1 181l5|57l23 109l16 161l2 168l1 171l1 174l1 178l6|57l20 108l19 161l3 166l4 171l2 174l1 177l1 179l1|57l17 108l20 160l2 165l5|58l16 109l20 159l2 162l1 167l4|58l15 107l22 158l1 160l1 167l2|58l14 97l5 106l24 160l1 168l2|58l11 95l35 147l1 172l2|54l13 94l36 145l1 157l1 172l1|53l1 59l5 65l1 93l37 144l2 156l1 160l1 170l1|52l2 60l1 91l34 142l3 158l3 169l2|49l5 91l32 124l3 141l4 154l7 167l2|48l2 51l2 90l31 123l5 140l3 153l6 165l1|43l7 89l30 121l7 138l5 149l7 164l1|41l4 48l2 58l2 88l29 119l9 136l7 147l7 156l1|12m1 40l4 48l2 54l2 87l29 117l10 133l1 135l7 145l8|39l4 51l2 86l28 116l10 132l24 158l1|38l5 86l26 113l7 122l1 128l27 156l1|36l6 50m1 85l24 111l7 121l32|33l1 35l5 40m2 49m1 85l23 109l7 117l35|32l1 34l5 39m6 48m1 85l29 115l35|31l2 33m2 35l1 36m12 83l12 97l3 104l42|30m18 82l9 103l41 148l2|28m20 82l8 101l39 144l1 147l3|27m21 80m2 84l4 96l10 107l31 140l2 145l2|25m22 77m3 90m1 93l9 105l28 136l2 143l1|24m22 75m4 82m1 85m2 87l1 90l10 102l29 132l3|24m17 41l1 42m4 73m5 80m1 82m1 85l1 86m2 94l3 99l33|23m17 40l3 43m2 47l1 74m4 79m1 81l3 84m2 91l3 96l35 133l2|22m17 39l5 44m1 45l2 72m11 83l1 85l1 87l4 93l34 131l1|22m15 37l6 43m1 44l1 48l1 69m4 73l1 74m7 81l43 125l1|20l23 46l1 67m9 76l44|19l26 63m1 66m8 74l43 121l1|18l16 35l8 59m1 61m2 64m7 71l41 117l1|17l16 34l7 57m1 58l1 59m1 63m1 65m3 68l38 107l1 112l1|6m1 15m1 16l14 33l5 60m2 64m2 66l35 107l2|13m1 14l13 32l4 53m1 59m1 62m1 63l35 103l2|5m3 12l13 30l2 33l1 54l1 55m2 59m1 60l35 96l1 98l1|4m7 11l13 28l2 36l2 51l2 53m1 55m3 58l36 95l2|4m6 10l13 28l2 33l3 48l2 50m1 52m3 55l38|1l1 3m1 5m5 10l14 25l3 31l3 39l2 47m2 50m1 51l2 54l34|0l2 3m1 5m4 9l12 24l3 29l4 44l1 45m3 48l2 51l31|0l1 3m5 8l6 17l2 20l1 23l1 27l5 41l1 42m2 44l2 47l1 49l4 54l22|3m4 12l3 16l1 19l3 24l7 39l2 46l1 48l18|10l3 16l3 23l5 41l1 44l1 47l8 57l1|9l1 15l2 20l6 42l4 47l1 49l1|9l2 13l2 18l5 34l1 39l3 46l1|12l1 14l7 36l1|10l8 21l1 31l1';

  const R = Math.PI / 180;
  const vec = (lon, lat) => [Math.cos(lat*R)*Math.sin(lon*R), Math.sin(lat*R), Math.cos(lat*R)*Math.cos(lon*R)];
  const cells = [];
  ROWS.split('|').forEach((row, i) => {
    const lat = FIRST + i*STEP, n = Math.max(1, Math.round(360*Math.cos(lat*R)/STEP));
    if (row) row.split(' ').forEach(run => {
      const [, s, type, len] = run.match(/(\d+)([ml])(\d+)/);
      for (let j = +s; j < +s + +len; j++) cells.push([...vec(-180 + (j + .5)*360/n, lat), type === 'm']);
    });
  });
  const arc = (a, b, n = 48) => {
    const w = Math.acos(Math.min(1, a[0]*b[0] + a[1]*b[1] + a[2]*b[2])), lift = .1 + w*.13, out = [];
    for (let i = 0; i <= n; i++) {
      const t = i/n, p = Math.sin((1-t)*w)/Math.sin(w), q = Math.sin(t*w)/Math.sin(w), h = 1 + lift*Math.sin(Math.PI*t);
      out.push([0, 1, 2].map(k => (a[k]*p + b[k]*q)*h));
    }
    return out;
  };

  function mount(el) {
    if (el.dataset.ready) return; el.dataset.ready = '1';
    const cv = document.createElement('canvas'), note = document.createElement('p');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Globe showing sample payments between New York, London, Berlin and Lagos being matched');
    cv.style.cssText = 'display:block;width:100%;aspect-ratio:1';
    note.className = 'grid-globe__note'; note.setAttribute('aria-hidden', 'true');
    const probe = document.createElement('i'); probe.hidden = true;
    el.append(cv, note, probe);
    const g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
    const pts = Object.fromEntries(Object.entries(CITIES).map(([k, c]) => [k, vec(c[1], c[2])]));
    const arcs = ROUTES.map(r => arc(pts[r[0]], pts[r[1]]));
    let W = 0, seen = true, raf = 0, t0 = 0, last = -1, col = {};
    const colours = () => {
      // A probe turns any CSS colour, light-dark() included, into one the canvas can use.
      const v = (n, d) => { probe.style.color = `var(${n}, ${d})`; return getComputedStyle(probe).color; };
      col = { accent: v('--gg-accent', '#9a5808'), land: v('--gg-land', '#c4c4ca'), ink: v('--gg-ink', '#18181b'),
              line: v('--gg-line', '#d9d9de'), paper: v('--gg-paper', '#f5f5f7'), brk: v('--gg-break', '#c2281d') };
    };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; cv.width = cv.height = W*d; g.setTransform(d, 0, 0, d, 0, 0); };

    function draw(now) {
      if (!W) return;
      const quiet = still.matches, el2 = quiet ? TRAVEL + 1 : now - t0, span = TRAVEL + HOLD;
      const i = quiet ? 0 : Math.floor(el2/span) % ROUTES.length, p = quiet ? TRAVEL + 1 : el2 % span;
      const u = Math.min(1, p/TRAVEL), k = u < .5 ? 2*u*u : 1 - (2 - 2*u)**2/2, done = p > TRAVEL;
      const lon = (TURN + (quiet ? 0 : Math.sin(el2/9000)*SWAY))*R, ti = TILT*R;
      const cl = Math.cos(lon), sl = Math.sin(lon), ct = Math.cos(ti), st = Math.sin(ti);
      const r = W*.43, c = W/2, small = W < 340;
      const view = ([x, y, z]) => { const X = x*cl - z*sl, Z = x*sl + z*cl; return [c + r*X, c - r*(y*ct + Z*st), Z*ct - y*st]; };
      g.clearRect(0, 0, W, W);
      g.beginPath(); g.arc(c, c, r, 0, 7); g.fillStyle = col.paper; g.fill(); g.strokeStyle = col.line; g.lineWidth = 1; g.stroke();
      const s0 = r*STEP*R*.66;
      for (const m of [false, true]) {
        g.fillStyle = m ? col.accent : col.land;
        for (const q of cells) if (q[3] === m) {
          const v = view(q); if (v[2] < .04) continue;
          const s = s0*(.45 + .55*v[2]); g.globalAlpha = m ? .35 + .5*v[2] : .25 + .65*v[2];
          g.fillRect(v[0] - s/2, v[1] - s/2, s, s);
        }
      }
      g.globalAlpha = 1;
      const bad = ROUTES[i][3] === 'Break';
      const path = (a, to) => {
        g.beginPath(); let on = false, end;
        const n = (a.length - 1)*to;
        for (let j = 0; j <= Math.ceil(n); j++) {
          const f = Math.min(j, n), b = Math.floor(f), e = f - b, A = a[b], B = a[Math.min(b + 1, a.length - 1)];
          const v = view(A.map((x, q) => x + (B[q] - x)*e)), hid = v[2] < 0 && Math.hypot(v[0] - c, v[1] - c) < r;
          if (hid) { on = false; continue; }
          on ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); on = true; end = v;
        }
        g.stroke(); return end;
      };
      g.lineCap = 'round'; g.strokeStyle = col.ink; g.globalAlpha = .16; g.lineWidth = 1.2; arcs.forEach(a => path(a, 1)); g.globalAlpha = 1;
      const tone = done && bad ? col.brk : col.ink;
      g.strokeStyle = tone; g.lineWidth = 2.4; const head = path(arcs[i], k);
      if (head && !done) { const h = small ? 7 : 9; g.fillStyle = col.ink; g.fillRect(head[0] - h/2, head[1] - h/2, h, h); }
      g.font = `600 ${small ? 12 : 14}px system-ui, -apple-system, "Segoe UI", sans-serif`; g.textBaseline = 'middle';
      for (const key in CITIES) {
        const v = view(pts[key]), [name, , , dx, dy, al] = CITIES[key]; if (v[2] < .12) continue;
        const end = key === ROUTES[i][1] && done, h = small ? 8 : 10;
        g.fillStyle = end ? tone : col.ink; g.fillRect(v[0] - h/2, v[1] - h/2, h, h);
        if (end) { const grow = Math.min(1, (p - TRAVEL)/350), z = h + 10*grow; g.strokeStyle = tone; g.lineWidth = 2; g.strokeRect(v[0] - z/2, v[1] - z/2, z, z); }
        const x = v[0] + dx*1.4, y = v[1] + dy*1.6; g.textAlign = al; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = col.paper; g.strokeText(name, x, y);
        g.fillStyle = col.ink; g.fillText(name, x, y);
      }
      const state = i*2 + (done ? 1 : 0);
      if (state !== last) {
        last = state; const q = ROUTES[i], b = document.createElement('b');
        b.textContent = done ? q[3] + (q[4] ? ': ' + q[4] : '') : 'Sending'; b.style.color = done && bad ? col.brk : '';
        note.replaceChildren(`${CITIES[q[0]][0]} to ${CITIES[q[1]][0]}, ${q[2]} `, b);
      }
    }
    const loop = now => { t0 = t0 || now; draw(now); raf = seen && !still.matches && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const wake = () => { colours(); last = -1; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    new ResizeObserver(() => { size(); wake(); }).observe(cv);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(cv);
    new MutationObserver(wake).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    still.addEventListener('change', wake); document.addEventListener('visibilitychange', wake);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', wake);
  }
  const start = () => document.querySelectorAll('[data-grid-globe]').forEach(mount);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
