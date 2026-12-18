/* C runner: the xcc compiler and a small libc, compiled to WebAssembly (@basthon/xcc-wasm, MIT),
   in a background worker. Loaded from the jsDelivr CDN on the first Run (about 0.5 MB).
   The worker is made from a Blob, as for Python, so it also works when index.html is opened by double-click.
   Note: WebAssembly is 32-bit, so here a pointer is 4 bytes; the exam assumes a 64-bit computer (8 bytes).
   That is why only the "write a function" questions get a Run button, never the "what does it print" ones.
   A run gets a fresh compiler state: cells[0] is the standard headers, then the student's code, then
   one call (main(); or a test). A run that takes too long is stopped by ending the worker. */
(function () {
  const VERSION = '0.2.0';
  const URL_MOD = 'https://cdn.jsdelivr.net/npm/@basthon/xcc-wasm@' + VERSION + '/js/index.mjs';
  const TIME_LIMIT = 10;          // seconds a program may run
  const OUT_LIMIT = 100000;       // characters of output before the run is stopped
  const HEADERS = ['stdio.h', 'stdlib.h', 'string.h', 'stdbool.h', 'ctype.h', 'math.h'].map(h => '#include <' + h + '>').join('\n');

  const WORKER_SRC = `
let M = null, cc = null, rt = null, buf = [], last = 0, total = 0, muted = false, limit = 0, lines = [];
function flush() { if (buf.length) postMessage({ k: 'batch', b: buf }); buf = []; last = Date.now(); }
function emit(k, s) {
  if (muted || !s) return;
  total += s.length;
  if (total > limit) { muted = true; flush(); postMessage({ k: 'toomuch' }); throw new Error('output limit'); }
  const p = buf[buf.length - 1]; if (p && p[0] === k) p[1] += s; else buf.push([k, s]);
  if (Date.now() - last > 50) flush();
}
const wasm = async u => WebAssembly.compile(await (await fetch(u)).arrayBuffer());
onmessage = async (e) => {
  const m = e.data;
  if (m.k === 'boot') {
    try { M = await import(m.url); cc = await wasm(M.ccWasmURL); rt = await wasm(M.runtimeWasmURL); postMessage({ k: 'ready' }); }
    catch (err) { postMessage({ k: 'fail', s: String(err && err.message || err) }); }
  } else if (m.k === 'run') {
    buf = []; total = 0; muted = false; limit = m.limit; last = Date.now(); lines = m.stdin.slice();
    let status = 'ok', cell = -1;
    try {
      const repl = await M.CRepl.create({ ccModule: cc, runtimeModule: rt, runtimeMap: M.runtimeMap, headers: M.headers,
        stdout: s => emit('out', s), stderr: s => emit('err', s), stdin: () => lines.length ? lines.shift() + '\\n' : null });
      for (cell = 0; cell < m.cells.length; cell++) {
        const r = await repl.run(m.cells[cell]);
        if (r.status !== 'ok') { status = r.status; break; }
      }
    } catch (err) { status = 'exception'; if (!muted) emit('err', String(err && err.message || err) + '\\n'); }
    flush(); postMessage({ k: 'done', status, cell });
  }
};`;

  let worker = null, ready = null, loaded = false, job = null, waiting = null;
  function boot() {
    if (ready) return ready;
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
    worker = new Worker(url, { type: 'module' });
    ready = new Promise((resolve, reject) => {
      const t = setTimeout(() => { kill(); reject(new Error('timeout')); }, 60000);
      worker.onmessage = e => {
        const m = e.data;
        if (m.k === 'ready') { clearTimeout(t); loaded = true; worker.onmessage = onMsg; resolve(); }
        else if (m.k === 'fail') { clearTimeout(t); kill(); reject(new Error(m.s)); }
      };
      worker.onerror = e => { clearTimeout(t); kill(); reject(new Error(e.message || 'worker error')); };
    });
    worker.postMessage({ k: 'boot', url: URL_MOD });
    return ready;
  }
  function kill() { if (worker) worker.terminate(); worker = null; ready = null; loaded = false; }
  function onMsg(e) {
    const m = e.data; if (!job) return;
    if (m.k === 'batch') m.b.forEach(([k, s]) => job.on(k, s));
    else if (m.k === 'toomuch') finish('toomuch');
    else if (m.k === 'done') finish(m.status === 'ok' ? 'ok' : 'error', m);
  }
  function finish(how, m) {
    const j = job; if (!j) return; job = null;
    clearTimeout(j.timer);
    if (how === 'timeout' || how === 'stopped' || how === 'toomuch') kill();
    j.resolve({ how, status: m ? m.status : null, cell: m ? m.cell : -1, secs: (performance.now() - j.t0) / 1000, limit: TIME_LIMIT });
  }
  /* Compiler messages name cells ("cell[2](3)"); show them as lines of the student's code. */
  const tidy = s => s.replace(/cell\[2\]\((\d+)\)/g, 'line $1').replace(/cell\[(\d+)\]\((\d+)\)/g, (m, c) => +c === 1 ? 'headers' : 'call').replace(/\(cell\[\d+\], line \d+\)/g, '');
  const hasMain = code => /\bint\s+main\s*\(/.test(code) || /\bvoid\s+main\s*\(/.test(code);

  ACP.crun = {
    get loaded() { return loaded; },
    get busy() { return !!job || !!waiting; },
    warm() { boot().catch(() => {}); },
    hasMain,
    tidy,
    /* cells after the headers; on(kind, text) gets 'out' / 'err'; onPhase('loading' | 'running').
       Resolves {how: ok | error | timeout | toomuch | stopped | fail, status, cell}; cell 1 = the student's code. */
    exec(cells, stdinText, on, onPhase) {
      if (job) finish('stopped');
      if (waiting) waiting.cancel();
      const lines = String(stdinText || '').replace(/\r/g, '').split('\n');
      if (lines.length && lines[lines.length - 1] === '') lines.pop();
      if (!loaded && onPhase) onPhase('loading');
      return new Promise(resolve => {
        const w = waiting = { cancel() { if (waiting === w) waiting = null; resolve({ how: 'stopped', secs: 0, limit: TIME_LIMIT, cell: -1 }); } };
        boot().then(() => {
          if (waiting !== w) return; waiting = null;
          if (onPhase) onPhase('running');
          job = { resolve, on: (k, s) => on(k, k === 'err' ? tidy(s) : s), t0: performance.now() };
          job.timer = setTimeout(() => finish('timeout'), TIME_LIMIT * 1000);
          worker.postMessage({ k: 'run', cells: [HEADERS].concat(cells.map(String)), stdin: lines, limit: OUT_LIMIT });
        }, err => { if (waiting !== w) return; waiting = null; resolve({ how: 'fail', error: err.message, cell: -1 }); });
      });
    },
    /* Same shape as ACP.py.run: the student's code, then main() if there is one. */
    run(code, stdinText, on, onPhase) {
      return this.exec(hasMain(code) ? [code, 'main();'] : [code], stdinText, on, onPhase).then(r => Object.assign(r, { noMain: !hasMain(code) }));
    },
    stop() { if (job) finish('stopped'); else if (waiting) waiting.cancel(); }
  };
})();
