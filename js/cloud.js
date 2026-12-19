/* Accounts and syncing through Supabase (optional: only when js/config.js has a URL and key).
   Nothing is loaded or sent for a visitor who never signs in. After sign-in:
   - the saved progress (the same data as the backup file, minus unfinished papers) is merged with the account's copy
     and pushed back a few seconds after every change;
   - every submitted paper/quiz is stored as a row in "attempts" for the teacher panel; a result the student deletes
     is only marked deleted there (the teacher and the admin still see it).
   The database rules (supabase/schema.sql) decide who may read what; this file only asks. */
(function () {
  const SB_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js';
  const SB_SRI = 'sha384-FwcSWLQVADltHPNUvAcFYVAWQOxfo21+ooyn1d4/w2k41CctUzs4Fn9o3nO11RE7';
  const AUTH_KEY = 'acpcloud-auth'; // not "acp-...": the session never goes into backups and survives "reset progress"
  const cfg = ACP.CLOUD || {};
  const listeners = new Set();
  const C = ACP.cloud = {
    configured: !!(cfg.url && cfg.key),
    client: null, user: null, profile: null, recovery: false,
    status: 'off', // off | loading | out | in | error
    lastSync: null, syncing: false, error: '',
    makeClient: null // tests put a fake client factory here
  };
  const emit = () => listeners.forEach(fn => { try { fn(C); } catch (e) {} });
  /* A Supabase error in the student's language. Errors the site raises itself are already translated. */
  const NET = /failed to fetch|networkerror|load failed|network request failed|offline|^lib$/i;
  C.isNetErr = e => !!e && (e.name === 'AuthRetryableFetchError' || NET.test(String(e.message || e)) || (typeof navigator !== 'undefined' && navigator.onLine === false));
  C.nice = function (e) {
    const t = ACP.t, code = e && e.code, msg = String(e && e.message || e || '');
    if (C.isNetErr(e)) return t('errOffline');
    const map = { invalid_credentials: 'errBadLogin', email_not_confirmed: 'errNotConfirmed', user_already_exists: 'errExists', email_exists: 'errExists',
      over_request_rate_limit: 'errTooMany', over_email_send_rate_limit: 'errEmailLimit', weak_password: 'accPassShort', signup_disabled: 'errSignupOff',
      same_password: 'errSamePass', email_address_invalid: 'accEmailBad', bad_code_verifier: 'errLinkFail', flow_state_not_found: 'errLinkFail', flow_state_expired: 'errLinkFail', otp_expired: 'errLinkFail' };
    if (code && map[code]) return t(map[code]);
    if (/invalid login credentials/i.test(msg)) return t('errBadLogin');
    if (/email not confirmed/i.test(msg)) return t('errNotConfirmed');
    if (/already registered|already exists/i.test(msg)) return t('errExists');
    if (/rate limit/i.test(msg) || (e && e.status === 429)) return t(/email/i.test(msg) ? 'errEmailLimit' : 'errTooMany');
    if (e && (e.status || code)) return t('errGeneric', { e: msg });
    return msg; // the site's own message, already in the student's language
  };
  C.on = fn => { listeners.add(fn); return () => listeners.delete(fn); };

  /* ---------- which saved keys travel with the account ---------- */
  const LOCAL_ONLY = /^(exam-|hy-run-|migrated$|bestSplit$)|-run-/;
  const synced = k => !LOCAL_ONLY.test(k);
  function snapshot() { const d = {}; ACP.store.keys().filter(synced).forEach(k => { d[k] = ACP.store.get(k); }); return d; }
  const OWN_KEYS = () => ACP.store.keys().filter(synced);

  /* ---------- loading the library ---------- */
  function loadLib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = SB_URL; s.integrity = SB_SRI; s.crossOrigin = 'anonymous';
      s.onload = res; s.onerror = () => rej(new Error('lib')); document.head.appendChild(s);
    });
  }
  let loading = null;
  C.load = function () {
    if (!C.configured) return Promise.resolve(null);
    if (loading) return loading;
    C.status = 'loading'; emit();
    const q0 = new URLSearchParams(location.search);
    const fromLink = q0.has('code') || q0.has('error') || q0.has('error_description');
    loading = (C.makeClient ? Promise.resolve() : loadLib()).then(() => {
      const make = C.makeClient || ((u, k, o) => window.supabase.createClient(u, k, o));
      C.client = make(cfg.url, cfg.key, { auth: { storageKey: AUTH_KEY, flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      C.client.auth.onAuthStateChange((ev, session) => {
        if (ev === 'PASSWORD_RECOVERY') { C.recovery = true; if (!/^#\/account/.test(location.hash)) location.hash = '#/account'; }
        setTimeout(() => setUser(session && session.user), 0); // outside the auth lock
      });
      return C.client.auth.getSession();
    }).then(r => {
      cleanUrl();
      const session = r && r.data && r.data.session;
      if (fromLink && (q0.has('error') || q0.has('error_description') || !session)) C.notice = 'errLinkFail';
      return setUser(session && session.user);
    }).catch(e => { C.status = 'error'; C.error = String(e && e.message || e); loading = null; emit(); return null; });
    return loading;
  };
  // after Google or a reset email the address carries ?code=...: drop it and land on the account page
  function cleanUrl() {
    if (/[?&](code|error|error_description)=/.test(location.search)) { history.replaceState(null, '', location.pathname); location.hash = '#/account'; }
  }
  // start at once only when this device already has a session (or is coming back from Google / a reset email)
  C.init = function () {
    if (!C.configured) return;
    let has = false; try { has = !!localStorage.getItem(AUTH_KEY); } catch (e) {}
    if (has || /[?&](code|error)=/.test(location.search)) C.load();
  };

  /* ---------- the signed-in user ---------- */
  let current = null;
  async function setUser(user) {
    const id = user ? user.id : null;
    if (id === current && C.status !== 'loading') return;
    current = id; C.user = user || null; C.profile = null; pulled = false;
    if (!user) { C.status = 'out'; emit(); return; }
    C.status = 'in'; emit();
    try {
      await loadProfile();
      await firstSync();
    } catch (e) { C.error = String(e && e.message || e); }
    emit();
  }
  async function loadProfile() {
    const { data, error } = await C.client.from('profiles').select('id,email,name,grp,role').eq('id', C.user.id).maybeSingle();
    if (error) throw error;
    C.profile = data || { id: C.user.id, email: C.user.email, name: '', grp: null, role: 'student' };
    // name and group: the account wins; an empty account takes what this device has
    const s = ACP.settings(); const patch = {};
    if (C.profile.name) { if (s.name !== C.profile.name) ACP.saveSettings({ name: C.profile.name }); } else if (s.name) patch.name = s.name;
    if (C.profile.grp) { if (s.group !== C.profile.grp) ACP.saveSettings({ group: C.profile.grp }); } else if (s.group) patch.grp = s.group;
    if (Object.keys(patch).length && data) { const r = await C.client.from('profiles').update(patch).eq('id', C.user.id); if (!r.error) Object.assign(C.profile, patch); }
  }
  C.saveProfile = async function (patch) {
    const { error } = await C.client.from('profiles').update(patch).eq('id', C.user.id);
    if (error) throw error;
    Object.assign(C.profile, patch);
    if ('name' in patch) ACP.saveSettings({ name: patch.name });
    if ('grp' in patch) ACP.saveSettings({ group: patch.grp });
    emit();
  };

  /* ---------- syncing ---------- */
  const ownerKey = 'acpcloud-owner', sentKey = () => 'acpcloud-sent-' + current;
  const readJSON = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  async function firstSync() {
    // progress left on this device by another account is not mixed into this one (it is safe in that account)
    let owner = null; try { owner = localStorage.getItem(ownerKey); } catch (e) {}
    if (owner && owner !== current) OWN_KEYS().forEach(k => { if (k !== 'settings') del0.call(ACP.store, k); });
    try { localStorage.setItem(ownerKey, current); } catch (e) {}
    const { data, error } = await C.client.from('progress_blobs').select('data').eq('user_id', current).maybeSingle();
    if (error) throw error;
    if (data && data.data && ACP.importData) { pausing = true; try { ACP.importData(data.data); } finally { pausing = false; } }
    pulled = true; lastPull = Date.now(); // only now may this device write the account's copy (else a failed pull could overwrite it)
    await push();
    if (ACP.onCloudPulled) ACP.onCloudPulled();
  }
  let timer = null, pausing = false, again = false, pulled = false, lastPull = 0;
  function schedule() { if (pausing || C.status !== 'in' || !current) return; clearTimeout(timer); timer = setTimeout(() => push().catch(() => {}), 3000); }
  async function push() {
    if (C.status !== 'in' || !current || !pulled) return;
    if (C.syncing) { again = true; return; }
    C.syncing = true; emit();
    try {
      const uid = current;
      let r = await C.client.from('progress_blobs').upsert({ user_id: uid, data: snapshot(), updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      if (r.error) throw r.error;
      // results: rows that are new or whose score changed (marked again after submitting)
      const sent = readJSON(sentKey(), {}); const rows = [];
      const all = ACP.store.get('progress', {});
      Object.keys(all).forEach(subj => (all[subj].attempts || []).forEach(a => {
        const start = a.start != null ? a.start : Date.parse(a.date); if (!start) return;
        const k = subj + '|' + start, sig = a.score + '/' + (a.pending || 0);
        if (sent[k] === sig) return;
        rows.push({ user_id: uid, subj, key: String(a.key), label: a.label || null, score: a.score, secs: a.secs != null ? a.secs : null, mode: a.mode || null, pending: a.pending || 0, tp: a.tp || null, start, finished_at: a.date || new Date(start).toISOString() });
        sent[k] = sig;
      }));
      for (let i = 0; i < rows.length; i += 200) { r = await C.client.from('attempts').upsert(rows.slice(i, i + 200), { onConflict: 'user_id,subj,start' }); if (r.error) throw r.error; }
      // results deleted on the site: marked, never removed
      const gone = ACP.store.get('gone', []);
      for (const g of gone) {
        if (sent['gone:' + g]) continue;
        const [subj, start] = g.split('|');
        r = await C.client.from('attempts').update({ deleted_by_student: true }).eq('user_id', uid).eq('subj', subj).eq('start', +start);
        if (r.error) throw r.error; sent['gone:' + g] = 1;
      }
      writeJSON(sentKey(), sent);
      C.lastSync = new Date(); C.error = '';
    } catch (e) { C.error = String(e && e.message || e); }
    C.syncing = false; emit();
    if (again) { again = false; return push(); }
  }
  C.syncNow = () => (pulled ? push() : firstSync()).then(emit, e => { C.error = String(e && e.message || e); emit(); });
  // every change to a synced key schedules a push
  const set0 = ACP.store.set, del0 = ACP.store.del;
  ACP.store.set = function (k, v) { set0.call(ACP.store, k, v); if (synced(k)) schedule(); };
  ACP.store.del = function (k) { del0.call(ACP.store, k); if (synced(k)) schedule(); };
  window.addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); push().catch(() => {}); } });
  // back online: retry a failed start, or send what was saved meanwhile
  C.retry = () => { if (C.status === 'error') { C.status = 'off'; C.error = ''; return C.load(); } return Promise.resolve(); };
  window.addEventListener('online', () => { if (C.status === 'error') C.retry(); else if (C.status === 'in' && current) C.syncNow(); });
  // a tab left open while the student practised on another device: fetch the account's copy again when it comes back
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && C.status === 'in' && current && Date.now() - lastPull > 5 * 60e3) firstSync().then(emit).catch(e => { C.error = String(e && e.message || e); emit(); });
  });

  /* ---------- signing in and out ---------- */
  const back = () => location.origin + location.pathname; // Google and reset emails come back here (the address must be allowed in Supabase)
  const need = async () => { await C.load(); if (!C.client) throw new Error(C.error || 'offline'); return C.client.auth; };
  C.signUp = async (email, password, name) => { const a = await need(); const r = await a.signUp({ email, password, options: { data: { name }, emailRedirectTo: back() } }); if (r.error) throw r.error; return { confirm: !r.data.session }; };
  C.signIn = async (email, password) => { const a = await need(); const r = await a.signInWithPassword({ email, password }); if (r.error) throw r.error; };
  C.google = async () => { const a = await need(); const r = await a.signInWithOAuth({ provider: 'google', options: { redirectTo: back() } }); if (r.error) throw r.error; };
  C.resetPassword = async email => { const a = await need(); const r = await a.resetPasswordForEmail(email, { redirectTo: back() }); if (r.error) throw r.error; };
  C.setPassword = async password => { const a = await need(); const r = await a.updateUser({ password }); if (r.error) throw r.error; C.recovery = false; emit(); };
  // clear = also remove this account's progress from the device (a shared computer)
  C.signOut = async clear => {
    if (timer) { clearTimeout(timer); await push().catch(() => {}); }
    const a = await need(); await a.signOut();
    if (clear) { OWN_KEYS().forEach(k => { if (k !== 'settings') del0.call(ACP.store, k); }); ACP.saveSettings({ name: '' }); try { localStorage.removeItem(ownerKey); } catch (e) {} }
    current = null; C.user = null; C.profile = null; C.status = 'out'; emit();
  };

  /* ---------- teacher and admin panels (the database only returns what this account may see) ---------- */
  const q = async p => { const r = await p; if (r.error) throw r.error; return r.data || []; };
  C.isTeacher = () => !!(C.profile && (C.profile.role === 'teacher' || C.profile.role === 'admin'));
  C.isAdmin = () => !!(C.profile && C.profile.role === 'admin');
  C.myGroups = async () => {
    if (C.isAdmin()) { const rows = await q(C.client.from('profiles').select('grp')); return Array.from(new Set(Object.keys(ACP.GROUPS || {}).concat(rows.map(r => r.grp).filter(Boolean)))).sort(); }
    return (await q(C.client.from('teacher_groups').select('grp').eq('teacher_id', C.user.id))).map(r => r.grp).sort();
  };
  const ATT = 'user_id,subj,key,label,score,secs,mode,pending,tp,start,finished_at,deleted_by_student';
  C.groupData = async grp => {
    const students = await q(C.client.from('profiles').select('id,name,email,grp,role').eq('grp', grp).eq('role', 'student').order('name'));
    const ids = students.map(s => s.id); if (!ids.length) return { students, attempts: [], blobs: [] };
    const [attempts, blobs] = await Promise.all([
      q(C.client.from('attempts').select(ATT).in('user_id', ids).order('finished_at', { ascending: false }).limit(5000)),
      q(C.client.from('progress_blobs').select('user_id,updated_at,daily:data->daily').in('user_id', ids))
    ]);
    return { students, attempts, blobs };
  };
  C.studentData = async id => {
    const [p, attempts, blobs] = await Promise.all([
      q(C.client.from('profiles').select('id,name,email,grp,role').eq('id', id)),
      q(C.client.from('attempts').select(ATT).eq('user_id', id).order('finished_at', { ascending: false }).limit(2000)),
      q(C.client.from('progress_blobs').select('user_id,updated_at,daily:data->daily').eq('user_id', id))
    ]);
    return { student: p[0] || null, attempts, blob: blobs[0] || null };
  };
  C.allAccounts = async () => {
    const [people, tg] = await Promise.all([
      q(C.client.from('profiles').select('id,name,email,grp,role,created_at').order('created_at')),
      q(C.client.from('teacher_groups').select('teacher_id,grp'))
    ]);
    return { people, tg };
  };
  C.setRole = async (id, role) => { await q(C.client.from('profiles').update({ role }).eq('id', id)); if (role !== 'teacher') await q(C.client.from('teacher_groups').delete().eq('teacher_id', id)); };
  // teacher codes, the role history and sign-in methods: database functions that check again who is asking
  const rpc = async (fn, args) => { const r = await C.client.rpc(fn, args || {}); if (r.error) throw r.error; return r.data; };
  C.createCode = (groups, days) => rpc('create_teacher_code', { p_groups: groups, p_days: days });
  C.revokeCode = id => rpc('revoke_teacher_code', { p_id: id });
  C.listCodes = async () => (await rpc('list_teacher_codes')) || [];
  C.history = async () => (await rpc('list_role_history')) || [];
  C.accountsMeta = async () => { try { return (await rpc('admin_accounts_meta')) || []; } catch (e) { return []; } };
  C.redeemCode = async code => { const r = await rpc('redeem_teacher_code', { p_code: String(code || '').slice(0, 100) }); if (r === 'ok') { await loadProfile(); emit(); } return r; };
  C.setGroupOf = async (id, grp) => q(C.client.from('profiles').update({ grp: grp || null }).eq('id', id));
  C.setTeacherGroup = async (id, grp, on) => on
    ? q(C.client.from('teacher_groups').upsert({ teacher_id: id, grp }, { onConflict: 'teacher_id,grp' }))
    : q(C.client.from('teacher_groups').delete().eq('teacher_id', id).eq('grp', grp));
})();
