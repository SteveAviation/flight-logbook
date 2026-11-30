// Data layer. Everything is async and lives in this one file, so moving to a real
// database later only means replacing these function bodies (for example with fetch('/api/...')).
(function () {
  var KEY = 'fva:v3', USERS = 'fva:users', SESSION = 'fva:session';
  var seed = { pilot: { id: '82', ap: 0, lc: 0, licence: null }, pireps: [] };
  function read(k, fallback) { try { var s = localStorage.getItem(k); if (s) return JSON.parse(s); } catch (e) {} return fallback; }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load() { return read(KEY, JSON.parse(JSON.stringify(seed))); }
  async function digest(t) {
    if (window.crypto && crypto.subtle) {
      var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    }
    return 'plain:' + t;
  }

  window.DB = {
    // TODO(db): look the username or callsign up on the roster (staff add pilots; /register in Discord),
    // verify the passcode hash on the server, and create it on first sign-in. Demo only: kept in this browser.
    signIn: async function (username, passcode) {
      username = (username || '').trim();
      if (!username || !passcode) return { ok: false, error: 'Enter your username and passcode.' };
      var users = read(USERS, {}), key = username.toLowerCase(), h = await digest(passcode);
      if (users[key]) { if (users[key] !== h) return { ok: false, error: 'That passcode is not right.' }; }
      else { users[key] = h; write(USERS, users); }
      write(SESSION, { username: username });
      return { ok: true };
    },
    // TODO(db): validate the session cookie on the server
    session: async function () { return read(SESSION, null); },
    signOut: async function () { try { localStorage.removeItem(SESSION); } catch (e) {} },
    // TODO(db): select the signed-in pilot (id, Aurora Points, Logistic Coins, licence)
    getPilot: async function () { return load().pilot; },
    // TODO(db): select this pilot's PIREPs, newest first
    listPireps: async function () { return load().pireps; },
    // TODO(db): insert the report as "pending"
    createPirep: async function (p) {
      var d = load();
      p.id = 'p' + Date.now(); p.status = 'pending'; p.reviewer = null;
      d.pireps.push(p);
      write(KEY, d);
      return p;
    },
    // TODO(db): staff only. Approving credits the report's Aurora Points and Logistic Coins to the pilot.
    reviewPirep: async function (id, status, reviewer) {
      var d = load(), p = d.pireps.filter(function (x) { return x.id === id; })[0];
      if (!p || p.status !== 'pending') return null;
      p.status = status; p.reviewer = reviewer;
      if (status === 'approved') { d.pilot.ap += p.ap || 0; d.pilot.lc += p.lc || 0; }
      write(KEY, d);
      return p;
    },
    // Demo only: clears this browser's pilot data (not the sign-in)
    reset: async function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
})();
