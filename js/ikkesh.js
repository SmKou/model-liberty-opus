"use strict";
/* Ikkesh, who walks. Twenty marches, four donkeys, three promises, and not enough time for all three. */
const TOWNS = {
  city: { n: "The city", x: 300, y: 170, l: [288, 214, "end"], look: "city", d: "Home, at the end of the river." },
  four: { n: "Four-Wall Town", x: 490, y: 130, l: [500, 100, "end"], look: "city", d: "Five days upriver by a fast rumour. Thick walls, thin beer. They paint pots nearly like ours, and say the same about us." },
  blue: { n: "The Blue Valley", x: 690, y: 45, l: [690, 92, "middle"], look: "hills", d: "As far up as donkeys will go. Men come down from higher still with sacks of stone on their backs and do not talk much." },
  red: { n: "Red Hill market", x: 640, y: 225, l: [690, 272, "middle"], look: "hills", d: "A market under red cliffs, where the plateau falls away towards hot country. Everyone here is from somewhere else." },
  shell: { n: "The shell coast", x: 470, y: 345, l: [496, 354, "start"], look: "lake", d: "Water to the edge of the world, and it is salt. You tasted it to be sure." },
  salt: { n: "Salt-Edge Town", x: 75, y: 190, l: [40, 236, "start"], look: "city", d: "A green oasis on the far side of the worst desert anyone has a word for. Metal smoke, and carved dark pots." }
};
const LEGS = [ // [a, b, marches, water per march, look]
  ["city", "four", 3, 0, "road"], ["four", "blue", 4, 1, "hills"], ["four", "red", 2, 1, "hills"],
  ["red", "shell", 3, 1, "hills"], ["city", "shell", 4, 2, "road"], ["city", "salt", 3, 2, "road"]];
const low = k => TOWNS[k].n.replace(/^The/, "the");
const TNAMES = Object.keys(TOWNS);
const GOODS = { //        city four blue red shell salt
  bowl: { n: "Alabaster bowls", p: [2, 4, 6, 5, 4, 4] },
  cloth: { n: "Woollen cloth", p: [2, 3, 5, 3, 4, 5] },
  fish: { n: "Dried lake fish", p: [1, 2, 4, 2, 1, 3] },
  jar: { n: "Painted jars", p: [4, 3, 4, 1, 3, 5] },
  stone: { n: "Blue stone", p: [7, 5, 2, 7, 8, 9] },
  copper: { n: "Copper", p: [6, 5, 6, 5, 7, 2] },
  shell: { n: "Shell bangles", p: [6, 6, 8, 5, 1, 7] },
  pot: { n: "Carved dark pots", p: [7, 6, 8, 7, 7, 3] }
};
const MARCHES = 20;

const Ikkesh = Lives.ikkesh = {
  name: "Ikkesh", job: "walks with donkeys", look: "road",
  blurb: "Twenty marches until the Cold shuts the passes. Plan a route, carry more water than you think you need, and decide which promises you can keep.",
  how: "Route, load and luck", time: "about 10 minutes",
  stats: [["knots", "Credit knots"], ["water", "Water skins"], ["team", "Donkeys", 10]],
  start: () => ({ knots: 14, water: 0, team: 10, donkeys: 4, m: 0, at: "city", goods: {}, pal: null, used: [], seen: ["city"], flags: {}, sold: {}, stuck: false }),
  cap: S => S.donkeys * 4,
  load: S => S.water + Object.values(S.goods).reduce((a, b) => a + b, 0),
  season: S => Math.min(4, Math.floor(S.m / 4)),
  extra(L) {
    const S = L.st, g = Object.entries(S.goods).filter(x => x[1] > 0);
    return `<b>${MARCHES - S.m}</b> marches before the Cold ends<br><b>${Ikkesh.load(S)}</b> of ${Ikkesh.cap(S)} packs full, on ${plur(S.donkeys, "donkey")}${g.length ? "<br><br>" + g.map(([k, n]) => `${n} × ${GOODS[k].n.toLowerCase()}`).join("<br>") : ""}<br><br><b>Promised</b><br>2 blue stone to Odru<br>2 copper to Tamakh<br>1 shell bangle to Pelu`;
  },
  // fewest marches home from a town
  home(from) { const d = { city: 0 }; for (let i = 0; i < 6; i++) for (const [a, b, m] of LEGS) { if (a in d) d[b] = Math.min(d[b] ?? 99, d[a] + m); if (b in d) d[a] = Math.min(d[a] ?? 99, d[b] + m); } return d[from]; },

  async run(L) {
    const S = L.st;
    if (!S.pal) {
      UI.frame(L, 0, "city");
      await UI.scene({ h: "Four donkeys and a rope", p: [
        "You are Ikkesh. You were born in the city and have spent perhaps a third of your life in it. The rest has been walked.",
        "The donkeys are called First, Second, Biter and the Widow. They are in good condition. So are you, if nobody looks at your feet.",
        "Three people have stopped you this week. Odru wants <b>blue stone</b> from the mountains. Tamakh wants <b>copper</b> from across the salt desert. Pelu, the potter's child, wants <b>a shell</b>, to find out whether the sea is really in it. You said yes to all three. You always do."],
        note: ["found", "The city had links with Mundigak in Afghanistan, the Quetta valley, Bampur, and the Makran coast of the Arabian Sea. Lapis very probably came from Badakhshan by way of Mundigak. Our towns are loose stand-ins for such places, with invented names. The distances are squeezed to fit a year, and the prices are made up."] });
      const c = await UI.scene({ h: "Who walks with you?", p: "Nobody sensible goes alone.", c: [
        { t: "Lal, who is seventy and has been everywhere", s: "Knows the wells. Every desert march needs 1 less water." },
        { t: "Kess, who could sell sand here", s: "Everything you sell fetches 1 more knot." },
        { t: "Runa, who talks to donkeys", s: "Donkeys tire half as fast, and are never lost." }] });
      S.pal = ["Lal", "Kess", "Runa"][c]; G.save();
    }
    while (S.m < MARCHES) {
      G.save(); UI.frame(L, Ikkesh.season(S), TOWNS[S.at].look);
      const next = await Ikkesh.town(L);
      if (!S.seen.includes(S.at)) S.seen.push(S.at);
      if (!next) break;
      await Ikkesh.leg(L, next);
    }
    UI.frame(L, 4, S.at === "city" ? "city" : "road");
  },

  async town(L) {
    const S = L.st, T = TOWNS[S.at], i = TNAMES.indexOf(S.at), first = !S.seen.includes(S.at) || (S.at === "city" && S.m === 0);
    S.sold = {}; UI.add("team", 4); S.water = 0; UI.fxq = UI.fxq.filter(x => x[1] !== "Water skins");
    if (S.at === "city" && S.m > 0) {
      const c = await UI.scene({ h: "Home, for now", look: "city", p: ["You smell it before you see it: river mud, kiln smoke, fish. Children run out to count the donkeys.", `There are ${MARCHES - S.m} marches left in the year.`], c: [{ t: "Unload and stay home", s: "End the year here and keep what promises you can." }, { t: "Trade, and go out again", s: "The shortest round trip is 6 marches, by the river or the desert.", off: MARCHES - S.m < 6 }] });
      if (c === 0) return null;
    }
    const enc = Ikkesh.townEvent(L); if (enc) await enc();
    return UI.work({ h: T.n, look: T.look, p: [first ? T.d : pick(["They remember you, or the donkeys.", "Nothing has changed except the price of everything.", "Someone has already told them what you are carrying."]), "Sell first, then load, then choose the road. <b>Each skin of water takes a pack that could have held goods.</b>"] }, (w, done) => {
      let to = null; const tbl = el("table", { class: "trade" }), map = el("div"), foot = el("div");
      const price = k => Math.max(1, GOODS[k].p[i] - Math.floor((S.sold[k] || 0) / 2));
      const draw = () => {
        UI.stats(); const free = Ikkesh.cap(S) - Ikkesh.load(S);
        const local = Object.keys(GOODS).filter(k => S.goods[k] > 0 || GOODS[k].p[i] <= 3);
        tbl.replaceChildren(el("tr", {}, ["Goods", "Price", "You have", ""].map(x => el("th", { scope: "col" }, x))), ...local.map(k => {
          const makes = GOODS[k].p[i] <= 3, p = price(k), sp = p + (S.pal === "Kess" && !makes ? 1 : 0);
          return el("tr", {}, el("td", {}, GOODS[k].n, makes ? el("small", {}, "Plentiful here") : ""), el("td", {}, String(makes ? p : sp)), el("td", {}, String(S.goods[k] || 0)),
            el("td", {}, el("div", { class: "row" },
              el("button", { class: "btn plain", "aria-label": `Sell one: ${GOODS[k].n}`, disabled: !S.goods[k], onclick: () => { S.goods[k]--; S.knots += makes ? p : sp; if (!makes) S.sold[k] = (S.sold[k] || 0) + 1; draw(); } }, "Sell"),
              makes ? el("button", { class: "btn", "aria-label": `Buy one: ${GOODS[k].n}`, disabled: S.knots < p || free < 1, onclick: () => { S.goods[k] = (S.goods[k] || 0) + 1; S.knots -= p; draw(); } }, "Buy") : "")));
        }));
        const b = (t, f, off) => el("button", { class: "btn plain", disabled: off, onclick: () => { f(); draw(); } }, t);
        const leg = to && LEGS.find(l => l.includes(S.at) && l.includes(to)); const need = leg ? Ikkesh.need(S, leg) : 0;
        const late = leg ? MARCHES - S.m - leg[2] - Ikkesh.home(to) : 0;
        foot.replaceChildren(el("div", { class: "row" }, el("b", {}, `Water: ${plur(S.water, "skin")}`), b("Empty one", () => S.water--, S.water < 1), b("Fill one", () => S.water++, free < 1), b("Fill the rest", () => S.water += free, free < 1), leg && need > S.water ? b(`Fill for this road`, () => S.water += Math.min(free, need - S.water), free < 1) : ""),
          el("p", { "aria-live": "polite", style: "margin-top:1rem" }, leg ? `${plur(leg[2], "march", "marches")} to ${low(to)}. ${need ? `By day it will drink ${plur(need, "skin")}${S.water < need ? ", and you have " + S.water : ""}.` : "The river is beside you all the way, so you need no water."}${late < 0 ? " You will not get home from there before the year ends." : late === 0 ? " From there you would have to turn straight for home." : ""}` : "Choose a town on the map."),
          el("div", { class: "row" }, el("button", { class: "btn", disabled: !to, onclick: () => done(to) }, to ? `Set out for ${low(to)}` : "Set out"), el("button", { class: "btn plain", onclick: () => done(null) }, S.at === "city" ? "Unload and end the year" : "Winter here, and end the year")));
        map.replaceChildren(Ikkesh.map(S, to, t => { to = t; draw(); }));
      };
      w.append(tbl, map, foot); draw();
    });
  },
  drink(S, leg) { const base = leg[3] + (Ikkesh.season(S) === 2 && leg[3] ? 1 : 0); return Math.max(0, base - (S.pal === "Lal" && leg[3] === 2 ? 1 : 0)); },
  need(S, leg) { let n = 0; const m = S.m; for (let i = 0; i < leg[2]; i++) { n += Ikkesh.drink(S, leg); S.m++; } S.m = m; return n; },

  map(S, to, choose) {
    const ns = "http://www.w3.org/2000/svg", s = (t, a, ...k) => { const e = document.createElementNS(ns, t); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; };
    const v = s("svg", { viewBox: "0 0 800 416", class: "map", role: "group", "aria-label": "Map of the roads" });
    for (let i = 0; i < 5; i++) { const x = 560 + i * 48, y = 30 + (i % 2) * 18; v.append(s("path", { d: `M${x - 34} ${y + 62}L${x} ${y}L${x + 34} ${y + 62}M${x} ${y}L${x + 12} ${y + 62}M${x} ${y}L${x + 23} ${y + 62}`, fill: "none", stroke: "var(--ink)", "stroke-width": 1.5, opacity: .4 })); }
    for (let i = 0; i < 3; i++) v.append(s("path", { d: `M${300 - i * 8} ${236 + i * 10}q10 -7 20 0t20 0t20 0${i === 1 ? "t20 0" : ""}`, fill: "none", stroke: "var(--ink)", "stroke-width": 2, opacity: .6 }));
    for (let i = 0; i < 14; i++) v.append(s("circle", { cx: 140 + i * 37 % 110, cy: 130 + i * 53 % 110, r: 2, fill: "var(--ink)", opacity: .5 }));
    for (let i = 0; i < 2; i++) { let d = `M330 ${388 + i * 12}`; for (let x = 0; x < 13; x++) d += "q9 -8 18 0t18 0"; v.append(s("path", { d, fill: "none", stroke: "var(--ink)", "stroke-width": 2, opacity: .6 })); }
    const open = [];
    for (const l of LEGS) { const a = TOWNS[l[0]], b = TOWNS[l[1]], mine = l[0] === S.at || l[1] === S.at, o = l[0] === S.at ? l[1] : l[0]; if (mine) open.push(o); v.append(s("path", { d: `M${a.x} ${a.y}L${b.x} ${b.y}`, class: "leg" + (mine && o === to ? " legon" : "") }));
      const tx = s("text", { x: (a.x + b.x) / 2 + 8, y: (a.y + b.y) / 2 - 8 }, String(l[2])); v.append(tx); }
    for (const k of TNAMES) {
      const T = TOWNS[k], can = open.includes(k), here = k === S.at;
      const g = s("g", can ? { tabindex: 0, role: "button", style: "cursor:pointer", "aria-label": `Go to ${T.n}`, "aria-pressed": String(k === to) } : { opacity: here ? 1 : .55 });
      g.append(s("circle", { cx: T.x, cy: T.y, r: 34, fill: "transparent" }), s("rect", { x: T.x - 13, y: T.y - 13, width: 26, height: 26, fill: k === to ? "var(--acc)" : here ? "var(--ink)" : "var(--bg)", stroke: "var(--ink)", "stroke-width": 3 }));
      g.append(s("text", { x: T.l[0], y: T.l[1], "text-anchor": T.l[2] }, T.n));
      if (can) { g.onclick = () => choose(k); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(k); } }; }
      v.append(g);
    }
    return v;
  },

  async leg(L, to) {
    const S = L.st, leg = LEGS.find(l => l.includes(S.at) && l.includes(to)); let events = 0;
    for (let n = 0; n < leg[2] && S.m < MARCHES; n++) {
      UI.frame(L, Ikkesh.season(S), leg[4]); const w = Ikkesh.drink(S, leg), se = Ikkesh.season(S);
      const c = await UI.scene({ h: `To ${low(to)}`, look: leg[4], p: [`${["First march", "Second march", "Third march", "Fourth march"][n]} of ${leg[2]}. ${pick(leg[3] === 0 ? ["The river keeps you company on the left.", "Tamarisk, frogs, and the same heron, or a series of similar herons.", "Good grazing. Biter bites no one, which worries you."] : leg[3] === 2 ? ["The ground is white and crunches.", "No birds. You notice when there are no birds.", "Black stones, then white ground, then black stones.", "The horizon wobbles. You do not look at it."] : ["The track climbs, thinks better of it, and climbs again.", "Stone underfoot. You walk ahead and kick the sharp ones aside.", "Somebody's goats watch you from somewhere vertical."])}`,
        se === 2 && leg[3] ? "The wind takes water out of everything." : se === 4 && leg[4] === "hills" ? "There is ice in the hoofprints." : null],
        c: [{ t: "Walk by day", s: w ? `Uses ${plur(w, "skin")} of water.` : "Water is free by the river." }, { t: "Walk by night", s: w > 1 ? `Uses ${plur(w - 1, "skin")}. Stones are harder to see.` : "Uses no water. Stones are harder to see." }, { t: "Rest here first", s: `Donkeys recover 3. Uses a march${w ? " and 1 water" : ""}.`, off: S.m + (leg[2] - n) >= MARCHES }] });
      const pay = q => { if (S.water >= q) UI.add("water", -q); else { const lack = q - S.water; UI.add("water", -S.water); UI.add("team", -3 * lack); S.flags.thirst = 1; } };
      if (c === 2) { S.m++; n--; UI.add("team", 3); if (w) pay(1); await Ikkesh.lame(L); continue; }
      S.m++; pay(c === 1 ? Math.max(0, w - 1) : w);
      UI.add("team", -(S.pal === "Runa" ? (n % 2 ? 1 : 0) : 1) - (se === 4 && leg[4] === "hills" ? 1 : 0));
      if (c === 1 && chance(.3)) { UI.add("team", -2); await UI.scene({ h: "A stone in the dark", p: pick(["The Widow goes down on one knee, gets up, and gives you a look you deserve.", "You walk for an hour in the wrong direction under beautiful stars."]) }); }
      else if (chance(events === 0 && n === leg[2] - 1 ? .95 : .6)) { if (await Ikkesh.event(L, leg, to)) events++; }
      await Ikkesh.lame(L);
    }
    S.at = to; G.save();
  },
  async lame(L) {
    const S = L.st; if (S.team > 2 || S.donkeys <= 1) { if (S.team < 1) UI.add("team", 1); return; }
    if (S.pal === "Runa") { UI.add("team", 2); if (!S.flags.runa) { S.flags.runa = 1; await UI.scene({ h: "Runa sits down", p: "Runa sits down in front of the Widow and talks for a long time. You catch some of it. It is mostly about barley. Eventually the Widow gets up." }); } return; }
    const who = ["", "First", "Second", "Biter", "The Widow"][S.donkeys]; S.donkeys--; UI.add("team", 4);
    let over = Ikkesh.load(S) - Ikkesh.cap(S); const lost = {};
    while (over-- > 0) { const k = Object.keys(S.goods).filter(x => S.goods[x] > 0).sort((a, b) => GOODS[a].p[0] - GOODS[b].p[0])[0]; if (k) { S.goods[k]--; lost[k] = (lost[k] || 0) + 1; } else S.water--; }
    const l = Object.entries(lost).map(([k, n]) => `${n} × ${GOODS[k].n.toLowerCase()}`).join(", ");
    await UI.scene({ h: `${who} lies down`, p: [`${who} lies down on the track and will not get up again. You sit there until it is over. Nobody hurries you.`, l ? `There are too few backs now. You leave ${l} under a cairn, where someone else will find it and think the world is kind.` : "You share the load out among the rest and go on."] });
  },

  townEvent(L) {
    const S = L.st, w = G.s.world;
    if (S.at === "red" && !S.flags.exile && (w.thief === "exile" || w.thief === "wrong")) { S.flags.exile = 1; return async () => { const c = await UI.scene({ h: "Someone from home", p: [`In the market there is a face from your own lane. ${w.thief === "exile" ? w.thiefName + " is" : "It is someone who was"} carrying other people's baskets for bread. “The storehouse said a name,” comes the explanation, “and it was mine.”`], c: [{ t: "Buy them a meal and carry a message home", s: "2 knots.", off: S.knots < 2 }, { t: "Nod, and move on", s: "You do have to live there." }] }); if (c === 0) { UI.add("knots", -2); S.flags.message = 1; } }; }
    if (S.at === "four" && !S.flags.four) { S.flags.four = 1; return async () => { const c = await UI.scene({ h: "“Say something in your language”", p: "The children of Four-Wall Town have decided that your accent is the funniest thing to come down the road this year. An old woman offers you soup if you will keep talking.", c: [{ t: "Tell them about the tall woman with the gold eye", s: "Nobody believes you. Donkeys rest and eat well." }, { t: "Teach them the rude word for “barley”", s: "They believe you completely. Donkeys rest and eat well." }] }); S.flags.word = c; UI.add("team", 2); }; }
    if (S.at === "shell" && !S.flags.sea) { S.flags.sea = 1; return async () => { await UI.scene({ h: "The sea is in it", look: "lake", p: "You hold the first shell to your ear, feeling foolish. Then you hold it there for rather a long time. You will have to tell Pelu that it is true, and that you have no idea how.", note: ["likely", "Marine shell travelled far inland in this period, and pottery shows contact between the city and the Makran coast, some 400 to 500 km south. No one has proof of a trip like this one."] }); }; }
    return null;
  },

  async event(L, leg, to) {
    const S = L.st, w = G.s.world, se = Ikkesh.season(S), any = () => Object.keys(S.goods).filter(k => S.goods[k] > 0), take = k => S.goods[k]--;
    const E = [
      { id: "well", if: leg[3] > 0, f: async () => { const c = await UI.scene({ h: "A well with a lid", p: ["There is a stone on the well, and clay on the stone, and somebody's seal in the clay. It is not a seal you know. There is no one in sight.", S.pal === "Lal" ? "“That's the goat people,” Lal says. “Leave something. They will know.”" : "You are not out of water. You are not full, either."], c: [{ t: "Break the clay and drink", s: "Fill what packs you can. No payment." }, { t: "Break it, drink, and leave goods on the stone", s: any().length ? `Costs 1 of your ${GOODS[any()[0]].n.toLowerCase()}.` : "You have nothing to leave.", off: !any().length }, { t: "Leave it shut", s: "Somebody is counting on it." }] }); if (c < 2) { UI.add("water", Math.min(3, Ikkesh.cap(S) - Ikkesh.load(S) + (c === 1 ? 1 : 0))); UI.add("team", 1); } if (c === 1) { take(any()[0]); S.flags.well = "paid"; } if (c === 0) S.flags.well = "broke"; } },
      { id: "back", if: S.flags.well === "broke", f: async () => { UI.add("knots", -Math.min(4, S.knots)); await UI.scene({ h: "The goat people", p: "Six of them are sitting on the track, quite relaxed, with a lump of dried clay. They turn it over to show you the broken seal. It costs you up to four knots and a long lecture, and you agree with every word of it." }); } },
      { id: "friends", if: S.flags.well === "paid", f: async () => { UI.add("water", Math.min(2, Ikkesh.cap(S) - Ikkesh.load(S))); UI.add("team", 2); await UI.scene({ h: "The goat people", p: "Six of them are sitting on the track. One is holding what you left on the well. They feed you something made of sour milk, refuse to say what, and walk with you until dark." }); } },
      { id: "storm", if: se === 2, f: async () => { const c = await UI.scene({ h: "A brown wall", p: "The horizon stands up. You have about as long as it takes to say so.", c: [{ t: "Lie down behind the donkeys", s: "Lose a march. Everyone lives.", off: S.m >= MARCHES - 1 }, { t: "Rope up and keep walking", s: "Donkeys lose 2, and something may blow away." }] }); if (c === 0) { S.m++; S.flags.storm = 1; } else { UI.add("team", -2); const k = any(); if (k.length && chance(.5)) { const g = pick(k); take(g); await UI.scene({ h: "Counting afterwards", p: `One load of ${GOODS[g].n.toLowerCase()} is gone. You have sand in places that will take a week to find.` }); } } } },
      { id: "trader", if: true, f: async () => { const mine = any()[0]; if (!mine) return false; const g = pick(["jar", "copper", "pot", "stone"].filter(x => x !== mine)); const c = await UI.scene({ h: "Coming the other way", p: [`Another string of donkeys, and somebody as tired as you. No language in common. The other trader sets down one of their <b>${GOODS[g].n.toLowerCase()}</b> and looks at your <b>${GOODS[mine].n.toLowerCase()}</b>, and holds up two fingers.`], c: [{ t: "Two for one. Agree.", s: `Give 2 × ${GOODS[mine].n.toLowerCase()}.`, off: S.goods[mine] < 2 }, { t: "Hold up one finger, and wait", s: "Waiting is most of the trade." }, { t: "Share bread and go on", s: "No deal. Donkeys rest 1." }] }); if (c === 0) { S.goods[mine] -= 2; S.goods[g] = (S.goods[g] || 0) + 1; } if (c === 1) { if (chance(.55)) { take(mine); S.goods[g] = (S.goods[g] || 0) + 1; await UI.scene({ h: "One finger", p: "It takes until the shadows move. Then the trader laughs, takes yours, and pushes theirs across. You have both been robbed, and you are both delighted." }); } else await UI.scene({ h: "Two fingers", p: "Two fingers. Two fingers. Two fingers. You part on excellent terms with nothing exchanged." }); } if (c === 2) UI.add("team", 1); } },
      { id: "biter", if: S.donkeys >= 3, f: async () => { const c = await UI.scene({ h: "Biter has opinions", p: "Biter has stopped at the edge of a dry wash and will not cross. There is nothing wrong with it. You have crossed it nine times.", c: [{ t: "Trust the donkey, and go round", s: "Donkeys lose 1 on the longer path." }, { t: "Pull", s: "You are, after all, in charge." }] }); if (c === 0) { UI.add("team", -1); await UI.scene({ h: "Water, out of nowhere", p: "You are a hundred paces up the bank when it comes down the wash, brown and loud and carrying a tree. It rained somewhere yesterday. Nobody says anything. Biter gets the good barley." }); } else if (chance(.6)) { UI.add("team", -3); const k = any(); if (k.length) take(pick(k)); await UI.scene({ h: "Water, out of nowhere", p: `You are halfway over when it comes down the wash, carrying a tree. You all get out. ${k.length ? "One load does not." : ""} Biter does not look at you for two days.` }); } else await UI.scene({ h: "Nothing happens", p: "Nothing at all happens. Biter seems as surprised as anyone." }); } },
      { id: "grave", if: leg[3] > 0, f: async () => { const c = await UI.scene({ h: "A pile of stones", p: "It is a traveller's grave, made in a hurry. The wind has opened one side of it. A copper pin is showing.", c: [{ t: "Take the pin, and close the grave", s: "1 copper. The dead do not need to fasten anything." , off: Ikkesh.load(S) >= Ikkesh.cap(S) }, { t: "Close the grave", s: "It takes a while to find enough stones." }] }); if (c === 0) { S.goods.copper = (S.goods.copper || 0) + 1; S.flags.pin = 1; } else { UI.add("team", -1); S.flags.grave = 1; } } },
      { id: "stars", if: true, f: async () => { await UI.scene({ h: "Nothing happens", p: [{ Lal: "Lal tells a story about a year the river came from the wrong direction. It was sixty years ago, or six hundred. “The city was over <i>there</i> then,” Lal says, pointing at nothing.", Kess: "Kess spends the whole evening explaining how to sell a lame donkey, and then admits to having bought one.", Runa: "Runa is teaching the Widow to shake her head at the word “salt”. It is coming along." }[S.pal], "The fire is tamarisk and burns blue at the edges. It is a good night, and there will be no trace of it."], note: ["invented", "Donkeys were the pack animals of western Asia in this period, and trade on this scale meant somebody walked. Those people left almost nothing behind."] }); UI.add("team", 1); } },
      { id: "child", if: leg[3] < 2, f: async () => { const c = await UI.scene({ h: "A house with no smoke", p: "There is a child of about six at the edge of the track, alone, holding a goat by the horn. The child says the family is “over there”, and points at everywhere.", c: [{ t: "Stop, and look for them", s: "Lose a march.", off: S.m >= MARCHES - 1 }, { t: "Leave water and bread, and tell the next village", s: "1 water, if you have it." }] }); if (c === 0) { S.m++; S.flags.child = 1; UI.add("team", 2); await UI.scene({ h: "Over there", p: "Over there turns out to be a camp in the next valley, forty people out shouting a name. They keep you for the night whether you like it or not. In the morning the donkeys have been brushed." }); } else { if (S.water) UI.add("water", -1); await UI.scene({ h: "You look back", p: "You look back at every bend until there is nothing to look back at. You tell the next village, and they go at once, and you never hear how it ended." }); } } },
      { id: "toll", if: leg[4] === "hills", f: async () => { const c = await UI.scene({ h: "A rope across the path", p: "It is not much of a rope. The three people holding it are very young, and one of them has a cold.", c: [{ t: "Pay the toll", s: "2 knots.", off: S.knots < 2 }, { t: "Ask who taught them to tie that", s: "Kindly." }, { t: "Walk through it", s: "Four donkeys weigh a good deal." }] }); if (c === 0) UI.add("knots", -2); if (c === 1) { S.flags.knot = 1; await UI.scene({ h: "A better knot", p: "You show them a better knot. They are very interested. It is only a day later that you think about what you have done to the next trader through." }); } if (c === 2 && chance(.4)) { UI.add("team", -2); await UI.scene({ h: "A stone, well thrown", p: "The one with the cold has an excellent arm. First will have a limp for a while." }); } } },
      { id: "feet", if: S.m > 8, f: async () => { const c = await UI.scene({ h: "Your feet", p: `${S.pal} has noticed how you are walking, and asks to see. You say that it is nothing. ${S.pal} continues to stand there.`, c: [{ t: "Show them", s: "Ride Second for a while. Donkeys lose 1." }, { t: "It is nothing", s: "It is not nothing." }] }); S.flags.feet = c; if (c === 0) UI.add("team", -1); } }
    ];
    const ok = E.filter(e => e.if && !S.used.includes(e.id)); if (!ok.length) return false;
    const pri = ok.find(e => e.id === "back" || e.id === "friends"), e = pri && chance(.6) ? pri : pick(ok); S.used.push(e.id);
    return (await e.f()) !== false;
  },

  end(L) {
    const S = L.st, f = S.flags, w = G.s.world, home = S.at === "city", g = S.goods; w.ikkesh = 1;
    const kept = [];
    if (home) { if ((g.stone || 0) >= 2) { kept.push("Odru"); w.stone = 1; } if ((g.copper || 0) >= 2) { kept.push("Tamakh"); w.copper = 1; } if ((g.shell || 0) >= 1) { kept.push("Pelu"); w.shell = 1; } }
    const T = TOWNS[S.at].n; f.kept = kept.length;
    return { h: home ? "The donkeys know the way" : `Winter in ${low(S.at)}`, look: home ? "city" : "road", p: [
      home ? (kept.length === 3 ? "All three. You kept all three promises. Nobody has ever done that, including you, and you are insufferable about it for a month." : kept.length ? `You kept ${kept.length === 2 ? "two promises" : "one promise"} of three. ${kept.includes("Pelu") ? "Pelu holds the shell to one ear and then the other, to check that it is the same sea." : kept.includes("Odru") ? "Odru turns the blue stone over once and stops talking, which is how you know." : "Tamakh weighs the copper, seals it in, and then, after a moment, smiles."} ${{ 2: "The third person says it does not matter, and means it, nearly.", 1: "The other two say it does not matter." }[kept.length]}` : "You come back with stories. Three people listen to them politely, waiting for the part where you reach into a pack.") : `The year ends and you are not home. ${T} finds you a floor to sleep on and a great deal of work to do in exchange for it. Every evening you look down the road that leads back. Three people are waiting for things you said you would bring.`,
      `${S.knots >= 45 ? `${S.knots} knots in the cord. You have never had so many, and you have no idea what to do with them. You will probably buy a donkey.` : S.knots >= 20 ? `${S.knots} knots in the cord. It was a fair year.` : `${S.knots} knots in the cord. You have had worse, but you would have to think about when.`} ${S.donkeys === 4 ? "Four donkeys went out and four donkeys are asleep in the yard." : `You catch yourself saddling four. There ${S.donkeys === 1 ? "is one" : "are " + S.donkeys}.`}`,
      f.message ? "You take the message from Red Hill market to the right door. The family reads your face first." : null,
      f.child ? "Somebody has plaited a blue thread into the Widow's tail. You think of the camp in the valley, forty people shouting one name." : null],
      ground: { who: "Ikkesh", what: [
        "There is no grave. People who live on roads tend to be buried beside them.",
        kept.length ? `In the city: ${[kept.includes("Odru") && "blue stone from mountains far to the north-east", kept.includes("Tamakh") && "copper from across the desert", kept.includes("Pelu") && "one sea shell, 400 kilometres from the sea"].filter(Boolean).join("; ")}. “Evidence of long-distance trade”, as if it had walked here by itself.` : "Nothing in the city can be linked to this journey.",
        f.grave ? "On a track that is no longer a track, a cairn that someone once repaired." : f.pin ? "A copper pin that had already been in one grave before it reached another." : `${4 - S.donkeys ? "Donkey bones beside a vanished road." : "Four sets of donkey teeth, very worn, in one yard, all old. Somebody kept them."}`] } };
  }
};
