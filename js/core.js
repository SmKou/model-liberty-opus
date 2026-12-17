"use strict";
const SEASONS = ["High Water", "Harvest", "The Wind", "Low Water", "The Cold"];
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in props) {
    const v = props[k];
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e[k] = v;
    else if (k === "html") e.innerHTML = v;
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== "") e.append(k);
  return e;
};
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const plur = (n, w, p) => `${n} ${n === 1 ? w : (p || w + "s")}`;

/* Saved state. `world` carries what one person did into the other people's years. */
const KEY = "five-turns-v1";
const fresh = () => ({ world: {}, lives: {}, cup: null, wins: 0 });
const G = {
  s: fresh(),
  load() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.lives) G.s = Object.assign(fresh(), j); } catch (e) { /* private mode: play without saving */ } },
  save() { try { localStorage.setItem(KEY, JSON.stringify(G.s)); } catch (e) { /* same */ } },
  reset() { G.s = fresh(); G.save(); }
};
const Lives = {};
const KIND = { found: "Found in the ground", likely: "A reasoned guess", invented: "We made this up" };

const UI = {
  app: $("#app"), life: null, fxq: [],
  season(n) { document.body.dataset.season = n; $('meta[name="theme-color"]').content = PAL[n].bg; },
  frame(L, season, scene) {
    UI.life = L; UI.season(season);
    if (!$(".play")) {
      UI.app.replaceChildren(
        el("header", { class: "bar" }, el("button", { class: "link", onclick: () => Main.hub() }, "Leave this year"),
          el("div", { class: "strip" }, el("span"), el("canvas", { "aria-hidden": "true" }))),
        el("canvas", { id: "frieze", "aria-hidden": "true" }),
        el("main", { class: "play" }, el("section", { class: "story" }), el("aside", { class: "side", "aria-label": "How you are doing" })));
      const cv = $("#frieze"); cv._s = [scene, season];
      Art.loop(cv, (c, w, h, t) => Art.scene(c, w, h, t, ...cv._s));
    }
    const f = $("#frieze"); f._s = [scene, season]; if (CALM) f._redraw();
    $(".strip span").textContent = SEASONS[season]; Art.strip($(".strip canvas"), season); UI.stats();
  },
  look(scene) { const f = $("#frieze"); if (f) { f._s = [scene, f._s[1]]; if (CALM) f._redraw(); } },
  stats() {
    const L = UI.life, s = $(".side"); if (!L || !s) return;
    const D = Lives[L.id];
    s.replaceChildren(el("h3", {}, D.name), el("dl", {}, D.stats.map(([k, label, max]) => el("div", { class: "stat" }, el("dt", {}, label),
      el("dd", {}, max ? el("span", { class: "pips", role: "img", "aria-label": `${L.st[k]} of ${max}` }, [...Array(max)].map((_, i) => el("i", { class: i < L.st[k] ? "on" : "" }))) : String(L.st[k]))))));
    const x = D.extra && D.extra(L); if (x) s.append(el("div", { class: "extra", html: x }));
  },
  add(k, d) { // change a stat and queue the change to be shown above the next scene
    const L = UI.life, def = Lives[L.id].stats.find(x => x[0] === k), o = L.st[k];
    L.st[k] = clamp(o + d, 0, def && def[2] || 999);
    const q = L.st[k] - o; if (q && def) UI.fxq.push([q, def[1]]);
    UI.stats();
  },
  body(o) {
    const s = $(".story"), h = el("h2", { tabindex: "-1" }, o.h); s.replaceChildren(h);
    const m = {}; UI.fxq.forEach(([d, l]) => m[l] = (m[l] || 0) + d); UI.fxq = [];
    const ch = Object.entries(m).filter(x => x[1]);
    if (ch.length) s.append(el("div", { class: "fx" }, ch.map(([l, d]) => el("span", { class: d < 0 ? "down" : "" }, `${d > 0 ? "+" : "−"}${Math.abs(d)} ${l.startsWith("Uvi") ? l : l.toLowerCase()}`))));
    for (const p of [].concat(o.p || [])) if (p) s.append(el("p", { html: p }));
    UI.stats(); h.focus({ preventScroll: true });
    if (scrollY > 60) scrollTo({ top: 0, behavior: CALM ? "auto" : "smooth" });
    return s;
  },
  note(n) { return n ? el("details", { class: "note" }, el("summary", {}, "What is this based on?"), el("div", {}, el("b", {}, KIND[n[0]]), n[1])) : ""; },
  // prose with choices; resolves to the index chosen
  scene(o) {
    return new Promise(done => {
      if (o.look) UI.look(o.look);
      const s = UI.body(o);
      s.append(el("div", { class: "choices" }, (o.c || ["Go on"]).map((c, i) => {
        if (typeof c === "string") c = { t: c };
        return el("button", { class: "choice", disabled: !!c.off, onclick: () => done(i) }, c.t, c.s ? el("small", {}, c.s) : null);
      })));
      s.append(UI.note(o.note));
    });
  },
  // prose with something to do; build(container, done)
  work(o, build) {
    return new Promise(done => {
      if (o.look) UI.look(o.look);
      const s = UI.body(o), w = el("div", { class: "work" }); s.append(w); build(w, done); s.append(UI.note(o.note));
    });
  },
  page(cls, ...kids) {
    UI.life = null; UI.fxq = []; UI.app.replaceChildren(el("main", { class: cls }, ...kids)); scrollTo(0, 0);
    const h = $("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
};

async function playLife(id) {
  const D = Lives[id]; let L = G.s.lives[id];
  if (!L || L.done) L = G.s.lives[id] = { id, season: 0, st: D.start(), done: false, log: L && L.log };
  UI.fxq = []; UI.app.replaceChildren();
  if (D.run) await D.run(L);
  else while (L.season < 5) { G.save(); UI.frame(L, L.season, D.look); await D.turn(L, L.season); L.season++; }
  L.season = 4;
  const e = D.end(L); L.log = e.ground; L.done = true; G.save();
  await UI.scene({ h: e.h, p: e.p, look: e.look, c: ["See what the ground kept"], note: e.note });
  Main.trench(id);
}
