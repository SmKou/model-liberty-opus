"use strict";
/* Everything drawn in the game is painted here in flat ink, loosely after the site's pottery.
   PAL matches the season colours in style.css. */
const PAL = [
  { bg: "#8ecfc0", ink: "#12302b", acc: "#b52d17" },
  { bg: "#f2c53d", ink: "#2e2108", acc: "#a82a14" },
  { bg: "#de9268", ink: "#2c1208", acc: "#7a1208" },
  { bg: "#d9dfd8", ink: "#1f272b", acc: "#b8341a" },
  { bg: "#213c94", ink: "#eef0df", acc: "#f5b63a" }
];
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;

const Art = {
  // size the backing store to the CSS box and return [ctx, w, h]
  fit(cv) {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth || 300, h = cv.clientHeight || 150;
    const W = Math.round(w * d), H = Math.round(h * d);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext("2d");
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    return [c, w, h];
  },
  // redraw until the canvas leaves the page; a still picture if the player prefers less motion
  loop(cv, fn) {
    let last = -99; const t0 = performance.now();
    const f = t => {
      if (!cv.isConnected) return;
      if (t - last > 32) { last = t; const [c, w, h] = Art.fit(cv); fn(c, w, h, CALM ? 1 : (t - t0) / 1000); }
      if (!CALM) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    cv._redraw = () => { last = -99; requestAnimationFrame(f); };
    if (CALM) addEventListener("resize", cv._redraw);
  },

  // the goat's five poses: approach, rear, leap, eat, come down. Hips at the origin, angles in radians.
  POSES: [
    { x: -30, y: 0, r: 0, h: [.1, -.12], f: [.1, -.1], n: 0 },
    { x: -18, y: 0, r: -.62, h: [.5, .25], f: [-.7, -1.1], n: -.1 },
    { x: -8, y: 30, r: -.78, h: [.95, .7], f: [-1, -.6], n: -.15 },
    { x: -4, y: 46, r: -.5, h: [.55, .25], f: [-.9, -.5], n: .25 },
    { x: -26, y: 18, r: .42, h: [.9, .6], f: [-.6, -.35], n: .1 }
  ],
  // goat, or donkey when o.ass
  quad(c, x, y, s, o, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(o.x || 0, -42 - (o.y || 0)); c.rotate(o.r || 0);
    c.strokeStyle = c.fillStyle = col; c.lineJoin = c.lineCap = "round";
    const leg = (px, py, a) => {
      const kx = px - Math.sin(a) * 22, ky = py + Math.cos(a) * 22, b = a * .35;
      c.lineWidth = 4.2; c.beginPath(); c.moveTo(px, py); c.lineTo(kx, ky);
      c.lineTo(kx - Math.sin(b) * 20, ky + Math.cos(b) * 20); c.stroke();
    };
    o.h.forEach(a => leg(0, 2, a)); o.f.forEach(a => leg(48, 0, a));
    c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(22, 2, 52, -12); c.quadraticCurveTo(62, 0, 50, 10);
    c.quadraticCurveTo(24, 4, -2, 11); c.quadraticCurveTo(-14, 4, -9, -8); c.fill();
    c.lineWidth = 3; c.beginPath(); c.moveTo(-9, -5); c.lineTo(-17, o.ass ? 12 : -14); c.stroke();
    c.save(); c.translate(50, -5); c.rotate(o.n || 0);
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(9, -27); c.lineTo(15, -22); c.lineTo(6, 7); c.fill();
    c.beginPath(); c.moveTo(7, -31); c.lineTo(o.ass ? 32 : 28, -19); c.lineTo(o.ass ? 29 : 25, -13); c.lineTo(9, -19); c.fill();
    if (o.ass) {
      c.lineWidth = 4.5; c.beginPath(); c.moveTo(9, -29); c.lineTo(3, -46); c.moveTo(13, -29); c.lineTo(12, -47); c.stroke();
    } else {
      c.lineWidth = 4; c.beginPath(); c.moveTo(10, -29); c.bezierCurveTo(6, -62, -24, -66, -34, -40); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.moveTo(23, -14); c.lineTo(20, -4); c.stroke();
    }
    c.restore();
    if (o.pack) { c.fillRect(6, -28, 13, 20); c.fillRect(23, -28, 13, 20); c.lineWidth = 2.5; c.strokeRect(4, -12, 34, 14); }
    c.restore();
  },
  goat(c, x, y, s, k, col) { Art.quad(c, x, y, s, Art.POSES[k], col); },
  gait(t, ph, o) { const a = Math.sin(t * 5 + ph) * .34; return Object.assign({ h: [a, -a], f: [-a, a], n: .08 * Math.sin(t * 2.5 + ph) }, o); },
  tree(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = col; c.lineCap = "round"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -112); c.stroke(); c.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const yy = -50 - i * 15, w = 26 - i * 3.5;
      for (const d of [-1, 1]) {
        c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(d * w * .5, yy - 3, d * w, yy - 13); c.stroke();
        c.beginPath(); c.ellipse(d * w, yy - 15, 3.6, 8, d * .6, 0, 7); c.fill();
      }
    }
    c.beginPath(); c.ellipse(0, -118, 3.6, 9, 0, 0, 7); c.fill(); c.restore();
  },
  // one picture of the cup, in a 200×200 box
  frameGoat(c, k, col) { Art.tree(c, 138, 172, 1, col); Art.goat(c, 66, 172, .92, k, col); },

  // goblet with five pictures wrapped round it. draw(c, k, ink) paints picture k in a 200×200 box.
  cup(c, w, h, rot, draw, o = {}) {
    const clay = o.clay || "#e4c48d", ink = o.ink || "#3a1c0e", R = w * .36, cx = w / 2, top = h * .06, bot = h * .75;
    const rx = y => R * (1 - .66 * Math.pow((y - top) / (bot - top), 2.4));
    c.save(); c.fillStyle = clay;
    c.beginPath(); c.moveTo(cx - R, top); for (let y = top; y <= bot; y += 3) c.lineTo(cx - rx(y), y);
    c.quadraticCurveTo(cx - w * .06, h * .78, cx - w * .055, h * .82); c.quadraticCurveTo(cx - w * .07, h * .9, cx - w * .19, h * .93); c.lineTo(cx - w * .19, h * .96);
    c.lineTo(cx + w * .19, h * .96); c.lineTo(cx + w * .19, h * .93); c.quadraticCurveTo(cx + w * .07, h * .9, cx + w * .055, h * .82);
    c.quadraticCurveTo(cx + w * .06, h * .78, cx + rx(bot), bot);
    for (let y = bot; y >= top; y -= 3) c.lineTo(cx + rx(y), y);
    c.closePath(); c.fill(); c.clip();
    c.fillStyle = ink;
    const band = (y, t) => c.fillRect(0, y, w, t);
    band(top + h * .022, h * .012); band(top + h * .044, h * .005); band(h * .585, h * .005); band(h * .6, h * .014); band(h * .9, h * .008);
    const S = h * .46 / 200;
    for (let k = 0; k < 5; k++) {
      const a = rot + k * Math.PI * 2 / 5, z = Math.cos(a); if (z < .06) continue;
      c.save(); c.translate(cx + Math.sin(a) * R * .86, h * .155); c.scale(S * z, S); c.translate(-100, 0); draw(c, k, ink); c.restore();
    }
    const g = c.createLinearGradient(cx - R, 0, cx + R, 0);
    g.addColorStop(0, "rgba(30,10,0,.42)"); g.addColorStop(.28, "rgba(30,10,0,0)"); g.addColorStop(.62, "rgba(30,10,0,0)"); g.addColorStop(1, "rgba(30,10,0,.5)");
    c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
    c.fillStyle = "#2a140a"; c.beginPath(); c.ellipse(cx, top, R, h * .014, 0, 0, 7); c.fill();
  },
  // turns slowly; when fast it steps exactly one picture at a time, so the goat moves
  spinCup(cv, draw, o = {}) {
    const st = { fast: false, rot: 0, until: 0 }; let prev = 0;
    Art.loop(cv, (c, w, h, t) => {
      const dt = t - prev; prev = t;
      if (o.auto && !CALM && t > st.until) { st.fast = !st.fast; st.until = t + (st.fast ? 5 : 6); }
      let r;
      if (st.fast) { r = -Math.floor(t * 6) * Math.PI * 2 / 5; st.rot = r; } else { st.rot -= CALM ? 0 : dt * .5; r = st.rot; }
      Art.cup(c, w, h, r, draw, o);
    });
    return st;
  },
  strip(cv, cur) {
    const [c, w, h] = Art.fit(cv), f = w / 5, s = h / 190;
    c.fillStyle = PAL[cur].ink;
    for (let k = 0; k < 5; k++) { c.save(); c.globalAlpha = k <= cur ? 1 : .25; c.translate(k * f, h - 182 * s); c.scale(s, s); Art.frameGoat(c, k, PAL[cur].ink); c.restore(); }
  },

  // triangle-bodied figure. o.act: sit | stand | walk | hold
  person(c, x, y, s, o, ink, bg) {
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.fillStyle = c.strokeStyle = ink; c.lineCap = c.lineJoin = "round";
    const t = o.t || 0, sit = o.act === "sit", by = sit ? -30 : -62;
    if (sit) {
      c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-24, -32, 0, -34); c.lineTo(34, -16); c.lineTo(50, 0); c.closePath(); c.fill();
    } else if (o.long) {
      c.beginPath(); c.moveTo(-11, by); c.lineTo(11, by); c.lineTo(23, 0); c.lineTo(-23, 0); c.fill();
      c.strokeStyle = bg; c.lineWidth = 2;
      for (let i = 1; i < 5; i++) { c.beginPath(); const yy = by + i * 13, ww = 9 + i * 2.6; for (let z = -4; z <= 4; z++) c.lineTo(z / 4 * ww, yy + (z % 2 ? 4 : -2)); c.stroke(); }
      c.strokeStyle = ink;
    } else {
      const a = o.act === "walk" ? Math.sin(t * 5 + (o.ph || 0)) * .4 : .16;
      c.beginPath(); c.moveTo(-10, by); c.lineTo(10, by); c.lineTo(17, by + 30); c.lineTo(-17, by + 30); c.fill(); c.lineWidth = 7;
      for (const q of [a, -a]) { c.beginPath(); c.moveTo(q * 10, by + 28); c.lineTo(Math.sin(q) * 32, -3); c.lineTo(Math.sin(q) * 32 + 6, -3); c.stroke(); }
    }
    c.beginPath(); c.moveTo(-9, by + 4); c.lineTo(9, by + 4); c.lineTo(21, by - 38); c.lineTo(-21, by - 38); c.fill();
    c.lineWidth = 6; c.beginPath(); c.moveTo(0, by - 36); c.lineTo(0, by - 48); c.stroke();
    c.beginPath(); c.arc(1, by - 59, 13, 0, 7); c.fill();
    if (o.bun) { c.beginPath(); c.arc(-13, by - 65, 8, 0, 7); c.fill(); }
    c.fillStyle = o.eye || bg; c.beginPath(); c.arc(6, by - 60, 3.4, 0, 7); c.fill(); c.fillStyle = ink;
    c.lineWidth = 6;
    const arm = p => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.stroke(); };
    if (sit) { // bow drill
      const j = Math.sin(t * 9) * 6;
      arm([[16, by - 34], [36, by - 24], [44 + j, by - 6]]);
      c.lineWidth = 3; c.beginPath(); c.moveTo(22 + j, by - 4); c.quadraticCurveTo(50 + j, by - 18, 80 + j, by - 4); c.stroke();
      c.lineWidth = 1.5; c.beginPath(); c.moveTo(22 + j, by - 4); c.lineTo(80 + j, by - 4); c.stroke();
      c.lineWidth = 4; c.beginPath(); c.moveTo(58, by - 18); c.lineTo(58, -14); c.stroke();
      c.fillStyle = o.blue || "#1c38a6"; c.beginPath(); c.ellipse(58, -8, 13, 8, 0, 0, 7); c.fill();
    } else if (o.act === "hold") { arm([[16, by - 34], [32, by - 20], [42, by - 38]]); arm([[-16, by - 34], [-27, by - 12], [-17, by + 2]]); }
    else { arm([[16, by - 34], [27, by - 14], [22, by + 6]]); arm([[-16, by - 34], [-27, by - 14], [-20, by + 6]]); }
    c.restore();
  },
  jar(c, x, y, s, ink, bg) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = ink;
    c.beginPath(); c.moveTo(-9, 0); c.bezierCurveTo(-32, -22, -28, -48, -9, -56); c.lineTo(-12, -64); c.lineTo(12, -64); c.lineTo(9, -56); c.bezierCurveTo(28, -48, 32, -22, 9, 0); c.fill();
    c.strokeStyle = bg; c.lineWidth = 2; c.beginPath(); for (let i = -4; i <= 4; i++) c.lineTo(i * 5, i % 2 ? -30 : -40); c.stroke();
    c.beginPath(); c.moveTo(-22, -25); c.lineTo(22, -25); c.moveTo(-20, -45); c.lineTo(20, -45); c.stroke(); c.restore();
  },
  sun(c, x, y, r, col, t) {
    c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = col; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, r * .42, 0, 7); c.fill(); c.beginPath(); c.arc(0, 0, r * .66, 0, 7); c.stroke(); c.rotate(t * .04);
    for (let i = 0; i < 20; i++) { c.rotate(Math.PI / 10); c.beginPath(); c.moveTo(r * .78, 0); c.lineTo(r * 1.1, 0); c.stroke(); }
    c.restore();
  },
  rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; },

  scene(c, w, h, t, name, season) {
    const P = PAL[season], ink = P.ink, bg = P.bg, g = h - 30, r = Art.rnd(77 + name.length * 91), k = Math.min(1.1, h / 230);
    if (season === 4) { c.fillStyle = ink; for (let i = 0; i < 70; i++) { c.globalAlpha = .3 + .7 * Math.abs(Math.sin(t * .7 + i)); c.fillRect(r() * w, r() * h * .5, 2.4, 2.4); } c.globalAlpha = 1; }
    Art.sun(c, w * .86, h * (season === 1 ? .24 : .32), 30 * k, P.acc, t);
    const block = (x, bw, bh, win) => {
      c.fillStyle = ink; c.fillRect(x, g - bh, bw, bh); c.fillStyle = bg;
      if (bw > 40) c.fillRect(x + bw * .56, g - Math.min(bh * .6, 34), 13, Math.min(bh * .6, 34));
      for (let i = 0; i < Math.floor((bw - 8) / 15); i++) c.fillRect(x + 7 + i * 15, g - bh + 8, 4, 4);
      if (win) for (let i = 0; i < 3; i++) c.fillRect(x + 8 + i * 8, g - bh * .55, 3, 9);
    };
    const town = (x0, x1, hh) => { let x = x0; while (x < x1) { const bw = 46 + r() * 76; block(x, bw, hh * (.4 + r() * .6), r() > .5); x += bw + 3 + r() * 8; } };
    const mount = (n, hh) => {
      for (let i = -1; i < n; i++) {
        const x = i * w / n + r() * 30, mw = w / n * 1.6, mh = hh * (.6 + r() * .4);
        c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, g); c.lineTo(x + mw / 2, g - mh); c.lineTo(x + mw, g); c.closePath(); c.fillStyle = bg; c.fill(); c.stroke();
        c.lineWidth = 1.4; for (let z = 10; z < mw / 2; z += 10) { c.beginPath(); c.moveTo(x + mw / 2, g - mh); c.lineTo(x + mw / 2 + z, g); c.stroke(); }
      }
    };
    const water = (x0, x1) => { c.strokeStyle = ink; c.lineWidth = 2.5; for (let j = 0; j < 3; j++) { c.beginPath(); for (let x = x0; x <= x1; x += 6) c.lineTo(x, g - 5 - j * 10 + Math.sin(x * .09 + t * 1.6 + j) * 3); c.stroke(); } };
    const reeds = (x, rw, rh) => {
      c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2.2;
      for (let i = 0; i < rw / 8; i++) {
        const px = x + i * 8 + r() * 5, hh = rh * (.55 + r() * .45), b = Math.sin(t * 1.4 + i * .5) * 5 + (season === 2 ? 16 : 0);
        c.beginPath(); c.moveTo(px, g); c.quadraticCurveTo(px, g - hh * .6, px + b, g - hh); c.stroke(); c.beginPath(); c.ellipse(px + b, g - hh, 2.3, 7, .1, 0, 7); c.fill();
      }
    };
    const drill = season === 4 ? "#8fb2ff" : "#1c38a6";
    if (name === "city") { town(w * .02, w * .46, 130 * k); water(w * .56, w); reeds(w * .6, w * .14, 76 * k); Art.person(c, w * .53, g, .55 * k, { act: "walk", t }, ink, bg); }
    if (name === "shop") {
      town(w * .46, w * .98, 110 * k); Art.person(c, w * .16, g, .9 * k, { act: "sit", t, blue: drill }, ink, bg); Art.person(c, w * .16 + 130 * k, g, .55 * k, { act: "stand", flip: 1 }, ink, bg);
      c.fillStyle = ink; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(w * .16 - 48 * k - i * 15, g - 5, 8, 5, 0, 0, 7); c.fill(); }
    }
    if (name === "sarrin") { town(w * .02, w * .3, 100 * k); Art.person(c, w * .56, g, 1.15 * k, { act: "stand", long: 1, bun: 1, flip: 1, eye: "#f5c531" }, ink, bg); Art.person(c, w * .4, g, .8 * k, { act: "sit", t, blue: drill }, ink, bg); }
    if (name === "store") { town(w * .7, w * .98, 120 * k); for (let i = 0; i < Math.min(9, w * .5 / (54 * k)); i++) Art.jar(c, w * .03 + 30 + i * 54 * k, g, k * (.95 + (i % 3) * .12), ink, bg); Art.person(c, w * .6, g, .95 * k, { act: "hold", long: 1, bun: 1, flip: 1 }, ink, bg); }
    if (name === "kiln") {
      town(w * .02, w * .38, 90 * k); const a = w * .46, m = a + 60 * k;
      c.strokeStyle = ink; c.lineWidth = 2.5;
      for (let j = 0; j < 3; j++) { c.beginPath(); for (let y = 0; y < 70 * k; y += 5) c.lineTo(m - 8 + j * 8 + Math.sin(y * .1 - t * 2 + j) * 5 + (season === 2 ? y * .9 : 0), g - 96 * k - y); c.stroke(); }
      c.fillStyle = ink; c.beginPath(); c.moveTo(a, g); c.quadraticCurveTo(a + 8, g - 96 * k, m, g - 98 * k); c.quadraticCurveTo(a + 112 * k, g - 96 * k, a + 120 * k, g); c.fill();
      c.fillStyle = P.acc; c.beginPath(); c.arc(m, g, 22 * k, Math.PI, 0); c.fill();
      for (let i = 0; i < 3; i++) Art.jar(c, a + 165 * k + i * 46 * k, g, k * .7, ink, bg);
    }
    if (name === "lake") {
      water(0, w); reeds(0, w * .3, 100 * k); reeds(w * .68, w * .3, 80 * k); const b = w * .48 + Math.sin(t * .4) * 30;
      c.fillStyle = ink; c.beginPath(); c.moveTo(b - 62, g - 34); c.quadraticCurveTo(b, g + 4, b + 62, g - 34); c.quadraticCurveTo(b, g - 14, b - 62, g - 34); c.fill(); Art.person(c, b, g - 14, .6 * k, { act: "hold" }, ink, bg);
    }
    if (name === "road" || name === "hills") {
      if (name === "hills") mount(Math.ceil(w / 230), 140 * k);
      else { c.strokeStyle = ink; c.lineWidth = 2.5; for (let j = 1; j < 4; j++) { c.beginPath(); for (let x = 0; x <= w; x += 10) c.lineTo(x, g - 6 - j * 24 + Math.sin(x * .008 + j * 2) * 10); c.stroke(); } }
      const bx = w * .12 + Math.sin(t * .1) * 20; Art.person(c, bx + 350 * k, g, .68 * k, { act: "walk", t }, ink, bg);
      for (let i = 0; i < 4; i++) Art.quad(c, bx + i * 80 * k, g, .76 * k, Art.gait(t, i * 1.7, { ass: 1, pack: 1 }), ink);
    }
    if (name === "fire") {
      town(0, w, 100 * k);
      for (let i = 0; i < w / 46; i++) { const x = i * 46 + 10, hh = (34 + 26 * Math.sin(t * 7 + i * 2)) * k + 30, y = g - 45 * k; c.fillStyle = i % 3 ? P.acc : P.ink; c.beginPath(); c.moveTo(x - 16, y); c.quadraticCurveTo(x - 12, y - hh * .5, x + 8, y - hh); c.quadraticCurveTo(x + 18, y - hh * .4, x + 18, y); c.fill(); }
    }
    if (name === "kiln" && w > 700) for (let i = 0; i < 2; i++) Art.quad(c, w * .78 + i * 70 * k, g, .55 * k, { h: [.1, -.12], f: [.1, -.1], n: .55 + .25 * Math.sin(t * 1.3 + i * 2) }, ink);
    if (season === 2) {
      c.strokeStyle = ink; c.lineWidth = 2; c.globalAlpha = .6;
      for (let i = 0; i < 26; i++) { const x = (i * 173 + t * (260 + i % 5 * 50)) % (w + 240) - 200, y = 12 + (i * 61) % (g - 20); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60 + i % 4 * 26, y + 5); c.stroke(); }
      c.globalAlpha = 1;
    }
    c.fillStyle = ink; c.fillRect(0, g, w, 3.5); c.fillRect(0, h - 5, w, 2.5);
    for (let x = 0; x < w; x += 24) { c.beginPath(); c.moveTo(x, h - 7); c.lineTo(x + 12, g + 6); c.lineTo(x + 24, h - 7); c.fill(); }
  }
};
