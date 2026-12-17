"use strict";
/* A race game on twenty spaces. Board layout and rules follow the better-known Game of Ur. */
const Twenty = {
  N: 5, END: 15, STAR: [4, 8, 14],
  // path step 1..14 to [col,row]; row 1 is shared
  cell(step, who) { const r = who ? 0 : 2; if (step <= 4) return [4 - step, r]; if (step <= 12) return [step - 5, 1]; return [20 - step, r]; },
  throw4: () => [0, 0, 0, 0].map(() => chance(.5) ? 1 : 0),
  moves(st, who, n) {
    if (!n) return []; const me = st[who], op = st[1 - who], out = [];
    me.forEach((p, i) => { const q = p + n; if (p >= 15 || q > 15 || out.some(o => o.from === p)) return; if (q < 15 && me.includes(q)) return; if (q === 8 && op.includes(8)) return; out.push({ i, from: p, q }); });
    return out;
  },
  apply(st, who, m) { let hit = false; st[who][m.i] = m.q; if (m.q >= 5 && m.q <= 12) { const j = st[1 - who].indexOf(m.q); if (j >= 0) { st[1 - who][j] = 0; hit = true; } } return { hit, again: Twenty.STAR.includes(m.q) }; },
  think(st, ms) {
    const risk = q => q >= 5 && q <= 12 && q !== 8 && st[0].some(p => p < q && q - p <= 4 && p >= 1);
    return ms.map(m => ({ m, v: (m.q === 15 ? 6 : 0) + (Twenty.STAR.includes(m.q) ? 5 : 0) + (m.q >= 5 && m.q <= 12 && st[0].includes(m.q) ? 4 + m.q * .4 : 0) + (risk(m.from) ? 2 : 0) - (risk(m.q) ? 2.5 : 0) - (m.from === 8 ? 2 : 0) + m.q * .08 + Math.random() })).sort((a, b) => b.v - a.v)[0].m;
  },
  open() {
    UI.season(4); const st = [Array(5).fill(0), Array(5).fill(0)]; let turn = 0, roll = null, busy = false, sticks = [0, 0, 0, 0];
    const board = el("div", { class: "board", role: "group", "aria-label": "Board of twenty spaces" }), msg = el("p", { "aria-live": "polite", class: "lede" }), ctl = el("div", { class: "row" }), stk = el("div", { class: "sticks", "aria-hidden": "true" }), tally = el("p");
    const cells = {};
    for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) { const gap = y !== 1 && (x === 4 || x === 5), star = y !== 1 ? x === 0 || x === 6 : x === 3; const b = el("button", { class: "sq" + (gap ? " gap" : star ? " star" : ""), disabled: true }); cells[x + "," + y] = b; board.append(b); }
    const QUIP = { hit: ["“Go home,” says Lal, tapping your piece off the board.", "Lal removes your piece with great tenderness."], mine: ["You send Lal's piece back. Lal looks at it as though it has let the family down.", "“Hm,” says Lal."], star: ["Star. Lal goes again.", "Lal lands on a star and throws again."], zero: ["Nothing. Lal blames the sticks."] };
    const draw = () => {
      for (const k in cells) { const b = cells[k]; b.replaceChildren(); b.disabled = true; b.classList.remove("can"); b.onclick = null; const [x, y] = k.split(","); b.setAttribute("aria-label", `Column ${+x + 1}, row ${+y + 1}${b.classList.contains("star") ? ", star" : ""}`); }
      [0, 1].forEach(w => st[w].forEach(p => { if (p > 0 && p < 15) { const b = cells[Twenty.cell(p, w).join()]; b.append(el("span", { class: "pc" + (w ? " them" : "") })); b.setAttribute("aria-label", b.getAttribute("aria-label") + (w ? ", Lal's piece" : ", your piece")); } }));
      stk.replaceChildren(...sticks.map(s => el("i", { class: s ? "up" : "" })));
      const c = (w, v) => st[w].filter(p => p === v).length; tally.innerHTML = `You: <b>${c(0, 0)}</b> waiting, <b>${c(0, 15)}</b> home. Lal: <b>${c(1, 0)}</b> waiting, <b>${c(1, 15)}</b> home.`; ctl.replaceChildren();
    };
    const won = w => { if (!st[w].every(p => p === 15)) return false; draw(); if (!w) { G.s.wins++; G.save(); } msg.textContent = w ? "Lal brings the last piece home, and is gracious about it, which is worse." : "You win. Lal looks at the board for a long time. “Again,” says Lal."; ctl.replaceChildren(el("button", { class: "btn", onclick: () => Twenty.open() }, "Play again"), el("button", { class: "btn plain", onclick: () => Main.hub() }, "Back to the city")); return true; };
    const you = (pre = "") => { draw(); msg.textContent = `${pre} Your throw.`.trim(); const b = el("button", { class: "btn", onclick: () => {
      sticks = Twenty.throw4(); roll = sticks.reduce((a, v) => a + v); draw(); const ms = Twenty.moves(st, 0, roll);
      if (!ms.length) { msg.textContent = roll ? `You throw ${roll}, and nothing can move.` : "You throw nothing at all."; setTimeout(() => lal(), 1300); return; }
      msg.textContent = `You throw ${roll}. Choose a piece to move.`;
      ms.forEach(m => { const go = () => { const r = Twenty.apply(st, 0, m); if (won(0)) return; if (r.again) you((r.hit ? pick(QUIP.mine) + " " : "") + "Star: go again."); else lal(r.hit ? pick(QUIP.mine) : ""); };
        if (m.from) { const c = cells[Twenty.cell(m.from, 0).join()]; c.disabled = false; c.classList.add("can"); c.onclick = go; c.setAttribute("aria-label", c.getAttribute("aria-label") + `. Move ${m.q === 15 ? "home" : "forward " + roll}`); }
        else ctl.append(el("button", { class: "btn", onclick: go }, "Bring on a new piece")); });
    } }, "Throw the sticks"); ctl.append(b); b.focus({ preventScroll: true }); };
    const lal = (pre = "") => { draw(); msg.textContent = `${pre} Lal throws.`.trim(); setTimeout(() => {
      if (!board.isConnected) return; sticks = Twenty.throw4(); const n = sticks.reduce((a, v) => a + v), ms = Twenty.moves(st, 1, n); draw();
      if (!ms.length) { you(n ? `Lal throws ${n} and cannot move.` : pick(QUIP.zero)); return; }
      msg.textContent = `Lal throws ${n}.`; setTimeout(() => { if (!board.isConnected) return; const r = Twenty.apply(st, 1, Twenty.think(st, ms)); if (won(1)) return; if (r.again) lal((r.hit ? pick(QUIP.hit) + " " : "") + pick(QUIP.star)); else you(r.hit ? pick(QUIP.hit) : `Lal moves ${n}.`); }, 750);
    }, 900); };
    UI.page("page", el("button", { class: "link", onclick: () => Main.hub() }, "Back to the city"), el("h1", {}, "Twenty spaces"),
      el("p", { class: "lede" }, "Old Lal has walked every road there is and now mostly beats people at this. Race five pieces across the board. Your pale pieces enter at the bottom, join the shared middle row, and leave at the bottom right."),
      board, el("div", { class: "work" }, stk, msg, ctl, tally),
      el("h2", {}, "How to play"), el("ul", {}, ["Throw four sticks. Each filled stick counts one, so you move 0 to 4.", "Land on Lal's piece in the middle row to send it back to the start.", "A star gives you another throw. On the middle star nobody can touch you.", "You need the exact number to bring a piece home."].map(t => el("li", {}, t))),
      UI.note(["found", "A complete board game was found here in grave 731 and dated to about 2600–2400 BCE: a wooden board of twenty round spaces, with pieces and dice. Its rules are lost. A 2024 study by Jelveh and Moradi proposed a set. Ours are simpler and borrow the usual modern rules and board layout for the Game of Ur, with stick dice, so treat this as a relative and not a reconstruction."]));
    you();
  }
};
