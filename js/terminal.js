/* A small simulated Linux shell for the OS exercises.
   Pure logic, no DOM: ACP.Shell(setup) -> { exec(line), prompt(), complete(line), check(spec) }.
   Permission rules follow the teacher's guide: one class applies (owner -> group -> others),
   deleting needs w+x on the directory, sticky dirs protect other users' files, setgid dirs
   pass their group to new files. Commands are typed by the student; the task's checks
   inspect the resulting state. */
(function () {
  const HOME = '/home/student';

  function Shell(setup) {
    setup = setup || {};
    let ino = 100;
    const mk = (t, mode, u, g) => ({ t, mode, u, g, ino: ino++, ch: t === 'd' ? {} : null, data: '' });

    /* ---------- users and groups ---------- */
    const groups = { root: { gid: 0 }, sudo: { gid: 27 }, student: { gid: 1000 } };
    const users = {
      root: { uid: 0, gid: 'root', groups: [], home: '/root', shell: '/bin/bash', comment: 'root', locked: false },
      student: { uid: 1000, gid: 'student', groups: ['sudo'], home: HOME, shell: '/bin/bash', comment: 'Student', locked: false }
    };
    const nextId = (obj, key, from) => { let n = from; const used = Object.values(obj).map(x => x[key]); while (used.includes(n)) n++; return n; };

    /* ---------- file system ---------- */
    const root = mk('d', 0o755, 'root', 'root');
    function addPath(path, type, mode, u, g, pu) { // used by setup only: missing parents belong to pu (default root)
      const parts = path.split('/').filter(Boolean); let cur = root;
      parts.forEach((p, i) => {
        const last = i === parts.length - 1;
        if (!cur.ch[p]) cur.ch[p] = last ? mk(type, mode, u, g) : mk('d', 0o755, pu || 'root', pu || 'root');
        cur = cur.ch[p];
      });
      return cur;
    }
    ['bin', 'boot', 'dev', 'etc', 'home', 'srv', 'usr/bin', 'var/log'].forEach(d => addPath('/' + d, 'd', 0o755, 'root', 'root'));
    addPath('/root', 'd', 0o700, 'root', 'root');
    addPath('/tmp', 'd', 0o1777, 'root', 'root');
    addPath(HOME, 'd', 0o755, 'student', 'student');
    addPath('/etc/passwd', 'f', 0o644, 'root', 'root').gen = 'passwd';
    addPath('/etc/group', 'f', 0o644, 'root', 'root').gen = 'group';
    addPath('/etc/shadow', 'f', 0o640, 'root', 'root').gen = 'shadow';

    const sh = { cwd: HOME, prev: HOME, umask: 0o022, user: 'student', hist: [] };

    /* ---------- paths ---------- */
    function norm(path, cwd) {
      path = String(path);
      if (path === '~' || path.startsWith('~/')) path = HOME + path.slice(1);
      else if (/^~[a-z_][\w-]*/.test(path)) { const m = path.match(/^~([a-z_][\w-]*)(.*)$/); const u = users[m[1]]; if (u) path = u.home + m[2]; }
      const abs = path.startsWith('/') ? path : (cwd || sh.cwd) + '/' + path;
      const out = [];
      abs.split('/').forEach(p => { if (!p || p === '.') return; if (p === '..') out.pop(); else out.push(p); });
      return '/' + out.join('/');
    }
    const parentOf = p => p === '/' ? '/' : p.slice(0, p.lastIndexOf('/')) || '/';
    const baseOf = p => p.slice(p.lastIndexOf('/') + 1);
    function lookup(abs) { // no permission checks
      if (abs === '/') return root;
      let cur = root;
      for (const p of abs.split('/').filter(Boolean)) { if (!cur || cur.t !== 'd') return null; cur = cur.ch[p]; }
      return cur || null;
    }
    function tilde(abs) { return abs === HOME ? '~' : abs.startsWith(HOME + '/') ? '~' + abs.slice(HOME.length) : abs; }

    /* ---------- permissions ---------- */
    function inGroup(user, g) { const u = users[user]; return !!u && (u.gid === g || u.groups.includes(g)); }
    function can(node, user, bit) { // bit: 4 r, 2 w, 1 x
      if (user === 'root') return bit !== 1 || node.t === 'd' || (node.mode & 0o111) !== 0;
      const cls = node.u === user ? 6 : inGroup(user, node.g) ? 3 : 0;
      return ((node.mode >> cls) & bit) === bit;
    }
    class Err extends Error {}
    // Walk to a path checking x on every directory on the way (like the kernel does).
    function reach(abs, user) {
      if (abs === '/') return root;
      let cur = root;
      for (const p of abs.split('/').filter(Boolean)) {
        if (cur.t !== 'd') throw new Err('Not a directory');
        if (!can(cur, user, 1)) throw new Err('Permission denied');
        cur = cur.ch[p];
        if (!cur) return null;
      }
      return cur;
    }

    /* ---------- generated /etc files ---------- */
    function genText(node) {
      if (node.gen === 'passwd') return Object.entries(users).map(([n, u]) => `${n}:x:${u.uid}:${groups[u.gid] ? groups[u.gid].gid : u.uid}:${u.comment}:${u.home}:${u.shell}`).join('\n') + '\n';
      if (node.gen === 'group') return Object.entries(groups).map(([g, o]) => `${g}:x:${o.gid}:${Object.keys(users).filter(u => users[u].groups.includes(g)).join(',')}`).join('\n') + '\n';
      if (node.gen === 'shadow') return Object.keys(users).map(n => `${n}:$y$j9T$...:20000:0:99999:7:::`).join('\n') + '\n';
      return node.data;
    }

    /* ---------- mode strings ---------- */
    function modeStr(node) {
      const m = node.mode; const r = 'rwxrwxrwx'.split('').map((c, i) => (m & (1 << (8 - i))) ? c : '-');
      if (m & 0o4000) r[2] = r[2] === 'x' ? 's' : 'S';
      if (m & 0o2000) r[5] = r[5] === 'x' ? 's' : 'S';
      if (m & 0o1000) r[8] = r[8] === 'x' ? 't' : 'T';
      return (node.t === 'd' ? 'd' : '-') + r.join('');
    }
    const octal = m => (m & 0o7000 ? (m & 0o7777).toString(8).padStart(4, '0') : (m & 0o777).toString(8).padStart(3, '0'));

    // Parse a chmod mode (octal or symbolic, comma separated) against the current mode.
    function applyMode(spec, cur, isDir) {
      if (/^[0-7]{1,4}$/.test(spec)) {
        let v = parseInt(spec, 8);
        if (spec.length <= 3 && isDir) v |= (cur & 0o6000); // GNU chmod keeps setuid/setgid on dirs
        return v;
      }
      let m = cur;
      for (const part of spec.split(',')) {
        const mm = part.match(/^([ugoa]*)([+\-=])([rwxXst]*|[ugo])$/);
        if (!mm) throw new Err(`invalid mode: '${spec}'`);
        let who = mm[1] || 'a';
        if (who.includes('a')) who = 'ugo';
        const op = mm[2]; let perms = mm[3];
        let bits = 0;
        if (/^[ugo]$/.test(perms)) { // copy, e.g. g=u
          const sh2 = { u: 6, g: 3, o: 0 }[perms]; const v = (cur >> sh2) & 7;
          for (const w of who) bits |= v << { u: 6, g: 3, o: 0 }[w];
        } else {
          for (const w of who) {
            const s = { u: 6, g: 3, o: 0 }[w];
            if (perms.includes('r')) bits |= 4 << s;
            if (perms.includes('w')) bits |= 2 << s;
            if (perms.includes('x') || (perms.includes('X') && (isDir || (cur & 0o111)))) bits |= 1 << s;
            if (perms.includes('s') && w === 'u') bits |= 0o4000;
            if (perms.includes('s') && w === 'g') bits |= 0o2000;
            if (perms.includes('t')) bits |= 0o1000;
          }
          if (!mm[1] && op !== '=') bits &= ~sh.umask; // chmod +x without who respects umask
        }
        if (op === '+') m |= bits;
        else if (op === '-') m &= ~bits;
        else { let clear = 0; for (const w of who) clear |= 7 << { u: 6, g: 3, o: 0 }[w]; if (who.includes('u')) clear |= 0o4000; if (who.includes('g')) clear |= 0o2000; if (who.includes('o')) clear |= 0o1000; m = (m & ~clear) | bits; }
      }
      return m;
    }

    /* ---------- tokenizer: quotes, globs, braces, ; && || | > >> ---------- */
    function tokenize(line) {
      const toks = []; let cur = null, q = null, quoted = false;
      const push = () => { if (cur !== null) { toks.push({ v: cur, q: quoted }); } cur = null; quoted = false; };
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (q) { if (c === q) q = null; else if (c === '\\' && q === '"' && i + 1 < line.length) cur += line[++i]; else cur += c; continue; }
        if (c === '"' || c === "'") { q = c; if (cur === null) cur = ''; quoted = true; continue; }
        if (c === '\\' && i + 1 < line.length) { cur = (cur || '') + line[++i]; quoted = true; continue; }
        if (/\s/.test(c)) { push(); continue; }
        const two = line.slice(i, i + 2);
        if (two === '&&' || two === '||' || two === '>>') { push(); toks.push({ op: two }); i++; continue; }
        if (c === ';' || c === '|' || c === '>' || c === '<') { push(); toks.push({ op: c }); continue; }
        if (c === '#' && cur === null) break; // comment
        cur = (cur || '') + c;
      }
      if (q) throw new Err('unexpected end of line: missing closing quote');
      push();
      return toks;
    }
    function braces(word) {
      const m = word.match(/^(.*?)\{([^{}]*,[^{}]*)\}(.*)$/);
      if (!m) return [word];
      return m[2].split(',').flatMap(x => braces(m[1] + x + m[3]));
    }
    function globRe(pat) { return new RegExp('^' + pat.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); }
    function expandWord(t) {
      if (t.q) return [t.v];
      return braces(t.v).flatMap(w => {
        if (!/[*?]/.test(w)) return [w];
        const dirPart = w.includes('/') ? w.slice(0, w.lastIndexOf('/') + 1) : '';
        const pat = w.slice(dirPart.length);
        if (/[*?]/.test(dirPart)) return [w];
        const dir = lookup(norm(dirPart || '.'));
        if (!dir || dir.t !== 'd') return [w];
        const re = globRe(pat);
        const hits = Object.keys(dir.ch).filter(n => re.test(n) && (pat.startsWith('.') || !n.startsWith('.'))).sort();
        return hits.length ? hits.map(n => dirPart + n) : [w];
      });
    }

    /* ---------- option parsing ---------- */
    function opts(args, withValue) { // withValue: string of flags that take a value
      const flags = {}, rest = []; withValue = withValue || '';
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--') { rest.push(...args.slice(i + 1)); break; }
        if (/^--[a-z]/.test(a)) { flags[a.slice(2)] = true; continue; }
        if (/^-[A-Za-z]+$/.test(a)) {
          for (let j = 1; j < a.length; j++) {
            const f = a[j];
            if (withValue.includes(f)) { flags[f] = a.slice(j + 1) || args[++i]; break; }
            flags[f] = true;
          }
          continue;
        }
        rest.push(a);
      }
      return { f: flags, a: rest };
    }

    /* ---------- node helpers used by commands ---------- */
    function needParent(abs, user, cmd, what) { // directory where a new entry goes; needs w+x
      const pAbs = parentOf(abs); const p = reach(pAbs, user);
      if (!p) throw new Err(`${cmd}: cannot ${what} '${disp(abs)}': No such file or directory`);
      if (p.t !== 'd') throw new Err(`${cmd}: cannot ${what} '${disp(abs)}': Not a directory`);
      if (!can(p, user, 2) || !can(p, user, 1)) throw new Err(`${cmd}: cannot ${what} '${disp(abs)}': Permission denied`);
      return p;
    }
    let curArgs = {}; // original spelling of paths for messages
    const disp = abs => curArgs[abs] || abs;
    function newNode(t, parent, user, modeOverride) {
      const u = users[user];
      const base = t === 'd' ? 0o777 : 0o666;
      const n = mk(t, modeOverride != null ? modeOverride : (base & ~sh.umask), user, u ? u.gid : user);
      if (parent.mode & 0o2000) { n.g = parent.g; if (t === 'd') n.mode |= 0o2000; } // setgid directory
      return n;
    }
    function mayDelete(parent, node, user) {
      if (user === 'root') return true;
      if (!can(parent, user, 2) || !can(parent, user, 1)) return false;
      if ((parent.mode & 0o1000) && node.u !== user && parent.u !== user) return false; // sticky
      return true;
    }
    function clone(node, user) {
      const c = mk(node.t, node.mode & 0o777, user, users[user] ? users[user].gid : user);
      c.data = node.gen ? genText(node) : node.data;
      if (node.t === 'd') for (const k in node.ch) c.ch[k] = clone(node.ch[k], user);
      return c;
    }
    function requireRoot(user, cmd) { if (user !== 'root') throw new Err(`${cmd}: Permission denied.\n${cmd}: cannot lock /etc/passwd; try again later. (Use sudo)`); }

    /* ---------- commands ---------- */
    const C = {};
    C.help = () => [
      'Available commands (simulated Linux):',
      '  pwd  cd  ls [-l -a -d -i -R]  tree  mkdir [-p -m]  rmdir  touch  cat  echo  tee  > >> |',
      '  cp [-r]  mv  rm [-r -f]  find  stat  wc  grep  head  tail  sort  history  clear',
      '  chmod [-R]  chown [-R]  chgrp  umask  whoami  id  groups  getent',
      '  useradd  adduser  userdel  usermod  passwd  groupadd  groupdel  groupmod  gpasswd',
      '  sudo [-u user] <command>',
      'Tips: Tab completes names, arrow keys recall commands. {a,b} and * work like in bash.'
    ].join('\n');
    C.clear = () => ({ clear: true });
    C.pwd = () => sh.cwd;
    C.whoami = (a, ctx) => ctx.user;
    C.history = () => sh.hist.map((h, i) => String(i + 1).padStart(5) + '  ' + h).join('\n');
    C.echo = (a) => a.filter(x => x !== '-n' && x !== '-e').join(' ');
    C.cd = (a, ctx) => {
      let target = a[0] || HOME;
      if (target === '-') target = sh.prev;
      const abs = norm(target); let n;
      try { n = reach(abs, ctx.user); } catch (e) { throw new Err(`bash: cd: ${a[0]}: Permission denied`); }
      if (!n) throw new Err(`bash: cd: ${a[0]}: No such file or directory`);
      if (n.t !== 'd') throw new Err(`bash: cd: ${a[0]}: Not a directory`);
      if (!can(n, ctx.user, 1)) throw new Err(`bash: cd: ${a[0]}: Permission denied`);
      sh.prev = sh.cwd; sh.cwd = abs; return a[0] === '-' ? abs : '';
    };
    C.mkdir = (a, ctx) => {
      const o = opts(a, 'm'); if (!o.a.length) throw new Err('mkdir: missing operand');
      const out = [];
      for (const p of o.a) {
        const abs = norm(p); curArgs[abs] = p;
        try {
          if (o.f.p) {
            const parts = abs.split('/').filter(Boolean); let path = '';
            for (const part of parts) {
              path += '/' + part; const ex = reach(path, ctx.user);
              if (ex) { if (ex.t !== 'd') throw new Err(`mkdir: cannot create directory '${p}': Not a directory`); continue; }
              const par = needParent(path, ctx.user, 'mkdir', 'create directory');
              par.ch[part] = newNode('d', par, ctx.user, path === abs && o.f.m ? applyMode(o.f.m, 0o777 & ~sh.umask, true) : null);
            }
          } else {
            if (reach(abs, ctx.user)) throw new Err(`mkdir: cannot create directory '${p}': File exists`);
            const par = needParent(abs, ctx.user, 'mkdir', 'create directory');
            par.ch[baseOf(abs)] = newNode('d', par, ctx.user, o.f.m ? applyMode(o.f.m, 0o777 & ~sh.umask, true) : null);
          }
        } catch (e) { out.push(e.message.startsWith('mkdir') ? e.message : `mkdir: cannot create directory '${p}': ${e.message}`); }
      }
      if (out.length) throw new Err(out.join('\n'));
      return '';
    };
    C.rmdir = (a, ctx) => {
      if (!a.length) throw new Err('rmdir: missing operand');
      for (const p of a) {
        const abs = norm(p); const n = reach(abs, ctx.user);
        if (!n) throw new Err(`rmdir: failed to remove '${p}': No such file or directory`);
        if (n.t !== 'd') throw new Err(`rmdir: failed to remove '${p}': Not a directory`);
        if (Object.keys(n.ch).length) throw new Err(`rmdir: failed to remove '${p}': Directory not empty`);
        if (abs === sh.cwd || abs === '/') throw new Err(`rmdir: failed to remove '${p}': Device or resource busy`);
        const par = lookup(parentOf(abs));
        if (!mayDelete(par, n, ctx.user)) throw new Err(`rmdir: failed to remove '${p}': Permission denied`);
        delete par.ch[baseOf(abs)];
      }
      return '';
    };
    C.touch = (a, ctx) => {
      if (!a.length) throw new Err('touch: missing file operand');
      for (const p of a) {
        const abs = norm(p); curArgs[abs] = p; const n = reach(abs, ctx.user);
        if (n) { if (ctx.user !== 'root' && n.u !== ctx.user && !can(n, ctx.user, 2)) throw new Err(`touch: cannot touch '${p}': Permission denied`); continue; }
        const par = needParent(abs, ctx.user, 'touch', 'touch');
        par.ch[baseOf(abs)] = newNode('f', par, ctx.user);
      }
      return '';
    };
    function readFile(p, ctx, cmd) {
      const abs = norm(p); const n = reach(abs, ctx.user);
      if (!n) throw new Err(`${cmd}: ${p}: No such file or directory`);
      if (n.t === 'd') throw new Err(`${cmd}: ${p}: Is a directory`);
      if (!can(n, ctx.user, 4)) throw new Err(`${cmd}: ${p}: Permission denied`);
      return n.gen ? genText(n) : n.data;
    }
    C.cat = (a, ctx) => {
      if (!a.length) return ctx.stdin || '';
      const out = []; const errs = [];
      for (const p of a) { try { out.push(readFile(p, ctx, 'cat')); } catch (e) { errs.push(e.message); } }
      const text = out.join('').replace(/\n$/, '');
      if (errs.length) throw new Err((text ? text + '\n' : '') + errs.join('\n'));
      return text;
    };
    function lsLine(name, n) {
      const size = n.t === 'd' ? 4096 : (n.gen ? genText(n) : n.data).length;
      return `${modeStr(n)} ${n.t === 'd' ? Object.keys(n.ch).filter(k => n.ch[k].t === 'd').length + 2 : 1} ${n.u.padEnd(8)} ${n.g.padEnd(8)} ${String(size).padStart(5)} Dec 16 10:00 ${name}`;
    }
    C.ls = (a, ctx) => {
      const o = opts(a); const paths = o.a.length ? o.a : ['.'];
      const blocks = [];
      const listDir = (p, abs, n, label) => {
        if (!can(n, ctx.user, 4)) throw new Err(`ls: cannot open directory '${p}': Permission denied`);
        let names = Object.keys(n.ch).sort();
        if (!o.f.a && !o.f.A) names = names.filter(x => !x.startsWith('.'));
        const entries = (o.f.a ? ['.', '..'] : []).concat(names);
        const fmt = nm => { const node = nm === '.' ? n : nm === '..' ? (lookup(parentOf(abs)) || n) : n.ch[nm]; const nm2 = node.t === 'd' && !o.f.l && !ctx.piped ? nm + '/' : nm; return (o.f.i ? node.ino + ' ' : '') + (o.f.l ? lsLine(nm, node) : nm2); };
        let body = o.f.l ? (entries.length ? 'total ' + entries.length * 4 + '\n' : 'total 0') + entries.map(fmt).join('\n') : entries.map(fmt).join(ctx.piped || o.f['1'] ? '\n' : '  ');
        blocks.push((label ? p + ':\n' : '') + body.replace(/\n$/, ''));
        if (o.f.R) names.filter(x => n.ch[x].t === 'd').forEach(x => listDir((p === '.' ? '.' : p) + '/' + x, abs + '/' + x, n.ch[x], true));
      };
      const errs = [];
      for (const p of paths) {
        const abs = norm(p); let n;
        try { n = reach(abs, ctx.user); } catch (e) { errs.push(`ls: cannot access '${p}': ${e.message}`); continue; }
        if (!n) { errs.push(`ls: cannot access '${p}': No such file or directory`); continue; }
        try {
          if (n.t === 'd' && !o.f.d) listDir(p, abs, n, paths.length > 1 || o.f.R);
          else blocks.push((o.f.i ? n.ino + ' ' : '') + (o.f.l ? lsLine(p, n) : p));
        } catch (e) { errs.push(e.message); }
      }
      const text = blocks.join('\n\n');
      if (errs.length) throw new Err((text ? text + '\n' : '') + errs.join('\n'));
      return text;
    };
    C.tree = (a, ctx) => {
      const p = a[0] || '.'; const n = reach(norm(p), ctx.user);
      if (!n || n.t !== 'd') throw new Err(`${p} [error opening dir]`);
      const lines = [p]; let dirs = 0, files = 0;
      (function walk(node, pre) {
        const names = Object.keys(node.ch).filter(x => !x.startsWith('.')).sort();
        names.forEach((nm, i) => {
          const last = i === names.length - 1; const c = node.ch[nm];
          lines.push(pre + (last ? '└── ' : '├── ') + nm);
          if (c.t === 'd') { dirs++; if (can(c, ctx.user, 4) && can(c, ctx.user, 1)) walk(c, pre + (last ? '    ' : '│   ')); } else files++;
        });
      })(n, '');
      return lines.join('\n') + `\n\n${dirs} director${dirs === 1 ? 'y' : 'ies'}, ${files} file${files === 1 ? '' : 's'}`;
    };
    function copyOrMove(a, ctx, move) {
      const cmd = move ? 'mv' : 'cp'; const o = opts(a);
      if (o.a.length < 2) throw new Err(`${cmd}: missing destination file operand after '${o.a[0] || ''}'`);
      const srcs = o.a.slice(0, -1), dstP = o.a[o.a.length - 1];
      const dstAbs = norm(dstP); const dst = reach(dstAbs, ctx.user);
      if (srcs.length > 1 && (!dst || dst.t !== 'd')) throw new Err(`${cmd}: target '${dstP}' is not a directory`);
      const errs = [];
      for (const sp of srcs) {
        try {
          const sAbs = norm(sp); const s = reach(sAbs, ctx.user);
          if (!s) throw new Err(`${cmd}: cannot stat '${sp}': No such file or directory`);
          if (!move && s.t === 'd' && !(o.f.r || o.f.R || o.f.a)) throw new Err(`cp: -r not specified; omitting directory '${sp}'`);
          const targetAbs = dst && dst.t === 'd' ? (dstAbs === '/' ? '' : dstAbs) + '/' + baseOf(sAbs) : dstAbs;
          if (targetAbs === sAbs) throw new Err(`${cmd}: '${sp}' and '${dstP}' are the same file`);
          if (s.t === 'd' && (targetAbs + '/').startsWith(sAbs + '/')) throw new Err(`${cmd}: cannot ${move ? 'move' : 'copy'} a directory, '${sp}', into itself`);
          curArgs[targetAbs] = dst && dst.t === 'd' ? dstP.replace(/\/$/, '') + '/' + baseOf(sAbs) : dstP;
          const existing = reach(targetAbs, ctx.user);
          if (existing && existing.t === 'd' && s.t !== 'd') throw new Err(`${cmd}: cannot overwrite directory '${disp(targetAbs)}' with non-directory`);
          if (!move && s.t === 'f' && !can(s, ctx.user, 4)) throw new Err(`cp: cannot open '${sp}' for reading: Permission denied`);
          const par = needParent(targetAbs, ctx.user, cmd, move ? 'move' : 'create regular file');
          if (move) {
            const sPar = lookup(parentOf(sAbs));
            if (!mayDelete(sPar, s, ctx.user)) throw new Err(`mv: cannot move '${sp}': Permission denied`);
            delete sPar.ch[baseOf(sAbs)];
            par.ch[baseOf(targetAbs)] = s;
          } else if (existing && existing.t === 'f') {
            if (!can(existing, ctx.user, 2)) throw new Err(`cp: cannot create regular file '${disp(targetAbs)}': Permission denied`);
            existing.data = s.gen ? genText(s) : s.data;
          } else {
            const c = clone(s, ctx.user);
            c.mode = s.t === 'd' ? (s.mode & 0o777 & ~sh.umask) | 0o700 & s.mode : s.mode & 0o777 & ~sh.umask;
            if (par.mode & 0o2000) c.g = par.g;
            par.ch[baseOf(targetAbs)] = c;
          }
        } catch (e) { errs.push(e.message.startsWith(cmd) ? e.message : `${cmd}: ${e.message}`); }
      }
      if (errs.length) throw new Err(errs.join('\n'));
      return '';
    }
    C.cp = (a, ctx) => copyOrMove(a, ctx, false);
    C.mv = (a, ctx) => copyOrMove(a, ctx, true);
    C.rm = (a, ctx) => {
      const o = opts(a); if (!o.a.length) { if (o.f.f) return ''; throw new Err('rm: missing operand'); }
      const errs = [];
      for (const p of o.a) {
        const abs = norm(p); let n;
        try { n = reach(abs, ctx.user); } catch (e) { errs.push(`rm: cannot remove '${p}': ${e.message}`); continue; }
        if (!n) { if (!o.f.f) errs.push(`rm: cannot remove '${p}': No such file or directory`); continue; }
        if (n.t === 'd' && !(o.f.r || o.f.R)) { errs.push(`rm: cannot remove '${p}': Is a directory`); continue; }
        if (abs === '/') { errs.push(`rm: it is dangerous to operate recursively on '/'`); continue; }
        if ((sh.cwd + '/').startsWith(abs + '/')) { errs.push(`rm: cannot remove '${p}': you are inside it (cd out first)`); continue; }
        const par = lookup(parentOf(abs));
        if (!mayDelete(par, n, ctx.user)) { errs.push(`rm: cannot remove '${p}': Permission denied`); continue; }
        if (n.t === 'd' && ctx.user !== 'root') { // every directory inside must be writable too
          const bad = (function walk(d) { if (!can(d, ctx.user, 2) || !can(d, ctx.user, 1) || !can(d, ctx.user, 4)) return true; return Object.values(d.ch).some(c => c.t === 'd' && walk(c)); })(n);
          if (bad) { errs.push(`rm: cannot remove '${p}': Permission denied`); continue; }
        }
        delete par.ch[baseOf(abs)];
      }
      if (errs.length) throw new Err(errs.join('\n'));
      return '';
    };
    function forEachTarget(paths, recursive, ctx, cmd, fn) {
      const errs = [];
      for (const p of paths) {
        const abs = norm(p); let n;
        try { n = reach(abs, ctx.user); } catch (e) { errs.push(`${cmd}: cannot access '${p}': ${e.message}`); continue; }
        if (!n) { errs.push(`${cmd}: cannot access '${p}': No such file or directory`); continue; }
        const visit = (node, label) => { try { fn(node, label); } catch (e) { errs.push(e.message); } if (recursive && node.t === 'd') for (const k in node.ch) visit(node.ch[k], label + '/' + k); };
        visit(n, p);
      }
      if (errs.length) throw new Err(errs.join('\n'));
      return '';
    }
    C.chmod = (a, ctx) => {
      const args = a.filter(x => x !== '-R'); const rec = a.includes('-R');
      if (args.length < 2) throw new Err(`chmod: missing operand`);
      const spec = args[0];
      return forEachTarget(args.slice(1), rec, ctx, 'chmod', (n, label) => {
        if (ctx.user !== 'root' && n.u !== ctx.user) throw new Err(`chmod: changing permissions of '${label}': Operation not permitted`);
        n.mode = applyMode(spec, n.mode, n.t === 'd');
      });
    };
    C.chown = (a, ctx) => {
      const rec = a.includes('-R'); const args = a.filter(x => x !== '-R');
      if (args.length < 2) throw new Err('chown: missing operand');
      const [u, g] = args[0].split(':');
      if (u && !users[u]) throw new Err(`chown: invalid user: '${args[0]}'`);
      if (g && !groups[g]) throw new Err(`chown: invalid group: '${args[0]}'`);
      return forEachTarget(args.slice(1), rec, ctx, 'chown', (n, label) => {
        if (ctx.user !== 'root') {
          if (u && u !== n.u) throw new Err(`chown: changing ownership of '${label}': Operation not permitted`);
          if (g && (n.u !== ctx.user || !inGroup(ctx.user, g))) throw new Err(`chown: changing group of '${label}': Operation not permitted`);
        }
        if (u) n.u = u;
        if (g) n.g = g; else if (args[0].endsWith(':') && u) n.g = users[u].gid;
      });
    };
    C.chgrp = (a, ctx) => {
      const rec = a.includes('-R'); const args = a.filter(x => x !== '-R');
      if (args.length < 2) throw new Err('chgrp: missing operand');
      if (!groups[args[0]]) throw new Err(`chgrp: invalid group: '${args[0]}'`);
      return C.chown([...(rec ? ['-R'] : []), ':' + args[0], ...args.slice(1)], ctx);
    };
    C.umask = (a) => {
      if (!a.length) return sh.umask.toString(8).padStart(4, '0');
      if (a[0] === '-S') { const m = ~sh.umask & 0o777; const s = (sh2) => ['r', 'w', 'x'].filter((c, i) => m & (4 >> i) << sh2).join(''); return `u=${s(6)},g=${s(3)},o=${s(0)}`; }
      if (!/^[0-7]{1,4}$/.test(a[0])) throw new Err(`bash: umask: ${a[0]}: octal number out of range`);
      sh.umask = parseInt(a[0], 8) & 0o777; return '';
    };
    C.stat = (a, ctx) => {
      const o = opts(a, 'c'); if (!o.a.length) throw new Err('stat: missing operand');
      return o.a.map(p => {
        const n = reach(norm(p), ctx.user); if (!n) throw new Err(`stat: cannot statx '${p}': No such file or directory`);
        if (o.f.c) return String(o.f.c).replace(/%a/g, octal(n.mode).replace(/^0/, '')).replace(/%A/g, modeStr(n)).replace(/%U/g, n.u).replace(/%G/g, n.g).replace(/%n/g, p).replace(/%i/g, n.ino);
        return `  File: ${p}\n  Size: ${n.t === 'd' ? 4096 : (n.gen ? genText(n) : n.data).length}\tInode: ${n.ino}\t${n.t === 'd' ? 'directory' : 'regular file'}\nAccess: (${octal(n.mode).padStart(4, '0')}/${modeStr(n)})  Uid: (${users[n.u] ? users[n.u].uid : '?'}/${n.u})   Gid: (${groups[n.g] ? groups[n.g].gid : '?'}/${n.g})`;
      }).join('\n');
    };
    C.find = (a, ctx) => {
      let start = '.'; let i = 0; if (a[0] && !a[0].startsWith('-')) { start = a[0]; i = 1; }
      let name = null, type = null;
      for (; i < a.length; i++) { if (a[i] === '-name') name = globRe(a[++i] || ''); else if (a[i] === '-type') type = a[++i]; }
      const n = reach(norm(start), ctx.user); if (!n) throw new Err(`find: '${start}': No such file or directory`);
      const out = [];
      (function walk(node, label) {
        const ok = (!name || name.test(baseOf(label) || label)) && (!type || (type === 'd') === (node.t === 'd'));
        if (ok) out.push(label);
        if (node.t === 'd' && can(node, ctx.user, 4) && can(node, ctx.user, 1)) Object.keys(node.ch).sort().forEach(k => walk(node.ch[k], (label === '/' ? '' : label) + '/' + k));
      })(n, start.replace(/\/$/, '') || '/');
      return out.join('\n');
    };
    const textIn = (a, ctx, cmd) => a.length ? a.map(p => readFile(p, ctx, cmd)).join('') : (ctx.stdin || '');
    C.wc = (a, ctx) => {
      const o = opts(a); const t = textIn(o.a, ctx, 'wc'); const lines = t ? (t.endsWith('\n') ? t.split('\n').length - 1 : t.split('\n').length) : 0;
      const words = t.split(/\s+/).filter(Boolean).length;
      if (o.f.l) return String(lines); if (o.f.w) return String(words); if (o.f.c) return String(t.length);
      return `${lines} ${words} ${t.length}`;
    };
    C.grep = (a, ctx) => {
      const o = opts(a); const pat = o.a[0]; if (pat == null) throw new Err('Usage: grep [OPTION]... PATTERNS [FILE]...');
      const t = textIn(o.a.slice(1), ctx, 'grep'); const re = new RegExp(pat.replace(/[.+^${}()|\\[\]]/g, '\\$&').replace(/\*/g, '.*'), o.f.i ? 'i' : '');
      const lines = t.split('\n').map((l, i) => [l, i + 1]).filter(([l]) => l !== '' && (re.test(l) !== !!o.f.v));
      if (o.f.c) return String(lines.length);
      return lines.map(([l, n]) => (o.f.n ? n + ':' : '') + l).join('\n');
    };
    const headTail = (a, ctx, tail) => { const o = opts(a, 'n'); const n = parseInt(o.f.n || '10', 10); const lines = textIn(o.a, ctx, tail ? 'tail' : 'head').replace(/\n$/, '').split('\n'); return (tail ? lines.slice(-n) : lines.slice(0, n)).join('\n'); };
    C.tee = (a, ctx) => { // writes stdin to files (like the teacher's: echo text | sudo tee file)
      const o = opts(a); const text = ctx.stdin || '';
      for (const p of o.a) {
        const abs = norm(p); curArgs[abs] = p; let n = reach(abs, ctx.user);
        if (n && n.t === 'd') throw new Err(`tee: ${p}: Is a directory`);
        if (!n) { const par = needParent(abs, ctx.user, 'tee', 'open'); n = newNode('f', par, ctx.user); par.ch[baseOf(abs)] = n; }
        else if (!can(n, ctx.user, 2)) throw new Err(`tee: ${p}: Permission denied`);
        const add = text === '' ? '' : text.replace(/\n?$/, '\n');
        n.data = o.f.a ? n.data + add : add;
      }
      return text;
    };
    C.head = (a, ctx) => headTail(a, ctx, false);
    C.tail = (a, ctx) => headTail(a, ctx, true);
    C.sort = (a, ctx) => { const o = opts(a); const l = textIn(o.a, ctx, 'sort').replace(/\n$/, '').split('\n').sort(); return (o.f.r ? l.reverse() : l).join('\n'); };

    /* users and groups */
    function idLine(name) {
      const u = users[name]; if (!u) throw new Err(`id: '${name}': no such user`);
      const gs = [u.gid].concat(u.groups.filter(g => g !== u.gid));
      return `uid=${u.uid}(${name}) gid=${groups[u.gid] ? groups[u.gid].gid : u.uid}(${u.gid}) groups=` + gs.map(g => `${groups[g] ? groups[g].gid : '?'}(${g})`).join(',');
    }
    C.id = (a, ctx) => { const o = opts(a); const name = o.a[0] || ctx.user; const u = users[name]; if (!u) throw new Err(`id: '${name}': no such user`); if (o.f.G && o.f.n) return [u.gid, ...u.groups].join(' '); return idLine(name); };
    C.groups = (a, ctx) => {
      const show = n => { const u = users[n]; if (!u) throw new Err(`groups: '${n}': no such user`); return [u.gid].concat(u.groups.filter(g => g !== u.gid)).join(' '); };
      if (!a.length) return show(ctx.user);
      return a.map(n => `${n} : ${show(n)}`).join('\n');
    };
    C.getent = (a) => {
      const db = a[0]; const key = a[1];
      if (db !== 'passwd' && db !== 'group') throw new Err(`Unknown database: ${db || ''}`);
      const lines = genText({ gen: db }).trim().split('\n');
      const out = key ? lines.filter(l => l.split(':')[0] === key) : lines;
      if (key && !out.length) return { text: '', status: 2 };
      return out.join('\n');
    };
    C.useradd = (a, ctx, name0) => {
      requireRoot(ctx.user, name0 || 'useradd');
      const o = opts(a, 'sgGcuedk'); const name = o.a[0];
      if (!name) throw new Err('Usage: useradd [options] LOGIN');
      if (!/^[a-z_][a-z0-9_-]*$/.test(name)) throw new Err(`useradd: invalid user name '${name}'`);
      if (users[name]) throw new Err(`useradd: user '${name}' already exists`);
      let gid = name;
      if (o.f.g) { if (!groups[o.f.g]) throw new Err(`useradd: group '${o.f.g}' does not exist`); gid = o.f.g; }
      const supp = o.f.G ? String(o.f.G).split(',').filter(Boolean) : [];
      for (const g of supp) if (!groups[g]) throw new Err(`useradd: group '${g}' does not exist`);
      if (!o.f.g) { if (groups[name]) throw new Err(`useradd: group ${name} exists - if you want to add this user to that group, use -g.`); groups[name] = { gid: nextId(groups, 'gid', 1001) }; }
      const uid = o.f.u ? parseInt(o.f.u, 10) : nextId(users, 'uid', 1001);
      const home = o.f.d || '/home/' + name;
      users[name] = { uid, gid, groups: supp, home, shell: o.f.s || '/bin/sh', comment: o.f.c || '', locked: false };
      if (o.f.m) { const h = addPath(home, 'd', 0o750, name, gid); h.u = name; h.g = gid; }
      return '';
    };
    C.adduser = (a, ctx) => { requireRoot(ctx.user, 'adduser'); const name = a.filter(x => !x.startsWith('-'))[0]; C.useradd(['-m', '-s', '/bin/bash', name], ctx, 'adduser'); return `Adding user '${name}' ...\nAdding new group '${name}' (${groups[name].gid}) ...\nCreating home directory '/home/${name}' ...\npasswd: password updated successfully`; };
    C.userdel = (a, ctx) => {
      requireRoot(ctx.user, 'userdel'); const o = opts(a); const name = o.a[0];
      if (!users[name]) throw new Err(`userdel: user '${name}' does not exist`);
      if (name === 'root' || name === 'student') throw new Err(`userdel: user ${name} is currently used by process 1`);
      const u = users[name]; delete users[name];
      if (groups[u.gid] && u.gid === name && !Object.values(users).some(x => x.gid === name)) delete groups[name];
      if (o.f.r) { const par = lookup(parentOf(u.home)); if (par) delete par.ch[baseOf(u.home)]; }
      return '';
    };
    C.usermod = (a, ctx) => {
      requireRoot(ctx.user, 'usermod');
      const o = opts(a, 'gGcsldu'); const name = o.a[0];
      if (!users[name]) throw new Err(`usermod: user '${name}' does not exist`);
      const u = users[name];
      if (o.f.G) {
        const list = String(o.f.G).split(',').filter(Boolean);
        for (const g of list) if (!groups[g]) throw new Err(`usermod: group '${g}' does not exist`);
        u.groups = o.f.a ? Array.from(new Set(u.groups.concat(list))) : list;
      }
      if (o.f.g) { if (!groups[o.f.g]) throw new Err(`usermod: group '${o.f.g}' does not exist`); u.gid = o.f.g; }
      if (o.f.c != null && o.f.c !== true) u.comment = o.f.c;
      if (o.f.s) u.shell = o.f.s;
      if (o.f.u) u.uid = parseInt(o.f.u, 10);
      if (o.f.L) u.locked = true;
      if (o.f.U) u.locked = false;
      if (o.f.d) {
        const old = u.home; u.home = o.f.d;
        if (o.f.m) { const on = lookup(old); if (on) { delete lookup(parentOf(old)).ch[baseOf(old)]; const np = lookup(parentOf(o.f.d)); if (np) np.ch[baseOf(o.f.d)] = on; } }
      }
      if (o.f.l) {
        if (users[o.f.l]) throw new Err(`usermod: user '${o.f.l}' already exists`);
        users[o.f.l] = u; delete users[name];
        (function walk(n) { if (n.u === name) n.u = o.f.l; if (n.t === 'd') Object.values(n.ch).forEach(walk); })(root);
      }
      return '';
    };
    C.passwd = (a, ctx) => {
      const name = a.filter(x => !x.startsWith('-'))[0] || ctx.user;
      if (!users[name]) throw new Err(`passwd: user '${name}' does not exist`);
      if (name !== ctx.user && ctx.user !== 'root') throw new Err(`passwd: You may not view or modify password information for ${name}.`);
      return 'New password: \nRetype new password: \npasswd: password updated successfully (simulated)';
    };
    C.groupadd = (a, ctx) => {
      requireRoot(ctx.user, 'groupadd'); const o = opts(a, 'g'); const g = o.a[0];
      if (!g) throw new Err('Usage: groupadd [options] GROUP');
      if (groups[g]) throw new Err(`groupadd: group '${g}' already exists`);
      const gid = o.f.g ? parseInt(o.f.g, 10) : nextId(groups, 'gid', 1001);
      if (Object.values(groups).some(x => x.gid === gid)) throw new Err(`groupadd: GID '${gid}' already exists`);
      groups[g] = { gid }; return '';
    };
    C.groupdel = (a, ctx) => {
      requireRoot(ctx.user, 'groupdel'); const g = a[0];
      if (!groups[g]) throw new Err(`groupdel: group '${g}' does not exist`);
      const prim = Object.keys(users).find(n => users[n].gid === g);
      if (prim) throw new Err(`groupdel: cannot remove the primary group of user '${prim}'`);
      delete groups[g]; Object.values(users).forEach(u => { u.groups = u.groups.filter(x => x !== g); }); return '';
    };
    C.groupmod = (a, ctx) => {
      requireRoot(ctx.user, 'groupmod'); const o = opts(a, 'ng'); const g = o.a[0];
      if (!groups[g]) throw new Err(`groupmod: group '${g}' does not exist`);
      if (o.f.g) groups[g].gid = parseInt(o.f.g, 10);
      if (o.f.n) {
        if (groups[o.f.n]) throw new Err(`groupmod: group '${o.f.n}' already exists`);
        groups[o.f.n] = groups[g]; delete groups[g];
        Object.values(users).forEach(u => { if (u.gid === g) u.gid = o.f.n; u.groups = u.groups.map(x => x === g ? o.f.n : x); });
        (function walk(n) { if (n.g === g) n.g = o.f.n; if (n.t === 'd') Object.values(n.ch).forEach(walk); })(root);
      }
      return '';
    };
    C.gpasswd = (a, ctx) => {
      requireRoot(ctx.user, 'gpasswd'); const o = opts(a, 'ad'); const g = o.a[0];
      if (!groups[g]) throw new Err(`gpasswd: group '${g}' does not exist`);
      const who = o.f.a || o.f.d; if (!who || !users[who]) throw new Err(`gpasswd: user '${who || ''}' does not exist`);
      const u = users[who];
      if (o.f.a) { if (!u.groups.includes(g)) u.groups.push(g); return `Adding user ${who} to group ${g}`; }
      if (!u.groups.includes(g)) throw new Err(`gpasswd: user '${who}' is not a member of '${g}'`);
      u.groups = u.groups.filter(x => x !== g); return `Removing user ${who} from group ${g}`;
    };
    ['nano', 'vim', 'vi', 'emacs', 'gedit'].forEach(ed => { C[ed] = () => { throw new Err(`${ed}: editors are not available in this practice terminal.\nWrite text with: echo 'text' > file   (append with >>)`); }; });
    C.man = (a) => `No manual here. Type help for the list of commands.`;
    C.exit = () => 'This terminal stays open. Use Reset to start the exercise again.';
    ['ln', 'su', 'ssh', 'apt', 'apt-get', 'mount', 'ps', 'kill', 'top'].forEach(c => { C[c] = () => { throw new Err(`${c}: not available in this practice terminal`); }; });

    /* ---------- run one line ---------- */
    function runSimple(words, ctx) {
      let user = ctx.user;
      if (words[0] === 'sudo') {
        words = words.slice(1);
        if (words[0] === '-u') { user = words[1]; words = words.slice(2); if (!users[user]) throw new Err(`sudo: unknown user ${user}`); }
        else user = 'root';
        if (ctx.user !== 'root' && !inGroup(ctx.user, 'sudo')) throw new Err(`${ctx.user} is not in the sudoers file.`);
        if (!words.length) throw new Err('usage: sudo command');
      }
      const name = words[0]; const fn = C[name];
      if (!fn) throw new Err(`${name}: command not found`);
      try { return fn(words.slice(1), { user, stdin: ctx.stdin, piped: ctx.piped }, name); }
      catch (e) { // a bare path error gets the command and path in front, like bash prints it
        if (e instanceof Err && /^(Permission denied|Not a directory)$/.test(e.message)) {
          const arg = words.slice(1).filter(w => !w.startsWith('-')).pop();
          throw new Err(`${name}: ${arg ? arg + ': ' : ''}${e.message}`);
        }
        throw e;
      }
    }
    function exec(line) {
      line = String(line);
      if (line.trim()) sh.hist.push(line.trim());
      curArgs = {};
      let toks;
      try { toks = tokenize(line); } catch (e) { return { out: 'bash: ' + e.message, ok: false }; }
      // split into a list of pipelines joined by ; && ||
      const chain = []; let cur = []; let join = ';';
      for (const t of toks) {
        if (t.op === ';' || t.op === '&&' || t.op === '||') { chain.push({ join, toks: cur }); cur = []; join = t.op; }
        else cur.push(t);
      }
      chain.push({ join, toks: cur });
      const outs = []; let ok = true; let clear = false;
      for (const seg of chain) {
        if (!seg.toks.length) continue;
        if (seg.join === '&&' && !ok) continue;
        if (seg.join === '||' && ok) continue;
        try {
          // pipeline stages and output redirect
          const stages = [[]]; let redir = null;
          for (let i = 0; i < seg.toks.length; i++) {
            const t = seg.toks[i];
            if (t.op === '|') { stages.push([]); continue; }
            if (t.op === '>' || t.op === '>>') { const f = seg.toks[++i]; if (!f || f.op) throw new Err('bash: syntax error near unexpected token `newline\''); redir = { mode: t.op, path: f.v }; continue; }
            if (t.op === '<') { throw new Err('bash: input redirection is not supported here'); }
            stages[stages.length - 1].push(t);
          }
          let text = ''; let status = 0;
          stages.forEach((st, si) => {
            const words = st.flatMap(expandWord);
            if (!words.length) throw new Err('bash: syntax error near unexpected token `|\'');
            const r = runSimple(words, { user: sh.user, stdin: si ? text : '', piped: si < stages.length - 1 });
            if (r && r.clear) { clear = true; text = ''; return; }
            if (r && typeof r === 'object') { text = r.text; status = r.status || 0; } else text = r == null ? '' : String(r);
          });
          if (redir) {
            const abs = norm(redir.path); curArgs[abs] = redir.path; let n = reach(abs, sh.user);
            if (n && n.t === 'd') throw new Err(`bash: ${redir.path}: Is a directory`);
            if (!n) { const par = needParent(abs, sh.user, 'bash', 'create'); n = newNode('f', par, sh.user); par.ch[baseOf(abs)] = n; }
            else if (!can(n, sh.user, 2)) throw new Err(`bash: ${redir.path}: Permission denied`);
            const add = text === '' ? '' : text + '\n';
            n.data = redir.mode === '>>' ? n.data + add : add;
            text = '';
          }
          if (text) outs.push(text);
          ok = status === 0;
        } catch (e) {
          if (!(e instanceof Err)) { outs.push('error: ' + e.message); ok = false; continue; }
          outs.push(e.message.replace(/^(?!bash|[\w-]+:)/, '')); ok = false;
        }
      }
      return { out: outs.join('\n'), ok, clear };
    }

    function prompt() { return `${sh.user}@act:${tilde(sh.cwd)}$`; }
    function complete(line) {
      const m = line.match(/^(.*?)([^\s]*)$/); const word = m[2];
      const dirPart = word.includes('/') ? word.slice(0, word.lastIndexOf('/') + 1) : '';
      const start = word.slice(dirPart.length);
      const isFirst = !m[1].trim() || /(?:^|[;&|]\s*|sudo\s+)$/.test(m[1]);
      let cands;
      if (isFirst && !dirPart) cands = Object.keys(C).filter(c => c.startsWith(start)).map(c => c + ' ');
      else {
        const dir = lookup(norm(dirPart || '.')); if (!dir || dir.t !== 'd') return { line, options: [] };
        cands = Object.keys(dir.ch).filter(n => n.startsWith(start) && (start.startsWith('.') || !n.startsWith('.'))).map(n => n + (dir.ch[n].t === 'd' ? '/' : ' '));
      }
      if (cands.length === 1) return { line: m[1] + dirPart + cands[0], options: [] };
      if (!cands.length) return { line, options: [] };
      let pre = cands[0]; cands.forEach(c => { while (!c.startsWith(pre)) pre = pre.slice(0, -1); });
      return { line: m[1] + dirPart + pre, options: cands.map(c => c.trim()) };
    }

    /* ---------- checks used to grade a task ---------- */
    function check(c) {
      const p = c.p ? norm(c.p, HOME) : null; const n = p ? lookup(p) : null;
      switch (c.k) {
        case 'dir': return !!n && n.t === 'd';
        case 'file': return !!n && n.t === 'f';
        case 'absent': return !n;
        case 'has': return !!n && n.t === 'f' && n.data.toLowerCase().includes(String(c.s).toLowerCase());
        case 'mode': return !!n && (n.mode & 0o7777) === parseInt(c.m, 8);
        case 'bits': { // e.g. "g+x,o-rwx": required and forbidden permission bits
          if (!n) return false;
          return c.m.split(',').every(part => { const mm = part.match(/^([ugo])([+-])([rwx]+)$/); const s = { u: 6, g: 3, o: 0 }[mm[1]]; return mm[3].split('').every(b => { const bit = { r: 4, w: 2, x: 1 }[b] << s; return mm[2] === '+' ? (n.mode & bit) !== 0 : (n.mode & bit) === 0; }); });
        }
        case 'own': return !!n && (!c.u || n.u === c.u) && (!c.g || n.g === c.g);
        case 'user': { const u = users[c.u]; if (!u) return false; if (c.home && u.home !== c.home) return false; if (c.shell && u.shell !== c.shell) return false; if (c.comment && u.comment !== c.comment) return false; if (c.homeDir && !lookup(u.home)) return false; return true; }
        case 'nouser': return !users[c.u];
        case 'group': return !!groups[c.g] && (c.gid == null || groups[c.g].gid === c.gid);
        case 'nogroup': return !groups[c.g];
        case 'member': return inGroup(c.u, c.g);
        case 'notmember': return !!users[c.u] && !inGroup(c.u, c.g);
        case 'umask': return sh.umask === parseInt(c.m, 8);
        case 'count': { if (!n || n.t !== 'd') return false; const re = globRe(c.glob || '*'); return Object.keys(n.ch).filter(x => re.test(x)).length === c.n; }
        case 'can': case 'cannot': { // can user c.u do c.op (r, w, x) on the path, walking the whole path like the kernel?
          if (!users[c.u]) return false;
          let ok;
          try { const node = reach(p, c.u); ok = !!node && c.op.split('').every(b => can(node, c.u, { r: 4, w: 2, x: 1 }[b])); }
          catch (e) { ok = false; }
          return c.k === 'can' ? ok : !ok;
        }
        default: return false;
      }
    }

    /* ---------- apply the task's starting state (as root, no permission checks) ---------- */
    (setup.groups || []).forEach(([g, gid]) => { groups[g] = { gid: gid || nextId(groups, 'gid', 1001) }; });
    (setup.users || []).forEach(u => {
      if (!groups[u.name] && !u.gid) groups[u.name] = { gid: nextId(groups, 'gid', 1001) };
      users[u.name] = { uid: u.uid || nextId(users, 'uid', 1001), gid: u.gid || u.name, groups: u.groups || [], home: '/home/' + u.name, shell: u.shell || '/bin/bash', comment: u.comment || '', locked: false };
      if (u.home !== false) addPath('/home/' + u.name, 'd', 0o750, u.name, u.gid || u.name);
    });
    (setup.fs || []).forEach(e => {
      const isDir = !!e.d; const p = norm(isDir ? e.d : e.f, HOME);
      const mine = p === HOME || p.startsWith(HOME + '/');
      const [u, g] = (e.own || (mine ? 'student:student' : 'root:root')).split(':');
      const node = addPath(p, isDir ? 'd' : 'f', parseInt(e.mode || (isDir ? '755' : '644'), 8), u, g || u, mine ? 'student' : 'root');
      node.mode = parseInt(e.mode || (isDir ? '755' : '644'), 8); node.u = u; node.g = g || u;
      if (e.text != null) node.data = e.text.endsWith('\n') ? e.text : e.text + '\n';
    });
    if (setup.cwd) sh.cwd = norm(setup.cwd, HOME);
    if (setup.umask) sh.umask = parseInt(setup.umask, 8);

    return { exec, prompt, complete, check, state: sh, _debug: { users, groups, lookup, norm } };
  }

  ACP.Shell = Shell;
})();
