(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EMAIL = "enoch.nemili@gwmail.gwu.edu";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Resume buttons stay hidden until Enoch adds one. To turn it on, put resume.pdf
     next to index.html and set RESUME = "resume.pdf". */
  const RESUME = "";
  if (RESUME) $$("[data-resume]").forEach(a => { a.href = RESUME; a.target = "_blank"; a.rel = "noopener"; a.hidden = false; });

  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2400); }

  function copyEmail() {
    const done = () => toast("Email copied: " + EMAIL);
    const fallback = () => {
      const m = $(".mail"); const r = document.createRange(); r.selectNodeContents(m);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      m.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      toast("Email selected. Press Ctrl+C or Cmd+C to copy.");
    };
    try { navigator.clipboard.writeText(EMAIL).then(done, fallback); } catch (e) { fallback(); }
  }
  $$("[data-copy]").forEach(b => b.addEventListener("click", copyEmail));

  const root = document.documentElement;
  try { const saved = localStorage.getItem("site-theme"); if (saved === "light" || saved === "dark") root.dataset.theme = saved; } catch (e) {}
  function isDark() { return root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; }
  function toggleTheme() {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("site-theme", root.dataset.theme); } catch (e) {}
  }
  $("#theme").addEventListener("click", toggleTheme);

  /* project picker: one panel at a time; links to #p-... open the matching project */
  const roster = $(".roster"), panels = $$(".proj"), tabs = $$("button", roster);
  function pick(id, focus) {
    const i = panels.findIndex(p => p.id === id); if (i < 0) return false;
    panels.forEach((p, n) => p.classList.toggle("show", n === i));
    tabs.forEach((t, n) => { t.setAttribute("aria-selected", n === i); t.tabIndex = n === i ? 0 : -1; });
    if (roster.scrollWidth > roster.clientWidth) roster.scrollTo({ left: tabs[i].offsetLeft - roster.offsetLeft - 22, behavior: reduce ? "auto" : "smooth" });
    if (focus) tabs[i].focus({ preventScroll: true });
    return true;
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(panels[i].id));
    t.addEventListener("keydown", e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const n = d ? (i + d + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (n >= 0) { e.preventDefault(); pick(panels[n].id, true); }
    });
  });
  const openProject = id => { if (pick(id)) $(".pick").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#p-"]'); if (!a) return;
    e.preventDefault(); openProject(a.hash.slice(1)); history.replaceState(null, "", a.hash);
  });
  if (location.hash.startsWith("#p-")) requestAnimationFrame(() => openProject(location.hash.slice(1)));
  addEventListener("hashchange", () => { if (location.hash.startsWith("#p-")) openProject(location.hash.slice(1)); });

  const topBar = $("#top"), stage = $(".stage");
  const onScroll = () => topBar.classList.toggle("moved", scrollY > 24);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* wind: thin streams crossing the opening screen, bending around the cursor */
  (() => {
    const c = $("#wind"), g = c.getContext("2d"); if (!g) return;
    let W = 0, H = 0, S = 1, raf = 0, last = 0, t = 0, seen = true, mx = -999, my = -999, gust = 0, gustTo = 0, lines = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const make = any => ({ x: any ? rnd(-.3, 1.1) * W : -rnd(200, 700), y: rnd(-.05, 1.05) * H, len: rnd(180, 620), v: rnd(90, 330), w: rnd(.8, 2.6), a: rnd(.25, .85), p: rnd(0, 6.3), white: Math.random() < .55 });
    function size() {
      W = stage.clientWidth; H = stage.clientHeight; S = Math.min(devicePixelRatio || 1, 2); c.width = W * S; c.height = H * S;
      lines = Array.from({ length: Math.round(Math.min(90, 26 + W / 20)) }, () => make(true)); draw();
    }
    function yAt(l, x) {
      let y = l.y - x * .13 + Math.sin(x * .0032 + l.p + t * .35) * 24 + Math.sin(x * .0075 - t * .5 + l.p) * 7;
      const dx = x - mx, dy = y - my, d = Math.exp(-(dx * dx + dy * dy) / 26000);
      return y + Math.sign(dy || 1) * d * 62 * gust;
    }
    function draw() {
      const dark = isDark(), N = 16; g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = "butt";
      for (const l of lines) {
        const col = dark ? (l.white ? "190,230,250" : "77,185,230") : (l.white ? "255,255,255" : "72,182,228");
        const gr = g.createLinearGradient(l.x, 0, l.x + l.len, 0), a = l.a * (dark ? .5 : 1);
        gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(.75, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
        g.strokeStyle = gr; g.lineWidth = l.w; g.beginPath();
        for (let i = 0; i <= N; i++) { const x = l.x + l.len * i / N; i ? g.lineTo(x, yAt(l, x)) : g.moveTo(x, yAt(l, x)); }
        g.stroke();
      }
    }
    function frame(now) {
      raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt; gust += (gustTo - gust) * (1 - Math.exp(-dt * 5));
      lines.forEach((l, i) => { l.x += l.v * dt * (1 + gust * .5); if (l.x > W + 40) lines[i] = make(false); });
      draw(); play();
    }
    const play = () => { if (seen && !reduce && !document.hidden && !raf) raf = requestAnimationFrame(frame); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    new ResizeObserver(size).observe(stage);
    new IntersectionObserver(es => { seen = es[0].isIntersecting; seen ? play() : stop(); }).observe(stage);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : play());
    new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    if (matchMedia("(pointer: fine)").matches) {
      stage.addEventListener("pointermove", e => { const b = stage.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; gustTo = 1; });
      stage.addEventListener("pointerleave", () => { gustTo = 0; });
    }
  })();

  /* one small animated drawing per project, showing the idea behind it */
  (() => {
    const h = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
    const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const mod = (a, b) => ((a % b) + b) % b;
    let g, W, H, C;
    const slab = (x, y, w, hh, col, a = 1) => { const k = hh * .21; g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w + k, y); g.lineTo(x + w, y + hh); g.lineTo(x, y + hh); g.fill(); g.globalAlpha = 1; };
    const box = (x, y, w, hh, col, lw = 2) => { const k = hh * .21; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w + k, y); g.lineTo(x + w, y + hh); g.lineTo(x, y + hh); g.closePath(); g.stroke(); };
    const line = (x1, y1, x2, y2, col, lw = 2, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.globalAlpha = 1; };
    const dot = (x, y, r, col, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
    const streak = (x, y, l, col, r = 4) => { const q = g.createLinearGradient(x - l, 0, x, 0); q.addColorStop(0, col + "00"); q.addColorStop(1, col); g.strokeStyle = q; g.lineWidth = r; g.beginPath(); g.moveTo(x - l, y); g.lineTo(x, y); g.stroke(); dot(x, y, r, col); };
    const S = {
      /* messages pass four checks; the odd bad one is stopped */
      harborline(t) {
        const gates = [.24, .42, .60, .78].map(x => x * W), sp = W / 7;
        for (let i = -1; i < 9; i++) {
          const n = i - Math.floor(t * 95 / sp), x = mod(t * 95, sp) + i * sp, bad = mod(n, 4) === 1, y = H * (.5 + .17 * Math.sin(n * 2.4)), stop = gates[mod(n, 3)] - 12;
          if (bad && x > stop) { const k = (x - stop) / sp; if (k < 1.1) { dot(stop, y, 6, C.bad, 1 - k * .8); g.globalAlpha = 1 - k * .9; line(stop - 9 - k * 14, y - 9 - k * 14, stop - 3 - k * 8, y - 3 - k * 8, C.bad); line(stop - 9 - k * 14, y + 9 + k * 14, stop - 3 - k * 8, y + 3 + k * 8, C.bad); g.globalAlpha = 1; } }
          else streak(x, y, 64, bad ? C.bad : C.accent, 5);
        }
        gates.forEach((x, i) => slab(x - 14, H * .16, 9, H * .68, i === 3 ? C.sky : C.fg));
      },
      /* a refund waits at the gate until a person approves it */
      dispute(t) {
        const p = mod(t, 5) / 5, gx = W * .56, open = ease((p - .52) * 9) * (1 - ease((p - .88) * 9)), x = p < .56 ? W * .06 + ease(p / .3) * (gx - W * .06 - 46) : gx - 46 + ease((p - .56) / .3) * W * .36;
        line(W * .05, H * .66, W * .95, H * .66, C.line, 2);
        slab(gx, H * .14 - open * H * .3, 11, H * .52, C.fg); slab(gx + W * .335, H * .30, 62, H * .36, C.sky, .35 + .65 * ease((p - .8) * 8));
        slab(x - 28, H * .66 - 34, 50, 30, C.accent); g.globalAlpha = 1;
        const w = p > .28 && p < .56, cy = H * .30, cx = gx + W * .13; dot(cx, cy, 17, C.fg); slab(cx - 24, cy + 23, 46, 24, C.fg);
        if (p > .46) { const k = ease((p - .46) * 10); g.strokeStyle = C.good; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 36, cy + 4); g.lineTo(cx + 36 + 9 * k, cy + 4 + 10 * k); g.lineTo(cx + 36 + 9 * k + 20 * k, cy + 14 * k + 4 - 26 * k); g.stroke(); }
        else if (w) for (let i = 0; i < 3; i++) dot(cx + 38 + i * 12, cy, 3.4, C.faint, mod(t * 2.4 - i * .3, 1.2) < .6 ? 1 : .25);
      },
      /* four screens drift apart, then agree */
      matinee(t) {
        const p = mod(t / 8, 1), apart = p < .45 ? ease(p / .4) : 1 - ease((p - .45) / .22), base = mod(t / 8 * 1.15, 1), w = W * .36, hh = H * .3, good = apart < .06;
        for (let i = 0; i < 4; i++) {
          const x = W * (i % 2 ? .54 : .1), y = H * (i > 1 ? .5 : .1), at = mod(base + [.0, .13, -.11, .07][i] * apart, 1), sx = x + w * (.1 + at * .8), sy = y + hh * (.62 - Math.sin(at * Math.PI) * .38);
          g.strokeStyle = C.fg; g.lineWidth = 3; g.strokeRect(x, y, w, hh);
          for (let k = 9; k > 0; k--) { const a = at - k * .018; if (a > 0) dot(x + w * (.1 + a * .8), y + hh * (.62 - Math.sin(a * Math.PI) * .38), 4.5 - k * .4, C.sky, 1 - k / 10); }
          dot(sx, sy, 6.5, good ? C.good : C.accent); line(x, y + hh * .84, x + w, y + hh * .84, C.line, 4); line(x, y + hh * .84, x + w * at, y + hh * .84, good ? C.good : C.accent, 4);
        }
      },
      /* a climber clips in after every step, falls once, and carries on from the last anchor */
      belay(t) {
        const p = mod(t / 9, 1), X = i => W * (.1 + i * .2), Y = i => H * (.84 - i * .17), n = 4;
        const u = p < .27 ? p / .27 * 2.6 : p < .33 ? 2.6 - ease((p - .27) / .06) * .6 : p < .45 ? 2 : p < .72 ? 2 + (p - .45) / .27 * 2 : 4;
        const top = Math.min(n, Math.floor(u + .001)), k = u - top, falling = p > .27 && p < .45, who = p < .45 ? C.bad : C.accent;
        const cx = X(top) + (top < n ? (X(top + 1) - X(top)) * k : 0), cy = Y(top) + (top < n ? (Y(top + 1) - Y(top)) * k : 0) - 16 + (falling ? Math.sin((p - .33) * 90) * 7 * (1 - ease((p - .33) / .1)) : 0);
        for (let i = 0; i <= n; i++) { line(X(i) - W * .075, Y(i), X(i) + W * .075, Y(i), C.line, 6); if (i < n) line(X(i) + W * .075, Y(i), X(i + 1) - W * .075, Y(i + 1), C.line, 2); }
        g.strokeStyle = C.fg; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), Y(0)); for (let i = 1; i <= top; i++) g.lineTo(X(i), Y(i)); g.lineTo(cx, cy + 6); g.stroke();
        for (let i = 0; i <= n; i++) { dot(X(i), Y(i), 9, i <= top ? C.good : C.line); dot(X(i), Y(i), 3.5, C.surface); }
        const fade = p > .36 && p < .45 ? 1 - ease((p - .36) / .06) : p > .94 ? 1 - ease((p - .94) / .05) : 1;
        dot(cx, cy - 6, 13, p < .27 ? C.accent : who, fade); dot(cx, cy - 6, 5, C.surface, fade);
      },
      /* calls are plugged into whichever server will answer soonest */
      switchboard(t) {
        const n = 4, ys = i => H * (.16 + i * .225), x0 = W * .16, x1 = W * .72, cols = [C.accent, C.fg, C.sky, C.bad];
        for (let i = 0; i < n; i++) { box(x1, ys(i) - 15, W * .2, 30, C.line, 2); dot(x1 - 16, ys(i), 9, C.fg); dot(x1 - 16, ys(i), 4, C.surface); dot(x0, ys(i), 9, C.fg); dot(x0, ys(i), 4, C.surface); }
        for (let i = 0; i < n; i++) { const q = t / 3.6 + i * .27, e = Math.floor(q), p = q - e, to = Math.floor(h(e * 5 + i * 13) * n), k = ease(p * 5) * (1 - ease((p - .82) * 7)), sag = H * (.13 + .03 * Math.sin(t * 3 + i)); if (k <= 0) continue; const ex = x0 + (x1 - 16 - x0) * k, ey = ys(i) + (ys(to) - ys(i)) * k; g.globalAlpha = 1; g.strokeStyle = cols[i]; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, ys(i)); g.bezierCurveTo(x0 + (ex - x0) * .3, ys(i) + sag, x0 + (ex - x0) * .7, ey + sag, ex, ey); g.stroke(); g.lineCap = "butt"; slab(x1 + 4, ys(to) - 9, W * .18 * (1 - ease((p - .2) * 1.7)) * (p > .15 ? 1 : 0), 18, cols[i], .9); }
      },
      /* payment tickets cross a red beam; the bad ones get stamped */
      tripwire(t) {
        const sp = W / 6, bx = W * .58, w = sp * .66, hh = H * .5; line(0, H * .16, W, H * .16, C.fg, 5);
        for (let i = -1; i < 7; i++) { const n = i - Math.floor(t * 62 / sp), x = mod(t * 62, sp) + i * sp, bad = mod(n, 3) === 1, k = ease((x + w / 2 - bx) / 26), a = Math.sin(t * 2.2 + n) * .05 + (bad ? Math.sin((x - bx) / 13) * Math.exp(-Math.max(0, x - bx) / 90) * .16 * k : 0); g.save(); g.translate(x + w / 2, H * .16); g.rotate(a); g.fillStyle = bad && k > .5 ? C.bad : C.accent; g.fillRect(-w / 2, 4, w, hh); g.fillStyle = C.surface; g.fillRect(-w * .36, hh * .24, w * .5, 6); g.fillRect(-w * .36, hh * .42, w * .7, 11); if (bad && k > .1) { g.strokeStyle = C.surface; g.lineWidth = 5; g.beginPath(); g.moveTo(-15, hh * .66); g.lineTo(15, hh * .66 + 26); g.moveTo(15, hh * .66); g.lineTo(-15, hh * .66 + 26); g.stroke(); } g.restore(); }
        line(bx, 0, bx, H, C.bad, 3);
      },
      /* a small box learns and climbs past the big one */
      teller(t) {
        const p = ease(mod(t, 6) / 4), y = v => H * (.88 - .74 * v), x = k => W * (.08 + .7 * k); line(W * .06, y(0), W * .94, y(0), C.line, 2); line(W * .06, y(.65), W * .94, y(.65), C.faint, 2, .5); slab(W * .82, y(.65) - 74, 74, 74, C.fg);
        g.strokeStyle = C.accent; g.lineWidth = 5; g.beginPath(); const f = k => .49 + .47 * (1 - Math.exp(-4.2 * k)) / (1 - Math.exp(-4.2)); for (let i = 0; i <= 60 * p; i++) { const k = i / 60; g.lineTo(x(k), y(f(k))); } g.stroke(); slab(x(p) - 17, y(f(p)) - 34, 34, 34, C.accent);
      },
      /* attacks hit the wall; about 4 in 100 get through */
      redteam(t) {
        const wx = W * .60;
        for (let i = 0; i < 50; i++) {
          const d = 1.5 + h(i) * 1.5, q = t / d + h(i + 90), n = Math.floor(q), p = q - n, y0 = H * (.1 + .8 * h(i * 3 + n)), thru = i < 2, hit = wx - 10;
          if (thru) streak(-20 + p * (W + 60), y0, 46, C.bad, 3.4);
          else if (p < .62) streak(-20 + p / .62 * (hit + 20), y0, 40, C.bad, 2.6);
          else { const k = (p - .62) / .38; dot(hit - k * 110, y0 + (h(i + n) - .5) * 130 * k, 2.8, C.bad, 1 - k); }
        }
        slab(wx - 6, H * .05, 17, H * .9, C.fg); slab(wx + 22, H * .05, 6, H * .9, C.sky);
      },
      /* easy questions go to the small model, hard ones to the large, repeats come straight back */
      gateway(t) {
        const rx = W * .36, sx = W * .80, ys = H * .24, yl = H * .70;
        line(0, H / 2, rx, H / 2, C.line); line(rx, H / 2, W * .52, ys, C.line); line(W * .52, ys, sx, ys, C.line); line(rx, H / 2, W * .52, yl, C.line); line(W * .52, yl, sx, yl, C.line);
        for (let i = 0; i < 9; i++) {
          const q = t / 3.4 + i / 9, n = Math.floor(q) * 9 + i, p = q - Math.floor(q), kind = [0, 0, 1, 2, 0, 2, 0, 1, 2][i], x = p * sx * 1.02;
          if (kind === 2 && x > rx) { const k = (x - rx) / (sx - rx); if (k < .6) dot(rx - k * W * .5, H / 2 + Math.sin(k * 5.2) * H * .34, 5, C.good, 1 - k * 1.3); continue; }
          const m = Math.max(0, Math.min(1, (x - rx) / (W * .16))), y = H / 2 + ((kind ? yl : ys) - H / 2) * m; streak(Math.min(x, sx), y, m > 0 && m < 1 ? 6 : 42, kind ? C.fg : C.accent, kind ? 6.5 : 4.5);
        }
        slab(rx - 14, H * .33, 26, H * .34, C.sky); slab(sx, ys - 17, 42, 34, C.accent); slab(sx - 4, yl - 34, 92, 68, C.fg);
      },
      /* 28 test cases, 25 pass: 89% */
      evalforge(t) {
        const n = 28, cols = W > 520 ? 14 : 7, rows = n / cols, s = Math.min((W * .86) / cols, (H * .72) / rows), sz = s * .66, x0 = (W - cols * s) / 2 + s * .12, y0 = (H - rows * s) / 2 + s * .17, p = mod(t, 6.5) * 7;
        for (let i = 0; i < n; i++) { const x = x0 + (i % cols) * s, y = y0 + Math.floor(i / cols) * s, k = ease(p - i), bad = i === 8 || i === 17 || i === 23; box(x, y, sz, sz, C.line); if (k > 0) slab(x + sz * (1 - k) * .5, y + sz * (1 - k) * .5, sz * k, sz * k, bad ? C.bad : C.accent); if (p > i && p < i + 1) box(x - 5, y - 5, sz + 10, sz + 10, C.fg, 2.5); }
      },
      /* a scan passes over a message and covers the private parts */
      aegis(t) {
        const p = mod(t, 5) / 5, sx = ease(p / .62) * W * 1.04, rows = 5, rh = H * .155;
        for (let r = 0; r < rows; r++) { let x = W * .08, i = 0; const y = H * .13 + r * rh; while (x < W * .88) { const w = 26 + h(r * 17 + i) * 74, priv = h(r * 31 + i * 7) > .80; if (x + w > W * .93) break; const done = sx > x + w; slab(x, y, w, 12, priv ? C.bad : C.faint, priv ? 1 : .38); if (priv && done) slab(x - 5, y - 6, w + 10, 24, C.fg); x += w + 14; i++; } }
        if (p < .64) { const q = g.createLinearGradient(sx - 90, 0, sx, 0); q.addColorStop(0, C.sky + "00"); q.addColorStop(1, C.sky); g.globalAlpha = .45; g.fillStyle = q; g.fillRect(sx - 90, 0, 90, H); g.globalAlpha = 1; line(sx, 0, sx, H, C.accent, 3); }
      },
      /* six colored posters turning over */
      visualized(t) {
        const cols = ["#ff5c38", "#2b50ff", "#ffc820", "#1fc98f", "#b9a2ff", "#ff93c4"], n = 6, w = W * .79 / n, hh = H * .62, y = H * .13;
        for (let i = 0; i < n; i++) { const q = t * .5 - i * .13, a = Math.floor(q), p = ease((q - a) * 2.6), k = Math.abs(Math.cos(p * Math.PI)), c = cols[mod(i + a + (p > .5 ? 1 : 0), n)], x = W * .06 + i * (w + W * .012), sw = w * k; slab(x + (w - sw) / 2, y, sw, hh, c); if (k > .55) { const kind = mod(i + a + (p > .5 ? 1 : 0), 3), cx = x + w / 2 + hh * .1, cy = y + hh / 2, ink = "#15120f"; if (kind === 0) for (let j = 0; j < 4; j++) slab(cx - w * .26, y + hh * (.2 + j * .16), w * [.5, .36, .22, .12][j], hh * .1, ink); else if (kind === 1) dot(cx, cy, Math.min(w, hh) * .24, ink); else for (let j = 0; j < 5; j++) slab(cx - w * .26 + j * w * .1, y + hh * (.7 - j * .12), w * .085, hh * .1, ink); } }
      },
      /* same tasks without and with the skill: 0 of 6, then 6 of 6 */
      skillbench(t) {
        const p = mod(t, 5.5) * 2.2, s = Math.min(W * .125, 86), x0 = (W - s * 6) / 2, sz = Math.min(s * .66, H * .27);
        for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = x0 + i * s, y = H * (r ? .56 : .15), k = ease(p - i - r * .4); box(x, y, sz, sz, C.line); if (k <= 0) continue; if (r) { slab(x, y, sz, sz, C.accent, k); g.strokeStyle = C.surface; g.lineWidth = 4; g.beginPath(); g.moveTo(x + sz * .34, y + sz * .52); g.lineTo(x + sz * .53, y + sz * .72); g.lineTo(x + sz * .86, y + sz * .3); g.globalAlpha = k; g.stroke(); g.globalAlpha = 1; } else { const m = sz * .28; line(x + m + sz * .1, y + m, x + sz - m + sz * .1, y + sz - m, C.bad, 3.5, k); line(x + sz - m + sz * .1, y + m, x + m + sz * .1, y + sz - m, C.bad, 3.5, k); } }
      },
      /* a question lands among the papers and pulls in the five nearest */
      papermind(t) {
        const n = Math.floor(t / 3.2), p = mod(t, 3.2) / 3.2, qx = W * (.22 + .56 * h(n + 5)), qy = H * (.28 + .44 * h(n + 50)), pts = [];
        for (let i = 0; i < 64; i++) { const x = W * (.04 + .92 * h(i * 2.3)), y = H * (.08 + .84 * h(i * 5.1 + 3)); pts.push([Math.hypot(x - qx, y - qy), x, y]); }
        pts.sort((a, b) => a[0] - b[0]); pts.forEach(([, x, y], i) => { const k = i < 5 ? ease((p - .16 - i * .06) * 7) : 0; if (k) line(qx, qy, qx + (x - qx) * k, qy + (y - qy) * k, C.accent, 2); slab(x - 6 - k * 3, y - 8 - k * 4, 12 + k * 6, 16 + k * 8, k > .9 ? C.accent : C.faint, k > .9 ? 1 : .42); });
        dot(qx, qy, 9, C.fg); g.strokeStyle = C.fg; g.lineWidth = 2; g.globalAlpha = 1 - ease(p * 2); g.beginPath(); g.arc(qx, qy, 9 + ease(p * 2) * 70, 0, 7); g.stroke(); g.globalAlpha = 1;
      },
      /* cars stream past; one stops, and only then does the expensive check look */
      sentryeye(t) {
        const p = mod(t, 6) / 6, lanes = [.17, .41, .65];
        for (let i = 0; i < 4; i++) line(0, H * (.10 + i * .24), W, H * (.10 + i * .24), C.line, i % 3 ? 1.5 : 3);
        lanes.forEach((ly, r) => { for (let i = 0; i < 6; i++) { const sp = W / 4.2, x = mod(t * (105 + r * 28) + i * sp + r * 60, sp * 6) - 70; if (r === 1) continue; slab(x, H * ly, 48, H * .10, i % 3 ? C.faint : C.accent, i % 3 ? .55 : 1); } });
        const cx = W * .56, x = p < .3 ? -60 + ease(p / .3 * .5) * 2 * (cx + 60) : p < .86 ? cx : cx + ease((p - .86) * 5) * W * .7, k = ease((p - .36) * 8) * (1 - ease((p - .84) * 14));
        slab(x, H * .41, 48, H * .10, k > .1 ? C.bad : C.fg);
        if (k > 0) { const q = 26 - k * 12, a = x - q, b = H * .41 - q, w = 58 + q * 2, hh = H * .10 + q * 2, m = 14; g.globalAlpha = k; g.strokeStyle = C.bad; g.lineWidth = 3; g.beginPath(); for (const [u, v, dx, dy] of [[a, b, 1, 1], [a + w, b, -1, 1], [a, b + hh, 1, -1], [a + w, b + hh, -1, -1]]) { g.moveTo(u + dx * m, v); g.lineTo(u, v); g.lineTo(u, v + dy * m); } g.stroke(); g.globalAlpha = 1; }
      },
      /* clicks stream in and the products re-rank */
      recsys(t) {
        const n = 7, q = t / 2.6, a = Math.floor(q), k = ease((q - a - .35) * 2.2), rank = e => { const s = Array.from({ length: n }, (_, i) => [h(i * 7 + e * 3.3), i]).sort((u, v) => v[0] - u[0]); const r = []; s.forEach(([v, i], j) => r[i] = [j, v]); return r; }, A = rank(a), B = rank(a + 1), rh = H * .84 / n, x0 = W * .34;
        for (let i = 0; i < 16; i++) { const p = mod(t * (.45 + h(i) * .4) + h(i + 9), 1); dot(p * W * .29, H * (.12 + .76 * h(i * 3)) * (1 - p) + H * .5 * p, 3.6, C.accent, 1 - p * .5); }
        line(W * .30, H * .08, W * .30, H * .92, C.sky, 4);
        for (let i = 0; i < n; i++) { const y = H * .08 + (A[i][0] + (B[i][0] - A[i][0]) * k) * rh, w = (.18 + .82 * (A[i][1] + (B[i][1] - A[i][1]) * k)) * W * .56, top = (k > .5 ? B : A)[i][0] === 0; slab(x0, y + rh * .17, w, rh * .62, top ? C.accent : C.fg, top ? 1 : .22 + .06 * i); }
      },
      /* three reviewers read the same code at once and flag different lines */
      codeagent(t) {
        const n = 9, rh = H * .86 / n, cols = [C.accent, C.fg, C.bad], p = mod(t, 5) / 4 * n, mine = [2, 5, 7];
        for (let i = 0; i < n; i++) { const y = H * .07 + i * rh, ind = [0, 1, 1, 2, 2, 1, 1, 2, 0][i], x = W * .16 + ind * 26, w = W * (.2 + .36 * h(i + 3)), f = mine.indexOf(i), k = f >= 0 ? ease(p - i - f * .5) : 0; slab(x, y + rh * .32, w, rh * .34, k > 0 ? cols[f] : C.faint, k > 0 ? .35 + .65 * k : .38); if (k > 0) slab(W * .80, y + rh * .16, W * .09 * k, rh * .68, cols[f]); }
        for (let r = 0; r < 3; r++) { const y = H * .07 + Math.max(0, Math.min(n - .4, p - r * .5)) * rh; slab(W * .05 + r * 15, y, 8, rh * .9, cols[r]); }
      },
    };
    const cs = panels.map(p => $("canvas", p)); let raf = 0, vis = false, t0 = performance.now();
    function paint(now) {
      const i = panels.findIndex(p => p.classList.contains("show")), c = cs[i], w = c.clientWidth, hh = c.clientHeight, s = Math.min(devicePixelRatio || 1, 2); if (!w || !hh) return;
      if (c.width !== Math.round(w * s) || c.height !== Math.round(hh * s)) { c.width = Math.round(w * s); c.height = Math.round(hh * s); }
      const v = getComputedStyle(root), q = n => v.getPropertyValue(n).trim(); C = { fg: q("--fg"), accent: q("--accent"), sky: q("--sky"), faint: q("--faint"), line: q("--rule"), bad: q("--bad"), good: q("--good"), surface: q("--surface") };
      g = c.getContext("2d"); g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, w, hh); W = w; H = hh; S[panels[i].id.slice(2)](reduce ? 3.4 : (now - t0) / 1000);
    }
    const loop = now => { raf = 0; paint(now); go2(); };
    const go2 = () => { if (vis && !reduce && !document.hidden && !raf) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { paint(performance.now()); go2(); } else { cancelAnimationFrame(raf); raf = 0; } }).observe($(".panels"));
    document.addEventListener("visibilitychange", go2);
    const again = () => { t0 = performance.now(); paint(t0); };
    new MutationObserver(again).observe($(".panels"), { subtree: true, attributes: true, attributeFilter: ["class"] });
    new MutationObserver(() => paint(performance.now())).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    new ResizeObserver(() => paint(performance.now())).observe($(".panels"));
  })();

  const navLinks = $$(".nav a");
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => spy.observe(s));

  /* charts: drawn from data on one linear scale per chart */
  const tip = $("#tip");
  function hover(el, html) {
    el.addEventListener("mousemove", e => {
      tip.innerHTML = html; tip.classList.add("show");
      tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 12) + "px"; tip.style.top = (e.clientY + 16) + "px";
    });
    el.addEventListener("mouseleave", () => tip.classList.remove("show"));
  }
  function bars(id, data, max, fmt) {
    const box = $(id);
    data.forEach(d => {
      const row = document.createElement("div");
      row.className = "bar" + (d.best ? " best" : "");
      row.innerHTML = `<span class="lab">${d.label}</span><span class="track"><span class="fill" style="--w:${(d.value / max) * 100}%"></span></span><span class="v">${fmt(d.value)}</span>`;
      box.appendChild(row);
      hover(row, `${d.label}: <b>${fmt(d.value)}</b>${d.note ? "<br>" + d.note : ""}`);
    });
  }
  bars("#mrr", [
    { label: "keyword only", value: .728, note: "Postgres full-text search alone" },
    { label: "equal weight", value: .826, note: "RRF with both lists weighted equally" },
    { label: "semantic only", value: .838, note: "pgvector alone" },
    { label: "hybrid w=0.5", value: .841, best: true, note: "Selected configuration" },
  ], 1, v => v.toFixed(3));
  bars("#lat", [
    { label: "p50", value: 2, note: "Half of requests are faster" },
    { label: "p95", value: 12, best: true, note: "The target the service is tuned for" },
    { label: "p99", value: 18, note: "The slowest 1% of requests" },
  ], 20, v => v + " ms");

  const skills = [
    { s: "repro-before-fix", a: 0, b: 6, ok: true, note: "Without the skill the model fixed both bugs but never wrote a test. With it, every answer wrote a test that fails on the bug." },
    { s: "release-polish", a: 1, b: 5, ok: true, note: "The release-readiness checklist went from 28% to 100%." },
    { s: "mcp-server-hardening", a: 2, b: 4, ok: false, note: "The server review went from 0/3 to 3/3, but the container review score fell, so the rule does not count it." },
    { s: "retrieval-eval", a: 0, b: 0, ok: false, note: "The mean check score rose from 37% to 63%, with no full passes either way." },
  ];
  const dumb = $("#dumb");
  skills.forEach(k => {
    const r = document.createElement("div");
    r.className = "drow";
    r.innerHTML = `<span class="lab">${k.s}</span><span class="track" style="--a:${(k.a / 6) * 100}%;--b:${(k.b / 6) * 100}%"><span class="link"></span><span class="pt before"></span><span class="pt after"></span></span><span class="v">${k.a}/6 to ${k.b}/6</span><span class="verdict ${k.ok ? "yes" : ""}">${k.ok ? "Helps" : "No measured benefit"}</span>`;
    dumb.appendChild(r);
    hover(r, `<b>${k.s}</b>: ${k.a}/6 to ${k.b}/6<br>${k.note}`);
  });

  const lb = $("#lb");
  $$("[data-lb]").forEach(b => b.addEventListener("click", () => {
    $("#lb-img").src = b.dataset.lb; $("#lb-img").alt = b.dataset.cap; $("#lb-cap").textContent = b.dataset.cap;
    lb.showModal();
  }));
  $("#lb-close").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });

  /* menu: quick navigation (phone menu button, or Ctrl/Cmd K on desktop) */
  const go = h => () => { if (h.startsWith("#p-")) return openProject(h.slice(1)); const el = $(h); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
  const open = u => () => { const a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; a.click(); };
  const items = [
    ["How It Fits Together", "Section", go("#system")],
    ["Selected Work", "Section", go("#work")],
    ["Results", "Section", go("#results")],
    ["Experience", "Section", go("#experience")],
    ["Publications & Education", "Section", go("#research")],
    ["Skills", "Section", go("#skills")],
    ["Contact", "Section", go("#contact")],
    ["skillbench", "Project", go("#p-skillbench")],
    ["Aegis AI", "Project", go("#p-aegis")],
    ["AI, Visualized", "Project", go("#p-visualized")],
    ["Harborline Assist", "Project", go("#p-harborline")],
    ["Dispute Agent", "Project", go("#p-dispute")],
    ["Matinee", "Project", go("#p-matinee")],
    ["Belay", "Project", go("#p-belay")],
    ["Switchboard", "Project", go("#p-switchboard")],
    ["Tripwire", "Project", go("#p-tripwire")],
    ["Little Teller", "Project", go("#p-teller")],
    ["Red Team Lab", "Project", go("#p-redteam")],
    ["EvalForge", "Project", go("#p-evalforge")],
    ["LLM Gateway", "Project", go("#p-gateway")],
    ["PaperMind", "Project", go("#p-papermind")],
    ["SentryEye", "Project", go("#p-sentryeye")],
    ["E-Commerce RecSys", "Project", go("#p-recsys")],
    ["CodeAgent", "Project", go("#p-codeagent")],
    ["Copy email address", "Action", copyEmail],
    ["Switch light or dark", "Action", toggleTheme],
    ["GitHub profile", "Link", open("https://github.com/Enoch-Nemili")],
    ["LinkedIn profile", "Link", open("https://www.linkedin.com/in/enoch-nemili/")],
  ];
  const cmd = $("#cmd"), q = $("#cmd-q"), list = $("#cmd-list");
  let shown = [], sel = 0;
  function render() {
    const t = q.value.trim().toLowerCase();
    shown = items.filter(([n, k]) => !t || (n + " " + k).toLowerCase().includes(t));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length
      ? shown.map(([n, k], i) => `<li role="option" data-i="${i}" class="${i === sel ? "sel" : ""}" aria-selected="${i === sel}">${n}<span>${k}</span></li>`).join("")
      : `<li style="cursor:default;color:var(--faint)">No matches. Try "project" or "email".</li>`;
  }
  function run(i) { const it = shown[i]; if (!it) return; cmd.close(); it[2](); }
  function openCmd() { q.value = ""; sel = 0; render(); cmd.showModal(); if (matchMedia("(pointer: fine)").matches) q.focus(); }
  $("#open-cmd").addEventListener("click", openCmd);
  q.addEventListener("input", () => { sel = 0; render(); });
  q.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if (e.key === "Enter") { e.preventDefault(); run(sel); }
  });
  list.addEventListener("click", e => { const li = e.target.closest("li[data-i]"); if (li) run(+li.dataset.i); });
  cmd.addEventListener("click", e => { if (e.target === cmd) cmd.close(); });
  addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmd.open ? cmd.close() : openCmd(); }
  });
})();
