(function () {
  var F = window.FVA;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var root = document.documentElement;
  var star = '<svg><use href="#i-star"/></svg>', coin = '<svg><use href="#i-lc"/></svg>';
  var mult = 1; // AP multiplier of the current rank (Sovereign 1.2×, Luminary 1.5×)

  // UTC clock
  var clock = $('#t');
  function tick() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    clock.textContent = p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds());
  }
  tick(); setInterval(tick, 1000);

  // Hide the clock only when the name pill leaves no room for it
  function fit() {
    var b = document.body; b.classList.remove('no-clock');
    var c = $('.clock'), i = $('.icons');
    if (c.offsetParent && c.getBoundingClientRect().right > i.getBoundingClientRect().left - 4) b.classList.add('no-clock');
  }
  addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // Theme (saved in this browser)
  try { var saved = localStorage.getItem('fva-theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}
  $('#mode').addEventListener('click', function () {
    var cur = root.getAttribute('data-theme');
    var dark = cur ? cur === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('fva-theme', next); } catch (e) {}
  });

  function set(sel, v) { $$(sel).forEach(function (e) { e.textContent = v; }); }
  function dur(m) { return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; }
  function num(n) { return n.toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function idx(list, key, v) { var i = 0; list.forEach(function (x, j) { if (v >= x[key]) i = j; }); return i; }
  function longDate(iso) { return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }

  // Rank ladder, licences and tiers
  function ladder(ri) {
    $('#ladder').innerHTML = F.ranks.map(function (r, i) {
      var pills = '<span class="pill">' + num(r.hours) + 'h+</span>' + (i === ri ? '<span class="pill here">You are here</span>' : '') +
        (r.exclusive ? '<span class="pill ex">Exclusive</span>' : '') + (r.mult ? '<span class="pill mu">' + r.mult + '× AP</span>' : '');
      var stripes = ''; for (var k = 0; k <= i; k++) stripes += '<i></i>';
      return '<article class="rk' + (i === ri ? ' on' : '') + '"><div class="ins"><div>' + stripes + '</div><b>' + (i + 1) + '</b></div>' +
        '<div class="rt"><div class="rh"><h3>' + r.name + '</h3>' + pills + '</div><p>' + r.blurb + '</p><ul>' +
        r.perks.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div></article>';
    }).join('');
    $('#lic').innerHTML = F.licences.map(function (l) {
      return '<div class="li"><b>' + l.name + '</b><span>' + num(l.ap) + ' AP</span><small>' + l.note + '</small></div>';
    }).join('');
    $('#tiers').innerHTML = F.tiers.map(function (t) {
      return '<div class="li t"><i style="background:' + t.color + '"></i><b>' + t.name + '</b><span>' + num(t.ap) + '+ AP</span></div>';
    }).join('');
  }

  // Logbook
  var TYPES = { casual: 'Casual', career: 'Career', cargo: 'Cargo' };
  function rowHtml(p) {
    var ok = p.status === 'approved';
    var pts = ok && p.ap ? star + num(p.ap) : ok && p.lc ? coin + num(p.lc) + ' LC' : '—';
    var rv = p.status === 'pending' ? 'Awaiting review' : (ok ? 'Approved' : 'Rejected') + ' by ' + esc(p.reviewer);
    var demo = F.demoReview && p.status === 'pending'
      ? '<div class="demo">Demo review: <button data-rv="approved" data-id="' + esc(p.id) + '">Approve</button><button data-rv="rejected" data-id="' + esc(p.id) + '">Reject</button></div>' : '';
    return '<div class="lg"><div><div class="rt2">' + esc(p.dep) + ' → ' + esc(p.arr) + '</div><div class="mt">' + esc(p.flightNo) + ' · ' + longDate(p.date) +
      ' · ' + esc(p.time) + 'Z · ' + TYPES[p.type] + '</div><div class="rv">' + rv + '</div>' + demo + '</div><div class="pts">' + pts +
      '</div><span class="st ' + p.status + '">' + p.status + '</span></div>';
  }
  function fill(sel, rows, empty) { $(sel).innerHTML = rows.length ? rows.map(rowHtml).join('') : '<div class="empty">' + empty + '</div>'; }
  function logbook(rows) {
    var first = 'No flights yet. <a href="#file-pirep">File your first PIREP</a>';
    fill('#lg', rows, first); fill('#dl', rows.slice(0, 3), first);
    fill('#cl', rows.filter(function (p) { return p.type === 'career'; }).slice(0, 3), 'No Career flights yet.');
    fill('#gl', rows.filter(function (p) { return p.type === 'cargo'; }).slice(0, 3), 'No Cargo flights yet.');
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-rv]'); if (!b) return;
    await DB.reviewPirep(b.dataset.id, b.dataset.rv, 'Finnair 001'); // demo reviewer
    await render(); toast('PIREP ' + b.dataset.rv);
  });
  $('#hauls').innerHTML = F.points.haul.map(function (h) {
    return '<div class="hl"><div><b>' + h.name + '</b> <span>' + h.range + '</span><small>' + (h.bonus ? '+' + h.bonus + ' on-time bonus' : 'No on-time bonus') + '</small></div><em>' + star + num(h.ap) + '</em></div>';
  }).join('');

  // Dashboard values
  async function render() {
    var pilot = await DB.getPilot(), list = await DB.listPireps(), sess = await DB.session();
    var approved = list.filter(function (p) { return p.status === 'approved'; });
    var total = approved.reduce(function (a, p) { return a + p.minutes; }, 0); // only approved reports count
    var ri = idx(F.ranks, 'hours', total / 60), cur = F.ranks[ri], next = F.ranks[ri + 1];
    var ti = idx(F.tiers, 'ap', pilot.ap), tier = F.tiers[ti], nt = F.tiers[ti + 1];
    mult = cur.mult || 1;
    set('.v-ap', num(pilot.ap)); set('.v-lc', num(pilot.lc)); set('.v-name', (sess && sess.username) || 'Pilot'); fit();
    set('.v-rank', cur.name); set('.v-rankn', ri + 1); set('.v-tier', tier.name);
    set('.v-call', pilot.callsign); set('.v-pname', pilot.name); $('#atier').style.background = tier.color;
    set('.v-lic', pilot.licence || 'None licence');
    $('#nt').textContent = nt ? num(nt.ap - pilot.ap) + ' AP to ' + nt.name : 'Top tier reached';
    set('.v-time', dur(total)); set('.v-count', list.length);
    if (next) {
      var left = Math.max(0, Math.floor((next.hours * 60 - total) / 60)), done = total - cur.hours * 60;
      $('#rr').innerHTML = left + 'h to <b>' + next.name + '</b>';
      set('.v-next', next.name); set('.v-togo', left + 'h to go'); set('.v-nl', next.name + ' in ' + left + 'h');
      $('#rb').style.width = done > 0 ? Math.max(1, Math.min(100, done / ((next.hours - cur.hours) * 60) * 100)) + '%' : '0';
    } else {
      $('#rr').innerHTML = '<b>Max rank</b>'; set('.v-next', 'Max rank'); set('.v-togo', ''); set('.v-nl', 'Max rank'); $('#rb').style.width = '100%';
    }
    var rows = list.slice().sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? 1 : -1; });
    if (rows[0]) {
      var days = Math.round((Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()) - Date.parse(rows[0].date + 'T00:00:00Z')) / 864e5);
      set('.v-ago', days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : days + ' days ago'); set('.v-date', longDate(rows[0].date));
    } else { set('.v-ago', 'None yet'); set('.v-date', 'File your first PIREP'); }
    function agg(t) {
      var all = list.filter(function (p) { return p.type === t; }), ok = all.filter(function (p) { return p.status === 'approved'; });
      var sum = function (k) { return ok.reduce(function (s, p) { return s + (p[k] || 0); }, 0); };
      return { n: ok.length, min: sum('minutes'), ap: sum('ap'), lc: sum('lc'), pend: all.length - ok.length - all.filter(function (p) { return p.status === 'rejected'; }).length };
    }
    var cr = agg('career'), cg = agg('cargo');
    $('#cf-n').textContent = cr.n; $('#cf-t').textContent = dur(cr.min); $('#cf-a').textContent = num(cr.ap); $('#cf-p').textContent = cr.pend;
    $('#cg-n').textContent = cg.n; $('#cg-t').textContent = dur(cg.min); $('#cg-l').textContent = num(cg.lc); $('#cg-p').textContent = cg.pend;
    logbook(rows); ladder(ri); routes();
    estimate();
  }

  // File a PIREP: form and estimated reward
  var fp = $('#fp');
  var v = function (n) { return fp.elements[n].value; };
  $('[name=aircraft]').insertAdjacentHTML('beforeend', F.fleet.map(function (a) { return '<option>' + a + '</option>'; }).join(''));
  var NOTES = {
    casual: 'Casual mode builds rank hours only — no Aurora Points, Logistic Coins or on-time bonus. Switch the flight type to Career or Cargo to earn rewards.',
    career: 'Career mode earns Aurora Points by haul length once your report is approved. Filing on time adds a flat haul bonus.',
    cargo: 'Cargo mode builds rank hours and pays Logistic Coins after review.'
  };
  function reward(min, dep, arr) {
    var hl = F.points.haul.filter(function (x) { return min / 60 < x.max; })[0]; // Short <2h, Medium 2–6h, Long 6–15h, Ultra-long 15h+
    var spot = F.points.spotlight.indexOf(dep.toUpperCase() + '-' + arr.toUpperCase()) >= 0 ? 2 : 1; // spotlight sectors pay 2×
    return { hl: hl, spot: spot, ap: Math.round((hl.ap + hl.bonus) * spot * mult) }; // on-time bonus assumed; the real on-time rule comes from the database
  }
  function estimate() {
    var type = v('type'), min = (+v('h') || 0) * 60 + (+v('m') || 0), ap = 0, big = 'Flight time only', sub = '— · Casual mode', apT = '—', lcT = '—';
    if (type === 'career') {
      sub = '— · Career mode'; big = 'Enter flight time';
      if (min > 0) {
        var rw = reward(min, v('dep'), v('arr')), hl = rw.hl, spot = rw.spot; ap = rw.ap;
        big = star + num(ap) + ' AP'; apT = star + num(ap);
        sub = hl.name + ' haul · Career mode' + (hl.bonus ? ' · includes +' + hl.bonus + ' on-time bonus' : '') + (spot > 1 ? ' · Spotlight 2×' : '');
      }
    } else if (type === 'cargo') { big = 'Logistic Coins after review'; sub = '— · Cargo mode'; lcT = 'After review'; }
    $('#rwb').innerHTML = big; $('#rws').textContent = sub; $('#rwa').innerHTML = apT; $('#rwl').textContent = lcT;
    $('#rwt').textContent = min > 0 ? dur(min) : '—'; $('#fnote').textContent = NOTES[type];
    return { type: type, min: min, ap: ap };
  }
  fp.addEventListener('input', estimate);
  function routes() {
    var q = $('#rq').value.trim().toLowerCase();
    var rows = F.routes.filter(function (r) { return !q || (r.dep + ' ' + r.arr + ' ' + r.from + ' ' + r.to).toLowerCase().indexOf(q) >= 0; });
    $('#rl').innerHTML = rows.length ? rows.map(function (r) {
      var w = reward(r.mins, r.dep, r.arr);
      return '<div class="rte"><div><div class="rt2">' + r.dep + ' → ' + r.arr + '</div><div class="mt">' + r.from + ' → ' + r.to + '</div><div class="rv">' +
        dur(r.mins) + ' · ' + w.hl.name + ' haul · ' + star + num(w.ap) + ' AP in Career</div></div><button class="mini" type="button" data-route="' + F.routes.indexOf(r) + '">File</button></div>';
    }).join('') : '<div class="empty">No routes match your search.</div>';
  }
  $('#rq').addEventListener('input', routes);
  $('#rl').addEventListener('click', function (e) {
    var b = e.target.closest('[data-route]'); if (!b) return;
    var r = F.routes[+b.dataset.route];
    fp.elements.dep.value = r.dep; fp.elements.arr.value = r.arr; fp.elements.h.value = Math.floor(r.mins / 60);
    fp.elements.m.value = r.mins % 60; fp.elements.type.value = 'career'; estimate(); location.hash = '#file-pirep';
  });
  fp.addEventListener('submit', async function (e) {
    e.preventDefault();
    var r = estimate();
    if (r.min < 1) { $('#perr').textContent = 'Enter the flight time (hours and minutes).'; return; }
    $('#perr').textContent = '';
    var now = new Date().toISOString();
    await DB.createPirep({
      date: now.slice(0, 10), time: now.slice(11, 16), flightNo: v('flightNo').trim().toUpperCase(),
      dep: v('dep').toUpperCase(), arr: v('arr').toUpperCase(), aircraft: v('aircraft'), minutes: r.min, type: r.type,
      fuel: +v('fuel') || 0, event: v('event'), remarks: v('remarks').trim(), ap: r.ap, lc: 0
    });
    fp.reset(); await render(); location.hash = '#logbook'; toast('PIREP submitted');
  });

  // Glass menu (three-stripe button) and account dropdown (name pill)
  var menu = $('#menu'), scrim = $('#scrim'), acct = $('#acct');
  function show(on) {
    menu.classList.toggle('on', on); scrim.classList.toggle('on', on);
    $('#mb').setAttribute('aria-expanded', on);
    if (on) showAcct(false);
  }
  function placeAcct() {
    var r = $('#u').getBoundingClientRect();
    acct.style.top = (r.bottom + 8) + 'px'; acct.style.right = Math.max(8, innerWidth - r.right) + 'px';
  }
  function showAcct(on) {
    if (on) { menu.classList.remove('on'); scrim.classList.remove('on'); placeAcct(); }
    acct.classList.toggle('on', on); $('#u').setAttribute('aria-expanded', on);
  }
  $('#mb').addEventListener('click', function () { show(!menu.classList.contains('on')); });
  $('#u').addEventListener('click', function () { showAcct(!acct.classList.contains('on')); });
  acct.addEventListener('click', function (e) { if (e.target.closest('a,button')) showAcct(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#acct,#u')) showAcct(false); });
  addEventListener('resize', function () { if (acct.classList.contains('on')) placeAcct(); });
  scrim.addEventListener('click', function () { show(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { show(false); showAcct(false); } });
  $$('[data-file]').forEach(function (b) { b.addEventListener('click', function () { fp.elements.type.value = b.dataset.file; estimate(); location.hash = '#file-pirep'; }); });
  $$('[data-pirep]').forEach(function (b) { b.addEventListener('click', function () { location.hash = '#file-pirep'; }); });
  var tm;
  function toast(msg) {
    var e = $('#toast'); e.textContent = msg; e.classList.add('on');
    clearTimeout(tm); tm = setTimeout(function () { e.classList.remove('on'); }, 2200);
  }
  $$('[data-soon]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); show(false); toast('Coming soon'); });
  });
  $('#reset').addEventListener('click', async function () { await DB.reset(); show(false); await render(); toast('Saved data cleared'); });
  async function signOut() { await DB.signOut(); show(false); showAcct(false); location.hash = '#login'; }
  $('#out').addEventListener('click', signOut);
  $('#out2').addEventListener('click', signOut);

  // Sign-in
  $('#lf').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = e.target, r = await DB.signIn(f.user.value, f.pass.value);
    if (!r.ok) { $('#lerr').textContent = r.error; return; }
    f.reset(); $('#lerr').textContent = ''; location.hash = '#dashboard';
  });

  // Routes: #login, #dashboard, #ranks, #logbook, #file-pirep
  var views = ['login', 'dashboard', 'career', 'cargo', 'routes', 'ranks', 'logbook', 'file-pirep'];
  async function route() {
    var h = (location.hash || '').slice(1), s = await DB.session();
    if (views.indexOf(h) < 0) h = s ? 'dashboard' : 'login';
    if (!s && h !== 'login') { location.replace('#login'); return; }
    if (s && h === 'login') { location.replace('#dashboard'); return; }
    views.forEach(function (n) { $('#v-' + n).hidden = n !== h; });
    document.body.classList.toggle('is-login', h === 'login'); fit();
    $$('.nav a[data-v]').forEach(function (a) { a.classList.toggle('on', a.dataset.v === h); });
    show(false); showAcct(false); scrollTo(0, 0);
    if (h !== 'login') render();
  }
  addEventListener('hashchange', route);

  // Scroll progress line under the header
  var prog = $('#prog');
  addEventListener('scroll', function () {
    var h = root.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  }, { passive: true });

  route();
})();
