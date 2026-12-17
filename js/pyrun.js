/* Python runner: real CPython (Pyodide, WebAssembly) in a background worker.
   The worker is made from a Blob so it also works when index.html is opened by double-click.
   input() reads from the Input box, one line per call. A run that takes too long, or prints
   too much, is stopped by ending the worker; the next run starts a fresh one. */
(function () {
  const VERSION = '0.29.5';
  const BASE = 'https://cdn.jsdelivr.net/pyodide/v' + VERSION + '/full/';
  const TIME_LIMIT = 10;          // seconds a program may run
  const OUT_LIMIT = 100000;       // characters of output before the run is stopped

  // Code that runs inside the worker.
  const WORKER_SRC = `
let py = null, lines = [], buf = [], last = 0, total = 0, muted = false, limit = 0;
const outDec = new TextDecoder(), errDec = new TextDecoder();
// Output is sent in batches (at most every 50 ms), so a program that prints forever cannot flood the page.
function flush() { if (buf.length) postMessage({ k: 'batch', b: buf }); buf = []; last = Date.now(); }
function emit(k, s) {
  if (muted || !s) return;
  total += s.length;
  if (total > limit) { muted = true; flush(); postMessage({ k: 'toomuch' }); return; }
  const p = buf[buf.length - 1]; if (p && p[0] === k) p[1] += s; else buf.push([k, s]);
  if (Date.now() - last > 50) flush();
}
const PRELUDE = ${JSON.stringify([
    'import sys, traceback, linecache',
    'def __acp_run(src):',
    '    failed = False',
    '    g = {"__name__": "__main__", "__builtins__": __builtins__}',
    '    linecache.cache["main.py"] = (len(src), None, src.splitlines(True), "main.py")',
    '    try:',
    '        exec(compile(src, "main.py", "exec"), g)',
    '    except SystemExit:',
    '        pass',
    '    except BaseException as e:',
    '        failed = True',
    '        tb = e.__traceback__',
    '        while tb is not None and tb.tb_frame.f_code.co_filename != "main.py":',
    '            tb = tb.tb_next',
    '        traceback.print_exception(type(e), e, tb)',
    '    finally:',
    '        sys.stdout.flush()',
    '        sys.stderr.flush()',
    '    return failed'
  ].join('\n'))};
onmessage = async (e) => {
  const m = e.data;
  if (m.k === 'boot') {
    try {
      importScripts(m.base + 'pyodide.js');
      py = await loadPyodide({ indexURL: m.base });
      py.setStdout({ write: b => { emit('out', outDec.decode(b, { stream: true })); return b.length; }, isatty: true });
      py.setStderr({ write: b => { emit('err', errDec.decode(b, { stream: true })); return b.length; }, isatty: true });
      py.setStdin({ stdin: () => { if (!lines.length) return null; const l = lines.shift(); emit('in', l + '\\n'); flush(); return l + '\\n'; } });
      py.runPython(PRELUDE);
      postMessage({ k: 'ready', v: py.runPython('import sys; sys.version.split()[0]') });
    } catch (err) { postMessage({ k: 'fail', s: String(err && err.message || err) }); }
  } else if (m.k === 'run') {
    lines = m.stdin; buf = []; total = 0; muted = false; limit = m.limit; last = Date.now();
    let failed = true;
    try { failed = !!py.globals.get('__acp_run')(m.code); } catch (err) { emit('err', String(err && err.message || err) + '\\n'); }
    flush(); postMessage({ k: 'done', err: failed });
  }
};`;

  let worker = null, ready = null, version = '', job = null, waiting = null;

  function boot() {
    if (ready) return ready;
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
    worker = new Worker(url);
    ready = new Promise((resolve, reject) => {
      const t = setTimeout(() => { kill(); reject(new Error('timeout')); }, 90000);
      worker.onmessage = e => {
        const m = e.data;
        if (m.k === 'ready') { clearTimeout(t); version = m.v; worker.onmessage = onMsg; resolve(); }
        else if (m.k === 'fail') { clearTimeout(t); kill(); reject(new Error(m.s)); }
      };
      worker.onerror = e => { clearTimeout(t); kill(); reject(new Error(e.message || 'worker error')); };
    });
    worker.postMessage({ k: 'boot', base: BASE });
    return ready;
  }
  function kill() { if (worker) worker.terminate(); worker = null; ready = null; }

  function onMsg(e) {
    const m = e.data; if (!job) return;
    if (m.k === 'batch') m.b.forEach(([k, s]) => job.on(k, s));
    else if (m.k === 'toomuch') finish('toomuch');
    else if (m.k === 'done') finish(m.err ? 'error' : 'ok'); // an exception, not just text on stderr
  }
  function finish(how) {
    const j = job; if (!j) return; job = null;
    clearTimeout(j.timer);
    if (how === 'timeout' || how === 'stopped' || how === 'toomuch') kill();
    j.resolve({ how, secs: (performance.now() - j.t0) / 1000, limit: TIME_LIMIT });
  }

  ACP.py = {
    get loaded() { return !!worker && !!version; },
    get version() { return version; },
    get busy() { return !!job || !!waiting; },
    // Start loading early (e.g. when a code box gets focus) so the first Run is quick.
    warm() { boot().catch(() => {}); },
    // on(kind, text): kind is 'out', 'err' or 'in' (an input line being read).
    // onPhase('loading' | 'running') reports progress.
    run(code, stdinText, on, onPhase) {
      if (job) finish('stopped');
      if (waiting) waiting.cancel();
      const lines = String(stdinText || '').replace(/\r/g, '').split('\n');
      if (lines.length && lines[lines.length - 1] === '') lines.pop();
      if (!version && onPhase) onPhase('loading');
      return new Promise(resolve => {
        // While Python is still loading, Stop (or another Run) cancels this run; loading goes on for the next one.
        const w = waiting = { cancel() { if (waiting === w) waiting = null; resolve({ how: 'stopped', secs: 0, limit: TIME_LIMIT }); } };
        boot().then(() => {
          if (waiting !== w) return; waiting = null;
          if (onPhase) onPhase('running');
          job = { resolve, on, t0: performance.now() };
          job.timer = setTimeout(() => finish('timeout'), TIME_LIMIT * 1000);
          worker.postMessage({ k: 'run', code: String(code), stdin: lines, limit: OUT_LIMIT });
        }, err => { if (waiting !== w) return; waiting = null; resolve({ how: 'fail', error: err.message }); });
      });
    },
    stop() { if (job) finish('stopped'); else if (waiting) waiting.cancel(); }
  };
})();
