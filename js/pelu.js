"use strict";
/* Pelu, the potter's child, who paints five pictures on a cup. Drawings are kept as strokes in a 200×200 box. */
const CupArt = {
  blank: () => [[], [], [], [], []],
  // a frame is a list of marks: {p:[x,y,x,y...], w} for a stroke, {s:pose} for a goat, {tree:1}
  draw(c, marks, ink) {
    c.strokeStyle = c.fillStyle = ink; c.lineCap = c.lineJoin = "round";
    for (const m of marks) {
      if (m.p) { c.lineWidth = m.w; c.beginPath(); c.moveTo(m.p[0], m.p[1]); if (m.p.length < 4) c.lineTo(m.p[0] + .1, m.p[1]); for (let i = 2; i < m.p.length; i += 2) c.lineTo(m.p[i], m.p[i + 1]); c.stroke(); }
      else if (m.tree) Art.tree(c, 138, 172, 1, ink); else Art.goat(c, 66, 172, .92, m.s, ink);
    }
  },
  painter: fr => (c, k, ink) => fr ? CupArt.draw(c, fr[k], ink) : Art.frameGoat(c, k, ink),
  FIRES: { heart: { clay: "#b9b29f", ink: "#2c2a26" }, edge: { clay: "#e4c48d", ink: "#3a1c0e" }, roof: { clay: "#cf8158", ink: "#2f120a" } }
};

const Pelu = Lives.pelu = {
  name: "Pelu", job: "paints cups", look: "kiln",
  blurb: "One cold afternoon, one wet cup, five blank spaces. Paint whatever you like. Then spin it.",
  how: "Draw and spin", time: "about 5 minutes",
  stats: [["cups", "Cups painted"]], start: () => ({ cups: 0, art: CupArt.blank(), fire: "edge", flags: {} }),
  async run(L) {
    const S = L.st, w = G.s.world; UI.frame(L, 4, "kiln");
    await UI.scene({ h: "Five spaces", p: [
      "You are Pelu. You are nine or ten, depending on whom you ask. It is the Cold, and the best place in the city is the wall beside the kiln, and you have it.",
      "The potters paint goats. They paint the same goat all the way round a cup, again and again, because the same goat is quick. They have given you a small cup with a crooked foot that nobody will miss.",
      w.shell ? "Next to you on the wall is the shell from Ikkesh. You have checked it several times. The sea is still in it." : "Ikkesh promised you a shell. You have decided not to mind.",
      w.girl && w.girl !== "no" ? "Your friend Amma is here too, wrapped in two blankets, with a bandage she is very proud of. “Paint something that <i>does</i> something,” says Amma." : "“Paint something that <i>does</i> something,” says your friend Amma, who is wrapped in two blankets and is always right."],
      note: ["found", "A goblet from this city shows five pictures of a goat and a tree: the goat approaches, leaps up, eats the leaves and comes down again. It has been called one of the earliest attempts to show movement in pictures. Whether its painter ever thought of it that way, or ever spun it, is not known. Some scholars see five goats and not one."] });
    const c = await UI.scene({ h: "What does it do?", p: "You turn the cup in your hands. If each picture were only a little different from the last, and you turned it quickly...", c: [{ t: "Start with a goat and a tree", s: "Five goats are sketched in for you. Change them, add to them, give one a hat." }, { t: "Start with clean clay", s: "Draw anything: a fish, a wave, a friend falling off a wall." }] });
    if (c === 0) S.art = S.art.map((_, k) => [{ tree: 1 }, { s: k }]);
    let ok = false;
    while (!ok) {
      await UI.work({ h: "Paint", p: "Draw in each of the five spaces. The faint lines are the picture before. The cup shows how it will look when it spins." }, (w, done) => Pelu.easel(w, done, S));
      S.fire = ["heart", "edge", "roof"][await UI.scene({ h: "Where in the kiln?", p: "The potters let you choose the spot. They all have theories, and the theories disagree.", c: [{ t: "In the heart, among the big jars", s: "Hardly any air gets there. It may come out grey." }, { t: "Near the edge, where you can see it", s: "Pale and even, if the wind is kind." }, { t: "High up, under the roof", s: "The hottest place. It goes red and rings like a bell." }], note: ["likely", "Both buff and grey wares were made here, and grey ware does come from firing with little air. The exact layout of this kiln is our guess."] })];
      ok = await UI.work({ h: "It comes out warm", p: ["You carry it inside your shirt so nobody can see. You sit down with your back to everyone, set the crooked foot on a pebble, and flick the rim."] }, (w, done) => {
        const cv = el("canvas", { class: "cupc", role: "img", "aria-label": "Your finished cup, turning" }); let st;
        const b = el("button", { class: "btn plain", "aria-pressed": "false", onclick: () => { st.fast = !st.fast; b.setAttribute("aria-pressed", String(st.fast)); b.textContent = st.fast ? "Let it slow down" : "Spin it fast"; } }, "Spin it fast");
        w.append(cv, el("div", { class: "row", style: "margin-top:1rem" }, b, el("button", { class: "btn", onclick: () => done(true) }, "Show Amma"), el("button", { class: "btn plain", onclick: () => done(false) }, "Paint it again")));
        st = Art.spinCup(cv, CupArt.painter(S.art), CupArt.FIRES[S.fire]); if (!CALM) setTimeout(() => { if (cv.isConnected && !st.fast) b.click(); }, 900);
      });
    }
    S.cups = 1; G.s.cup = { art: S.art, fire: S.fire }; G.save();
  },
  easel(w, done, S) {
    let k = 0, width = 5, onion = true, cur = null;
    const pad = el("canvas", { id: "pad", role: "img", "aria-label": "Drawing space for the chosen picture. Goat and tree stamps can be added with buttons." }), cup = el("canvas", { class: "cupc", role: "img", "aria-label": "Preview of the cup" }), thumbs = el("div", { class: "frames" }), tools = el("div", { class: "row", style: "margin-top:.8rem" });
    const INK = "#3a1c0e", tcv = [...Array(5)].map((_, i) => { const c = el("canvas"); thumbs.append(el("button", { "aria-label": `Picture ${i + 1}`, onclick: () => { k = i; draw(); } }, c)); return c; });
    const paint = () => { const [c, W] = Art.fit(pad); c.scale(W / 200, W / 200); if (onion) { c.globalAlpha = .2; CupArt.draw(c, S.art[(k + 4) % 5], INK); c.globalAlpha = 1; } CupArt.draw(c, S.art[k], INK); const [d, X] = Art.fit(tcv[k]); d.scale(X / 200, X / 200); CupArt.draw(d, S.art[k], INK); };
    const draw = () => {
      [...thumbs.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
      tcv.forEach((cv, i) => { const [d, X] = Art.fit(cv); d.scale(X / 200, X / 200); CupArt.draw(d, S.art[i], INK); });
      const b = (t, f, on) => el("button", { class: "btn plain", "aria-pressed": on == null ? null : String(on), onclick: () => { f(); draw(); } }, t);
      tools.replaceChildren(b("Fine", () => width = 2.5, width === 2.5), b("Brush", () => width = 5, width === 5), b("Broad", () => width = 11, width === 11),
        b("Undo", () => S.art[k].pop()), b("Wipe", () => S.art[k] = []), b("Copy last picture here", () => S.art[k] = JSON.parse(JSON.stringify(S.art[(k + 4) % 5]))),
        b("Add a goat", () => S.art[k].push({ s: k })), b("Add a tree", () => S.art[k].push({ tree: 1 })), b("Faint lines", () => onion = !onion, onion));
      paint();
    };
    const pos = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 200, (e.clientY - r.top) / r.height * 200].map(v => Math.round(v * 10) / 10); };
    pad.onpointerdown = e => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ } cur = { p: pos(e), w: width }; S.art[k].push(cur); paint(); };
    pad.onpointermove = e => { if (!cur) return; const [x, y] = pos(e), n = cur.p.length; if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) > 1.5) { cur.p.push(x, y); paint(); } };
    pad.onpointerup = pad.onpointercancel = () => cur = null;
    let st; const spin = el("button", { class: "btn plain", "aria-pressed": "true", onclick: () => { st.fast = !st.fast; spin.setAttribute("aria-pressed", String(st.fast)); } }, "Spinning");
    w.append(el("div", { class: "paint" }, el("div", {}, pad, thumbs, tools), el("div", {}, cup, el("div", { class: "row", style: "margin-top:1rem" }, spin, el("button", { class: "btn", onclick: () => done() }, "Take it to the kiln")))));
    st = Art.spinCup(cup, CupArt.painter(S.art)); st.fast = true; requestAnimationFrame(draw);
  },
  end(L) {
    G.s.world.pelu = 1; const goat = L.st.art.some(f => f.some(m => "s" in m));
    return { h: "Again", p: [goat ? "The goat goes up the tree." : "It moves.", "Amma does not say anything. Then Amma says, “Again.”", "You do it again. You do it until the cup is cold and your finger is sore, and one of the potters comes to see what the noise is, and stays.", "Nobody writes it down. Nobody here writes anything down. But next month there are three more cups like it on the shelf, and none of them is as good."],
      ground: { who: "Pelu", what: [`One small ${{ heart: "grey", edge: "buff", roof: "red" }[L.st.fire]} goblet with a crooked foot, found in a grave beside an adult, so somebody kept it for a lifetime.`, goat ? "Painted with a goat, five times. Catalogued as “repeated caprid motif”. It sits in a store room for years before anyone thinks to turn it." : "Painted with a subject the excavators could not identify, five times. It sits in a store room for years before anyone thinks to turn it.", "One fingerprint, very small, under the foot."] } };
  }
};
