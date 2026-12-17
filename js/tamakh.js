"use strict";
/* Tamakh, who holds the storehouse seal. Share out grain, spot the forged sealing, work out who is stealing. */
const GROUPS = [
  { id: "canal", n: "Canal crew", who: "Hurrak", need: 5, gives: "They dig the silt out. A clear canal is next year's harvest." },
  { id: "weave", n: "Weavers", who: "Senne", need: 4, gives: "Fed, their cloth is traded for 3 baskets by next season." },
  { id: "kiln", n: "Potters and kiln hands", who: "Dobi", need: 4, gives: "Fed, their jars bring in 2 baskets by next season." },
  { id: "lake", n: "Lake people", who: "the reed cutters", need: 3, gives: "Fed, they bring fish and birds worth 3 baskets." },
  { id: "old", n: "The old, the sick, the new mothers", who: "no one in particular", need: 3, gives: "They bring nothing. They are people's mothers." }
];
/* Each suspect has a thumb, a knot and a trace. The thief is whichever of the three you have fed least. */
const SUSPECTS = {
  canal: { n: "Hurrak", job: "canal foreman", thumb: "broad", knot: "left over right", trace: "river silt", why: "“Eleven people dig for you,” Hurrak says. “You never once sent enough for eleven. I can count too.”" },
  weave: { n: "Senne", job: "master weaver", thumb: "narrow", knot: "left over right", trace: "ash", why: "“I have four looms and nine children under them,” Senne says. “You could have come and looked.”" },
  kiln: { n: "Dobi", job: "kiln hand", thumb: "broad", knot: "right over left", trace: "ash", why: "“You cannot lift wet clay on half a bowl,” Dobi says. “I tried. Then I stopped trying.”" }
};

const Seal = {
  // an asymmetric 5×5 pattern, loosely like the compartmented stamp seals of the region
  make() { const b = Array(25).fill(0); for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { const v = chance(.5) ? 1 : 0; b[y * 5 + x] = v; b[y * 5 + 4 - x] = v; } b[12] = 1; let n = 0; while (n < 4) { const i = ri(0, 24); if (i % 5 !== 2) { b[i] ^= 1; n++; } } const m = Seal.flip(b); return b.filter((v, i) => v !== m[i]).length < 4 || b.reduce((a, v) => a + v) < 8 ? Seal.make() : b; },
  flip: b => b.map((_, i) => b[Math.floor(i / 5) * 5 + 4 - i % 5]),
  alter(b, n) { b = [...b]; shuffle([...Array(25).keys()]).slice(0, n).forEach(i => b[i] ^= 1); return b; },
  draw(cv, b, o = {}) {
    const [c, w] = Art.fit(cv), r = w * .46, u = w * .118, rot = o.rot || 0, rn = Art.rnd(o.seed || 5);
    c.translate(w / 2, w / 2); c.fillStyle = o.clay ? "#b98d62" : "#efe6cf"; c.beginPath();
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, q = r * (o.clay ? .93 + rn() * .08 : .97); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill();
    c.rotate(rot); c.strokeStyle = o.clay ? "#7a5331" : "#2a1a10"; c.lineWidth = w * .022; c.beginPath(); c.arc(0, 0, w * .4, 0, 7); c.stroke();
    b.forEach((v, i) => { const x = (i % 5 - 2.5) * u, y = (Math.floor(i / 5) - 2.5) * u; if (v) { if (o.clay) { c.fillStyle = "#d9b083"; c.fillRect(x + 2.5, y + 2.5, u - 2, u - 2); } c.fillStyle = o.clay ? "#6b4426" : "#2a1a10"; c.fillRect(x + 1, y + 1, u - 2.5, u - 2.5); } });
    if (o.clay) { c.fillStyle = "rgba(60,30,10,.25)"; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((rn() - .5) * w * .7, (rn() - .5) * w * .7, 1 + rn() * 1.6, 0, 7); c.fill(); } }
  }
};

const Tamakh = Lives.tamakh = {
  name: "Tamakh", job: "holds the storehouse seal", look: "store",
  blurb: "Share out the grain so that the canal runs, the looms move and nobody's grandmother starves. Then find out who has been opening your doors at night.",
  how: "Hard sums and a mystery", time: "about 10 minutes",
  stats: [["grain", "Baskets"], ["trust", "Trust", 6], ["canal", "Canal", 6]],
  start: () => ({ grain: 20, trust: 3, canal: 3, seal: Seal.make(), mood: { canal: 3, weave: 3, kiln: 3, lake: 3, old: 3 }, fed: { canal: 0, weave: 0, kiln: 0 }, in: 0, thief: null, clues: {}, met: {}, caught: 0, stolen: 0, flags: {} }),
  extra(L) {
    const S = L.st, c = S.clues, m = Object.keys(S.met); let h = "";
    if (S.thief) h += `<b>What the thief left</b><br>${["thumb", "trace", "knot"].map(k => c[k] ? { thumb: `A ${c[k]} thumb in the clay`, trace: `A trace of ${c[k]}`, knot: `Cord tied ${c[k]}` }[k] : "").filter(Boolean).join("<br>") || "Nothing yet"}`;
    if (m.length) h += `<br><br><b>Who you have met</b>${m.map(k => { const s = SUSPECTS[k]; return `<br>${s.n}: ${s.thumb} thumbs, ${s.trace}, ties ${s.knot}`; }).join("")}`;
    return h;
  },

  async turn(L, s) {
    const S = L.st, W = G.s.world;
    if (s === 0) {
      await UI.scene({ h: "A piece of bone", p: [
        "Your aunt held it for thirty years. It is a flat piece of bone the size of a thumb joint, cut on one face, with a hole for a cord. Pressed into wet clay over a knotted rope, it says: this door was shut by someone who will answer for it.",
        "Your aunt died when the river rose. This morning the cord was put round your neck, and then everyone went quiet and looked at you."],
        note: ["found", "Sealings from doors, jars and bags have been found here, and the impressions suggest bone seals were used more than bronze ones. About two-thirds of the seals from graves came from women's burials. Marta Ameri has argued from this that women controlled food storage and perhaps trade goods. It is a small sample, and she says so."] });
      const c = await UI.scene({ h: "Bronze", p: ["Before you have opened a single door, a man called Attun is standing in front of it. Attun's seal is bronze, and Attun wants you to notice.", "“Your aunt used to let me check the count,” Attun says. Your aunt used to say a lot of things about Attun, and that was not one of them."],
        c: [{ t: "“Then you will remember that she never did.”", s: "The lane enjoys this. +1 trust." }, { t: "“You may count. Bring baskets.”", s: "Attun pays 4 baskets for the privilege, and tells people you can be leaned on." }],
        note: ["likely", "At Shahr-i Sokhta the bronze seals come mostly from men's graves and the bone ones more often from women's. What that meant between people in a doorway is our invention."] });
      if (c === 0) UI.add("trust", 1); else { UI.add("grain", 4); UI.add("trust", -1); S.flags.attun = 1; }
    }
    if (s === 1) {
      const gain = 20 + S.canal * 3; W.canal = S.canal >= 3 ? "kept" : "silted";
      const c = await UI.scene({ h: "Barley to the rafters", p: [
        `${S.canal >= 4 ? "The canal held, the water went where it was told, and the threshing floors are gold from wall to wall." : S.canal >= 2 ? "The water reached most of the fields. The far ones are straw." : "Half the fields never saw water. People thresh what there is, slowly, to make it last."} ${gain} baskets are waiting at your door.`,
        "There are two measuring baskets on the hook. Your aunt showed you once, without comment, that one is slightly larger."],
        c: [{ t: "Use the same basket for taking in and giving out", s: `Take in ${gain} baskets. +1 trust.` }, { t: "Take in with the large one, give out with the small", s: `Take in ${gain + 8} baskets. Someone always notices.` }],
        note: ["invented", "Barley and wheat were staple crops across the region, and the city had to feed thousands of people who did not farm. The two baskets are borrowed from a complaint found in many later societies."] });
      UI.add("grain", gain + c * 8); UI.add("trust", c ? -2 : 1); if (c) S.flags.baskets = 1;
    }
    if (s === 2) {
      const c = await UI.scene({ h: "Fire in the wind", look: "fire", p: [
        "Someone leaves a kiln door open. On any other day it would be a ruined batch of pots. Today the wind takes a mouthful of sparks over the wall and onto the reed roofs.",
        "You have the only voice people are listening to."],
        c: [{ t: "Pull down the roofs between the fire and the storehouse", s: "It will work. Those are the weavers' roofs." }, { t: "Form a line from the river and fight it", s: "Costs 5 baskets if you are unlucky. Nobody's house is sacrificed." }],
        note: ["found", "The city is thought to have burned several times, and excavators found rooms full of ash and charred roof beams. That is where the modern name, Shahr-i Sokhta, the Burnt City, comes from. No one knows what its own people called it."] });
      if (c === 0) { S.mood.weave = Math.max(0, S.mood.weave - 1); S.fed.weave -= 2; S.flags.roofs = 1; await UI.scene({ h: "A gap in the street", p: "The fire reaches the gap, finds nothing, and dies sulking. Senne the weaver stands in a room with no roof and watches sand settle on the loom. “I know,” Senne says, before you speak." }); }
      else if (chance(.5)) { UI.add("trust", 1); await UI.scene({ h: "Wet to the elbows", p: "Two hundred people, a hundred jars, and more swearing than you knew the city had. It takes until dark. Nobody thanks you, because everybody did it." }); }
      else { UI.add("grain", -5); UI.add("trust", 1); await UI.scene({ h: "One corner lost", p: "The line holds nearly everywhere. The corner it does not hold is the corner with five baskets of seed barley in it. The neighbourhood smells of toast for a week, and nobody can bring themselves to make the joke." }); }
    }
    if (s === 3) {
      const c = await UI.scene({ h: "Someone counted here before", p: [
        "Clearing a collapsed room behind the storehouse, the crew turn up a lump of clay with rows of small marks pressed into it. Strokes, a shape like a comb, some round dents in threes.",
        "The oldest person in the lane has never seen such a thing. But you know what it is. It is somebody's count, and they were worried about it."],
        c: [{ t: "Put it back, and floor over it", s: "Let them keep their sums." }, { t: "Keep it on the shelf by the door", s: "It is good company." }, { t: "Wet it down for door clay", s: "Clay is clay. Saves a basket of effort." }],
        note: ["found", "Proto-Elamite tablets, from one of the world's earliest writing systems, have been found here. The script comes from farther west and is still largely undeciphered. It belongs to the city's early days, and as far as we know people here did not go on using it."] });
      S.flags.tablet = ["floor", "shelf", "clay"][c]; if (c === 2) UI.add("grain", 1); if (c === 0) UI.add("trust", 1);
    }
    await Tamakh.share(L, s);
    if (s === 0) await Tamakh.doors(L, s, true); else if (s < 4) await Tamakh.doors(L, s, false); else await Tamakh.judge(L);
    await Tamakh.close(L, s);
  },

  async share(L, s) {
    const S = L.st; const gone = k => S.mood[k] <= 0;
    const give = await UI.work({ h: ["The first sharing", "Sharing the harvest", "Sharing in the wind", "Sharing at low water", "The last sharing"][s], look: "store", p: [
      ["The next grain is the harvest, one season away. Nobody has ever managed to fill every bowl.", "The jars have never been this full, and they must last until next year's harvest.", "Three seasons to go, and the sand is in everything.", "The canal crew say the silt is worst now, and that now is when it can be dug.", "The last of the year. Whatever is left in the jars is seed for the next."][s]] },
      (w, done) => {
        const g = {}; GROUPS.forEach(x => g[x.id] = 0); const box = el("div", { class: "alloc" }), foot = el("p", { "aria-live": "polite" });
        const left = () => S.grain - GROUPS.reduce((a, x) => a + g[x.id], 0);
        const go = el("button", { class: "btn", onclick: () => done(g) }, "Share it out");
        const outs = GROUPS.map(x => {
          const out = el("output", {}), mood = el("span", {}), dis = gone(x.id);
          const b = d => el("button", { class: "btn plain", "aria-label": `${d > 0 ? "More" : "Less"} for ${x.n}`, onclick: () => { const v = g[x.id] + d; if (v < 0 || v > x.need || (d > 0 && left() < 1)) return; g[x.id] = v; upd(); } }, d > 0 ? "+" : "−");
          const m = b(-1), p = b(1);
          box.append(el("div", { class: "who" }, el("div", {}, el("b", {}, x.n), el("p", {}, dis ? "They have gone. Their houses are shut." : mood, dis ? "" : " " + x.gives)), dis ? el("span") : el("div", { class: "step" }, m, out, p)));
          return () => { if (dis) return; out.textContent = `${g[x.id]} of ${x.need}`; m.disabled = g[x.id] < 1; p.disabled = g[x.id] >= x.need || left() < 1; mood.textContent = ["", "About to leave.", "Angry.", "Patient.", "Content.", "Singing."][S.mood[x.id]]; };
        });
        const upd = () => { outs.forEach(f => f()); foot.innerHTML = `<b>${left()} baskets</b> stay in the jars.`; };
        w.append(box, foot, el("div", { class: "row" }, el("button", { class: "btn plain", onclick: () => { let guard = 60; GROUPS.forEach(x => g[x.id] = 0); while (guard-- && left() > 0) { const x = GROUPS.filter(x => !gone(x.id) && g[x.id] < x.need).sort((a, b) => g[a.id] / a.need - g[b.id] / b.need)[0]; if (!x) break; g[x.id]++; } upd(); } }, "Fill in evenly"), go)); upd();
      });
    let tot = 0, angry = [], gain = 0;
    for (const x of GROUPS) {
      if (gone(x.id)) continue; const f = give[x.id] / x.need; tot += give[x.id];
      S.mood[x.id] = clamp(S.mood[x.id] + (f >= 1 ? 1 : f >= .7 ? 0 : f >= .4 ? -1 : -2), 0, 5);
      if (x.id in S.fed) S.fed[x.id] += f; if (f < .5) angry.push(x); if (S.mood[x.id] === 0) UI.add("trust", -1);
      if (f >= 1) gain += { weave: 3, kiln: 2, lake: 3 }[x.id] || 0; else if (f >= .6) gain += { weave: 1, kiln: 1, lake: 1 }[x.id] || 0;
    }
    S.in = gain; UI.add("grain", -tot); UI.add("canal", gone("canal") ? -2 : give.canal >= 5 ? 1 : give.canal >= 3 ? 0 : give.canal ? -1 : -2);
    if (give.old === 0) UI.add("trust", -1); if (give.old >= 3) UI.add("trust", s % 2 ? 1 : 0);
    if (s === 1) { const k = Object.keys(S.fed).sort((a, b) => S.fed[a] - S.fed[b] || Math.random() - .5); S.thief = k[0]; }
    S.angry = angry.map(x => x.id);
  },

  async doors(L, s, practice) {
    const S = L.st, t = S.thief && SUSPECTS[S.thief]; const pr = Seal.flip(S.seal);
    const fake = s === 0 ? Seal.alter(pr, 4) : s === 1 ? Seal.alter(pr, 2) : s === 2 ? S.seal : Seal.alter(pr, 1);
    const n = s === 0 ? 3 : 6, bad = ri(0, n - 1);
    const ok = await UI.work({ h: practice ? "How a seal speaks" : ["", "A seal that is not yours", "Again, in the wind", "A better liar"][s], p: practice ? [
      "Every evening the doors are tied, the knot is buried in clay, and you press the bone into it. Every morning you check that the clay is still yours.",
      "A seal prints <b>backwards</b>, like a face in water. Learn your own mark. One of these three was pressed by a child next door, who has made a seal out of a date stone and is very proud."] : [
      ["", "Three baskets are gone from a room that was shut. The clay on the door is whole. So somebody broke it, took the grain, and sealed it again.", "Three more. Whoever it is has been practising on your doors, and has made one mistake that your aunt would have laughed at.", "Three more. This one is nearly perfect. One small square is wrong."][s],
      "Which of these did you not press? You get one good look before the morning crowd arrives."] }, (w, done) => {
      const own = el("canvas", { role: "img", "aria-label": "The carved face of your seal" }), im = s < 2 ? el("canvas", { role: "img", "aria-label": "How your seal prints in clay" }) : null, grid = el("div", { class: "clays" });
      let sel = -1; const go = el("button", { class: "btn", disabled: true, onclick: () => done(sel === bad) }, "This one is false");
      const cvs = [...Array(n)].map((_, i) => { const c = el("canvas"), b = el("button", { class: "clay", "aria-pressed": "false", "aria-label": `Sealing ${i + 1}. This is a visual puzzle.`, onclick: () => { sel = i; [...grid.children].forEach((q, j) => q.setAttribute("aria-pressed", String(j === i))); go.disabled = false; } }, c); grid.append(b); return c; });
      w.append(el("div", { class: "seals" }, el("div", {}, el("figure", {}, own, el("figcaption", {}, "Your seal")), im ? el("figure", {}, im, el("figcaption", {}, "How it prints")) : ""), el("div", {}, grid, el("div", { class: "row", style: "margin-top:1rem" }, go))));
      requestAnimationFrame(() => { Seal.draw(own, S.seal); if (im) Seal.draw(im, pr, { clay: 1 }); cvs.forEach((c, i) => Seal.draw(c, i === bad ? fake : pr, { clay: 1, rot: (Math.random() - .5) * .36, seed: 11 + i * 7 })); });
    });
    if (practice) { await UI.scene({ h: ok ? "You have the eye" : "Look again", p: ok ? "The child is delighted to be caught, and asks for the clay back." : "It was another one. The child next door is delighted, and tells everyone. You sit up that night with a lamp, pressing the bone into clay until you know it." }); return; }
    S.stolen += 3; UI.add("grain", -3);
    const order = ["thumb", "trace", "knot"], k = order[s - 1];
    if (ok) {
      S.caught++; S.clues[k] = t[k]; UI.stats();
      await UI.scene({ h: "There", p: [["", `In the edge of the false clay is a thumbprint that is not yours. It is <b>${t.thumb}</b>.`, `You crumble the false clay between your fingers. Mixed into it is a trace of <b>${t.trace}</b>.`, `Under the false clay the rope has been retied. The knot goes <b>${t.knot}</b>. Yours goes the other way round from most people's, so you notice knots.`][s]] });
    } else await UI.scene({ h: "You break the wrong one", p: "It was your own, and perfectly good. By the time you find the false one it has been handled by six helpful people and there is nothing left to learn from it." });
    const left = Object.keys(SUSPECTS).filter(x => !S.met[x]);
    if (left.length) {
      const c = await UI.scene({ h: "Whom do you visit?", p: "There are three people with the skill to carve a seal and the nerve to use it. You have time to take bread to one of them, and to look at their hands.",
        c: left.map(x => ({ t: `${SUSPECTS[x].n}, ${SUSPECTS[x].job}`, s: { canal: "Digs your canal. Sings while doing it.", weave: "Runs the looms by the north wall.", kiln: "Minds the fires at night. Awake when others are not." }[x] })) });
      const x = left[c], q = SUSPECTS[x]; S.met[x] = 1; S.mood[x] = clamp(S.mood[x] + 1, 0, 5); UI.stats();
      await UI.scene({ h: `Bread with ${q.n}`, look: x === "kiln" ? "kiln" : x === "canal" ? "city" : "store", p: [
        { canal: "Hurrak eats standing up. The hands are broad as spades and the river is in every crease of them, grey silt to the elbow. When Hurrak ties up the bread cloth it goes left over right.", weave: "Senne has narrow, quick hands and does not stop working to talk to you. The dye hearth is in the same room, and there is ash on everything, including the baby. Senne ties off a thread left over right.", kiln: "Dobi has thumbs like the heel of a loaf, good for wedging clay. There is kiln ash in both eyebrows. Dobi ties the bread into a bundle for later, right over left, and thanks you twice." }[x],
        S.fed[x] < (s + 1) * .7 ? "The bowl by the door is empty, and has been washed, and has been put where you will see it." : "There is food in the house. You are glad, and you keep looking at the hands."] });
    }
  },

  async judge(L) {
    const S = L.st, ids = Object.keys(SUSPECTS);
    const c = await UI.scene({ h: "Nine baskets", p: ["Nine baskets in three seasons. The lane knows. Attun knows, and has been saying so near open doors. It is the Cold, and people are asking whose name you will say.", S.caught ? "You go over what you have. A print, a trace, a knot, and the hands you have looked at." : "You have no evidence at all. You have a feeling, and feelings are how Attun does it."],
      c: [...ids.map(x => ({ t: `${SUSPECTS[x].n}, ${SUSPECTS[x].job}`, s: S.met[x] ? `${SUSPECTS[x].thumb} thumbs, ${SUSPECTS[x].trace}, ties ${SUSPECTS[x].knot}` : "You never visited." })), { t: "Say no name", s: "Tell the lane that the count was wrong, and that the mistake was yours." }] });
    if (c === 3) { S.flags.judge = "silent"; G.s.world.thief = "silent"; UI.add("trust", -1); await UI.scene({ h: "“My mistake”", p: "Nobody believes you, and several people respect it. The stealing stops that night. A week later there is a small bundle at your door with no mark on it. Inside is a bone seal, very nearly yours, snapped in half." }); return; }
    const x = ids[c], q = SUSPECTS[x];
    if (x !== S.thief) { S.flags.judge = "wrong"; G.s.world.thief = "wrong"; S.mood[x] = 0; UI.add("trust", -2); await UI.scene({ h: "The wrong door", p: [`${q.n} looks at you for a long moment, then holds out both hands so that everyone can see them. They do not match. You can tell from the faces in the lane before you can tell from the clay.`, `${q.n} is gone by morning, with a family and a trade. ${SUSPECTS[S.thief].n} comes to you after dark and says, very quietly, whose door it should have been.`] }); return; }
    const d = await UI.scene({ h: `${q.n}`, p: [`You say it in the storehouse, not in the lane. There is no denial. ${q.why}`, S.fed[x] < 4.4 ? "You look at your own tallies. It is true. Of all the people who keep the city working, you fed these the least." : "You look at your own tallies. By your count they were fed as well as anyone. By their count there were always more mouths than you had written down."],
      c: [{ t: "“Then you will leave the city.”", s: "It is what your aunt would have done. Attun approves." }, { t: "“Then you will repay it in work, and I will feed your people.”", s: "Costs 4 baskets now. You will have to explain it." }, { t: "“Then carve me a better seal.”", s: "Nobody else finds out. You gain the best pair of hands in the city, and a secret." }] });
    S.flags.judge = ["exile", "work", "seal"][d]; G.s.world.thief = S.flags.judge; G.s.world.thiefName = q.n;
    if (d === 0) { S.mood[x] = Math.max(0, S.mood[x] - 2); } if (d === 1) { UI.add("grain", -4); UI.add("trust", 2); S.mood[x] = 4; } if (d === 2) { UI.add("trust", 1); S.mood[x] = 4; }
    await UI.scene({ h: ["The road south", "Explaining it", "A very good seal"][d], p: [`${q.n} goes at first light. People watch from roofs, and nobody says the thing you expected, which was well done.`, `You explain it badly, standing on a jar. Then somebody's grandmother says, “So you were wrong, and now you are less wrong,” and that seems to settle it.`, `It takes ${q.n} four evenings. It is deep, crisp and slightly lopsided, and no one alive could copy it, with one exception.`][d] });
  },

  async close(L, s) {
    const S = L.st; if (S.in) UI.add("grain", S.in);
    const left = GROUPS.filter(x => S.mood[x.id] <= 0 && !S.flags["left_" + x.id]); left.forEach(x => S.flags["left_" + x.id] = 1);
    const bits = [];
    if (S.in) bits.push(`Cloth, jars and lake fish are traded away up and down the river, and come home as ${plur(S.in, "basket")} of grain.`); else bits.push("Nothing comes in. Hungry people do not weave, fire jars or cut reeds.");
    if (left.length) bits.push(`In the night, people leave. ${left.map(x => x.n).join(" and ")}: houses tied shut, no clay on the knots, because they are not coming back to check.`);
    else if (S.angry && S.angry.length) bits.push(`${S.angry.map(i => GROUPS.find(g => g.id === i).n).join(" and ")}: you hear about it at the well, in the form of a silence.`);
    if (S.grain <= 3 && s < 4) bits.push("You can see the bottom of the last jar. You seal the door anyway.");
    await UI.scene({ h: ["High water goes down", "The threshing floors are swept", "The wind drops", "Geese on the lake", "You hang up the cord"][s], p: bits });
  },

  end(L) {
    const S = L.st, f = S.flags, left = GROUPS.filter(x => S.mood[x.id] <= 0);
    G.s.world.tamakh = 1; G.s.world.canal = S.canal >= 3 ? "kept" : "silted";
    return { h: "Every door tied", p: [
      `${S.grain >= 12 ? `${S.grain} baskets in the jars. Your aunt, on her best year, had ten, and mentioned it often.` : S.grain >= 5 ? `${S.grain} baskets in the jars, enough for seed and a little over.` : "Almost nothing in the jars. The seed barley is spoken for twice."} ${S.canal >= 4 ? "The canal is clear to the far fields." : S.canal >= 2 ? "The canal will need a hard spring." : "The canal is a long shallow garden of reeds."}`,
      left.length ? `${left.map(x => x.n).join(", ")}: gone, to the lake or the hills or cousins upriver. A city can lose people a few houses at a time without anyone deciding to.` : "Nobody left. You count the cooking smoke from the roof to be sure, and then count it again because you enjoy it.",
      S.trust >= 5 ? "Children have started playing at being you. They are very stern about it." : S.trust >= 3 ? "People still check your count. They have stopped checking it twice." : "People count their own baskets in front of you now, out loud."],
      ground: { who: "Tamakh", what: [
        "Grave of an adult. Near one hand, a flat bone seal, worn almost smooth. Two bowls, one inside the other.",
        f.judge === "seal" ? "A second seal, better cut and slightly lopsided, hidden under the head. “Function unclear.”" : f.judge === "silent" ? "Half of a second seal, deliberately snapped. “Function unclear.”" : "Hundreds of broken lumps of clay in the rubbish outside, each with the mark of a knot on the back.",
        f.tablet === "floor" ? "Beneath a later floor, carefully placed, a tablet far older than the room." : f.tablet === "shelf" ? "An old tablet, found in the wrong layer. It will confuse the dating for thirty years." : "A door sealing with three faint round dents in it, which no one can explain."] } };
  }
};
