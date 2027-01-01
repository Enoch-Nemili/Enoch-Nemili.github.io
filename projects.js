/* One project switcher for every site at enoch-nemili.github.io.
   Add it with <script src="https://enoch-nemili.github.io/projects.js" defer></script>.
   Open it with the button or the P key. Lives in a shadow root, so it can't clash with a page's own styles. */
(() => {
  if (window.__projects) return; window.__projects = true;
  const HOME = "https://enoch-nemili.github.io/";
  const P = [
    ["harborline-assist", "Harborline Assist", "Send a message through six gates", "#ffc91f"], ["dispute-agent", "Dispute Agent", "Try to open the bank vault", "#a8e6c1"],
    ["matinee", "Matinee", "Try to keep four screens together", "#ff9c86"],
    ["belay", "Belay", "Cut the power to an online shop", "#ffd60a"],
    ["switchboard", "Switchboard", "Run a telephone exchange for AI", "#e0ad4f"],
    ["tripwire", "Tripwire", "Try to rob a customer", "#cdbef7"], ["little-teller", "Little Teller", "Mark a small AI's homework", "#ffe27a"],
    ["redteam-lab", "Red Team Lab", "Watch 207 attacks hit a wall", "#ff7a1a"], ["llm-gateway", "LLM Gateway", "Break an AI model and see what happens", "#22d3ee"],
    ["evalforge", "EvalForge", "Drop 400 balls to test for luck", "#f0bd4f"], ["aegis-ai", "Aegis AI", "Throw messages at the shield", "#e8834c"],
    ["skillbench", "SkillBench", "Turn over four holographic cards", "#a68bff"], ["papermind", "PaperMind", "Search a drawer of research papers", "#d9a066"],
    ["codeagent-ai", "CodeAgent", "Three pens mark up your code", "#7ea2ff"], ["sentryeye", "SentryEye", "Stop a car and see who notices", "#ffd34d"],
    ["ecommerce-recsys", "E-Commerce RecSys", "Tap what you like and the shop re-sorts", "#8f8fff"], ["ai-visualized", "AI, Visualized", "Six posters running real models", "#fb923c"],
  ];
  const here = location.pathname.split("/").filter(Boolean)[0] || "", at = P.findIndex(p => p[0] === here), host = document.createElement("div"), root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
:host{all:initial}*{box-sizing:border-box}.f{font-family:"Barlow","Inter",system-ui,-apple-system,"Segoe UI",sans-serif}
.bar{position:fixed;inset:0 auto auto 0;height:3px;width:100%;transform-origin:0 0;transform:scaleX(0);background:${P[at]?.[3] || "#38bdf8"};z-index:2147483000;pointer-events:none}
.open{position:fixed;left:18px;bottom:18px;z-index:2147483000;display:flex;align-items:center;gap:10px;background:#0f141b;color:#f3f6f9;border:1px solid #3a4655;padding:11px 16px;font-size:15px;font-weight:600;line-height:1;cursor:pointer;transition:transform .18s}
.open:hover{transform:translateY(-2px)}.open i{width:9px;height:9px;transform:rotate(45deg);background:${P[at]?.[3] || "#38bdf8"}}
button:focus-visible,a:focus-visible{outline:3px solid #7dd3fc;outline-offset:2px}
dialog{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#0b0f15;color:#f3f6f9;overflow:auto}dialog::backdrop{background:#0b0f15}
dialog[open]{animation:in .22s ease-out}@keyframes in{from{opacity:0;transform:translateY(14px)}}
.w{max-width:1180px;margin:0 auto;padding:34px 28px 60px}.top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:26px}.top h2{font-size:clamp(26px,4vw,40px);line-height:1.05;margin:0;font-weight:700}
.x{background:none;border:1px solid #3a4655;color:#f3f6f9;font-size:15px;font-weight:600;padding:10px 16px;cursor:pointer}.x:hover{border-color:#f3f6f9}
.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.g a{position:relative;display:block;color:inherit;text-decoration:none;background:#131a23;padding:22px 22px 24px;min-height:122px;overflow:hidden}
.g a::before{content:"";position:absolute;inset:0;background:var(--c);transform:translateX(-101%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}.g a>*{position:relative}.g b{display:block;font-size:21px;line-height:1.15;margin-bottom:8px;color:var(--c)}.g span{font-size:15.5px;line-height:1.4;color:#b9c4d0}
.g a:hover::before,.g a:focus-visible::before{transform:none}.g a:hover b,.g a:hover span,.g a:focus-visible b,.g a:focus-visible span{color:#0b0f15}.g a[aria-current]{box-shadow:inset 0 0 0 1px var(--c)}.g a[aria-current] b::after{content:" (you are here)";font-size:14px;font-weight:500}
.n{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;margin-top:24px;font-size:16px}.n a{color:#dbe7f3;text-underline-offset:4px}
@media (max-width:900px){.g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:560px){.w{padding:22px 16px 40px}.g{grid-template-columns:minmax(0,1fr);gap:8px}.g a{min-height:0;padding:15px 16px}.g b{font-size:18px;margin-bottom:4px}.g span{font-size:14.5px}.open{left:12px;bottom:12px;padding:10px 14px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}@media print{.bar,.open{display:none}}
</style><div class="bar"></div><button class="open f" type="button" aria-haspopup="dialog"><i></i>All projects</button>
<dialog class="f" aria-label="All projects"><div class="w"><div class="top"><h2>Pick a project and play with it</h2><button class="x f" type="button">Close</button></div><nav class="g">${P.map(([r, n, d, c]) => `<a href="${HOME}${r}/" style="--c:${c}"${r === here ? ' aria-current="page"' : ""}><b>${n}</b><span>${d}</span></a>`).join("")}</nav>
<div class="n"><a href="${HOME}">Back to my portfolio</a>${at < 0 ? "" : `<a href="${HOME}${P[(at + 1) % P.length][0]}/">Next: ${P[(at + 1) % P.length][1]}</a>`}</div></div></dialog>`;
  document.body.append(host);
  const $ = s => root.querySelector(s), dlg = $("dialog"), links = [...root.querySelectorAll(".g a")];
  const open = () => { dlg.showModal(); document.documentElement.style.overflow = "hidden"; links[at < 0 ? 0 : (at + 1) % P.length].focus({ preventScroll: true }); };
  $(".open").onclick = open; $(".x").onclick = () => dlg.close(); dlg.onclose = () => { document.documentElement.style.overflow = ""; };
  dlg.onkeydown = e => { const i = links.indexOf(root.activeElement), cols = getComputedStyle($(".g")).gridTemplateColumns.split(" ").length, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]; if (d && i >= 0 && links[i + d]) { e.preventDefault(); links[i + d].focus(); } };
  addEventListener("keydown", e => { const t = e.composedPath()[0]; if (e.key.toLowerCase() === "p" && !e.metaKey && !e.ctrlKey && !e.altKey && !dlg.open && !document.querySelector("dialog[open]") && !t.closest?.("input,textarea,select,[contenteditable]")) { e.preventDefault(); open(); } });
  const bar = $(".bar"); let q = 0; const paint = () => { q = 0; const h = document.documentElement, m = h.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(scrollY / m, 1) : 0})`; }; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(paint); }, { passive: true }); paint();
})();
