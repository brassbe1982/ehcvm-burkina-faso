/* Explorateur des tableaux du portail Open Data de l'INSD */
document.addEventListener('DOMContentLoaded', function () {
  var D = window.EHCVM_PORTAIL, q = document.getElementById('ex-q'), ed = document.getElementById('ex-ed'), ch = document.getElementById('ex-ch');
  var list = document.getElementById('ex-list'), view = document.getElementById('ex-view'), count = document.getElementById('ex-count');
  if (!D || !list) return;
  var all = [], cur = null, measure = 0;
  D.chapters.forEach(function (c) { c.g.forEach(function (g) { all.push({ c: c, g: g }); }); });
  function li() { return EH.lang() === 'en' ? 1 : 0; }
  function tr(fr, en) { return li() ? en : fr; }
  function lab(i) { return D.labels[i][li()]; }
  function labs(a) { return a.map(lab).join(' / '); }
  function unit(u) { return li() ? D.units[u] : u; }
  function fold(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/’/g, "'"); }
  function el(tag, at, txt) { var e = document.createElement(tag); for (var k in at || {}) e.setAttribute(k, at[k]); if (txt !== undefined) e.textContent = txt; return e; }
  all.forEach(function (x) { x.k = fold([x.g.t[0], x.g.t[1], x.c.t[0], x.c.t[1]].concat(x.g.s.concat(x.g.h).map(function (a) { return a.map(function (i) { return D.labels[i].join(' '); }).join(' '); })).join(' ')); });

  function fillChapters() {
    var v = ch.value; ch.textContent = '';
    ch.appendChild(el('option', { value: '' }, tr('Tous les thèmes', 'All topics')));
    D.chapters.forEach(function (c) { if (!ed.value || String(c.y) === ed.value) ch.appendChild(el('option', { value: c.id }, c.y + ' · ' + c.t[li()] + ' (' + c.g.length + ')')); });
    ch.value = v; if (ch.selectedIndex < 0) ch.value = '';
  }
  function hits() {
    var words = fold(q.value).split(/\s+/).filter(Boolean);
    return all.filter(function (x) {
      return (!ed.value || String(x.c.y) === ed.value) && (!ch.value || String(x.c.id) === ch.value) && words.every(function (w) { return x.k.indexOf(w) >= 0; });
    });
  }
  function drawList() {
    var h = hits(), last = null; list.textContent = '';
    count.textContent = h.length + tr(h.length > 1 ? ' tableaux' : ' tableau', h.length === 1 ? ' table' : ' tables');
    h.forEach(function (x) {
      if (x.c !== last) { list.appendChild(el('h3', {}, x.c.t[li()] + ', ' + x.c.y)); last = x.c; }
      var b = el('button', { type: 'button' }, x.g.t[li()]);
      if (cur === x) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { open(x, true); });
      list.appendChild(b);
    });
    if (!h.length) list.appendChild(el('p', { style: 'padding:1rem;margin:0' }, tr('Aucun tableau ne correspond. Essayez un mot plus court ou « Tous les thèmes ».', 'No table matches. Try a shorter word or “All topics”.')));
  }
  function colUnit(g, j, i) { return g.m === 't' ? g.u : g.m === 'c' ? g.u[j] : g.m === 'r' ? g.u[i] : g.u[i][j]; }
  function open(x, push) {
    cur = x; measure = 0;
    if (push) { history.replaceState(null, '', '#t' + x.g.i); }
    drawList(); drawView();
    if (push && innerWidth <= 860) view.scrollIntoView({ block: 'start' });
  }
  function drawView() {
    view.textContent = ''; if (!cur) return;
    var g = cur.g, c = cur.c;
    view.appendChild(el('h2', {}, g.t[li()]));
    var bits = [c.t[li()], 'EHCVM ' + (c.y === 2018 ? '2018/2019' : '2021/2022')];
    if (g.y) bits.push(tr('période indiquée : ', 'period shown: ') + g.y);
    if (g.f) bits = bits.concat(g.f.map(lab));
    if (g.m === 't' && g.u) bits.push(tr('unité : ', 'unit: ') + unit(g.u));
    view.appendChild(el('p', { class: 'eh-small' }, bits.join(' · ')));
    if (li()) view.appendChild(el('p', { class: 'eh-small', lang: 'fr' }, 'INSD : ' + g.t[0]));

    var tools = el('div', { class: 'eh-inline' });
    if (g.h.length > 1) {
      var l = el('label', {}, tr('Colonne du graphique ', 'Column shown in the chart ')), s = el('select');
      g.h.forEach(function (h, j) { s.appendChild(el('option', { value: j }, labs(h))); });
      s.value = measure; s.addEventListener('change', function () { measure = +s.value; chart(); }); l.appendChild(s); tools.appendChild(l);
    }
    var dl = el('button', { type: 'button', class: 'eh-btn eh-btn-ink' }, tr('Télécharger ce tableau (CSV)', 'Download this table (CSV)'));
    dl.addEventListener('click', csv); tools.appendChild(dl); view.appendChild(tools);
    var fig = el('figure', { class: 'eh-chart' }), cap = el('figcaption', { class: 'eh-chart-title' }), plot = el('div');
    fig.appendChild(cap); fig.appendChild(plot); view.appendChild(fig);
    function chart() {
      var us = {}, rows = [];
      g.s.forEach(function (r, i) { if (g.v[i][measure] !== null) { us[colUnit(g, measure, i)] = 1; rows.push([labs(r), g.v[i][measure]]); } });
      var k = Object.keys(us), neg = rows.some(function (r) { return r[1] < 0; });
      // Un graphique n'a de sens que pour une seule unité
      if (k.length > 1 || neg || rows.length < 2 || rows.length > 45) { fig.style.display = 'none'; return; }
      fig.style.display = ''; cap.textContent = labs(g.h[measure]) + (k[0] ? ' (' + unit(k[0]) + ')' : '');
      EH.bars(plot, rows, unit(k[0]));
    }
    chart(); view._chart = chart;

    var w = el('div', { class: 'eh-table-wrap', style: 'margin-top:1rem', tabindex: '0' }), t = el('table', { class: 'eh-table' }), th = el('thead'), tb = el('tbody'), r0 = el('tr');
    r0.appendChild(el('th', { scope: 'col' }, ''));
    g.h.forEach(function (h, j) { r0.appendChild(el('th', { scope: 'col', class: 'n', style: 'white-space:normal' }, labs(h) + (g.m === 'c' && g.u[j] ? ' (' + unit(g.u[j]) + ')' : ''))); });
    th.appendChild(r0); t.appendChild(th);
    g.s.forEach(function (r, i) {
      var tr1 = el('tr'); tr1.appendChild(el('th', { scope: 'row', style: 'font-weight:400' }, labs(r) + (g.m === 'r' && g.u[i] ? ' (' + unit(g.u[i]) + ')' : '')));
      g.v[i].forEach(function (v, j) { tr1.appendChild(el('td', { class: 'n' }, EH.num(v) + (g.m === 'x' && v !== null ? ' ' + unit(g.u[i][j]) : ''))); });
      tb.appendChild(tr1);
    });
    t.appendChild(tb); w.appendChild(t); view.appendChild(w);
    var p = el('p', { class: 'eh-small', style: 'margin-top:.8rem' }, tr('Source : Institut national de la statistique et de la démographie (INSD). ', 'Source: National Institute of Statistics and Demography (INSD). '));
    p.appendChild(el('a', { href: c.u, target: '_blank', rel: 'noopener' }, tr('Page du portail Open Data', 'Open Data portal page'))); view.appendChild(p);
    if (g.x) view.appendChild(el('p', { class: 'eh-small' }, tr("Le portail affiche « % » pour des montants ou des effectifs de ce tableau ; l'unité est corrigée ici.", 'The portal shows “%” for amounts or counts in this table; the unit is corrected here.')));
    if (g.o) view.appendChild(el('p', { class: 'eh-small' }, tr('Attention : des valeurs de ce tableau dépassent 100 % dans la source. Elles sont reproduites telles quelles.', 'Caution: some values in this table exceed 100% in the source. They are reproduced as they are.')));
  }
  function csv() {
    var g = cur.g, esc = function (s) { return '"' + String(s === null ? '' : s).replace(/"/g, '""') + '"'; };
    var L = [[g.t[li()]].concat(g.h.map(function (h, j) { return labs(h) + (g.m === 'c' ? ' (' + unit(g.u[j]) + ')' : ''); }))];
    g.s.forEach(function (r, i) { L.push([labs(r) + (g.m === 'r' ? ' (' + unit(g.u[i]) + ')' : '')].concat(g.v[i])); });
    L.push([]);
    if (g.m === 't') L.push([tr('Unité', 'Unit'), unit(g.u)]);
    L.push([tr('Source', 'Source'), cur.c.u]);
    L.push([tr("Licence", 'Licence'), "Source: National Institute of Statistics and Demography. Contains information licenced under INSD's Open Data License Agreement."]);
    var a = el('a', { download: 'ehcvm-' + cur.c.y + '-tableau-' + g.i + '.csv', href: URL.createObjectURL(new Blob(['\ufeff' + L.map(function (r) { return r.map(esc).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' })) });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  q.addEventListener('input', drawList);
  ed.addEventListener('change', function () { fillChapters(); drawList(); }); ch.addEventListener('change', drawList);
  function start() {
    var m = location.hash.match(/^#t(\d+)$/), c = location.hash.match(/^#c(\d+)$/);
    if (c) { ch.value = c[1]; }
    var x = m && all.filter(function (a) { return a.g.i === +m[1]; })[0];
    open(x || hits()[0], false);
  }
  fillChapters(); start(); addEventListener('hashchange', start);
  document.addEventListener('ehcvm:lang', function () { var m = measure; fillChapters(); drawList(); measure = m; drawView(); });
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (view._chart) view._chart(); }, 200); });
});
