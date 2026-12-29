/* Graphiques SVG du site : écarts 2018-2021 par région, évolution, barres */
(function () {
  var NS = 'http://www.w3.org/2000/svg', C18 = '#2a6fbb', C21 = '#c2571f';
  var EH = window.EH = {};
  EH.lang = function () { return window.ehcvmLang ? window.ehcvmLang() : 'fr'; };
  EH.num = function (v, d) {
    if (v === null || v === undefined) return '…';
    return v.toLocaleString(EH.lang() === 'en' ? 'en-GB' : 'fr-FR', { minimumFractionDigits: d || 0, maximumFractionDigits: d === undefined ? 2 : d });
  };
  EH.unit = function (u) { return !u ? '' : (u === '%' && EH.lang() === 'en') ? '%' : '\u00a0' + u; };
  function svg(tag, at, txt) {
    var e = document.createElementNS(NS, tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  var tip;
  function hover(el, text) {
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', text);
    function show(x, y) {
      if (!tip) { tip = document.createElement('div'); tip.className = 'eh-tip'; document.body.appendChild(tip); }
      tip.textContent = text; tip.style.display = 'block';
      tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - tip.offsetWidth - 8)) + 'px';
      tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + 'px';
    }
    function hide() { if (tip) tip.style.display = 'none'; }
    el.addEventListener('pointermove', function (e) { show(e.clientX, e.clientY); });
    el.addEventListener('pointerleave', hide); el.addEventListener('blur', hide);
    el.addEventListener('focus', function () { var r = el.getBoundingClientRect(); show(r.left + r.width / 2, r.top); });
  }
  function ticks(max) {
    var step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].filter(function (s) { return max / s <= 5; })[0] || Math.pow(10, Math.ceil(Math.log10(max / 5)));
    var t = []; for (var v = 0; v < max + step; v += step) t.push(v); return t;
  }
  EH.legend = function () { return '<div class="eh-legend"><span><i style="background:' + C18 + '"></i>2018/2019</span><span><i style="background:' + C21 + '"></i>2021/2022</span></div>'; };

  // rows : [nom, 2018, 2021], avec le pays en gras
  EH.dumbbell = function (box, rows, nat, unit, natName) {
    box.textContent = '';
    var small = box.clientWidth < 520, W = small ? 350 : 860, L = small ? 122 : 170, R = small ? 48 : 74, h = 27, T = 8;
    var data = rows.slice().sort(function (a, b) { return b[2] - a[2]; }).concat([[natName, nat[0], nat[1], true]]);
    var max = Math.max.apply(null, data.map(function (r) { return Math.max(r[1], r[2]); })), tk = ticks(max), top = tk[tk.length - 1];
    var H = T + data.length * h + 30, x = function (v) { return L + v / top * (W - L - R); };
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H });
    tk.forEach(function (v) {
      s.appendChild(svg('line', { x1: x(v), x2: x(v), y1: T, y2: H - 24, stroke: '#e6e0d5' }));
      s.appendChild(svg('text', { x: x(v), y: H - 7, 'text-anchor': 'middle', 'font-size': 13 }, EH.num(v)));
    });
    data.forEach(function (r, i) {
      var y = T + i * h + h / 2, d = r[2] - r[1], up = d >= 0, g = svg('g', {});
      if (r[3]) g.appendChild(svg('rect', { x: 0, y: y - h / 2, width: W, height: h, fill: '#f3ede2' }));
      else g.appendChild(svg('rect', { x: 0, y: y - h / 2, width: W, height: h, fill: 'transparent' }));
      g.appendChild(svg('text', { x: L - 10, y: y + 5, 'text-anchor': 'end', 'font-size': small ? 13 : 15, 'font-weight': r[3] ? 700 : 400 }, r[0]));
      g.appendChild(svg('line', { x1: x(r[1]), x2: x(r[2]), y1: y, y2: y, stroke: '#b9b2a5', 'stroke-width': 3 }));
      g.appendChild(svg('circle', { cx: x(r[1]), cy: y, r: 6, fill: C18, stroke: '#fff', 'stroke-width': 2 }));
      g.appendChild(svg('circle', { cx: x(r[2]), cy: y, r: 6, fill: C21, stroke: '#fff', 'stroke-width': 2 }));
      g.appendChild(svg('text', { x: W - 2, y: y + 5, 'text-anchor': 'end', 'font-size': 14, 'font-weight': r[3] ? 700 : 400 }, (up ? '+' : '−') + EH.num(Math.abs(d), 1)));
      hover(g, r[0] + (EH.lang() === 'en' ? ': ' : ' : ') + '2018 ' + EH.num(r[1], 1) + EH.unit(unit) + ', 2021 ' + EH.num(r[2], 1) + EH.unit(unit));
      s.appendChild(g);
    });
    box.appendChild(s);
  };

  EH.line = function (box, pts, unit) {
    box.textContent = '';
    var small = box.clientWidth < 520, W = small ? 350 : 860, H = small ? 250 : 320, L = 40, R = 44, T = 22, B = 30;
    var x0 = pts[0][0], x1 = pts[pts.length - 1][0], tk = ticks(Math.max.apply(null, pts.map(function (p) { return p[1]; }))), top = tk[tk.length - 1];
    var x = function (v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }, y = function (v) { return H - B - v / top * (H - T - B); };
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H });
    tk.forEach(function (v) {
      s.appendChild(svg('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: '#e6e0d5' }));
      s.appendChild(svg('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 13 }, EH.num(v)));
    });
    (small ? [1961, 1991, 2021] : [1961, 1975, 1985, 1998, 2009, 2021]).forEach(function (v) { s.appendChild(svg('text', { x: x(v), y: H - 8, 'text-anchor': 'middle', 'font-size': 13 }, v)); });
    s.appendChild(svg('polyline', { points: pts.map(function (p) { return x(p[0]) + ',' + y(p[1]); }).join(' '), fill: 'none', stroke: C18, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    pts.forEach(function (p, i) {
      var g = svg('g', {});
      g.appendChild(svg('circle', { cx: x(p[0]), cy: y(p[1]), r: 12, fill: 'transparent' }));
      g.appendChild(svg('circle', { cx: x(p[0]), cy: y(p[1]), r: 4.5, fill: C18, stroke: '#fff', 'stroke-width': 1.5 }));
      if (i === 0 || i === pts.length - 1) g.appendChild(svg('text', { x: x(p[0]), y: y(p[1]) - 12, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700 }, EH.num(p[1], 1) + EH.unit(unit)));
      hover(g, p[0] + (EH.lang() === 'en' ? ': ' : ' : ') + EH.num(p[1], 1) + EH.unit(unit)); s.appendChild(g);
    });
    box.appendChild(s);
  };

  // Barres horizontales d'une colonne de tableau
  EH.bars = function (box, rows, unit) {
    box.textContent = '';
    var small = box.clientWidth < 520, W = small ? 350 : 760, L = small ? 145 : 290, R = small ? 75 : 95, h = 26, H = rows.length * h + 6;
    var max = Math.max.apply(null, rows.map(function (r) { return r[1] || 0; })) || 1, per = small ? 22 : 42;
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H });
    s.appendChild(svg('line', { x1: L, x2: L, y1: 0, y2: H, stroke: '#8b949c' }));
    rows.forEach(function (r, i) {
      var y = i * h + 5, w = Math.max(0, (r[1] || 0) / max * (W - L - R)), g = svg('g', {}), full = r[0];
      g.appendChild(svg('rect', { x: 0, y: y - 4, width: W, height: h, fill: 'transparent' }));
      g.appendChild(svg('text', { x: L - 8, y: y + 13, 'text-anchor': 'end', 'font-size': 13.5 }, full.length > per ? full.slice(0, per - 1) + '…' : full));
      if (w > 0) g.appendChild(svg('path', { d: 'M' + L + ',' + y + 'h' + Math.max(0, w - 4) + 'q4,0 4,4v10q0,4 -4,4h-' + Math.max(0, w - 4) + 'z', fill: C18 }));
      g.appendChild(svg('text', { x: L + w + 7, y: y + 13, 'font-size': 13.5 }, EH.num(r[1])));
      hover(g, full + (EH.lang() === 'en' ? ': ' : ' : ') + EH.num(r[1]) + EH.unit(unit)); s.appendChild(g);
    });
    box.appendChild(s);
  };
  EH.redraw = function (fn) {
    var t; fn(); document.addEventListener('ehcvm:lang', fn);
    addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fn, 200); });
  };
})();
