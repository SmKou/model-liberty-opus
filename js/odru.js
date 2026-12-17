"use strict";
/* Odru, who cuts blue stone. Buy a lump, cut round the limestone, drill the beads, sell, eat. */
const Stone = {
  W: 8, H: 6,
  // cell types: 0 air, 1 limestone, 2 pale blue, 3 deep blue, 4 deep blue with gold flecks
  make(size, rich) {
    const { W, H } = Stone, t = Array(W * H).fill(0), j = [...Array(8)].map(() => .84 + Math.random() * .3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x - 3.5) / 4, dy = (y - 2.5) / 3, a = Math.floor((Math.atan2(dy, dx) / Math.PI + 1) * 3.99);
      if (Math.hypot(dx, dy) < size * j[a]) t[y * W + x] = 1;
    }
    const nb = i => [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(n => n >= 0 && n < W * H && t[n]);
    const body = t.map((v, i) => v ? i : -1).filter(i => i >= 0), inner = body.filter(i => nb(i).length === 4);
    const blue = new Set([pick(inner.length ? inner : body)]), want = Math.round(body.length * rich);
    if (chance(.35)) blue.add(pick(inner.length ? inner : body));
    let guard = 0;
    while (blue.size < want && guard++ < 900) { const n = nb(pick([...blue])); if (n.length) blue.add(pick(n)); }
    blue.forEach(i => { const k = nb(i).filter(n => blue.has(n)).length; t[i] = chance(.13) ? 4 : (k >= 3 || chance(.5)) ? 3 : 2; });
    const seen = Array(W * H).fill(false), edge = pick([...blue]);
    seen[edge] = true; shuffle(body.filter(i => nb(i).length < 4)).slice(0, 4).forEach(i => seen[i] = true);
    return { t, seen };
  },
  SHAPES: [
    { n: "Long bead", w: 3, h: 1, v: 7 }, { n: "Barrel bead", w: 2, h: 1, v: 4 },
    { n: "Small disc", w: 1, h: 1, v: 2 }, { n: "Inlay plate", w: 2, h: 2, v: 9 }
  ],
  worth(sh, types, want) {
    const q = types.reduce((a, t) => a + [0, 0, .5, 1, .95][t], 0) / types.length;
    let v = sh.v * q * (want === sh.n ? 1.5 : 1); if (types.includes(1)) v *= .3;
    return Math.max(0, Math.round(v));
  }
};

const Odru = Lives.odru = {
  name: "Odru", job: "cuts blue stone", look: "shop",
  blurb: "Lapis lazuli comes down from the mountains wrapped in limestone. Get the blue out in one piece, put a hole through it, and eat this season.",
  how: "Puzzle and steady hand", time: "about 10 minutes",
  stats: [["barley", "Barley"], ["breath", "Breath", 6], ["name", "Name", 6], ["uvi", "Uvi's skill", 5]],
  start: () => ({ barley: 13, breath: 5, name: 2, uvi: 1, beads: 0, broke: 0, flags: {} }),
  extra: () => `Your household eats <b>8 barley</b> at the end of each season.`,

  async turn(L, s) {
    const S = L.st, W = G.s.world; let blades = 5;
    if (s === 0) {
      await UI.scene({ h: "The river is in the street", p: [
        "Snow has melted somewhere you have never been, and the river has come up brown and fast. The low lanes are ankle deep. In your workshop at the western edge of the city you lift the flint off the floor and start the year.",
        "You are Odru. You have cut blue stone for nineteen years. You have a bow, a box of flint points, and a cough that arrives in summer."],
        note: ["found", "Excavators in 1972 found workshop areas in the western part of the city thick with flint, lapis lazuli and turquoise waste. They are still among the best-studied lapis workshops anywhere in the ancient world. Odru is invented."] });
      const c = await UI.scene({ h: "Your sister's child", p: [
        "Uvi is eleven and has been sent to you with a blanket and no explanation. Uvi has already touched everything.",
        "Teaching takes flint, because learners break it. Not teaching means you will be alone at the bench again by winter."],
        c: [{ t: "Teach Uvi to drill, starting today", s: "Uvi learns fast. One fewer flint blade for cutting this season." }, { t: "Start Uvi on sweeping and carrying", s: "You keep all five blades. Uvi learns by watching, slowly." }] });
      if (c === 0) { UI.add("uvi", 2); blades = 4; S.flags.taught = 1; } else UI.add("uvi", 1);
    }
    if (s === 1) {
      const c = await UI.scene({ h: "The tall woman", look: "sarrin", p: [
        "Everyone knows Sarrin by sight, being a head taller than anyone in the lane. Everyone also knows about the eye. It is a half-ball of something dark, skinned in gold, with rays cut into it like a small sun. A thread holds it in place.",
        "She wants long beads, the bluest you have. “For the neck,” she says. “I would like people to have a choice of where to stare.”"],
        c: [{ t: "Ask what the eye can see", s: "It is a rude question. Sarrin may enjoy it." }, { t: "Say that the thread is fraying, and offer to replace it", s: "Costs 1 barley for good thread." }, { t: "Talk only about beads", s: "Business." }],
        note: ["found", "A woman about 1.82 m tall was buried here with the oldest known artificial eye: a hemisphere just over 2.5 cm across, probably bitumen paste, with a thin gold surface engraved with rays. Marks in the socket suggest she wore it in life. She is dated to about 2900–2800 BCE, so earlier than this story. The name Sarrin and everything she says are ours."] });
      if (c === 0) { UI.add("name", 1); S.flags.eye = "ask"; await UI.scene({ h: "“Tomorrow's weather”", look: "sarrin", p: "Sarrin considers you with her other eye for a while. “Tomorrow's weather,” she says. “And who is going to overcharge me.” Then she laughs, and half the lane turns to see what you did." }); }
      if (c === 1) { UI.add("barley", -1); UI.add("name", 2); S.flags.eye = "thread"; W.thread = 1; await UI.scene({ h: "A very small knot", look: "sarrin", p: "Sarrin sits on your bench and looks at the ceiling while you work. The gold is worn smooth at one edge where her fingertip has settled it every morning for years. You tie the knot. Neither of you mentions it again." }); }
    }
    if (s === 2) {
      const c = await UI.scene({ h: "The wind arrives", p: [
        "It comes out of the north one afternoon and does not stop. It will blow until the melons are in. Sand gets into the bread, the bedding and the beer.",
        "Inside, the stone dust has nowhere to settle. You cough blue into your sleeve."],
        c: [{ t: "Hang wet reed mats across the door", s: "2 barley for the mats. The dust stays down and you breathe." , off: S.barley < 2 }, { t: "Move the bench to the roof", s: "Free air, flying grit. You will lose one blade to the wind." }, { t: "Keep working. It is only dust.", s: "Lose 1 breath." }],
        note: ["likely", "Sistan is known for its “wind of 120 days”, which still blows through summer. We have assumed the Bronze Age summer was similar. Stone dust does damage lungs, but no one has diagnosed a bead maker from this site that we know of."] });
      if (c === 0) { UI.add("barley", -2); UI.add("breath", 1); } if (c === 1) { blades = 4; } if (c === 2) UI.add("breath", -1);
    }
    if (s === 3) {
      const short = W.canal === "silted";
      const c = await UI.scene({ h: short ? "Dust in the canal" : "An offer from the storehouse", p: [
        short ? "The canal silted up, as anyone could have told them, and the storehouse is counting every basket twice." : "The river has shrunk to a few green channels. People walk across the bed to visit cousins.",
        "The keeper of the storehouse seal, Tamakh, sends word. Cut only for us, the message goes, and you will have a ration at every season's end, sick or well. You would never again have to haggle. You would never again get to."],
        c: [{ t: "Take the ration", s: `${short ? 3 : 5} barley now and again in the Cold. Your beads sell for half.` }, { t: "Stay your own master", s: "Nothing changes, which is the point." }],
        note: ["likely", "Archaeologists have argued over whether lapis working here was run by some central authority or by independent households. We made it Odru's decision."] });
      if (c === 0) { S.flags.ration = short ? 3 : 5; W.ration = 1; UI.add("name", -1); }
    }
    if (s === 4) {
      await Odru.girl(L);
    }
    UI.look("shop");
    const set = await Odru.bench(L, s, blades);
    await Odru.sell(L, s, set);
    await Odru.eat(L, s);
  },

  async girl(L) {
    const S = L.st;
    const c = await UI.scene({ h: "The healer wants your hands", p: [
      "It is the Cold. The healer comes after dark with a child of thirteen, whose head has grown too large and too heavy and who has been in pain since the harvest. The child is called Amma and would like everyone to stop whispering.",
      "The healer means to open a small window in the bone to let the pressure out. It has been done before. What the healer needs is the best flint in the city and the steadiest hand on it, and has come to the one bench that has both."],
      c: [{ t: "Do it yourself", s: "Slow, careful work with the drill. Nothing else you make this year will matter as much." }, { t: "Give your finest blades and hold the lamp", s: "The healer cuts. You lose nothing but flint." }, { t: "Say that you cut stone, and only stone", s: "The healer goes to find someone else." }],
      note: ["found", "The skull of a girl of 13 or 14, dated to about 2800 BCE, has a piece of the right parietal bone removed. She is thought to have had hydrocephalus and to have lived some months afterwards, though that reading has been questioned. Who did it, and with what, is not known. Having a bead maker help is our idea."] });
    if (c === 0) {
      const r = await UI.work({ h: "Slower than stone", p: "Hold to turn the drill. Let go before it runs hot. There is no hurry and no daylight to lose. Stop often." }, (w, done) => Odru.drill(w, done, { spots: 3, wet: true, calm: true, label: "Turn the drill" }));
      S.flags.girl = r === "clean" ? "clean" : "rough"; G.s.world.girl = S.flags.girl; UI.add("name", 2);
      await UI.scene({ h: "Morning", p: r === "clean" ? "The edge is clean. Amma sleeps, then wakes, then asks for melon, which nobody has in the Cold. Someone is sent to find melon anyway." : "Your hand slipped once. The healer says it is nothing, in the voice healers use. But Amma sleeps, then wakes, then asks for melon, which nobody has in the Cold. Someone is sent to find melon anyway." });
    } else if (c === 1) {
      S.flags.girl = "lamp"; G.s.world.girl = "lamp"; UI.add("name", 1);
      await UI.scene({ h: "Holding the lamp", p: "It takes as long as drilling four long beads. You know because you count them. Amma grips your sleeve the whole time, and in the morning asks for melon." });
    } else {
      S.flags.girl = "no"; G.s.world.girl = "no"; UI.add("name", -1);
      await UI.scene({ h: "The lane is quiet", p: "You hear later that it was done, by someone, and that the child lived. You hear it from a customer who does not look at you while saying so." });
    }
  },

  async bench(L, s, blades) {
    const S = L.st, W = G.s.world;
    const want = ["Barrel bead", "Long bead", "Small disc", "Inlay plate", "Long bead"][s];
    const gift = s === 4 && W.stone > 0;
    const lumps = shuffle([
      { n: "The small one", d: "Light for its size. Two other cutters have already picked it up.", size: .84, rich: .56, cost: 4 },
      { n: "The heavy one", d: "Big as a loaf, and a good deal of it crust, the trader admits.", size: 1.12, rich: .42, cost: 6 },
      { n: "The cheap one", d: "Nobody else wanted it. Sometimes that means nothing.", size: .98, rich: .3 + Math.random() * .22, cost: 2 }]);
    if (gift) lumps[0] = { n: "Ikkesh's stone", d: "Carried here from the mountains, as promised. Dense and dark.", size: 1.1, rich: .66, cost: 0 };
    const up = s === 3 ? 1 : 0;
    const L0 = await UI.work({ h: "Choose a lump", p: [gift ? "Ikkesh has come back with a donkey limping and a blue stone wrapped in cloth, and will not take payment." : s === 3 ? "Few traders have come down the river this year. Every lump costs one more." : "The trader tips three lumps onto the mat. Each is white outside and may be blue inside. That is the whole trade.", `People are asking for <b>${want === "Small disc" ? "small discs" : want.toLowerCase() + "s"}</b> this season. Those are worth half again.`] }, (w, done) => {
      w.append(el("div", { class: "lumps" }, lumps.map((l, i) => {
        l.g = Stone.make(l.size, l.rich); const cost = l.cost ? l.cost + up : 0, cv = el("canvas", { "aria-hidden": "true" });
        const b = el("button", { class: "lump", disabled: cost > S.barley, onclick: () => { UI.add("barley", -cost); UI.fxq = []; done(l); } }, cv, el("b", {}, l.n), el("span", {}, l.d), el("span", {}, cost ? `Costs ${cost} barley` : "A gift"));
        requestAnimationFrame(() => { const [c, cw, ch] = Art.fit(cv), u = cw / 8; l.g.t.forEach((t, k) => { if (!t) return; c.fillStyle = l.g.seen[k] ? ["", "#efe9da", "#7f9ce0", "#1c38a6", "#1c38a6"][t] : "#a9a295"; c.fillRect(k % 8 * u, Math.floor(k / 8) * u, u + .5, u + .5); }); });
        return b;
      })));
      if (lumps.every(l => (l.cost ? l.cost + up : 0) > S.barley)) w.append(el("button", { class: "btn", onclick: () => done(lumps.find(l => l.cost === 2)) }, "Take the cheap one on a promise"));
    });

    const pieces = await UI.work({ h: "Cut round the white", p: ["First <b>knock off chips</b> to see what is inside. Then choose a shape and place it where the blue is. White limestone ruins a bead; pale blue halves it."],
      note: ["found", "The steps are real. Cutters scored a shallow groove with a flint blade along the boundary between limestone and blue, then struck the block so it split there. More than 60% of a raw lump was waste. Laying pieces out on a grid is a game's way of doing it."] },
      (w, done) => Odru.cutter(w, done, L0.g, blades, want));

    if (!pieces.length) { await UI.scene({ h: "Gravel", p: "You sweep up a lot of white and a little blue. Uvi keeps a chip of it for a tooth." }); return 0; }
    pieces.sort((a, b) => b.v - a.v);
    const wet = await UI.scene({ h: "The holes", p: [`You have ${plur(pieces.length, "piece")}. You drill the best ${Math.min(2, pieces.length)} yourself, and Uvi practises on the rest.`, "Most beads that break, break here."],
      c: [{ t: "Drill wet", s: "Water keeps the dust down and the stone cool. It is slower." }, { t: "Drill dry", s: "Faster, and it heats quickly. Lose 1 breath." }, { t: "Let Uvi drill everything", s: `No skill needed from you. Uvi will break some (skill ${S.uvi} of 5).` }],
      note: ["found", "Lapis powder was found on tiny flint drill points, and the workshop floors had far more broken beads than finished ones. Whether people drilled wet is not certain; later bead makers often did."] });
    if (wet === 1) UI.add("breath", -1);
    let total = 0, broke = 0, good = 0; const lines = [], mine = wet === 2 ? 0 : Math.min(2, pieces.length);
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      if (i < mine) {
        const r = await UI.work({ h: `${p.n}, ${i + 1} of ${mine}`, p: "Hold to drill, let go to cool. Gold flecks are hard and heat up fast, so ease off before you reach them. Finish before the light goes. The space bar works too." }, (w, done) => Odru.drill(w, done, { spots: 1 + p.gold, wet: wet === 0, label: "Drill" }));
        if (r === "clean") { total += p.v; good++; } else if (r === "late") { total += Math.round(p.v / 2); lines.push("The light went before one was finished. Someone will buy it undrilled, for half."); } else broke++;
      } else if (chance(.4 + S.uvi * .11)) { total += p.v; good++; } else broke++;
    }
    UI.add("uvi", wet === 2 || chance(.25) ? 1 : 0); S.beads += good; S.broke += broke;
    await UI.scene({ h: broke === 0 ? "Not one broken" : good ? "What survived" : "All of them", p: [broke ? `${plur(good, "good piece")}, ${broke} cracked. The cracked ones go on the pile by the door, which has been growing since before you were born.` : `${plur(good, "good piece")}, strung on a thread and held up to the light.`, ...lines, `The lot is worth about <b>${total} barley</b>.`] });
    return total;
  },

  cutter(w, done, g, blades, want) {
    let chips = 4, sh = null, rot = false, mode = "chip"; const pcs = []; const W = Stone.W, H = Stone.H;
    const grid = el("div", { class: "stone", role: "group", "aria-label": "The lump" }), shapes = el("div", { class: "shapes" }), msg = el("p", { "aria-live": "polite" });
    const cells = g.t.map((t, i) => { const b = el("button", { class: "cell", tabindex: t ? "0" : "-1", onclick: () => hit(i), onpointerenter: () => prev(i), onfocus: () => prev(i) }); b.disabled = !t; grid.append(b); return b; });
    const at = i => { const x = i % W, y = Math.floor(i / W), a = rot ? sh.h : sh.w, b = rot ? sh.w : sh.h, out = []; for (let j = 0; j < b; j++) for (let k = 0; k < a; k++) { if (x + k >= W || y + j >= H) return null; out.push((y + j) * W + x + k); } return out; };
    const free = c => c && c.every(i => g.t[i] && !pcs.some(p => p.c.includes(i)));
    const NAMES = ["", "limestone", "pale blue", "deep blue", "deep blue with gold flecks"];
    const draw = () => {
      cells.forEach((b, i) => { const t = g.t[i]; if (!t) return; const k = pcs.findIndex(p => p.c.includes(i)); b.className = "cell " + (g.seen[i] ? "t" + t : "in"); b.setAttribute("aria-label", `row ${Math.floor(i / W) + 1}, column ${i % W + 1}: ${g.seen[i] ? NAMES[t] : "unknown"}${k >= 0 ? ", piece " + (k + 1) : ""}`); b.replaceChildren(k >= 0 ? el("span", { class: "p" }, String(k + 1)) : ""); });
      shapes.replaceChildren(
        el("button", { class: "btn plain", "aria-pressed": String(mode === "chip"), disabled: chips < 1, onclick: () => { mode = "chip"; sh = null; draw(); } }, `Knock off a chip (${chips} left)`),
        ...Stone.SHAPES.map(z => el("button", { class: "btn plain", "aria-pressed": String(sh === z), onclick: () => { sh = z; mode = "cut"; draw(); } }, `${z.n}, ${z.w}×${z.h}, up to ${Math.round(z.v * (want === z.n ? 1.5 : 1))}${want === z.n ? ", wanted" : ""}`)),
        el("button", { class: "btn plain", "aria-pressed": String(rot), onclick: () => { rot = !rot; draw(); } }, rot ? "Turned upright" : "Turn the shape"),
        el("button", { class: "btn", onclick: finish }, pcs.length ? `Strike: split ${plur(pcs.length, "piece")}` : "Give up on this lump"));
      msg.textContent = mode === "chip" ? "Tap the stone to see a patch three squares wide." : `${blades - pcs.length} of ${blades} flint blades left. Tap a placed piece to take it back.`;
    };
    const prev = i => { cells.forEach(b => b.classList.remove("pv", "pb")); const c = mode === "chip" ? [i] : sh && at(i); const ok = mode === "chip" || free(c); (c || [i]).forEach(k => g.t[k] && cells[k].classList.add(ok ? "pv" : "pb")); };
    const hit = i => {
      const k = pcs.findIndex(p => p.c.includes(i));
      if (k >= 0) pcs.splice(k, 1);
      else if (mode === "chip") { if (chips < 1) return; chips--; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const a = i % W + x, b = Math.floor(i / W) + y; if (a >= 0 && a < W && b >= 0 && b < H) g.seen[b * W + a] = true; } if (!chips) { mode = "cut"; sh = Stone.SHAPES[1]; } }
      else { const c = at(i); if (pcs.length >= blades) { draw(); msg.textContent = "Your blades are all blunt. Take a piece back, or strike."; return; } if (!free(c)) { msg.textContent = "It will not fit there."; return; } pcs.push({ c, sh }); }
      draw(); prev(i);
    };
    const finish = () => { done(pcs.map(p => { const ty = p.c.map(i => g.t[i]); return { n: p.sh.n, v: Stone.worth(p.sh, ty, want), gold: Math.min(2, ty.filter(x => x === 4).length) }; }).filter(p => p.v > 0)); };
    const key = el("div", { class: "key" }, [["#a9a295", "unknown"], ["#efe9da", "limestone"], ["#7f9ce0", "pale"], ["#1c38a6", "deep blue"]].map(([c, n]) => el("span", {}, el("i", { style: `background:${c}` }), n)));
    w.append(el("div", { class: "cut" }, el("div", {}, grid, key, msg), shapes)); draw();
  },

  // Hold to drill. Heat climbs with speed, faster in flecks; let go to cool. Resolves clean | crack | late.
  drill(w, done, o) {
    const cv = el("canvas", { role: "img", "aria-label": "A bead seen from the side, with the drill, its heat and the daylight left" }), btn = el("button", { class: "btn hold" }, o.label), say = el("p", { "aria-live": "polite" });
    w.append(el("div", { class: "drill" }, cv, btn, say));
    const spots = [...Array(o.spots)].map((_, i) => .16 + (i + .2 + Math.random() * .6) * .74 / o.spots), LIM = o.calm ? 999 : 15;
    let held = false, v = 0, p = 0, heat = 0, t = 0, over = 0, prev = 0;
    const on = e => { if (e.type === "pointerdown") { e.preventDefault(); btn.focus(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ } } held = true; }, off = () => held = false;
    btn.onpointerdown = cv.onpointerdown = on; btn.onpointerup = btn.onpointercancel = btn.onlostpointercapture = cv.onpointerup = cv.onpointerleave = off;
    btn.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); held = true; } }; btn.onkeyup = btn.onblur = off; btn.oncontextmenu = e => e.preventDefault();
    const finish = r => { over = r; btn.disabled = true; held = false; say.textContent = { clean: "Through, and clean.", crack: o.calm ? "It slipped. You steady your hand and finish." : "A tick, like a tooth on grit. It has cracked.", late: "The light has gone." }[r]; setTimeout(() => { if (w.isConnected) done(r); }, 1100); };
    const P = PAL[+document.body.dataset.season];
    const step = now => {
      if (!w.isConnected) return;
      const dt = Math.min(.05, prev ? (now - prev) / 1000 : 0); prev = now;
      if (!over) {
        if (p > 0 || held) t += dt;
        v += ((held ? 1 : 0) - v) * Math.min(1, dt * 5);
        const hard = spots.some(s => p > s - .055 && p < s + .055);
        p += v * dt * (o.calm ? .085 : o.wet ? .145 : .175) * (hard ? .7 : 1);
        heat = Math.max(0, heat + (v * v * (o.wet ? .34 : .42) * (hard ? 2.3 : 1) - .24) * dt);
        if (heat >= 1) finish("crack"); else if (p >= 1) finish("clean"); else if (t > LIM) finish("late");
      }
      const [c, W, H] = Art.fit(cv), x0 = W * .2, x1 = W * .8, y = H * .42, hh = H * .2, bone = o.calm;
      c.fillStyle = bone ? "#e9dfc4" : "#1c38a6"; c.beginPath(); if (bone) c.rect(x0, y - hh, x1 - x0, hh * 2); else { c.moveTo(x0, y - hh * .6); c.quadraticCurveTo((x0 + x1) / 2, y - hh * 1.4, x1, y - hh * .6); c.lineTo(x1, y + hh * .6); c.quadraticCurveTo((x0 + x1) / 2, y + hh * 1.4, x0, y + hh * .6); } c.fill();
      spots.forEach(s => { c.fillStyle = bone ? "#b89f6a" : "#f3c94b"; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x0 + (s + Math.sin(i * 2.4) * .035) * (x1 - x0), y + (i - 3) * hh * .2, 2 + i % 3, 0, 7); c.fill(); } });
      const tip = x0 + p * (x1 - x0), wob = held && !over ? Math.sin(now * .05) * 1.5 : 0;
      c.fillStyle = "#0d0f1c"; c.fillRect(x0 - 2, y - 5, tip - x0 + 2, 10);
      c.fillStyle = "#6a5743"; c.fillRect(tip - W * .34, y - 4 + wob, W * .34 - 12, 8); c.fillStyle = heat > .7 ? "#e8532b" : "#2e2a26"; c.beginPath(); c.moveTo(tip - 14, y - 5 + wob); c.lineTo(tip, y); c.lineTo(tip - 14, y + 5 + wob); c.fill();
      if (over === "crack" && !bone) { c.strokeStyle = P.bg; c.lineWidth = 4; c.beginPath(); c.moveTo(tip, y - hh * 1.2); c.lineTo(tip - 8, y - 12); c.lineTo(tip + 7, y + 6); c.lineTo(tip - 3, y + hh * 1.2); c.stroke(); }
      const bar = (yy, f, n, col) => { c.fillStyle = P.ink; c.font = `700 ${Math.max(14, H * .075)}px "Alegreya Sans"`; c.fillText(n, W * .04, yy + H * .055); c.globalAlpha = .25; c.fillRect(W * .2, yy, W * .74, H * .06); c.globalAlpha = 1; c.fillStyle = col; c.fillRect(W * .2, yy, W * .74 * clamp(f, 0, 1), H * .06); };
      bar(H * .76, heat, "Heat", heat > .7 ? P.acc : P.ink); if (!bone) bar(H * .88, 1 - t / LIM, "Light", P.ink);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  async sell(L, s, V) {
    const S = L.st, half = S.flags.ration ? .5 : 1; V = Math.round(V * half);
    if (V < 1) return;
    const c = [{ t: "The storehouse", s: `${V} barley. Fair, and counted twice.`, go: () => UI.add("barley", V) }];
    if (s === 1) c.push({ t: "Sarrin", s: `${Math.round(V * .75)} barley. Everyone will see them.`, go: () => { UI.add("barley", Math.round(V * .75)); UI.add("name", 2); S.flags.sarrin = 1; G.s.world.sarrinBeads = 1; } });
    if (s === 0 || s === 2) c.push({ t: "Neighbours, for whatever they have", s: `${Math.round(V * .6)} barley in bread, fish and favours. They will remember.`, go: () => { UI.add("barley", Math.round(V * .6)); UI.add("name", 1); } });
    if (s === 1 || s === 3) c.push({ t: "The trader going west", s: `${Math.round(V * 1.35)} barley. Nobody here will ever see them, and nobody there will know your name.`, go: () => { UI.add("barley", Math.round(V * 1.35)); UI.add("name", -1); S.flags.west = 1; } });
    if (s === 4) c.push({ t: "Give the best one to Uvi, and sell the rest", s: `${Math.round(V * .65)} barley. Uvi's first real bead.`, go: () => { UI.add("barley", Math.round(V * .65)); UI.add("uvi", 1); S.flags.gift = 1; } });
    const i = await UI.scene({ h: "Who buys?", p: S.flags.ration ? "You gave the storehouse first claim, and everyone knows it. Prices are half what they were." : pick(["You lay them out on dark cloth, because blue on dark cloth looks bluer. Everyone knows this trick, and it works anyway.", "Uvi has already told the whole lane that they are ready.", "Three people are interested, or are pretending to be, which is also useful."]), c,
      note: s === 3 ? ["likely", "Lapis reached Mesopotamia, some 1,600 km west, in quantity. Excavators of the site argued that half-worked blocks were sent on from here, though how much went west and how much was worn at home is still debated."] : null });
    c[i].go();
  },

  async eat(L, s) {
    const S = L.st;
    if (S.flags.ration) UI.add("barley", S.flags.ration);
    const short = S.barley < 8; UI.add("barley", -8);
    if (short) { UI.add("breath", -1); UI.add("name", S.name > 2 ? -1 : 0); }
    const ill = S.breath <= 1, kind = S.name >= 4;
    if (ill && kind) { UI.add("breath", 1); }
    await UI.scene({ h: short ? "The jar is empty" : ["The water goes down", "Straw in everything", "The last of the wind", "Reeds, cut and stacked", "The year turns"][s],
      p: [short ? (kind ? "You run out before the season does. A neighbour sends a pot of lentils with a story about having made too much. You both pretend to believe it." : "You run out before the season does. You chew slowly and go to bed early.") : "The household eats. Uvi eats like three households.",
        ill ? (kind ? "You cannot stop coughing. Sarrin brings river mint and sits with you until you can." : "You cannot stop coughing. You work propped against the wall.") : null] });
  },

  end(L) {
    const S = L.st, f = S.flags, w = G.s.world; w.odru = 1; if (S.uvi >= 4) w.uvi = 1;
    const well = S.name >= 5 ? "When you walk to the well, people make room on the wall." : S.name >= 3 ? "People in the lane know your knock." : "You are known for good blue and not much else.";
    const lung = S.breath >= 4 ? "Your chest is clear tonight." : S.breath >= 2 ? "You cough, and wait, and cough." : "You do not expect many more winters at the bench, and you have told Uvi where the good flint is.";
    const wealth = S.barley >= 24 ? "The grain jar is so full it will not take its lid." : S.barley >= 8 ? "There is grain to reach the flood." : "There is a little grain, and then there is hoping.";
    return { h: "The cup comes round", p: [`The year ends as it started, with your back against the warm wall. You finished ${plur(S.beads, "piece")} and broke ${S.broke}. ${wealth}`, `${well} ${lung}`,
      S.uvi >= 4 ? "Uvi drills a long bead start to finish, without breathing, and holds it out to you. It is better than your first. You say it will do." : "Uvi sweeps the floor without being asked and puts the blue chips in a pot, sorted by colour. It is a start.",
      f.girl && f.girl !== "no" ? "Amma comes by to watch you work. You both know there may not be many such mornings, and Amma has strong opinions about which beads are ugly." : null],
      ground: { who: "Odru", what: [
        `A floor of trodden flint and blue dust, forty centimetres deep. ${S.broke > 4 ? "Broken beads outnumber whole ones many times over." : "Several beads snapped during drilling."}`,
        f.west ? "None of the best work was here. Some of it may be in a museum case two countries west, labelled with someone else's city." : "A few finished beads, trodden into the floor and missed.",
        S.uvi >= 4 ? "Two styles of drilling, one practised and one at first clumsy, then not. The report suggests “two phases of occupation”." : "By the door, a worn patch where someone small used to sit. Not mentioned in the report."] } };
  }
};
