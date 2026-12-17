"use strict";
const ORDER = ["odru", "tamakh", "ikkesh", "pelu"];
const Main = {
  cupOpts: () => G.s.cup ? CupArt.FIRES[G.s.cup.fire] : CupArt.FIRES.edge,
  title() {
    UI.season(0); const cv = el("canvas", { class: "cupc", role: "img", "aria-label": "A painted goblet turning. When it turns fast, a goat leaps up to eat from a tree." }); let st;
    UI.page("title", el("div", {},
      el("h1", {}, "Five Turns of the Cup"),
      el("p", { class: "lede" }, "One year in a city whose own name is lost. Cut blue stone, guard the grain, walk the donkeys, paint a cup. Four lives of five to ten minutes each, some 4,600 years ago in what is now eastern Iran."),
      el("div", { class: "warn" }, el("p", { html: "<b>This is a guess, not a record.</b> The city is real and is called Shahr-i Sokhta today. Its people left no texts about their lives, so every name, conversation and plot here is made up, and finds from different centuries are squeezed into one year. Notes in the game tell you what was dug up and what we invented." })),
      el("div", { class: "row" }, el("button", { class: "btn", onclick: () => Main.hub() }, Object.keys(G.s.lives).length ? "Go back to the city" : "Enter the city"), el("button", { class: "btn plain", onclick: () => Main.about() }, "What is real?"))),
      el("div", { class: "cupwrap" }, cv, el("button", { class: "link", onclick: () => { st.fast = !st.fast; st.until = 1e9; } }, "Spin the cup")));
    st = Art.spinCup(cv, CupArt.painter(null), { auto: true });
  },
  hub() {
    UI.season(0); const done = ORDER.filter(k => G.s.lives[k] && G.s.lives[k].log).length;
    const card = (id, i) => {
      const D = Lives[id], L = G.s.lives[id], se = [1, 3, 2, 4][i], cv = el("canvas", { "aria-hidden": "true" });
      requestAnimationFrame(() => Art.loop(cv, (c, w, h, t) => {
        const P = PAL[se], g = h - 4, k = Math.min(h / 230, w / 250); c.fillStyle = P.ink; c.fillRect(0, g, w, 4); Art.sun(c, w * .82, h * .2, 22 * k, P.acc, t);
        if (i === 0) Art.person(c, w * .28, g, 1.35 * k, { act: "sit", t }, P.ink, P.bg);
        if (i === 1) { Art.person(c, w * .3, g, 1.35 * k, { act: "hold", long: 1, bun: 1 }, P.ink, P.bg); Art.jar(c, w * .62, g, 1.35 * k, P.ink, P.bg); Art.jar(c, w * .62 + 66 * k, g, 1.1 * k, P.ink, P.bg); }
        if (i === 2) { Art.quad(c, w * .14, g, 1.25 * k, Art.gait(t, 0, { ass: 1, pack: 1 }), P.ink); Art.person(c, w * .72, g, 1.2 * k, { act: "walk", t }, P.ink, P.bg); }
        if (i === 3) { Art.person(c, w * .24, g, .95 * k, { act: "hold" }, P.ink, P.bg); const ch = h * .72, cw = ch * .75; c.save(); c.translate(w * .46, g - ch * .96); Art.cup(c, cw, ch, -Math.floor(t * 4) * Math.PI * .4, CupArt.painter(G.s.cup && G.s.cup.art), Main.cupOpts()); c.restore(); }
      }));
      return el("button", { class: "person", "data-season": se, onclick: () => playLife(id) }, cv, el("strong", {}, D.name), el("em", {}, D.job), el("span", {}, D.blurb), el("span", { class: "go" }, L && !L.done && (L.season || L.st.m || L.st.pal) ? "Carry on with the year" : L && L.log ? "Live it again" : `Begin. ${D.how}, ${D.time}`));
    };
    UI.page("hub", el("div", { class: "hubtop" }, el("h1", {}, "Whose year?"), el("p", {}, done === 0 ? "It is the same year each time, seen from a different doorway. Start with anyone. What one person does can turn up in another's year." : done < 4 ? `${plur(done, "year")} lived. The others are still waiting at their own doors, and some of them know what you did.` : "All four years are lived. The trench is complete.")),
      el("div", { class: "people" }, ORDER.map(card)),
      el("div", { class: "hubend" }, el("div", { class: "row" }, el("button", { class: "btn", onclick: () => Twenty.open() }, "Play Lal at twenty spaces"), el("button", { class: "btn plain", onclick: () => Main.trench() }, "The trench"), el("button", { class: "btn plain", onclick: () => Main.about() }, "What is real?"), el("button", { class: "btn plain", onclick: () => Main.title() }, "Title page"))));
  },
  trench(just) {
    UI.season(3); const ls = ORDER.filter(k => G.s.lives[k] && G.s.lives[k].log), cols = { odru: 1, tamakh: 3, ikkesh: 2, pelu: 4 };
    const all = ls.length === 4;
    UI.page("page", el("button", { class: "link", onclick: () => Main.hub() }, "Back to the city"), el("h1", {}, just ? "What the ground kept" : "The trench"),
      el("p", { class: "lede" }, ls.length ? "Four and a half thousand years later, someone kneels here with a trowel. This is what is left of the lives you have lived, and what it looks like without you to explain it." : "Nothing has been buried yet. Live someone's year, and come back in four and a half thousand."),
      all ? el("div", { class: "layer", "data-season": 0 }, el("h3", {}, "After"), el("div", {}, el("p", {}, "The city burned more than once and was built again each time. What ended it was probably quieter. The Helmand moved its channels, or the groundwater sank, and the reason to live here moved away with the water. By about 2300 BCE most people had gone."), el("p", {}, "The wind took over. It stripped the mounds and laid salt over the rest, and the salt kept cloth, wood, reed and basketry that would have rotted anywhere else."), el("p", {}, "So somebody found a cup, and somebody turned it."))) : null,
      ls.map(k => el("div", { class: "layer", "data-season": cols[k] }, el("h3", {}, G.s.lives[k].log.who), el("div", {}, G.s.lives[k].log.what.map(t => el("p", {}, t))))),
      ls.length && !all ? el("p", { style: "margin-top:1.5rem" }, `${4 - ls.length === 1 ? "One layer is" : `${4 - ls.length} layers are`} still missing.`) : null,
      el("p", { style: "margin-top:1.5rem" }, "These finds are invented. They are modelled on the kinds of things that really were found here."),
      el("div", { class: "row" }, el("button", { class: "btn", onclick: () => Main.hub() }, all ? "Back to the city" : "Live another year"), el("button", { class: "btn plain", onclick: () => Main.about() }, "What is real?")));
  },
  about() {
    UI.season(3); const li = a => el("ul", {}, a.map(t => el("li", { html: t })));
    const src = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
    UI.page("page", el("button", { class: "link", onclick: () => Main.hub() }, "Back to the city"), el("h1", {}, "What is real?"),
      el("p", { class: "lede" }, "Please do not cite this game in an essay. It is a small entertainment built on real excavations. It was checked against published summaries and articles, and no archaeologist has reviewed it. Where the evidence ran out, which was often, we made things up."),
      el("p", {}, "Shahr-i Sokhta lies in Sistan, in south-eastern Iran, near the Afghan border. It was one of the largest cities of its age, part of what archaeologists call the Helmand culture, and a contemporary of Sumer, the Old Kingdom of Egypt and the Indus cities. Estimates of its dates vary, but broadly it was lived in from before 3000 BCE until roughly 2300 BCE. It is a UNESCO World Heritage Site."),
      el("div", { class: "evi" },
        el("section", {}, el("h2", {}, "Found in the ground"), li(["The goblet with five pictures of a goat and a tree", "The tall woman's artificial eye, with its gold skin and engraved rays", "The skull of a girl of 13 or 14 with an opening cut in it", "Lapis workshops full of flint drills, waste and broken beads", "Bone and bronze seals, and the clay sealings they were pressed into", "A board game for two, with pieces and dice", "A few proto-Elamite tablets, still largely unread", "Burnt rooms and fallen roof beams"])),
        el("section", {}, el("h2", {}, "Reasoned guesses"), li(["Women running the storehouses. The seals in graves point that way, from a small sample.", "Lapis coming from Badakhshan through towns such as Mundigak", "Grain rations, canal crews, and donkey caravans", "A fierce summer wind like the one that blows in Sistan now", "That the goat on the goblet is one goat moving, and not five goats"])),
        el("section", {}, el("h2", {}, "We made this up"), li(["Every person, name, conversation, joke and crime", "Every number: prices, rations, distances, harvests", "That these finds belong to one year. The eye and the skull are some centuries older than the board game, and the tablets are older still.", "The place names in Ikkesh's year", "The rules of the board game", "How anyone felt about any of it"]))),
      el("h2", {}, "Where to read more"),
      li([src("Shahr-i Sokhta on the UNESCO World Heritage List", "https://whc.unesco.org/en/list/1456/"), src("Shahr-e Sukhteh, Wikipedia", "https://en.wikipedia.org/wiki/Shahr-e_Sukhteh") + ", for dates, the eye and trade contacts", src("Tosi and Piperno, “Lithic Technology Behind the Ancient Lapis Lazuli Trade”", "https://www.penn.museum/sites/expedition/lithic-technology-behind-the-ancient-lapis-lazuli-trade/") + ", Expedition, 1973", src("Andrew Lawler, “Lasting Impression”", "https://archive.archaeology.org/1111/features/iran_lasting_impression.html") + ", Archaeology, 2011, on Marta Ameri's study of the seals", src("Jelveh and Moradi, on the board game and possible rules", "https://osf.io/preprints/socarxiv/kctnj") + ", 2024", src("“Cranial Trephination in Ancient Iran”", "https://researchers.mq.edu.au/en/publications/cranial-trephination-in-ancient-iran-case-illustration/") + ", on the girl's skull", src("The goblet's pictures, animated", "https://commons.wikimedia.org/wiki/File:Vase_animation.gif") + ", Wikimedia Commons"]),
      el("p", {}, "The pictures in the game are our own, drawn loosely in the manner of the region's painted pottery. They are not copies of any real object."),
      el("h2", {}, "Your progress"), el("p", {}, "Progress is kept only in this browser. Nothing is sent anywhere."),
      el("button", { class: "btn plain", onclick: e => { if (e.target.dataset.sure) { G.reset(); Main.title(); } else { e.target.dataset.sure = 1; e.target.textContent = "Press again to erase all four years"; } } }, "Erase progress"));
  }
};
G.load();
Main.title();
