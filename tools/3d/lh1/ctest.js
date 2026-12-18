(() => {
  // src/toon.ts
  var INK = "#241726";
  var SKIN = "#fbeadf";
  var WHITE = "#ffffff";
  var MOUTH = "#5a1e28";
  var MOUTH_E = "#e27c78";
  var TONGUE_E = "#f4aaa7";
  var EMOTE = false;
  var TONGUE = "#e86e78";
  var SH_RIM = [0.9, 0.83, 0.84];
  var SH_CLOTH = [0.64, 0.66, 0.74];
  var SH_FELT = [0.62, 0.62, 0.7];
  var rad = (d) => d * Math.PI / 180;
  var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  var mul = (c, m) => {
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
  };
  var shade = (c, k) => mul(c, [k, k, k]);
  var mix = (a, b, t) => {
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s) => Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
  };
  var FLUSH = "#e2553f";
  var flushed = (skin, k = 0) => k > 0 ? mix(skin, FLUSH, 0.6 * Math.min(1, k)) : skin;
  var rnd = (seed, k) => {
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var rotPts = (pts, a, cx, cy) => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
  var rotAbout = (q, a, c) => rotPts([q], a, c[0], c[1])[0];
  var lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  var curve = (a, k, b, n = 10) => {
    const c = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
    }
    return out;
  };
  var RIFLEMAN = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
  var OFFICER = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
  var Pen = class {
    g;
    ol = 12;
    /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
    rot = null;
    constructor(g2) {
      this.g = g2;
    }
    P(x, y) {
      if (!this.rot) return [x, y];
      const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
      return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
    }
    path(pts, close) {
      const g2 = this.g;
      g2.beginPath();
      pts.forEach((p, i) => {
        const [x, y] = this.P(p[0], p[1]);
        if (i) g2.lineTo(x, y);
        else g2.moveTo(x, y);
      });
      if (close) g2.closePath();
    }
    /** filled shape with an ink outline; fill=null draws the outline only */
    poly(pts, fill, ol) {
      const g2 = this.g, w = ol ?? this.ol;
      this.path(pts, true);
      if (fill) {
        g2.fillStyle = fill;
        g2.fill();
      }
      if (w) {
        g2.lineWidth = w;
        g2.strokeStyle = INK;
        g2.lineJoin = "round";
        g2.stroke();
      }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
      this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    /** thick round-capped limb with an ink rim (effects, rope) */
    line(pts, fill, w, ink = true) {
      const g2 = this.g;
      g2.lineCap = "round";
      g2.lineJoin = "round";
      if (ink) {
        this.path(pts, false);
        g2.strokeStyle = INK;
        g2.lineWidth = w + 2 * this.ol * 0.9;
        g2.stroke();
      }
      this.path(pts, false);
      g2.strokeStyle = fill;
      g2.lineWidth = w;
      g2.stroke();
    }
    stroke(pts, w, fill = INK) {
      const g2 = this.g;
      g2.lineCap = "round";
      g2.lineJoin = "round";
      this.path(pts, false);
      g2.strokeStyle = fill;
      g2.lineWidth = w;
      g2.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
      const pts = [];
      for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)), cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))]);
      this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
      const [x, y] = this.P(cx, cy);
      this.g.beginPath();
      this.g.arc(x, y, r, 0, Math.PI * 2);
      this.g.fillStyle = fill;
      this.g.fill();
    }
    /** draw with a closed shape as clip */
    clip(pts, fn) {
      const g2 = this.g;
      g2.save();
      this.path(pts, true);
      g2.clip();
      fn();
      g2.restore();
    }
    /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
     *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
      const g2 = this.g, n = pts.length;
      let cx = 0, cy = 0;
      for (const [x, y] of pts) {
        cx += x / n;
        cy += y / n;
      }
      const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
      const gr = g2.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
      gr.addColorStop(0, base);
      gr.addColorStop(r0 / r1, base);
      gr.addColorStop(1, shadow);
      this.path(pts, true);
      g2.fillStyle = gr;
      g2.fill();
    }
    /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
    gradFill(pts, base, shadow, light, flat = 0.22) {
      const g2 = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
      let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
      for (const [x, y] of pts) {
        cx += x / n;
        cy += y / n;
        const d = x * dx + y * dy;
        lo = Math.min(lo, d);
        hi = Math.max(hi, d);
      }
      const dc = cx * dx + cy * dy;
      const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
      const gr = g2.createLinearGradient(ax, ay, bx, by);
      gr.addColorStop(0, base);
      gr.addColorStop(flat, base);
      gr.addColorStop(1, shadow);
      this.path(pts, true);
      g2.fillStyle = gr;
      g2.fill();
    }
    /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
      const n = pts.length;
      let cx = 0, cy = 0;
      for (const [x, y] of pts) {
        cx += x / n;
        cy += y / n;
      }
      const out = [], inn = [];
      pts.forEach((q, i) => {
        const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
        let nx = b[1] - a[1], ny = a[0] - b[0];
        const l = Math.hypot(nx, ny) || 1;
        nx /= l;
        ny /= l;
        const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
        out.push([q[0] + nx * h, q[1] + ny * h]);
        inn.push([q[0] - nx * h, q[1] - ny * h]);
      });
      const g2 = this.g;
      const trace = (r) => {
        r.forEach(([x0, y0], i) => {
          const [x, y] = this.P(x0, y0);
          if (i) g2.lineTo(x, y);
          else g2.moveTo(x, y);
        });
        g2.closePath();
      };
      g2.beginPath();
      trace(out);
      trace(inn.reverse());
      g2.fillStyle = col;
      g2.fill("evenodd");
    }
    /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
    band(pts, fill, w, rim, cap = "butt") {
      const g2 = this.g;
      g2.lineCap = cap;
      g2.lineJoin = "round";
      this.path(pts, false);
      g2.strokeStyle = INK;
      g2.lineWidth = w + 2 * rim;
      g2.stroke();
      this.path(pts, false);
      g2.strokeStyle = fill;
      g2.lineWidth = w;
      g2.stroke();
      g2.lineCap = "round";
    }
  };
  var ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48) => {
    const r = rad(rot), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
      pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
    }
    return pts;
  };
  var taper = (p, a, b, wa, wb, col = INK) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
      [a[0] + nx * wa / 2, a[1] + ny * wa / 2],
      [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
      [b[0] - nx * wb / 2, b[1] - ny * wb / 2],
      [a[0] - nx * wa / 2, a[1] - ny * wa / 2]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
  };
  var headPaint = (p, hp, H, cx, cy, skin, light) => {
    const g2 = p.g, m = g2.getTransform(), sc = Math.hypot(m.a, m.b), dx = Math.cos(light), dy = Math.sin(light);
    p.poly(hp, mul(skin, SH_RIM), 0);
    p.clip(hp, () => {
      g2.save();
      g2.filter = "blur(" + (0.06 * H.a * sc).toFixed(1) + "px)";
      p.poly(blobPts(cx + dx * 0.05 * H.a, cy - 0.04 * H.b + dy * 0.03 * H.b, { ...H, a: H.a * 0.86, b: H.b * 0.84 }), skin, 0);
      g2.restore();
    });
  };
  var sitOf = (F, i) => {
    const v = F.sit;
    return v === void 0 ? 0 : typeof v === "number" ? v : v[i];
  };
  var sitLine = (F, i, x, ey, u, side) => {
    const [dI, dO] = browOf(F)[i], bg = F.big ?? 1, R = 6.5 * u * bg, X = 6.2 * u * bg + 1.4 * u, lv = F.look?.[1] ?? 0;
    const yc = ey + lv * 2 * u - R + sitOf(F, i) * 2 * R, sl = 0.45 * (dO - dI) / 17, bend = -(F.arch ?? 0) * 0.8 * u;
    const inner = [x - side * X, yc - sl * X], outer = [x + side * X, yc + sl * X];
    return { inner, outer, c: [x, yc + 2 * bend], bend, R, yc };
  };
  var browE = (p, a, b, w, bend) => {
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bend], pts = qpts(a, c, b, 14), L = [], R = [];
    pts.forEach((q, i) => {
      const q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)], tx = q1[0] - q0[0], ty = q1[1] - q0[1], tl = Math.hypot(tx, ty) || 1;
      const hw = w * (0.5 + 0.5 * Math.sin(Math.PI * i / (pts.length - 1))) / 2;
      L.push([q[0] - ty / tl * hw, q[1] + tx / tl * hw]);
      R.push([q[0] + ty / tl * hw, q[1] - tx / tl * hw]);
    });
    p.poly([...L, ...R.reverse()], INK, 0);
    p.dot(a[0], a[1], w / 4);
    p.dot(b[0], b[1], w / 4);
  };
  var taperArc = (p, a, b, wa, wb, bend) => {
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * bend], pts = qpts(a, c, b, 10), L = [], R = [];
    pts.forEach((q, i) => {
      const q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)], tx = q1[0] - q0[0], ty = q1[1] - q0[1], tl = Math.hypot(tx, ty) || 1;
      const w = (wa + (wb - wa) * (i / (pts.length - 1))) / 2;
      L.push([q[0] - ty / tl * w, q[1] + tx / tl * w]);
      R.push([q[0] + ty / tl * w, q[1] - tx / tl * w]);
    });
    p.poly([...L, ...R.reverse()], INK, 0);
    p.dot(a[0], a[1], wa / 2);
    p.dot(b[0], b[1], wb / 2);
  };
  var blobPts = (cx, cy, B, n = 72) => {
    const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
      let X = Math.sign(c) * Math.abs(c) ** e;
      const Y = Math.sign(s) * Math.abs(s) ** e;
      X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
      const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
      const x = B.a * X * r, y = B.b * Y * r;
      pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
    }
    return pts;
  };
  var headBlob = (seed, a = 118, facing = 0) => ({
    // HEAD v3 (2026-11-18): a big near-circle, hand drawn - a hair wider or taller per seed, a slightly flatter jaw, a
    // faint wobble - never the irregular potato of v2
    a: a * 1.15,
    b: a * (0.94 + 0.05 * rnd(seed, 1)),
    nTop: 2 + 0.15 * rnd(seed, 2),
    nBot: 2.15 + 0.25 * rnd(seed, 3),
    egg: -0.05 + 0.06 * rnd(seed, 4),
    asym: (0.015 + 0.02 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
    rot: rad(4 * (rnd(seed, 7) - 0.5)),
    noise: 6e-3 + 4e-3 * rnd(seed, 8),
    seed
  });
  var thickAngle = (light) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
  var DEF_LIGHT = rad(-120);
  var FACE = {
    neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
    stern: { eye: ["lid", "lid"], brow: [8, -4], mouth: "frown" },
    grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
    laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
    whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
    nervous: { eye: ["small", "small"], brow: [-6, 4], mouth: "wave" },
    shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
    relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
    relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
    dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
    pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
    smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
    smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
    lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
    sly: { eye: ["lid", "lid"], brow: [2, -3], mouth: "smirk" },
    suspicious: { eye: ["slit", "slit"], brow: [8, -3], mouth: "frown" },
    sad: { eye: ["lid", "lid"], brow: [-8, 8], mouth: "frown" },
    angry: { eye: ["small", "small"], brow: [10, -6], mouth: "teeth" },
    crosseyed: { eye: ["cross", "cross"], brow: [-7, -6], mouth: "wave" },
    slygrin: { eye: ["slit", "slit"], brow: [7, -5], mouth: "grin" },
    chew: { eye: ["happy", "happy"], brow: [-1, -2], mouth: "wave" },
    biggrin: { eye: ["slit", "slit"], brow: [8, -6], mouth: "laugh" },
    wink: { eye: ["dash", "dot"], brow: [3, -5], mouth: "smirk" },
    dead: { eye: ["dash", "dash"], brow: [0, 0], mouth: "dash" },
    count: { eye: ["slit", "slit"], brow: [6, -2], mouth: "o" },
    /** brows shot up, eyes wide open, a little "oh": noticing something */
    aha: { eye: ["dot", "dot"], brow: [-8, -8], mouth: "o" }
  };
  var halfLid = (k) => k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
  var eyeKind = (k, lid) => lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
  var lidOf = (b) => b === true ? 1 : Number(b) || 0;
  var eye = (p, kind, x, ey, u, side, look, skin) => {
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch (kind) {
      case "dot":
        p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
        break;
      case "small":
        p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
        break;
      case "lid":
        p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
        p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw);
        break;
      case "slit":
        p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
        p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw);
        break;
      case "happy":
        p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
        break;
      case "dash":
        p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw);
        break;
      case "squeeze":
        p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw);
        break;
      case "cross":
        p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
        p.dot(x + side * 6 * u, ey + 2 * u, 3.6 * u);
        break;
      case "shock":
      case "shockHalf":
        p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
        p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
        if (kind === "shockHalf") {
          p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
          p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u);
        }
        break;
      default: {
        const s = [];
        for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
        p.stroke(s, 2.4 * u);
      }
    }
  };
  var dmouth = (p, mx, y, rx, ry, u, tongue = false) => {
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
  };
  var mouth = (p, kind, mx, my, u, k = 1) => {
    const mw = 4 * u;
    switch (kind) {
      case "dash":
        p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw);
        break;
      case "frown":
        p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
        break;
      case "smirk":
        p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
        break;
      case "smile":
        p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
        break;
      case "smileWide":
        p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
        break;
      case "grin":
        dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
        break;
      case "laugh":
        dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
        break;
      case "o":
        p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
        break;
      case "O":
        p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
        break;
      case "wave": {
        const s = [];
        for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]);
        p.stroke(s, 3 * u);
        break;
      }
      case "teeth":
        p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
        for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
        break;
      case "lick":
        p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
        p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
        break;
    }
  };
  var FACE_V3 = true;
  var V3 = {
    // v3.4 the user's 20-face reference sheet (2026-11-18), in its order
    awkward: { emote: true, sit: 0.1, brow: [0, 0], arch: 0.35, mouth: { w: 9, cat: 1 }, fx: ["sweat"] },
    annoyed: { emote: true, sit: 0.1, brow: [[1, 1], [3, -4]], arch: 0.3, mouth: { w: 6, c: -0.8 }, fx: ["sweat"] },
    alarmed: { emote: true, white: true, big: 0.8, pupil: 0, brow: [-3, -2], arch: 0.5, mouth: { w: 8, open: 1.2, square: 1, tongue: 1 }, fx: ["sweat"] },
    pout: { emote: true, sit: 0.12, brow: [0, 0], arch: 0.3, mouth: { w: 4.5, c: -0.8 }, fx: ["sweat"] },
    yell: { emote: true, sit: 0.08, brow: [9, -5], arch: -0.2, mouth: { w: 8.5, open: 1.1, square: 1, wave: 0.6, tongue: 1 } },
    delighted: { emote: true, eye: "happy", brow: [-2, -2], arch: 0.4, mouth: { w: 9, cat: 1, open: 1, tongue: 1 } },
    laugh_xd: { emote: true, eye: "squeeze", brow: [-2, -2], arch: 0.4, mouth: { w: 10.5, open: 1, square: 2, tongue: 1 } },
    smile_side: { emote: true, sit: 0.12, brow: [0, -1], arch: 0.35, look: [0.2, 0], mouth: { w: 6, c: 0.6, tilt: 2 } },
    kiss: { emote: true, eye: "rest", brow: [0, 0], arch: 0.35, mouth: { w: 4, kiss: 1 } },
    blush: { emote: true, eye: "happy", brow: [0, 0], arch: 0.35, mouth: { w: 7, cat: 1 }, fx: ["blush"] },
    thinking: { emote: true, sit: 0.12, brow: [[0, 0], [-3, -5]], arch: 0.4, look: [0.3, -0.1], mouth: { w: 4, c: -0.7 }, fx: ["sweat"] },
    vexed: { emote: true, sit: 0.12, brow: [[1, 0], [4, -3]], arch: 0.3, mouth: { w: 5.5, c: -0.8 }, fx: ["sweat"] },
    deadpan: { emote: true, sit: 0.15, brow: [0, 0], arch: 0.3, mouth: { w: 4, c: 0 } },
    tired: { emote: true, sit: 0.25, brow: [1, 1], arch: 0.3, mouth: { w: 5, open: 0.6, square: 1, tongue: 1 }, fx: ["sweat"] },
    nervous_ring: { emote: true, white: true, big: 1.15, pupil: 0, brow: [-4, 2], arch: 0.3, mouth: { w: 8.5, wave: 1 }, fx: ["sweat"] },
    smug_content: { emote: true, sit: 0.12, brow: [0, -1], arch: 0.35, mouth: { w: 6.5, c: 0.7, tilt: 1 } },
    rage: { emote: true, sit: 0.08, brow: [9, -5], arch: -0.2, mouth: { w: 8, open: 1.1, square: 1, tongue: 1 }, fx: ["flush"] },
    shout_xd: { emote: true, eye: "squeeze", brow: [4, -3], arch: 0.1, mouth: { w: 12.5, open: 1, square: 2, tongue: 1 } },
    content: { emote: true, eye: "rest", brow: [0, 0], arch: 0.35, mouth: { w: 5, c: 0.6 } },
    unimpressed: { emote: true, sit: 0.2, brow: [0, 0], arch: 0.3, mouth: { w: 4, c: -0.1 } },
    // v3.3 EMOTE family (the user's reference sheet, 2026-11-18): small dark oval eyes hanging under a lid line, long thin
    // high brows, small simple mouths, coral open mouths, a sweat drop; no floating marks. sit = how much the line cuts.
    unamused: { emote: true, sit: 0.3, brow: [1, 2], arch: 0.3, look: [0.6, 0.1], mouth: { w: 5, c: -0.5 } },
    smirk: { emote: true, sit: [0.16, 0.26], brow: [[-3, -4], [3, 0]], arch: 0.4, look: [0.4, 0], mouth: { w: 6, c: 0.5, tilt: 3 } },
    worried: { emote: true, sit: 0.14, brow: [-5, 3], arch: 0.4, look: [0, 0.2], mouth: { w: 6, wave: 1 }, fx: ["sweat"] },
    plotting: { emote: true, sit: 0.24, brow: [6, -3], arch: 0, look: [0.5, 0], mouth: { w: 7, c: 0.75, tilt: 2 } },
    puzzled: { emote: true, sit: 0.18, brow: [[1, 1], [-6, -5]], arch: 0.5, look: [0.2, 0], mouth: { w: 4.5, c: -0.85 }, fx: ["sweat"] },
    cringe: { emote: true, eye: "squeeze", brow: [-3, -3], arch: 0.5, mouth: { w: 11, c: 0.1, open: 1.25, tongue: 1 }, fx: ["sweat"] },
    overwhelmed: { emote: true, sit: 0.22, brow: [-2, 1], arch: 0.5, look: [0.2, 0], mouth: { w: 7, c: -0.3, open: 0.55, square: 1, tongue: 1 }, fx: ["sweat"] },
    gloom: { emote: true, white: true, big: 0.8, pupil: 0, brow: [-4, 3], arch: 0.4, mouth: { w: 9, open: 1.4, square: 1, wave: 0.9, tongue: 1 }, fx: ["gloom", "sweat"] },
    unbothered: { emote: true, sit: 0.22, brow: [[3, 0], [-5, -4]], arch: 0.4, mouth: { w: 4, c: -0.8 }, fx: ["sweat"] },
    sleepy: { emote: true, eye: "rest", brow: [0, 2], arch: 0.5, mouth: { w: 4, c: -0.6 }, fx: ["sweat"] },
    cool: { emote: true, sit: 0.18, brow: [-2, -2], arch: 0.5, mouth: { w: 7, c: 0.7, tilt: 2 }, fx: ["shades", "sweat"] },
    // v3.2 neutral (ink-painted reference read): big dark pupils with a catchlight, round arched brows sitting high, a short
    // simple curved line for a mouth (soft smile, no tilt)
    neutral: { emote: true, sit: 0.14, brow: [0, 0], arch: 0.6, look: [0.12, 0], mouth: { w: 5, c: 0.5 } },
    stern: { lid: 0.45, brow: [8, -4], mouth: { w: 6.5, c: -0.45, tilt: -1 } },
    grin: { eye: "happy", brow: [-3, -3], mouth: { w: 12, c: 0.7, open: 0.55, teeth: 1, tilt: 1.5 } },
    laugh: { eye: "squeeze", brow: [-4, -4], mouth: { w: 16, c: 0.6, open: 0.95, teeth: 1, tongue: 1, tilt: 1 } },
    whistle: { eye: "dash", brow: [-2, -4], mouth: { w: 3.5, open: 0.3, round: 1 } },
    nervous: { brow: [-6, 4], look: [0.5, 0], mouth: { w: 9, wave: 1 } },
    // v3.1 shock: brows shot up and arched, big white eyes with pin pupils, a tall dropped-jaw mouth, ticks
    shock: { white: true, big: 1.22, pupil: 0.42, brow: [-12, -10], arch: 1, mouth: { w: 8.5, open: 1.25, round: 1 }, fx: ["ticks"] },
    relief: { eye: "happy", brow: [-2, 3], mouth: { w: 11, c: 0.75, tilt: 1 } },
    relief_open: { eye: "happy", brow: [-2, 3], mouth: { w: 12, c: 0.7, open: 0.5, teeth: 1, tilt: 1 } },
    dazed: { eye: "spiral", brow: [-3, 2], mouth: { w: 9, wave: 1 } },
    pained: { eye: ["squeeze", "dial"], lid: [0, 0.5], brow: [-3, 2], mouth: { w: 12, c: -0.2, open: 0.45, teeth: 2, tilt: -2 } },
    smile: { low: 0.3, brow: [0, -1], mouth: { w: 7, c: 0.6, tilt: 2.5 } },
    smile_closed: { eye: "happy", brow: [0, -1], mouth: { w: 8, c: 0.7, tilt: 1.5 } },
    lick: { low: 0.3, brow: [0, -1], mouth: { w: 8, c: 0.7, lick: 1 } },
    sly: { lid: 0.42, brow: [3, -3], look: [0.6, 0], mouth: { w: 7, c: 0.5, tilt: 3.5 } },
    suspicious: { lid: 0.62, low: 0.2, brow: [[3, -1], [8, -3]], mouth: { w: 6.5, c: -0.4, tilt: -2 } },
    sad: { lid: 0.5, brow: [-8, 8], look: [0, 0.6], mouth: { w: 7, c: -0.75, tilt: -1 } },
    // v3.1 angry: brows crushed down onto the eyes (lids slant with them), a knit between them, a vein, wide gritted
    // teeth with the corners pulled down
    angry: { lid: 0.3, brow: [11, -3], arch: -0.35, mouth: { w: 15, c: -0.5, open: 0.95, teeth: 2 }, fx: ["knit", "vein"] },
    crosseyed: { eye: "cross", brow: [-7, -6], mouth: { w: 9, wave: 1 } },
    slygrin: { lid: 0.5, brow: [7, -5], mouth: { w: 12, c: 0.7, open: 0.5, teeth: 1, tilt: 3 } },
    chew: { eye: "happy", brow: [-1, -2], mouth: { w: 9, wave: 1 } },
    biggrin: { lid: 0.5, low: 0.2, brow: [8, -6], mouth: { w: 16, c: 0.6, open: 0.9, teeth: 1, tongue: 1, tilt: 2 } },
    wink: { eye: ["dash", "dial"], low: [0, 0.25], brow: [[3, -2], [-4, -5]], mouth: { w: 7, c: 0.6, tilt: 3 } },
    dead: { eye: "dash", brow: [0, 0], mouth: { w: 5.5 } },
    count: { lid: 0.62, brow: [6, -2], mouth: { w: 3.5, open: 0.3, round: 1 } },
    aha: { brow: [-8, -8], mouth: { w: 3.5, open: 0.3, round: 1 } },
    skeptic: { lid: [0.2, 0.5], brow: [[-8, -7], [4, 0]], mouth: { w: 6, c: -0.1, tilt: 3 } },
    determined: { lid: 0.3, brow: [7, -3], mouth: { w: 8, c: -0.15, tilt: -1 } },
    sheepish: { low: 0.32, brow: [-6, 4], look: [-0.5, 0.4], mouth: { w: 7, c: 0.45, tilt: -2 }, fx: ["sweat"] },
    awe: { white: true, pupil: 1.25, brow: [-7, -4], mouth: { w: 5, open: 0.5, round: 1 } },
    disgust: { lid: 0.5, low: 0.4, brow: [7, 0], mouth: { w: 9, c: -0.6, tilt: -5, open: 0.3, teeth: 2 } },
    fake_smile: { lid: 0.1, brow: [-1, 0], mouth: { w: 10, c: 0.8, open: 0.3, teeth: 2 }, fx: ["sweat"] },
    smug: { lid: 0.5, low: 0.12, brow: [-2, -5], mouth: { w: 8, c: 0.6, tilt: 3 } },
    bored: { lid: 0.78, brow: [0, 2], look: [0, 0.3], mouth: { w: 6, c: -0.2, tilt: -1 } },
    confused: { lid: [0, 0.3], brow: [[-8, -5], [3, -1]], mouth: { w: 7, wave: 1, tilt: 2 } },
    fear: { white: true, pupil: 0.7, brow: [-8, 1], mouth: { w: 10, c: -0.4, open: 0.4, teeth: 1 }, fx: ["sweat"] },
    terror: { white: true, pupil: 0.4, brow: [-8, -3], mouth: { w: 13, c: -0.6, open: 0.9, teeth: 2 }, fx: ["sweat", "ticks"] },
    cry: { eye: "squeeze", brow: [-8, 9], mouth: { w: 12, c: -0.9, open: 0.7, teeth: 1 }, fx: ["tears"] },
    furious: { white: true, pupil: 0.5, lid: 0.3, brow: [12, -7], mouth: { w: 15, c: -0.6, open: 0.75, teeth: 2 } },
    joy: { low: 0.45, brow: [-3, -3], mouth: { w: 11, c: 0.8, open: 0.45, teeth: 1, tilt: 1 } },
    idea: { white: true, pupil: 1, brow: [-8, -7], mouth: { w: 11, c: 0.9, open: 0.5, teeth: 1 }, fx: ["ticks"] }
  };
  var pairOf = (v) => Array.isArray(v) ? v : [v, v];
  var browOf = (F) => {
    const b = typeof F.brow[0] === "number" ? [F.brow, F.brow] : F.brow;
    return b.map(([i, o]) => [clamp(i, -12, 14), clamp(o, -12, 14)]);
  };
  var exprName = (e) => typeof e === "string" ? e : e.k < 0.5 ? exprName(e.from) : e.to;
  var EYE_AS_DIAL = { dial: [-1, -1], happy: [0, 1], dash: [0.55, 0.45] };
  var lerpN = (a, b, k) => a + (b - a) * k;
  var eyeNum = (F, i) => {
    const k = pairOf(F.eye ?? "dial")[i], d = EYE_AS_DIAL[k];
    if (!d) return [k, pairOf(F.lid ?? 0)[i], pairOf(F.low ?? 0)[i], false];
    return d[0] < 0 ? ["dial", pairOf(F.lid ?? 0)[i], pairOf(F.low ?? 0)[i], true] : ["dial", d[0], d[1], true];
  };
  var mixFace = (A, B, k) => {
    const near = k < 0.5 ? A : B, eye2 = ["dial", "dial"], lid = [0, 0], low = [0, 0];
    for (const i of [0, 1]) {
      const ea = eyeNum(A, i), eb = eyeNum(B, i);
      eye2[i] = ea[3] && eb[3] ? "dial" : k < 0.5 ? pairOf(A.eye ?? "dial")[i] : pairOf(B.eye ?? "dial")[i];
      lid[i] = lerpN(ea[1], eb[1], k);
      low[i] = lerpN(ea[2], eb[2], k);
    }
    const ba = browOf(A), bb = browOf(B), la = A.look ?? [0, 0], lb = B.look ?? [0, 0];
    const brow = [0, 1].map((i) => [lerpN(ba[i][0], bb[i][0], k), lerpN(ba[i][1], bb[i][1], k)]);
    const MZ = { c: 0, tilt: 0, open: 0, round: 0, teeth: 0, tongue: 0, wave: 0, lick: 0, cat: 0, square: 0, kiss: 0 }, ma = { ...MZ, ...A.mouth }, mb = { ...MZ, ...B.mouth };
    const mouth2 = Object.fromEntries(["w", ...Object.keys(MZ)].map((n) => [n, lerpN(ma[n] ?? 0, mb[n] ?? 0, k)]));
    return {
      eye: eye2,
      white: near.white,
      shine: near.shine,
      sit: near.sit,
      emote: near.emote,
      lid,
      low,
      pupil: lerpN(A.pupil ?? 1, B.pupil ?? 1, k),
      arch: lerpN(A.arch ?? 0, B.arch ?? 0, k),
      big: lerpN(A.big ?? 1, B.big ?? 1, k),
      look: [lerpN(la[0], lb[0], k), lerpN(la[1], lb[1], k)],
      brow,
      mouth: mouth2,
      fx: near.fx,
      soft: true
    };
  };
  var faceV = (e) => {
    if (typeof e === "string") return V3[e];
    const k = clamp(e.k, 0, 1);
    return k <= 0 ? faceV(e.from) : k >= 1 ? V3[e.to] : mixFace(faceV(e.from), V3[e.to], k);
  };
  var qpts = (a, c, b, n = 12) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
    }
    return o;
  };
  var eyeV = (p, F, i, x, ey, u, side, look, blink) => {
    const k = pairOf(F.eye ?? "dial")[i], [dI, dO] = browOf(F)[i], lw = 3.8 * u;
    const m = clamp((dI - dO) * 0.035, -0.4, 0.4), ly = (xx, yc2) => yc2 - m * (xx - x) * side;
    const happy = () => p.stroke(qpts([x - 8 * u, ey + 3 * u], [x, ey - 8 * u], [x + 8 * u, ey + 3 * u]), F.emote ? 2.6 * u : lw);
    const dash = (yc2) => p.stroke([[x - 8.5 * u, ly(x - 8.5 * u, yc2)], [x + 8.5 * u, ly(x + 8.5 * u, yc2)]], lw);
    if (k === "happy") return happy();
    if (k === "rest") return p.stroke(qpts([x - 8.5 * u, ey + u], [x, ey + 6 * u], [x + 8.5 * u, ey + u]), F.emote ? 2.6 * u : lw);
    if (k === "squeeze") return p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], F.emote ? 2.6 * u : lw);
    if (k === "spiral") {
      const s = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      return p.stroke(s, 2.4 * u);
    }
    if (k === "dash" || blink >= 1) return dash(ey);
    const W = !!F.white || k === "cross", bg = F.big ?? 1, R = (W ? 11 : 6.5) * u * bg, RX = (W ? 10 : 6.2) * u * bg;
    if (F.emote && W) {
      const rx = 4.6 * u * (F.big ?? 0.8) / 0.8, ry = 5.6 * u * (F.big ?? 0.8) / 0.8;
      p.ell(x, ey + u, rx, ry * (1 - blink), WHITE, 3 * u);
      return;
    }
    if (F.emote && !W) {
      const [dI2, dO2] = browOf(F)[i], lh2 = clamp((F.look?.[0] ?? 0) + look, -1, 1), lv2 = F.look?.[1] ?? 0, sc = (F.big ?? 1.3) / 1.3;
      const rx = 4.7 * u * sc, ry = 6 * u * sc, px = x + lh2 * 2 * u, py = ey + 2.5 * u + lv2 * 1.5 * u;
      const sl = clamp((dO2 - dI2) * 0.02, -0.2, 0.2), cut = sitOf(F, i) || 0.1, yl = py - ry + cut * 2 * ry + blink * 2 * ry * (1 - cut);
      const xi = x - side * 8.2 * u, xo = x + side * 10.6 * u, at = (xx) => yl + sl * Math.abs(xx - x) * (Math.sign(xx - x) === side ? 1 : -1);
      const L = Math.min(xi, xo), Rr = Math.max(xi, xo);
      if (blink < 0.95) p.clip([[L - 4 * u, at(L - 4 * u)], [Rr + 4 * u, at(Rr + 4 * u)], [Rr + 4 * u, py + 3 * ry], [L - 4 * u, py + 3 * ry]], () => p.ell(px, py, rx, ry, INK, 0));
      p.stroke([[xi, at(xi)], [xo - side * 1.5 * u, at(xo)], [xo, at(xo) + 1.2 * u]], 2.7 * u);
      return;
    }
    const SIT = !W && sitOf(F, i) > 0 ? sitLine(F, i, x, ey, u, side) : null;
    const T0 = SIT ? 0 : pairOf(F.lid ?? 0)[i], T = T0 + (1 - T0) * blink, B = pairOf(F.low ?? 0)[i];
    const lh = clamp((F.look?.[0] ?? 0) + look, -1, 1), lv = F.look?.[1] ?? 0;
    const ecx = W ? x : x + lh * 2.5 * u, ecy = W ? ey : ey + lv * 2 * u;
    if (T + B >= 0.95) return B >= T ? happy() : dash(ecy - R + T * 2 * R);
    const yc0 = T < 0.02 ? ecy - R - 8 * u : ecy - R + T * 2 * R, yb = B < 0.02 ? ecy + R + 8 * u : ecy + R - B * 2 * R, X = RX + 3 * u;
    const soft = !!F.soft, fade = (v) => soft ? Math.min(1, v / 0.15) : 1;
    const h = soft && B >= T ? clamp((B - 0.45) / 0.5, 0, 1) ** 2 * (3 - 2 * clamp((B - 0.45) / 0.5, 0, 1)) : 0;
    const yc = h ? yc0 + (ey - 2.5 * u - yc0) * h * h : yc0;
    const lowL = lerp2([x - X * 0.9, yb + 1.5 * u], [x - 8 * u, ey + 3 * u], h), lowC = lerp2([x, yb - 3.5 * u], [x, ey - 8 * u], h), lowR = lerp2([x + X * 0.9, yb + 1.5 * u], [x + 8 * u, ey + 3 * u], h);
    const sitTop = () => {
      const S = SIT, dy = blink * 2 * S.R * 1.05, [L, Rr] = side < 0 ? [S.outer, S.inner] : [S.inner, S.outer];
      return qpts([L[0] - 2 * u, L[1] + dy], [S.c[0], S.c[1] + dy], [Rr[0] + 2 * u, Rr[1] + dy]);
    };
    const clipPts = [
      ...SIT ? sitTop() : [[x - X - 2 * u, ly(x - X - 2 * u, yc)], [x + X + 2 * u, ly(x + X + 2 * u, yc)]],
      ...h ? qpts(lerp2([x + X + 2 * u, yb + 2 * u], lowR, h), lerp2([x, yb - 4 * u], lowC, h), lerp2([x - X - 2 * u, yb + 2 * u], lowL, h)) : qpts([x + X + 2 * u, yb + 2 * u], [x, yb - 4 * u], [x - X - 2 * u, yb + 2 * u])
    ];
    p.clip(clipPts, () => {
      if (!W) {
        p.ell(ecx, ecy, RX, R, INK, 0);
        if (F.shine) p.dot(ecx + 0.32 * RX, ecy - 0.38 * R, 0.3 * RX, WHITE);
        return;
      }
      const pu = F.pupil ?? 1;
      p.ell(x, ey, RX, R, WHITE, 2.6 * u);
      p.dot(k === "cross" ? x - side * 5 * u : x + lh * 3.5 * u - side * u * (pu < 0.8 ? 0 : 1), ey + u + lv * 3.5 * u, 3.6 * u * pu * Math.max(1, bg * 0.9));
    });
    if (SIT) p.stroke(sitTop().slice(1, -1), 4.6 * u);
    else if (T >= 0.02) p.stroke([[x - X, ly(x - X, yc)], [x + X, ly(x + X, yc)]], lw * fade(T));
    if (B >= 0.02) p.stroke(qpts(lowL, lowC, lowR), (2.4 * u + (lw - 2.4 * u) * h) * fade(B));
  };
  var mouthV = (p, M0, mx, my, u, k = 1) => {
    const M = { c: 0, tilt: 0, open: 0, round: 0, teeth: 0, tongue: 0, wave: 0, lick: 0, cat: 0, square: 0, kiss: 0, ...M0 };
    if (TALK > 0.3) {
      M.wave = 0;
      M.lick = 0;
      M.w = Math.max(M.w, 6);
      M.open = Math.max(M.open, 0.12 + 0.5 * TALK);
    }
    const w = M.w * u * k;
    if (M.wave >= 0.999) {
      const s = [];
      for (let i = 0; i <= 12; i++) s.push([mx - w + i * 2 * w / 12, my + 1.6 * u * Math.sin(i * 1.3) - M.tilt * u * 0.5 * (i / 6 - 1)]);
      return p.stroke(s, (EMOTE ? 2.3 : 3) * u);
    }
    if (M.kiss > 0.5 && M.open < 0.05) {
      const h = 4.2 * u, x0 = mx - 1.2 * u;
      return p.stroke([...qpts([x0, my - h], [x0 + 5 * u, my - h * 0.75], [x0, my], 8), ...qpts([x0, my], [x0 + 5 * u, my + h * 0.75], [x0, my + h], 8).slice(1)], 2.3 * u);
    }
    if (M.open >= 0.05 && (M.square > 0.5 || M.cat > 0.5)) {
      const top2 = my - 2 * u, bot2 = my + M.open * 14 * u + 2 * u, wob = (y, i, n) => y + M.wave * 1.3 * u * Math.sin(i * Math.PI * 5 / n);
      let shape2;
      if (M.square > 1.5) {
        const T = qpts([mx - w, top2], [mx, top2 + 1.5 * u], [mx + w, top2], 10);
        shape2 = [...T, ...ellPts(mx, top2, w, w * 1.5, 0, 180).slice(1)];
      } else if (M.square > 0.5) {
        const n = 10, T = [], B = [];
        for (let i = 0; i <= n; i++) {
          const x = mx - w + 2 * w * i / n;
          T.push([x, wob(top2, i, n)]);
        }
        for (let i = 0; i <= n; i++) {
          const x = mx + w * 0.76 - 2 * w * 0.76 * i / n;
          B.push([x, wob(bot2, i, n)]);
        }
        shape2 = [...T, ...B];
      } else {
        const h = 4.2 * u, m = [mx, top2 - 0.8 * u];
        shape2 = [
          ...qpts([mx - w, top2 - h * 0.3], [mx - w / 2, top2 + h * 1.3], m, 8),
          ...qpts(m, [mx + w / 2, top2 + h * 1.3], [mx + w, top2 - h * 0.3], 8).slice(1),
          ...qpts([mx + w, top2 - h * 0.3], [mx, bot2 + M.open * 10 * u], [mx - w, top2 - h * 0.3], 14).slice(1)
        ];
      }
      p.poly(shape2, EMOTE ? MOUTH_E : MOUTH, 0);
      if (M.tongue > 0.02) p.clip(shape2, () => p.ell(mx, bot2 + 1.5 * u, w * 0.7, Math.max(3 * u, (bot2 - top2) * 0.45), EMOTE ? TONGUE_E : TONGUE, 0));
      return p.poly(shape2, null, (EMOTE ? 2.1 : 3) * u);
    }
    if (M.cat > 0.5 && M.open < 0.05) {
      const t = M.tilt * u * 0.5, h = 4.4 * u, m = [mx, my - 2 * u];
      p.stroke([...qpts([mx - w, my - h * 0.4 + t], [mx - w / 2, my + h * 1.5], m, 8), ...qpts(m, [mx + w / 2, my + h * 1.5], [mx + w, my - h * 0.4 - t], 8).slice(1)], (EMOTE ? 2.3 : 3.8) * u);
      return;
    }
    if (M.round > 0.5 && M.open > 0.05) {
      const ry = M.open * 10 * u + 2 * u, cy2 = my + M.open * 2 * u;
      p.ell(mx, cy2, w, ry, EMOTE ? MOUTH_E : MOUTH, 0);
      if (M.tongue > 0.02 || M.open > 0.6) p.clip(ellPts(mx, cy2, w, ry, 0, 360), () => p.ell(mx + u, cy2 + ry * 0.8, w * 0.6, ry * 0.4, EMOTE ? TONGUE_E : TONGUE, 0));
      return p.ell(mx, cy2, w, ry, null, 3 * u);
    }
    const cy = my - M.c * 3.5 * u, Lp = [mx - w, cy + M.tilt * u * 0.5], Rp = [mx + w, cy - M.tilt * u * 0.5], top = my + M.c * 4 * u;
    const upper = M.wave > 0.02 ? qpts(Lp, [mx, top], Rp, 14).map(([x, y], i) => [x, y + M.wave * 1.6 * u * Math.sin(i * 1.3 * 12 / 14)]) : qpts(Lp, [mx, top], Rp, 14);
    if (M.open < 0.05) {
      p.stroke(upper, (EMOTE ? 2.3 : 4 - M.wave) * u);
      if (M.lick > 0.02) {
        const l = Math.min(1, M.lick);
        p.ell(mx + 0.75 * w, my + 3 * u, 3.6 * u * l, 4.6 * u * l, EMOTE ? TONGUE_E : TONGUE, 2.4 * u);
      }
      return;
    }
    const bot = top + M.open * 22 * u, shape = [...upper, ...qpts(Rp, [mx, bot], Lp, 14)];
    p.poly(shape, M.teeth >= 1.5 ? WHITE : EMOTE ? MOUTH_E : MOUTH, 0);
    p.clip(shape, () => {
      if (M.teeth > 0.02 && M.teeth < 1.5) p.stroke(upper, 7 * u * Math.min(1, M.teeth), WHITE);
      if (M.teeth >= 1.5) {
        p.stroke(qpts(Lp, [mx, (top + bot) / 2], Rp), 1.6 * u);
        for (const j of [-0.5, 0, 0.5]) p.stroke([[mx + j * w, cy - 20 * u], [mx + j * w, bot + 4 * u]], 1.5 * u);
      }
      if (M.tongue > 0.02) {
        const tg = Math.min(1, M.tongue);
        p.ell(mx + 2 * u, (top + bot) / 2 + M.open * 6 * u, w * 0.45 * tg, (M.open * 6 * u + 1.5 * u) * tg, EMOTE ? TONGUE_E : TONGUE, 0);
      }
    });
    p.poly(shape, null, (EMOTE ? 2.1 : 3) * u);
  };
  var fxV = (p, F, cx, cy, eyes, u, sd, ticks) => {
    if (F.fx?.includes("sweat")) {
      const dx = cx + 33 * u * sd, dy = cy - 11 * u, r = 7 * u;
      const drop = [[dx, dy - 2.2 * r], ...ellPts(dx, dy, r, r, -30, 210, 0).filter((_, j, a) => j > 0 && j < a.length)];
      p.poly(drop, "#8fd0ff", 2.6 * u);
      p.ell(dx - 0.35 * r, dy + 0.1 * r, 0.22 * r, 0.42 * r, "#ffffff", 0);
    }
    if (F.fx?.includes("tears")) for (const x of eyes) {
      const s = x < cx ? -1 : 1, pts = [[x + s * 2 * u, cy + 7 * u], [x + s * 3 * u, cy + 16 * u], [x + s * 2 * u, cy + 26 * u]];
      p.stroke(pts, 6.4 * u);
      p.stroke(pts, 3.6 * u, "#9fd4ff");
    }
    if (F.fx?.includes("knit")) for (const s of [-1, 1])
      p.stroke(qpts([cx + s * 3 * u, cy - 26 * u], [cx + s * 1.5 * u, cy - 21 * u], [cx + s * 3.5 * u, cy - 16 * u], 6), 1.8 * u);
    if (F.fx?.includes("vein")) {
      const vx = cx - 38 * u * sd, vy = cy - 17 * u;
      for (const [a, b] of [[[-1, -1], [-0.25, -0.25]], [[1, -1], [0.25, -0.25]], [[-1, 1], [-0.25, 0.25]], [[1, 1], [0.25, 0.25]]])
        p.stroke(qpts([vx + a[0] * 7 * u, vy + a[1] * 7 * u], [vx + (a[0] + b[0]) * 2 * u, vy + (a[1] + b[1]) * 5 * u], [vx + b[0] * 7 * u, vy + b[1] * 7 * u], 6), 2.6 * u, "#d8323c");
    }
    const has = (n) => F.fx?.includes(n);
    const mk = [cx - 46 * u * sd, cy - 50 * u], m = u * 1.1, rim = (pts, w, col) => {
      p.stroke(pts, w + 3.4 * u, WHITE);
      p.stroke(pts, w, col);
    };
    const dotR = (x, y, r, col) => {
      p.dot(x, y, r + 1.7 * u, WHITE);
      p.dot(x, y, r, col);
    };
    if (has("gloom") && HEAD_HP) {
      const g2 = p.g, mt = g2.getTransform(), sc = Math.hypot(mt.a, mt.b);
      p.clip(HEAD_HP, () => {
        g2.save();
        g2.filter = "blur(" + (9 * u * sc).toFixed(1) + "px)";
        p.poly([[cx - 80 * u, cy - 90 * u], [cx + 80 * u, cy - 90 * u], [cx + 80 * u, cy - 24 * u], [cx - 80 * u, cy - 14 * u]], "rgba(70,78,140,0.55)", 0);
        g2.restore();
      });
    }
    if (has("gloomlines")) {
      for (let j = 0; j < 4; j++) rim([[mk[0] - sd * j * 4.5 * m, mk[1] - 10 * m + j % 2 * 2 * m], [mk[0] - sd * j * 4.5 * m, mk[1] + 8 * m - (j === 3 ? 4 * m : 0)]], 2.4 * u, "#4b3fa6");
    }
    if (has("blush")) for (const ex of eyes) for (const j of [-1, 0, 1]) {
      const bx = ex + (ex < cx ? -2 : 2) * u + j * 3.4 * u, by = cy + 10 * u;
      p.stroke([[bx - 1 * u, by + 1.6 * u], [bx + 1 * u, by - 1.6 * u]], 1.7 * u, "#f08a96");
    }
    if (has("flush") && HEAD_HP) {
      const g2 = p.g, mt = g2.getTransform(), sc = Math.hypot(mt.a, mt.b);
      p.clip(HEAD_HP, () => {
        g2.save();
        g2.filter = "blur(" + (10 * u * sc).toFixed(1) + "px)";
        p.poly([[cx - 80 * u, cy - 90 * u], [cx + 80 * u, cy - 90 * u], [cx + 80 * u, cy - 22 * u], [cx - 80 * u, cy - 14 * u]], "rgba(226,104,104,0.34)", 0);
        g2.restore();
      });
    }
    if (has("anger")) for (const [a, b] of [[[-1, -1], [-0.25, -0.25]], [[1, -1], [0.25, -0.25]], [[-1, 1], [-0.25, 0.25]], [[1, 1], [0.25, 0.25]]])
      rim(qpts([mk[0] + a[0] * 8 * m, mk[1] + a[1] * 8 * m], [mk[0] + (a[0] + b[0]) * 2.2 * m, mk[1] + (a[1] + b[1]) * 5.5 * m], [mk[0] + b[0] * 8 * m, mk[1] + b[1] * 8 * m], 6), 3 * u, "#e2453c");
    if (has("bang")) for (const dx of [-5, 4]) {
      const x = mk[0] + dx * m, top = mk[1] - 12 * m;
      p.poly([[x - 3.4 * m, top], [x + 3.4 * m, top + m], [x + 1.6 * m, top + 15 * m], [x - 1.4 * m, top + 15 * m]], "#e2453c", 0);
      p.poly([[x - 3.4 * m, top], [x + 3.4 * m, top + m], [x + 1.6 * m, top + 15 * m], [x - 1.4 * m, top + 15 * m]], null, 1.6 * u);
      dotR(x, top + 20 * m, 2.2 * m, "#e2453c");
    }
    if (has("question")) {
      const [x, y] = mk;
      rim([
        ...qpts([x - 6 * m, y - 6 * m], [x - 5 * m, y - 15 * m], [x + 2 * m, y - 14 * m], 6),
        ...qpts([x + 2 * m, y - 14 * m], [x + 9 * m, y - 9 * m], [x + 1 * m, y - 2 * m], 6).slice(1),
        [x, y + 3 * m]
      ], 3.6 * u, "#2f6fd6");
      dotR(x, y + 9 * m, 2.2 * m, "#2f6fd6");
    }
    if (has("spark")) for (const [a, l] of [[-150, 9], [-110, 11]]) {
      const r = rad(a), c = Math.cos(r) * -sd, sn = Math.sin(r);
      rim([[mk[0] + c * 4 * m, mk[1] + 10 * m + sn * 4 * m], [mk[0] + c * (4 + l) * m, mk[1] + 10 * m + sn * (4 + l) * m]], 3.6 * u, "#f2b632");
    }
    if (has("xspark")) {
      const [x, y] = mk;
      rim([[x - 7 * m, y - 5 * m], [x + 7 * m, y + 5 * m]], 3.2 * u, "#f2b632");
      rim([[x + 3 * m, y - 9 * m], [x - 2 * m, y + 9 * m]], 3.2 * u, "#f2b632");
      rim([[x + 7 * m, y - 4 * m], [x + 10 * m, y - 7 * m]], 3 * u, "#f2b632");
    }
    if (has("dizzy")) {
      const pts = [];
      for (let t = 0; t < 26; t++) {
        const a = t * 0.62, r = (3 + t * 0.32) * m;
        pts.push([mk[0] + Math.cos(a) * r * 1.2, mk[1] + Math.sin(a) * r * 0.8 + t * 0.28 * m]);
      }
      rim(pts, 2.2 * u, "#6d6a7c");
    }
    if (has("dots")) for (const j of [0, 1, 2]) dotR(mk[0] - 4 * m * sd, mk[1] - 10 * m + j * 6.5 * m, 1.9 * m, INK);
    if (has("star")) {
      const [x, y] = mk;
      const pts = [];
      for (let j = 0; j < 4; j++) {
        const a = j * Math.PI / 2 - Math.PI / 2;
        pts.push([x + Math.cos(a) * 11 * m, y + Math.sin(a) * 11 * m]);
        const b = a + Math.PI / 4;
        pts.push([x + Math.cos(b) * 3 * m, y + Math.sin(b) * 3 * m]);
      }
      p.stroke([...pts, pts[0]], 3.4 * u, WHITE);
      p.poly(pts, "#f2c53a", 0);
      p.poly(pts, null, 1.6 * u);
    }
    if (has("zzz")) for (const [j, sz] of [[0, 4], [1, 5.5], [2, 7.5]]) {
      const x = mk[0] - sd * (j * 8 - 4) * m, y = mk[1] + 6 * m - j * 7 * m, h = sz * m;
      rim([[x - h, y - h], [x + h, y - h], [x - h, y + h], [x + h, y + h]], 2.8 * u, "#2f6fd6");
    }
    if (has("shades")) {
      const [e0, e1] = eyes, y = cy - 4 * u, px = 2.6 * u;
      p.poly([[e0 - 14 * u, y - 2 * px], [e1 + 14 * u, y - 2 * px], [e1 + 14 * u, y - px], [e0 - 14 * u, y - px]], INK, 0);
      for (const ex of [e0, e1]) {
        const L = ex - 11 * u, Rr = ex + 11 * u;
        p.poly([
          [L, y - px],
          [Rr, y - px],
          [Rr, y + 2 * px],
          [Rr - px, y + 2 * px],
          [Rr - px, y + 3 * px],
          [Rr - 3 * px, y + 3 * px],
          [Rr - 3 * px, y + 4 * px],
          [L + 3 * px, y + 4 * px],
          [L + 3 * px, y + 3 * px],
          [L + px, y + 3 * px],
          [L + px, y + 2 * px],
          [L, y + 2 * px]
        ], INK, 0);
        p.poly([[L + px, y], [L + 2 * px, y], [L + 2 * px, y + px], [L + px, y + px]], WHITE, 0);
        p.poly([[L + 3 * px, y + px], [L + 4 * px, y + px], [L + 4 * px, y + 2 * px], [L + 3 * px, y + 2 * px]], WHITE, 0);
      }
    }
    if (ticks && F.fx?.includes("ticks")) for (const dg of [-62, -42, -22]) {
      const r = rad(dg), c = Math.cos(r) * sd, s = Math.sin(r);
      p.stroke([[cx + c * 56 * u, cy + s * 55 * u], [cx + c * 63 * u, cy + s * 62 * u]], 3 * u);
    }
  };
  var GLASS_DROP = 0;
  var HEAD_HP = null;
  var DRAG = 0;
  var TALK = 0;
  var talkMouth = (k) => TALK > 0.66 ? "O" : TALK > 0.3 ? "o" : k;
  var FACEX = {};
  var faceFront = (p, cx, cy, W, exprIn, facing, look, lid, brim, skin, moustache, stout = false, beard, glasses = false, monocle = false) => {
    const V0 = FACE_V3 ? faceV(exprIn) : null, emo = !!V0?.emote;
    const expr = exprName(exprIn), u = W / 100, F = FACE[expr] ?? FACE.neutral, V = V0, fx = cx + 7 * u * facing;
    if (emo) cy -= 4 * u;
    const ex = (V?.emote ? 16 : !V && F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
    EMOTE = !!V?.emote;
    for (const side of [-1, 1]) {
      const x = fx + side * ex, i = (facing ? side === facing : side > 0) ? 1 : 0;
      const kind = eyeKind(F.eye[i], lid);
      if (V) eyeV(p, V, i, x, ey, u, side, look, lid);
      else eye(p, kind, x, ey, u, side, look, skin);
      const [dI, dO] = V ? browOf(V)[i] : F.brow, by = ey - BROW_Y * u;
      if (FACEX.unibrow) continue;
      if (!V && (kind === "shock" || kind === "shockHalf")) p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
      else if (V && V.emote)
        browE(p, [x - side * 8 * u, by + dI * u], [x + side * 10.5 * u, by + dO * u], 3.6 * u, -(V.arch ?? 0.5) * 5 * u);
      else if (V && V.arch) taperArc(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5.4 * u, 2.6 * u, -V.arch * 3 * u);
      else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
    }
    if (FACEX.unibrow) {
      const [dI, dO] = V ? browOf(V)[1] : F.brow, by = ey - BROW_Y * u, shock = V ? !!V.white : F.eye[0] === "shock";
      const pts = [
        [fx - ex - 11 * u, by + (shock ? -8 : dO) * u],
        [fx - ex + 4 * u, by + (shock ? -10 : (dI + dO) / 2) * u],
        [fx, by + (shock ? -9 : dI) * u],
        [fx + ex - 4 * u, by + (shock ? -10 : (dI + dO) / 2) * u],
        [fx + ex + 11 * u, by + (shock ? -8 : dO) * u]
      ];
      p.stroke(pts, 9 * u, "#1a1418");
      p.stroke(pts, 6.5 * u, "#2e2228");
    }
    if (FACEX.longNose) {
      const nx = fx + 2 * u * (facing || 1);
      p.poly([[nx - 4.5 * u, cy - 2 * u], [nx + 4.5 * u, cy - 2 * u], [nx + 3 * u * (facing || 1) + 1.5 * u, cy + 17 * u], [nx + 9 * u * (facing || 1), cy + 21 * u]], skin, 2.6 * u);
    }
    if (FACEX.mole) p.dot(cx + 18 * u, cy + 15 * u, 2.6 * u, "#3a2228");
    if (FACEX.chops) for (const side of [-1, 1]) {
      const k = 1 + 0.7 * (FACEX.flare ?? 0), bx = cx + side * (40 + 10 * (k - 1)) * u, by = cy + 12 * u;
      const pts = [];
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * Math.PI * 2, r = 1 + 0.12 * Math.sin(a * 5 + side);
        pts.push([bx + Math.cos(a) * 15 * k * r * u, by + Math.sin(a) * 25 * r * u]);
      }
      p.poly(pts, FACEX.chops, 2.4 * u);
      for (let j = 0; j < 3; j++) p.stroke([[bx - side * 4 * u, by - 14 * u + j * 12 * u], [bx + side * 6 * k * u, by - 8 * u + j * 12 * u]], 1.4 * u, "#c9c4bc");
    }
    const mx = cx + 8 * u * facing, my = cy + (emo ? 18 : 20) * u;
    if (V) {
      mouthV(p, V.mouth, mx, my, u);
      fxV(p, V, cx, cy, [fx - ex, fx + ex], u, facing < 0 ? -1 : 1, true);
    } else mouth(p, talkMouth(F.mouth), mx, my, u);
    EMOTE = false;
    if (moustache) for (const s of [-1, 1])
      taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (beard) {
      const B = [[-41, 0], [-38, 18], [-27, 27], [-13, 29], [-6, 27], [0, 29], [6, 27], [13, 29], [27, 27], [38, 18], [41, 0], [44, 22], [36, 42], [24, 56], [10, 64], [0, 67], [-10, 64], [-24, 56], [-36, 42], [-44, 22]];
      p.poly(B.map(([x, y]) => [cx + x * u, cy + y * u]), beard, 2.6 * u);
      for (const [x0, y0, x1, y1] of [[-28, 36, -20, 48], [-12, 40, -8, 56], [4, 40, 2, 58], [18, 38, 22, 50], [30, 28, 32, 38]]) p.stroke([[cx + x0 * u, cy + y0 * u], [cx + x1 * u, cy + y1 * u]], 1.5 * u, "#b9b3aa");
    }
    if (monocle) {
      const mx2 = fx + 13 * u;
      p.arc(mx2, cy, 11 * u, 11 * u, 0, 360, 3.2 * u, "#c9a24e");
      p.stroke([[mx2 + 9 * u, cy + 7 * u], [mx2 + 16 * u, cy + 30 * u], [mx2 + 10 * u, cy + 56 * u]], 1.4 * u, "#c9a24e");
    }
    if (glasses) {
      const gy = cy + GLASS_DROP * u;
      for (const side of [-1, 1]) p.arc(fx + side * 13 * u, gy, 11.5 * u, 11.5 * u, 0, 360, 3 * u);
      p.stroke([[fx - 2.5 * u, gy - 1 * u], [fx + 2.5 * u, gy - 1 * u]], 2.6 * u);
    }
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
  };
  var BRIM = /* @__PURE__ */ new Set(["shako", "shako_tall", "tophat", "helm", "caping", "police", "bowler", "straw", "rail"]);
  var GOLD = "#e3b23c";
  var GOLD_D = "#a8781e";
  var BONNET = "#e9cf8f";
  var BONNET_BRIM = "#d6b46a";
  var hatBehind = (p, o, H, cx, hc, light, thick, ow, side) => {
    const u = H.a / 50;
    if (o.hat === "blangkon" && side) {
      const k = ellPts(cx - 0.95 * H.a, hc + 0.05 * H.b, 0.32 * H.a, 0.3 * H.b);
      p.shadedFill(k, o.cap ?? "#5a3b2a", mul(o.cap ?? "#5a3b2a", SH_FELT), light, 0.32 * H.a);
      p.inkRing(k, ow * 0.85, thick);
    }
    if (o.hat === "hair" && o.hairdo === "bun") {
      const k = ellPts(cx - (side ? 0.55 * H.a : 0), hc - 0.92 * H.b, 0.34 * H.a, 0.3 * H.b);
      p.shadedFill(k, o.hair, mul(o.hair, SH_FELT), light, 0.34 * H.a);
      p.inkRing(k, ow * 0.85, thick);
    }
    if (o.hat === "hair" && o.hairdo === "braid" && side) braid(p, o.hair, cx - 0.8 * H.a, hc + 0.4 * H.b, 2 * H.b, u, light, thick, ow);
    if (o.hat === "hijab" && side) {
      const col = o.cap ?? "#1f2f5a", dx = side ? -0.12 * H.a : 0;
      const k = blobPts(cx + dx, hc + 0.42 * H.b, { ...H, a: H.a * 1.24, b: H.b * 1.42, asym: 0, egg: -0.1, seed: H.seed + 5 });
      p.shadedFill(k, col, mul(col, SH_CLOTH), light, H.a * 1.24);
      p.inkRing(k, ow * 0.9, thick);
    }
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
  };
  var braid = (p, col, x, y, len, u, light, thick, ow) => {
    const n = 6, r = len / n / 1.6;
    for (let i = 0; i < n; i++) {
      const k = ellPts(x + (i % 2 ? 2 : -2) * u, y + i * r * 1.55, r * (1 - i * 0.06), r * 0.95);
      p.shadedFill(k, col, mul(col, SH_FELT), light, r);
      p.inkRing(k, ow * 0.7, thick);
    }
    p.ell(x, y + n * r * 1.55 - 0.4 * r, 0.7 * r, 0.45 * r, "#c0353a", ow * 0.6);
  };
  var BROW_Y = 18;
  var FACE_TOP = 33;
  var hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side) => {
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const edge = hc - FACE_TOP * u;
    const dr = rad(clamp(DRAG, -6, 6)), a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)) + dr;
    const R = (pts) => rotPts(pts, a, cx, hc);
    const sag = (yb, wb) => {
      const base = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]);
      }
      return base;
    };
    if (o.hat === "hijab") {
      const col = o.cap ?? "#1f2f5a", g2 = p.g;
      const outer = hp.map(([x, y]) => [cx + (x - cx) * 1.1, hc + (y - hc) * 1.08 - 2 * u]);
      const fcx = cx + (side ? 0.32 * H.a : 7 * u * facing), inner = ellPts(fcx, hc + 0.16 * H.b, side ? 0.62 * H.a : 0.74 * H.a, 0.8 * H.b);
      g2.beginPath();
      for (const ring of [outer, inner]) ring.forEach(([x0, y0], i) => {
        const [x, y] = p.P(x0, y0);
        if (i) g2.lineTo(x, y);
        else g2.moveTo(x, y);
      });
      g2.fillStyle = col;
      g2.fill("evenodd");
      p.inkRing(outer, ow, thickAngle(light));
      p.poly(inner, null, 0.6 * ow);
      return;
    }
    if (o.hat === "shako" || o.hat === "shako_tall") {
      const tall = o.hat === "shako_tall", yb = edge - 3 * u, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
      const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
      p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
      if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
      p.poly(body, null, ow);
      const deg = a * 180 / Math.PI;
      if (side) {
        p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 54 * u, yb - 7 * u], [cx + 38 * u, yb + 3 * u]]), "#16171b", 2.5 * u);
        const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
        p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
      } else {
        const [px, py] = R([[cx + 3 * u * facing, yb + 2 * u]])[0];
        p.ell(px, py, 30 * u, 0.04 * HH, "#16171b", 2.5 * u, 180, 360, deg);
        const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
        p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
        p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
        const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
        p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
      }
    } else if (o.hat === "cap" || o.hat === "hair") {
      const cut = o.beanie ? crown + 0.25 * HH : o.hat === "cap" ? edge - 3 * u : Math.min(crown + (o.hairTop ?? 0.42) * HH, edge - 4 * u);
      const keep = (x, y) => y < cut + (x - cx) * Math.tan(dr) || side && o.hat === "hair" && x < cx - 20 * u && y < hc - 20 * u;
      const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
      const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y)).map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03]);
      if (arc.length < 3) return;
      if (o.hat === "hair") {
        const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
        for (let i = 1; i < 6; i++) arc.push([x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)]);
      }
      const col = o.hat === "cap" ? o.cap : o.hair;
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      if (o.hat === "hair") {
        const s = side ? -1 : facing || 1;
        p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
        if (o.hairdo === "braid" && !side) braid(p, col, cx - 0.92 * H.a, hc + 0.35 * H.b, 1.9 * H.b, u, light, thickAngle(light), ow);
      }
      if (o.hat === "cap") {
        const deg = a * 180 / Math.PI;
        if (side) p.poly(R([[cx + 38 * u, cut - 2 * u], [cx + 57 * u, cut - 8 * u], [cx + 41 * u, cut + 2 * u]]), shade(col, 0.8), ow);
        else if (o.beanie) {
          const [l, r] = R([[cx - 1.04 * H.a, cut - 6 * u], [cx + 1.04 * H.a, cut - 6 * u]]);
          p.band([l, r], shade(col, 1.25), 20 * u, ow * 0.8);
          for (let k = -7; k <= 7; k++) {
            const [a1, a2] = R([[cx + k * 0.135 * H.a, cut - 15 * u], [cx + k * 0.135 * H.a, cut + 3 * u]]);
            p.stroke([a1, a2], 1.3 * u, shade(col, 0.85));
          }
        } else {
          const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1 * u]])[0];
          p.ell(px, py, 28 * u, 0.05 * HH, shade(col, 0.8), ow, 180, 360, deg);
        }
      }
    } else if (o.hat === "tophat") {
      const yb = edge - 6 * u, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
      const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
      p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
      p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
      p.poly(body, null, ow);
      const [bx, by] = R([[cx, yb + 1 * u]])[0];
      p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "crown" || o.hat === "diadem") {
      const big = o.hat === "crown", yb = Math.min(crown + (big ? 0.2 : 0.17) * HH, edge), hb = (big ? 0.12 : 0.07) * HH, wb = (big ? 40 : 44) * u;
      const nPts = side ? 3 : big ? 5 : 3, tip = (big ? 0.26 : 0.12) * HH;
      const pts = [[cx - wb, yb], [cx + wb, yb], [cx + wb, yb - hb]];
      for (let i = nPts - 1; i >= 0; i--) {
        const x = cx - wb + (i + 0.5) / nPts * 2 * wb, xl = cx - wb + i / nPts * 2 * wb;
        pts.push([x, yb - hb - (big || i === nPts >> 1 ? tip : tip * 0.4)], [xl, yb - hb]);
      }
      const band = R(pts);
      p.shadedFill(band, GOLD, GOLD_D, light, wb, 0.4);
      p.poly(band, null, ow * 0.8);
      const [jx, jy] = R([[cx + (side ? 18 * u : 0), yb - 0.55 * hb]])[0];
      p.ell(jx, jy, 5.5 * u, 5 * u, "#c0353a", 1.8 * u);
      if (big) for (let i = 0; i < nPts; i++) {
        const [tx, ty] = R([[cx - wb + (i + 0.5) / nPts * 2 * wb, yb - hb - tip]])[0];
        p.ell(tx, ty, 4 * u, 4 * u, GOLD, 1.6 * u);
      }
    } else if (o.hat === "blangkon" || o.hat === "helm") {
      const helm = o.hat === "helm", cut = edge - (helm ? 5 : 3) * u, col = helm ? "#b8873a" : o.cap ?? "#5a3b2a";
      const n = hp.length, keep = (y) => y < cut;
      const startIdx = Math.max(0, hp.findIndex(([, y], i) => keep(y) && !keep(hp[(i + n - 1) % n][1])));
      const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([, y]) => keep(y)).map(([x, y]) => [cx + (x - cx) * 1.05, hc + (y - hc) * 1.05]);
      if (arc.length < 3) return;
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      if (!helm) p.clip(arc, () => {
        for (let i = 0; i < 18; i++) p.dot(cx - 45 * u + i % 6 * 18 * u + (i % 12 < 6 ? 0 : 9 * u), crown + 6 * u + Math.floor(i / 6) * 11 * u, 2.6 * u, o.batik ?? "#e0c17a");
      });
      p.poly(arc, null, ow);
      if (helm) {
        const deg = a * 180 / Math.PI, [bx, by] = R([[cx, cut]])[0];
        p.ell(bx, by, 0.55 * W, 0.045 * HH, "#8a6226", ow * 0.8, 0, 360, deg);
        const [tx, ty] = R([[cx + (side ? -6 * u : 0), crown - 0.02 * HH]])[0];
        p.band([[tx, ty + 4 * u], [tx, ty - 10 * u]], "#8a6226", 4 * u, 1.4 * u);
        const pc = o.plume ?? "#c0353a", lean = side ? -30 : 0;
        for (const k of [-1, 1, 0]) {
          const a2 = rad(lean + k * 24), fx2 = tx + Math.sin(a2) * 13 * u, fy2 = ty - 8 * u - Math.cos(a2) * 13 * u;
          const fe = ellPts(fx2, fy2, 4.5 * u, 14 * u, 0, 360, lean + k * 24);
          p.shadedFill(fe, k ? mul(pc, [0.88, 0.88, 0.9]) : pc, mul(pc, SH_FELT), light, 10 * u);
          p.poly(fe, null, ow * 0.55);
        }
      }
    } else if (o.hat === "police") {
      const yb = edge - 3 * u, deg = a * 180 / Math.PI, col = o.cap ?? "#1f2a4a";
      const band = R([[cx - 0.47 * W, yb], [cx + 0.47 * W, yb], [cx + 0.47 * W, yb - 0.1 * HH], [cx - 0.47 * W, yb - 0.1 * HH]]);
      const top = R([[cx - 0.47 * W, yb - 0.1 * HH], [cx + 0.47 * W, yb - 0.1 * HH], [cx + 0.58 * W, yb - 0.27 * HH], [cx - 0.58 * W, yb - 0.27 * HH]]);
      p.shadedFill(top, col, mul(col, SH_FELT), light, 0.55 * W, 0.4);
      p.poly(top, null, ow);
      p.shadedFill(band, o.band ?? "#14182a", "#0c0f1a", light, 0.47 * W, 0.4);
      p.poly(band, null, ow * 0.8);
      if (side) p.poly(R([[cx + 0.3 * W, yb], [cx + 0.5 * W, yb - 0.06 * HH], [cx + 0.32 * W, yb + 0.03 * HH]]), "#101320", 2.5 * u);
      else {
        const [px, py] = R([[cx, yb + 1 * u]])[0];
        p.ell(px, py, 0.34 * W, 0.04 * HH, "#101320", 2.5 * u, 180, 360, deg);
      }
      const [bx, by] = R([[cx + (side ? 0.25 * W : 0), yb - 0.17 * HH]])[0];
      p.ell(bx, by, 6 * u, 7 * u, GOLD, 1.8 * u, 0, 360, deg);
    } else if (o.hat === "caping") {
      const yb = edge - 2 * u, wb = 0.78 * W, deg = a * 180 / Math.PI;
      const cone = R([[cx - wb, yb], [cx + wb, yb], [cx + 4 * u, crown - 0.32 * HH], [cx - 4 * u, crown - 0.32 * HH]]);
      p.shadedFill(cone, "#dcb46c", "#a9844a", light, wb, 0.35);
      p.clip(cone, () => {
        for (let i = -4; i <= 4; i++) p.stroke(R([[cx, crown - 0.3 * HH], [cx + i * 0.2 * wb, yb]]), 1.4 * u, "#b48d4f");
      });
      p.poly(cone, null, ow);
      const [bx, by] = R([[cx, yb]])[0];
      p.ell(bx, by, wb + 2 * u, 0.03 * HH, "#c9a25e", ow * 0.6, 0, 360, deg);
    } else if (o.hat === "bowler" || o.hat === "straw" || o.hat === "rail") {
      const deg = a * 180 / Math.PI, yb = edge - 6 * u;
      const col = o.hat === "bowler" ? o.cap ?? "#2a2630" : o.hat === "straw" ? "#e2c27a" : "#3a5a9a";
      const wb = (o.hat === "straw" ? 0.4 : 0.44) * W, ht = (o.hat === "bowler" ? 0.42 : 0.3) * HH;
      const dome = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, ang = Math.PI * t;
        dome.push([cx - Math.cos(ang) * wb, yb - Math.sin(ang) * ht]);
      }
      if (o.hat !== "bowler") for (let i = 1; i < 16; i++) dome[i] = [dome[i][0], Math.min(dome[i][1], yb - ht * 0.85)];
      const body = R(dome);
      p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
      if (o.hat === "rail") p.clip(body, () => {
        for (let k = -6; k <= 6; k++) p.band(R([[cx + k * 8 * u, yb + 2 * u], [cx + k * 8 * u, yb - ht - 4 * u]]), "#f2efe6", 3 * u, 0);
      });
      if (o.hat === "straw") p.clip(body, () => p.band(R([[cx - wb - 4 * u, yb - 0.08 * HH], [cx + wb + 4 * u, yb - 0.08 * HH]]), "#8a2a2a", 0.07 * HH, 0));
      if (o.hat === "bowler") p.clip(body, () => p.band(R([[cx - wb - 4 * u, yb - 0.06 * HH], [cx + wb + 4 * u, yb - 0.06 * HH]]), "#141218", 0.07 * HH, 0));
      p.poly(body, null, ow);
      const [bx, by] = R([[cx + (side ? 6 * u : 0), yb + 1 * u]])[0];
      if (o.hat === "rail") {
        if (side) p.poly(R([[cx + 0.3 * W, yb], [cx + 0.5 * W, yb - 0.06 * HH], [cx + 0.32 * W, yb + 0.03 * HH]]), "#1c2a4a", 2.5 * u);
        else p.ell(bx, by, 0.34 * W, 0.04 * HH, "#1c2a4a", 2.5 * u, 180, 360, deg);
      } else p.ell(bx, by, (o.hat === "straw" ? 0.72 : 0.5) * W, 0.05 * HH, o.hat === "straw" ? "#d6b064" : shade(col, 0.8), ow * 0.8, 0, 360, deg);
    } else if (o.hat === "bonnet") {
      const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
      p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
      p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
      const cy = hc + H.b * 0.98;
      p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
    }
  };
  var BUILD = {
    adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
    stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
    kid: { a: 112, torso: 0.85, legs: 1, tw: 0.72 },
    tall: { a: 112, torso: 1.22, legs: 1.62, tw: 0.74 }
  };
  var footStroke = (p, a, b, w, col) => {
    if (col !== INK) p.stroke([a, b], w + 3, INK);
    p.stroke([a, b], w, col);
  };
  var jarik = (p, col, cx, y0, w, len, u, light, thick, ow, s, plain = false) => {
    const y1 = y0 + len, pts = [[cx - w, y0], [cx + w, y0], [cx + w * 0.9, y1], [cx - w * 0.9, y1]];
    const dark = mul(col, [0.62, 0.6, 0.62]), pale = mix(col, "#f2e6c8", 0.45);
    p.gradFill(pts, col, mul(col, SH_CLOTH), light);
    if (!plain) p.clip(pts, () => {
      for (let k = -8; k < 14; k++) {
        const x = cx - w + k * 13 * u;
        p.stroke([[x, y0], [x + 6 * u, y0 + 0.3 * len], [x + 4 * u, y0 + 0.55 * len], [x + 12 * u, y1]].map(([a, b]) => [a + (b - y0) * 0.55, b]), 3.6 * u, dark);
        p.stroke([[x + 4 * u, y0], [x + 10 * u, y0 + 0.3 * len], [x + 8 * u, y0 + 0.55 * len], [x + 16 * u, y1]].map(([a, b]) => [a + (b - y0) * 0.55, b]), 1.4 * u, pale);
      }
      const fx = cx + s * 0.3 * w, fw = 0.32 * w;
      p.poly([[fx - fw / 2, y0], [fx + fw / 2, y0], [fx + fw / 2, y1], [fx, y1 - 4 * u], [fx - fw / 2, y1]], shade(col, 0.92), 1.4 * u);
      for (const d of [-0.25, 0, 0.25]) p.stroke([[fx + d * fw, y0 + 4 * u], [fx + d * fw, y1 - 3 * u]], 1.2 * u, dark);
    });
    p.inkRing(pts, ow * 0.9, thick);
  };
  var beskap = (p, o, tcx, chin, torsoBot, a, HH, u, facing) => {
    const s = facing || 1, A = [tcx - s * 0.18 * a, chin + 0.06 * HH], B = [tcx + s * 0.55 * a, torsoBot - 0.36 * HH];
    p.band([[tcx - 0.5 * a, chin + 0.02 * HH], [tcx + 0.5 * a, chin + 0.02 * HH]], shade(o.jacket, 0.82), 0.07 * HH, 1.2 * u);
    p.stroke([A, B], 2.2 * u, mul(o.jacket, [0.45, 0.45, 0.5]));
    for (let i = 0; i < 4; i++) {
      const q = lerp2(A, B, 0.15 + i * 0.22);
      p.dot(q[0] + s * 4 * u, q[1], 3 * u, INK);
      p.dot(q[0] + s * 4 * u, q[1], 2.1 * u, GOLD);
    }
    if (o.sash) {
      p.band([[tcx - 1.3 * a, torsoBot - 0.3 * HH], [tcx + 1.3 * a, torsoBot - 0.3 * HH]], o.sash, 0.12 * HH, 1.6 * u);
      p.poly([[tcx - 7 * u, torsoBot - 0.36 * HH], [tcx + 7 * u, torsoBot - 0.36 * HH], [tcx + 7 * u, torsoBot - 0.24 * HH], [tcx - 7 * u, torsoBot - 0.24 * HH]], GOLD, 1.4 * u);
    }
  };
  var batikShirt = (p, col, tcx, chin, torsoBot, a, u) => {
    for (let y = chin + 6 * u, r = 0; y < torsoBot; y += 15 * u, r++) for (let x = tcx - 1.2 * a + r % 2 * 8 * u; x < tcx + 1.2 * a; x += 16 * u) {
      for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) p.ell(x + dx * u, y + dy * u, 2.6 * u, 2.6 * u, col, 0);
      p.dot(x, y, 1.4 * u, "#f2e6c8");
    }
  };
  var keris = (p, x, y, u, s) => {
    p.poly([[x - s * 4 * u, y + 4 * u], [x + s * 22 * u, y - 8 * u], [x + s * 30 * u, y - 4 * u], [x + s * 18 * u, y + 6 * u], [x + s * 2 * u, y + 12 * u]], "#8a5a34", 1.6 * u);
    p.band([[x + s * 8 * u, y - 2 * u], [x + s * 4 * u, y - 18 * u]], "#5a3b2a", 4 * u, 1.2 * u, "round");
    p.dot(x + s * 3.5 * u, y - 19 * u, 3.4 * u, GOLD);
  };
  var spearAt = (p, a, b, u) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    p.band([a, b], "#7a4b2a", 4.2 * u, 1.4 * u, "round");
    const t = [b[0] + ux * 30 * u, b[1] + uy * 30 * u];
    p.poly([[b[0] + nx * 7 * u, b[1] + ny * 7 * u], t, [b[0] - nx * 7 * u, b[1] - ny * 7 * u], [b[0] - ux * 6 * u, b[1] - uy * 6 * u]], "#c9ccd2", 1.6 * u);
    p.ell(b[0] - ux * 10 * u, b[1] - uy * 10 * u, 6 * u, 9 * u, "#c0353a", 1.4 * u);
  };
  var heldProp = (p, prop, hx, hy, u) => {
    if (prop === "letter") {
      p.poly([[hx - 30 * u, hy - 44 * u], [hx + 22 * u, hy - 48 * u], [hx + 26 * u, hy + 18 * u], [hx - 26 * u, hy + 22 * u]], "#f3ead2", 2 * u);
      for (let i = 0; i < 5; i++) p.stroke([[hx - 20 * u, hy - 34 * u + i * 10 * u], [hx + 14 * u - i % 2 * 8 * u, hy - 36 * u + i * 10 * u]], 1.6 * u, "#7a6a5a");
      p.ell(hx + 8 * u, hy + 10 * u, 6 * u, 6 * u, "#b8323a", 1.4 * u);
    } else if (prop === "scroll") {
      p.poly([[hx - 34 * u, hy - 9 * u], [hx + 34 * u, hy - 9 * u], [hx + 34 * u, hy + 9 * u], [hx - 34 * u, hy + 9 * u]], "#e8d6a8", 2 * u);
      for (const s of [-1, 1]) p.ell(hx + s * 36 * u, hy, 6 * u, 11 * u, "#8a5a34", 1.6 * u);
      p.band([[hx - 3 * u, hy - 10 * u], [hx - 3 * u, hy + 10 * u]], "#b8323a", 3 * u, 1 * u);
    } else if (prop === "pouch") {
      p.ell(hx, hy + 8 * u, 20 * u, 18 * u, "#8a6a3a", 2 * u);
      p.poly([[hx - 9 * u, hy - 8 * u], [hx + 9 * u, hy - 8 * u], [hx + 5 * u, hy - 2 * u], [hx - 5 * u, hy - 2 * u]], "#7a5a2e", 1.6 * u);
      p.ell(hx + 11 * u, hy - 12 * u, 5 * u, 5 * u, GOLD, 1.4 * u);
    } else if (prop === "brick") {
      p.poly([[hx - 24 * u, hy - 12 * u], [hx + 24 * u, hy - 12 * u], [hx + 24 * u, hy + 12 * u], [hx - 24 * u, hy + 12 * u]], "#a8704e", 2 * u);
      p.stroke([[hx - 20 * u, hy - 4 * u], [hx + 6 * u, hy - 6 * u]], 1.4 * u, "#7d4f36");
    } else if (prop === "cup") {
      p.poly([[hx - 13 * u, hy - 26 * u], [hx + 13 * u, hy - 26 * u], [hx + 10 * u, hy + 4 * u], [hx - 10 * u, hy + 4 * u]], "#f2efe8", 2 * u);
      p.band([[hx - 13 * u, hy - 14 * u], [hx + 13 * u, hy - 14 * u]], "#8a5a34", 5 * u, 0);
      p.arc(hx + 15 * u, hy - 12 * u, 6 * u, 8 * u, -90, 90, 2.4 * u);
      for (const d of [-5, 4]) p.stroke([[hx + d * u, hy - 32 * u], [hx + d * u + 3 * u, hy - 44 * u], [hx + d * u, hy - 54 * u]], 1.6 * u, "#c8c4bc");
    } else if (prop === "card") {
      p.poly([[hx - 22 * u, hy - 30 * u], [hx + 22 * u, hy - 30 * u], [hx + 22 * u, hy - 2 * u], [hx - 22 * u, hy - 2 * u]], "#fbf8f0", 2 * u);
      p.stroke([[hx - 9 * u, hy - 24 * u], [hx, hy - 9 * u], [hx + 9 * u, hy - 24 * u]], 2.6 * u, "#8a2030");
    } else if (prop === "box") {
      p.poly([[hx - 16 * u, hy - 22 * u], [hx + 16 * u, hy - 22 * u], [hx + 16 * u, hy + 4 * u], [hx - 16 * u, hy + 4 * u]], "#3a2a3a", 2 * u);
      p.band([[hx - 16 * u, hy - 14 * u], [hx + 16 * u, hy - 14 * u]], "#c9a24e", 2.4 * u, 0.8 * u);
    } else if (prop === "magnifier") {
      p.band([[hx, hy + 2 * u], [hx + 14 * u, hy - 22 * u]], "#5a3b2a", 5 * u, 1.4 * u, "round");
      p.ell(hx + 22 * u, hy - 36 * u, 16 * u, 16 * u, "#cfe6f2", 3 * u);
    } else if (prop === "gem") {
      const k = 1.7;
      p.poly([[hx - 12 * k * u, hy - 26 * k * u], [hx + 12 * k * u, hy - 26 * k * u], [hx + 18 * k * u, hy - 16 * k * u], [hx, hy + 4 * u], [hx - 18 * k * u, hy - 16 * k * u]], "#bfe6ff", 2.4 * u);
      p.stroke([[hx - 18 * k * u, hy - 16 * k * u], [hx + 18 * k * u, hy - 16 * k * u]], 1.8 * u, "#6aa8d0");
      p.stroke([[hx - 4 * k * u, hy - 26 * k * u], [hx, hy + 4 * u], [hx + 4 * k * u, hy - 26 * k * u]], 1.6 * u, "#6aa8d0");
    } else if (prop === "plum") {
      const k = 2.4;
      p.ell(hx, hy - 16 * k * u, 15 * k * u, 14 * k * u, "#9a3a9a", 2.4 * u);
      p.ell(hx - 5 * k * u, hy - 21 * k * u, 4 * k * u, 3 * k * u, "#a86aa8", 0);
      p.stroke([[hx, hy - 29 * k * u], [hx + 2 * u, hy - 36 * k * u]], 2.2 * u, "#4a3020");
      p.poly([[hx + 2 * u, hy - 33 * k * u], [hx + 16 * k * u, hy - 38 * k * u], [hx + 8 * k * u, hy - 30 * k * u]], "#5a9a3a", 1.6 * u);
    } else if (prop === "calculator") {
      p.poly([[hx - 20 * u, hy - 46 * u], [hx + 20 * u, hy - 46 * u], [hx + 20 * u, hy + 8 * u], [hx - 20 * u, hy + 8 * u]], "#3a3d47", 2.2 * u);
      p.poly([[hx - 14 * u, hy - 40 * u], [hx + 14 * u, hy - 40 * u], [hx + 14 * u, hy - 28 * u], [hx - 14 * u, hy - 28 * u]], "#bfe0a8", 1.4 * u);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p.dot(hx - 10 * u + j * 10 * u, hy - 19 * u + i * 8 * u, 2.6 * u, j === 2 && i === 2 ? "#e2453c" : "#e8e4da");
    } else if (prop === "phone") {
      p.band([[hx - 6 * u, hy - 28 * u], [hx + 4 * u, hy + 6 * u]], "#e8e2d0", 9 * u, 1.6 * u, "round");
      p.ell(hx - 7 * u, hy - 30 * u, 8 * u, 6 * u, "#e8e2d0", 1.6 * u);
      p.ell(hx + 5 * u, hy + 8 * u, 8 * u, 6 * u, "#e8e2d0", 1.6 * u);
      const cs = [];
      for (let k = 0; k < 18; k++) cs.push([hx + 5 * u + Math.sin(k * 1.6) * 4 * u, hy + 12 * u + k * 3.2 * u]);
      p.stroke(cs, 1.6 * u, "#2a2a33");
    } else if (prop === "receipt") {
      p.poly([[hx - 16 * u, hy - 54 * u], [hx + 14 * u, hy - 56 * u], [hx + 17 * u, hy - 4 * u], [hx + 8 * u, hy - 1 * u], [hx - 2 * u, hy - 5 * u], [hx - 14 * u, hy - 2 * u]], "#fbfaf4", 2 * u);
      for (let i = 0; i < 6; i++) p.stroke([[hx - 9 * u, hy - 46 * u + i * 7 * u], [hx + 9 * u - i % 3 * 4 * u, hy - 46 * u + i * 7 * u]], 1.6 * u, "#6a6a72");
      p.ell(hx, hy - 50 * u, 5 * u, 2 * u, "#c0262f", 0);
    } else if (prop === "camera") {
      p.poly([[hx - 24 * u, hy - 30 * u], [hx + 22 * u, hy - 30 * u], [hx + 22 * u, hy - 2 * u], [hx - 24 * u, hy - 2 * u]], "#2a2a33", 2.2 * u);
      p.ell(hx - 2 * u, hy - 16 * u, 11 * u, 11 * u, "#5a6070", 2 * u);
      p.ell(hx - 2 * u, hy - 16 * u, 5 * u, 5 * u, "#9fc4e8", 0);
      p.poly([[hx - 18 * u, hy - 42 * u], [hx - 2 * u, hy - 42 * u], [hx - 2 * u, hy - 30 * u], [hx - 18 * u, hy - 30 * u]], "#d8d8de", 1.6 * u);
    } else if (prop === "mic") {
      p.band([[hx, hy + 4 * u], [hx + 6 * u, hy - 30 * u]], "#2a2a33", 6 * u, 1.4 * u, "round");
      p.ell(hx + 7 * u, hy - 36 * u, 9 * u, 10 * u, "#5a6070", 2 * u);
      p.poly([[hx - 1 * u, hy - 22 * u], [hx + 13 * u, hy - 22 * u], [hx + 12 * u, hy - 14 * u], [hx, hy - 14 * u]], "#c0262f", 1.2 * u);
    } else if (prop === "bundle") {
      p.poly([[hx - 34 * u, hy - 20 * u], [hx + 34 * u, hy - 20 * u], [hx + 34 * u, hy - 4 * u], [hx - 34 * u, hy - 4 * u]], "#e0536a", 2 * u);
      for (let i = 1; i < 4; i++) p.stroke([[hx - 32 * u, hy - 20 * u + i * 4 * u], [hx + 32 * u, hy - 20 * u + i * 4 * u]], 1 * u, "#a8324a");
      p.poly([[hx - 6 * u, hy - 21 * u], [hx + 6 * u, hy - 21 * u], [hx + 6 * u, hy - 3 * u], [hx - 6 * u, hy - 3 * u]], "#f4ecd6", 1.4 * u);
    } else if (prop === "spoon") {
      p.band([[hx, hy + 2 * u], [hx + 4 * u, hy - 30 * u]], "#c9ccd2", 3 * u, 1 * u, "round");
      p.ell(hx + 5 * u, hy - 36 * u, 6 * u, 8 * u, "#c9ccd2", 1.4 * u);
    } else if (prop === "lantern") {
      p.stroke([[hx, hy], [hx, hy + 12 * u]], 2 * u);
      p.poly([[hx - 14 * u, hy + 14 * u], [hx + 14 * u, hy + 14 * u], [hx + 12 * u, hy + 50 * u], [hx - 12 * u, hy + 50 * u]], "#ffd27a", 2.4 * u);
      p.ell(hx, hy + 32 * u, 6 * u, 10 * u, "#fff6d0", 0);
      p.poly([[hx - 17 * u, hy + 10 * u], [hx + 17 * u, hy + 10 * u], [hx + 14 * u, hy + 16 * u], [hx - 14 * u, hy + 16 * u]], "#2a2a33", 1.6 * u);
      p.poly([[hx - 15 * u, hy + 50 * u], [hx + 15 * u, hy + 50 * u], [hx + 15 * u, hy + 56 * u], [hx - 15 * u, hy + 56 * u]], "#2a2a33", 1.6 * u);
    } else if (prop === "newspaper") {
      p.poly([[hx - 58 * u, hy - 62 * u], [hx + 40 * u, hy - 66 * u], [hx + 44 * u, hy + 14 * u], [hx - 54 * u, hy + 18 * u]], "#f1ead8", 2.4 * u);
      p.band([[hx - 50 * u, hy - 52 * u], [hx + 34 * u, hy - 55 * u]], "#2a2228", 6 * u, 0);
      for (let i = 0; i < 6; i++) p.stroke([[hx - 48 * u, hy - 36 * u + i * 8 * u], [hx - 8 * u - i % 2 * 6 * u, hy - 37 * u + i * 8 * u]], 1.6 * u, "#7a7070");
      p.poly([[hx + 2 * u, hy - 40 * u], [hx + 32 * u, hy - 41 * u], [hx + 33 * u, hy - 4 * u], [hx + 3 * u, hy - 3 * u]], "#3a3036", 1.4 * u);
    } else if (prop === "sausage") {
      p.band([[hx, hy + 4 * u], [hx + 6 * u, hy - 26 * u]], "#c9ccd2", 2.6 * u, 1 * u, "round");
      p.band([[hx - 4 * u, hy - 30 * u], [hx + 22 * u, hy - 50 * u]], "#b8623a", 12 * u, 2 * u, "round");
    } else if (prop === "flatcap") {
      p.ell(hx + 6 * u, hy - 14 * u, 26 * u, 13 * u, "#5a4636", 2.4 * u);
      p.ell(hx - 14 * u, hy - 8 * u, 14 * u, 6 * u, "#4a3828", 2 * u);
    } else if (prop === "mirror") {
      p.band([[hx, hy + 2 * u], [hx + 4 * u, hy - 20 * u]], "#8a5a34", 5 * u, 1.4 * u, "round");
      p.ell(hx + 6 * u, hy - 36 * u, 17 * u, 17 * u, "#c9a24e", 2.4 * u);
      p.ell(hx + 6 * u, hy - 36 * u, 12 * u, 12 * u, "#dff0fa", 0);
    } else if (prop === "emerald") {
      const k = 1.15;
      p.poly([[hx - 12 * k * u, hy - 26 * k * u], [hx + 12 * k * u, hy - 26 * k * u], [hx + 18 * k * u, hy - 14 * k * u], [hx + 10 * k * u, hy], [hx - 10 * k * u, hy], [hx - 18 * k * u, hy - 14 * k * u]], "#2fbf6a", 2.6 * u);
      p.poly([[hx - 7 * k * u, hy - 22 * k * u], [hx + 7 * k * u, hy - 22 * k * u], [hx + 10 * k * u, hy - 12 * k * u], [hx - 10 * k * u, hy - 12 * k * u]], "#8af0b0", 1.4 * u);
    } else if (prop === "pocketwatch") {
      const cx = hx + 4 * u, cy = hy - 30 * u, R = 26 * u;
      p.stroke([[hx, hy], [cx - 6 * u, cy + R]], 2 * u, "#c9a24e");
      p.ell(cx, cy - R - 4 * u, 6 * u, 5 * u, "#c9a24e", 2 * u);
      p.ell(cx, cy, R, R, "#e0b850", 2.6 * u);
      p.ell(cx, cy, R * 0.8, R * 0.8, "#fffaf0", 1.4 * u);
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        p.stroke([[cx + Math.sin(a) * R * 0.66, cy - Math.cos(a) * R * 0.66], [cx + Math.sin(a) * R * 0.74, cy - Math.cos(a) * R * 0.74]], 1.6 * u, "#2a1d28");
      }
      p.stroke([[cx, cy], [cx, cy - R * 0.62]], 2.4 * u, "#2a1d28");
      p.stroke([[cx, cy], [cx - R * 0.42, cy]], 3.2 * u, "#2a1d28");
      p.ell(cx, cy, 2.6 * u, 2.6 * u, "#a8222a", 0);
    } else if (prop === "stethoscope") {
      p.stroke([[hx, hy], [hx - 10 * u, hy - 30 * u]], 2.4 * u, "#3a3a44");
      p.ell(hx + 2 * u, hy + 4 * u, 8 * u, 8 * u, "#c9ccd2", 2 * u);
    } else if (prop === "hose") {
      const tube = [[hx, hy], [hx - 6 * u, hy + 30 * u], [hx - 16 * u, hy + 62 * u], [hx - 10 * u, hy + 96 * u]];
      p.stroke(tube, 13 * u, INK);
      p.stroke(tube, 8.5 * u, "#c8322e");
      p.poly([[hx - 7 * u, hy - 4 * u], [hx + 7 * u, hy - 4 * u], [hx + 9 * u, hy - 26 * u], [hx - 9 * u, hy - 26 * u]], "#e3b23c", 2.2 * u);
      p.band([[hx - 10 * u, hy - 14 * u], [hx + 10 * u, hy - 14 * u]], "#a8781e", 3 * u, 1 * u);
    } else if (prop === "valve2") {
      p.poly([[hx - 22 * u, hy - 30 * u], [hx + 22 * u, hy - 30 * u], [hx + 22 * u, hy + 4 * u], [hx - 22 * u, hy + 4 * u]], "#e3b23c", 2.4 * u);
      p.band([[hx - 22 * u, hy - 17 * u], [hx + 22 * u, hy - 17 * u]], "#a8781e", 3 * u, 1 * u);
      p.band([[hx, hy + 4 * u], [hx - 4 * u, hy + 24 * u]], "#3a3036", 4 * u, 1.2 * u, "round");
      p.ell(hx - 5 * u, hy + 28 * u, 9 * u, 6 * u, "#c8322e", 2 * u);
    } else if (prop === "valve") {
      p.poly([[hx - 22 * u, hy - 30 * u], [hx + 22 * u, hy - 30 * u], [hx + 22 * u, hy + 4 * u], [hx - 22 * u, hy + 4 * u]], "#e3b23c", 2.4 * u);
      p.band([[hx - 22 * u, hy - 13 * u], [hx + 22 * u, hy - 13 * u]], "#a8781e", 3 * u, 1 * u);
      p.band([[hx, hy - 30 * u], [hx + 4 * u, hy - 50 * u]], "#3a3036", 4 * u, 1.2 * u, "round");
      p.ell(hx + 5 * u, hy - 54 * u, 9 * u, 6 * u, "#c8322e", 2 * u);
    } else if (prop === "parcel") {
      p.poly([[hx - 30 * u, hy - 26 * u], [hx + 30 * u, hy - 26 * u], [hx + 30 * u, hy + 8 * u], [hx - 30 * u, hy + 8 * u]], "#c9a26a", 2.2 * u);
      p.band([[hx, hy - 26 * u], [hx, hy + 8 * u]], "#8a3b2a", 4 * u, 0.8 * u);
      p.band([[hx - 30 * u, hy - 9 * u], [hx + 30 * u, hy - 9 * u]], "#8a3b2a", 4 * u, 0.8 * u);
    }
    p.dot(hx, hy, 5.5 * u);
  };
  var extras = (p, o, H, cx, hc, u, brim, side) => {
    if (o.curl) {
      const x0 = cx + (side ? brim ? -40 : -12 : brim ? -40 : -14) * u, y0 = brim ? hc - (FACE_TOP + 2) * u : hc - 0.9 * H.b, c = o.curl, dg = clamp(DRAG, -6, 6) / 6;
      const pts = [];
      for (let i = 0; i <= 22; i++) {
        const t = i / 22, a = rad(100 - 560 * t), r = (14 - 8 * t) * u;
        pts.push([x0 - 6 * u * t + 16 * u * dg * t * t + Math.cos(a) * r, y0 - 22 * u * t - Math.sin(a) * r * 0.6]);
      }
      p.stroke(pts, 9 * u, INK);
      p.stroke(pts, 5.6 * u, c);
    }
    if (o.headMirror && !side) {
      const y = hc - (FACE_TOP + 4) * u;
      p.stroke([[cx - 0.98 * H.a, y + 4 * u], [cx, y - 2 * u], [cx + 0.98 * H.a, y + 4 * u]], 4 * u, "#2a2a33");
      p.ell(cx + 4 * u, y - 4 * u, 13 * u, 13 * u, "#d8dde2", 2.6 * u);
      p.ell(cx + 4 * u, y - 4 * u, 4 * u, 4 * u, "#2a2a33", 0);
    }
  };
  var bodyFront = (p, o, opts) => {
    const {
      phase = 0,
      expr = "neutral",
      mode = "march",
      look = 0,
      blink = false,
      lift = 60,
      prop = null,
      tilt = 0,
      headTilt = 0,
      wave,
      light = DEF_LIGHT,
      facing = 0,
      seed = 1,
      arm
    } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = flushed(o.skin ?? SKIN, opts.flush), two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const hipX = opts.hipX ?? 0, sinkY = opts.sink ?? 0, rigLegs = opts.hipX !== void 0 || opts.sink !== void 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob + sinkY;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
      for (const side of [-1, 1]) {
        const h = [300 + side * 15 * u, hipY], k = [300 + side * 36 * u, hipY + 0.2 * HH], f = [300 + side * 44 * u, sole - 8 * u];
        p.stroke(curve(h, k, f), legW, legCol);
        footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
      }
    } else if (mode === "fall") {
      const legs = [
        [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
        [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]]
      ];
      legs.forEach(([h, k, f], i) => {
        p.stroke(curve(h, k, f), legW, legCol);
        footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
      });
    } else if (o.dress) {
      for (const side of [-1, 1]) {
        const fx = 300 + side * 12 * u, fy = sole - 4 * u;
        p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
        footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
      }
    } else if (rigLegs && mode === "stand") {
      const y0 = sole - Bd.legs * HH - 0.12 * HH;
      for (const side of [-1, 1]) {
        const fx = 300 + side * 22 * u, fy = sole - 4 * u, h = [300 + side * 15 * u + hipX, hipY];
        const Lr = Math.hypot(7 * u, fy - y0) * 1.006, d = Math.min(Math.hypot(fx - h[0], fy - h[1]), Lr * 0.999);
        const bow = Math.sqrt(Math.max(0, (Lr / 2) ** 2 - (d / 2) ** 2)), nx = (fy - h[1]) / d, ny = -(fx - h[0]) / d, sgn = nx * side >= 0 ? 1 : -1;
        const k = [(h[0] + fx) / 2 + sgn * nx * bow * 0.3, (h[1] + fy) / 2 + sgn * ny * bow * 0.3];
        p.stroke(curve(h, k, [fx, fy]), legW, legCol);
        footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
      }
    } else {
      const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
      for (const [side, ph] of [[-1, 0], [1, 0.5]]) {
        const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
        const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
        const k = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16) - (opts.lean ?? 0) * 0.4 * u, (hipY + fy) / 2 - up * 0.08 + Math.abs(opts.lean ?? 0) * 0.15 * u];
        p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
        footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
      }
    }
    if (o.jarik && mode !== "sit" && mode !== "fall") {
      const w0 = Bd.tw / 2 * W / 1.06 * 0.98, len = (o.jarikShort ? 0.42 : 0.74) * Bd.legs * HH;
      jarik(p, o.jarik, 300, hipY - 0.06 * HH, w0, len, u, light, thickAngle(light), ow, facing || 1, o.jarikPlain);
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1 * Math.sin(two * phase) : 0;
    const A = tilt + sway + (opts.lean ?? 0);
    p.rot = A || hipX ? [rad(A), 300, hipY, hipX, 0] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
      a: Bd.tw / 2 * W / 1.06,
      b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
      nTop: 2.2,
      nBot: 2.6,
      egg: o.build === "stout" ? 0.17 : 0.12,
      asym: 0.04 * facing,
      rot: 0,
      noise: 6e-3,
      seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH - (opts.shoulder ?? 0)];
    const hang = (side, fwd) => {
      const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
      const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
      return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [300 + 47 * u, torsoBot + 0.12 * HH], R1 = [300 + 64 * u, crown - 0.32 * HH];
    const rifle = !!(o.rifle || o.spear) && (mode === "march" || mode === "stand" || mode === "stroll");
    const held = prop === "letter" || prop === "scroll" || prop === "pouch" || prop === "brick" || prop === "cup" || prop === "card" || prop === "box" || prop === "magnifier" || prop === "parcel" || prop === "gem" || prop === "plum" || prop === "calculator" || prop === "phone" || prop === "receipt" || prop === "camera" || prop === "mic" || prop === "bundle" || prop === "spoon" || prop === "lantern" || prop === "newspaper" || prop === "sausage" || prop === "flatcap" || prop === "mirror" || prop === "emerald" || prop === "stethoscope" || prop === "pocketwatch" || prop === "hose" || prop === "valve" || prop === "valve2";
    const arms = [];
    const sitArm = (side) => ({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
    if (mode === "sit" && !(held || arm)) for (const side of [-1, 1]) arms.push(sitArm(side));
    else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
    else {
      const two2 = arm === "hips" || arm === "fold" || arm === "up" || arm === "shrug";
      const S0 = sh(-1), S1 = sh(1);
      if (arm === "hips") arms.push({ pts: [S0, [tcx - 1.3 * T.a - 14 * u, S0[1] + 0.3 * HH], [tcx - 0.85 * T.a, torsoBot - 0.12 * HH]], front: false });
      else if (arm === "fold") arms.push({ pts: [S0, [tcx - 1.1 * T.a, S0[1] + 0.42 * HH], [tcx + 0.55 * T.a, S0[1] + 0.32 * HH]], front: true });
      else if (arm === "up") arms.push({ pts: [S0, [tcx - 1.2 * T.a - 14 * u, S0[1] - 0.28 * HH], [tcx - 1 * T.a - 22 * u, S0[1] - 0.72 * HH]], front: false });
      else if (arm === "shrug") arms.push({ pts: [S0, [tcx - 1.25 * T.a - 10 * u, S0[1] + 0.32 * HH], [tcx - 1.1 * W, S0[1] - 0.08 * HH]], front: false });
      else arms.push(mode === "sit" ? sitArm(-1) : { pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
      if (two2) {
        if (arm === "hips") arms.push({ pts: [S1, [tcx + 1.3 * T.a + 14 * u, S1[1] + 0.3 * HH], [tcx + 0.85 * T.a, torsoBot - 0.12 * HH]], front: false });
        else if (arm === "fold") arms.push({ pts: [S1, [tcx + 1.1 * T.a, S1[1] + 0.36 * HH], [tcx - 0.55 * T.a, S1[1] + 0.26 * HH]], front: true });
        else if (arm === "shrug") arms.push({ pts: [S1, [tcx + 1.25 * T.a + 10 * u, S1[1] + 0.32 * HH], [tcx + 1.1 * W, S1[1] - 0.08 * HH]], front: false });
        else arms.push({ pts: [S1, [tcx + 1.2 * T.a + 14 * u, S1[1] - 0.28 * HH], [tcx + 1 * T.a + 22 * u, S1[1] - 0.72 * HH]], front: false });
      } else if (arm === "fist") {
        arms.push({ pts: [S1, [tcx + 1.25 * T.a + 16 * u, S1[1] - 0.05 * HH], [tcx + 1.1 * T.a + 20 * u, S1[1] - 0.5 * HH]], front: true });
      } else if (rifle) {
        const G = lerp2(R0, R1, 0.1);
        arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
      } else if (arm === "hug") {
        const S = sh(1);
        arms.push({ pts: [S, [tcx + 1.25 * T.a + 22 * u, S[1] - 0.02 * HH], [tcx + 1.3 * T.a + 62 * u, S[1] + 0.06 * HH]], front: false });
      } else if (arm === "point") {
        const S = sh(1);
        arms.push({ pts: [S, [tcx + 1.2 * T.a + 0.45 * HH, S[1] - 0.01 * HH], [tcx + 1.2 * T.a + 1 * HH, S[1] - 0.05 * HH]], front: false });
      } else if (arm === "reach") {
        const S = sh(1);
        arms.push({ pts: [S, [tcx + 1.2 * T.a + 0.4 * HH, S[1] + 0.12 * HH], [tcx + 1.15 * T.a + 0.9 * HH, S[1] + 0.18 * HH]], front: false });
      } else if (arm === "chest" || held) {
        const r = clamp(opts.reach ?? 0, 0, 1), S = sh(1);
        const Hd = arm === "chest" ? [tcx - 0.15 * T.a, S[1] + 0.22 * HH] : prop === "phone" ? [tcx + 1.22 * T.a, chin - 0.3 * HH] : prop === "receipt" && r > 0.8 ? [tcx + 1.5 * T.a, chin + 0.12 * HH] : prop === "lantern" ? [tcx + 1.3 * T.a + 10 * u, S[1] + 0.5 * HH - 0.6 * r * HH] : prop === "emerald" && r > 0.8 ? [tcx + 0.55 * T.a, chin - 0.35 * HH] : prop === "pocketwatch" ? [tcx + 1.25 * T.a + 10 * u, S[1] + (0.8 - 0.6 * r) * HH] : [tcx + (0.35 - 0.3 * r) * T.a, S[1] + (0.38 - 0.62 * r) * HH];
        arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.42 * HH], Hd], front: true });
      } else if (wave !== void 0) {
        const S = sh(1);
        arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
      } else if (prop === "icecream") {
        const S = sh(1);
        arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
      } else if (Array.isArray(prop)) {
        const S = sh(1), k = clamp(prop[1], 0, 1);
        const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
        const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
        arms.push({ pts: [S, E, Hd], front: true });
      } else arms.push({ pts: hang(1, sw), front: false });
    }
    if (opts.armK !== void 0 && (opts.armRaw || opts.armK < 1) && mode !== "fall" && mode !== "sit") {
      const k = clamp(opts.armK, opts.armRaw ? -0.3 : 0, opts.armRaw ? 1.4 : 1), e = opts.armRaw ? k : k * k * (3 - 2 * k);
      arms.forEach((a, i) => {
        const h = hang(i ? 1 : -1, 0);
        a.pts = [lerp2(h[0], a.pts[0], e), lerp2(h[1], a.pts[1], e), lerp2(h[2], a.pts[2], e)];
      });
    }
    const solve = (side, Hd) => {
      const S = sh(side), q = A || hipX ? rotAbout([Hd[0] - hipX, Hd[1]], -rad(A), [300, hipY]) : Hd, Lb = 0.62 * HH;
      let dx = q[0] - S[0], dy = q[1] - S[1], d = Math.hypot(dx, dy) || 1;
      const dm = Math.min(d, 2.55 * Lb);
      const tq = [S[0] + dx * dm / d, S[1] + dy * dm / d];
      dx = tq[0] - S[0];
      dy = tq[1] - S[1];
      d = dm;
      const h = Math.min(0.42 * Lb, Math.sqrt(Math.max(0, Lb * Lb - (d / 2) ** 2))), n1 = [-dy / d, dx / d], n2 = [dy / d, -dx / d];
      const n = 0.5 * n1[0] * side + n1[1] > 0.5 * n2[0] * side + n2[1] ? n1 : n2;
      const E = [S[0] + dx / 2 + n[0] * h, S[1] + dy / 2 + n[1] * h];
      return { pts: [S, E, tq], front: Math.abs(tq[0] - tcx) < 0.9 * T.a && tq[1] > chin };
    };
    if (opts.handR && mode !== "fall") {
      const a = solve(1, opts.handR);
      if (arms.length > 1) arms[1] = a;
      else arms.push(a);
    }
    if (opts.handL && mode !== "fall") arms[0] = solve(-1, opts.handL);
    const drawArm = (a) => {
      p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
      p.dot(a.pts[2][0], a.pts[2][1], (arm === "fist" && a === arms[arms.length - 1] ? 9 : 5.5) * u);
      if (o.watch && a === arms[arms.length - 1]) {
        const w = lerp2(a.pts[2], a.pts[1], 0.16);
        p.ell(w[0], w[1], 8 * u, 7 * u, "#2a2d33", 2 * u);
        p.ell(w[0], w[1], 4.6 * u, 4.2 * u, "#c7ccd2", 0);
        p.ell(w[0], w[1], 2.2 * u, 2 * u, "#2a2d33", 0);
      }
      if (o.gloves) p.dot(a.pts[2][0], a.pts[2][1], 4 * u, o.gloves);
    };
    if (rifle && o.spear) spearAt(p, R0, R1, u);
    else if (rifle) {
      p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
      p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
      const s0 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
      p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms) if (!a.front) drawArm(a);
    if (dress) {
      const D = { a: 0.5 * W * 0.98, b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)), nTop: 2, nBot: 3, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 6e-3, seed: seed + 9 };
      const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
      p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
      p.inkRing(dp, ow, thick);
      const Sw = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 6e-3, seed: seed + 8 };
      const sp = blobPts(300, chin + 0.12 * HH, Sw);
      p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
      p.inkRing(sp, ow * 0.9, thick);
    } else {
      p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
      p.clip(tp, () => {
        if (o.beskap) beskap(p, o, tcx, chin, torsoBot, T.a, HH, u, facing);
        else if (o.belt) {
          for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt, 5.5 * u, 1.8 * u);
          const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
          p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
        }
        if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
        if (o.shirtBatik) batikShirt(p, o.shirtBatik, tcx, chin, torsoBot, T.a, u);
        if (o.tie) p.poly([[tcx - 5 * u, chin + 0.03 * HH], [tcx + 5 * u, chin + 0.03 * HH], [tcx + 7 * u, chin + 0.5 * HH], [tcx, chin + 0.58 * HH], [tcx - 7 * u, chin + 0.5 * HH]], o.tie, 1.4 * u);
        for (let i = 0; i < (o.beskap ? 0 : 4); i++) {
          const y = chin + 0.12 * HH + i * 0.2 * HH;
          if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
          p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
          p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
      });
      if (o.sash && !o.beskap) {
        const s = facing || 1;
        p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u);
      }
      p.inkRing(tp, ow, thick);
      if (o.keris) keris(p, tcx + 0.62 * T.a, torsoBot - 0.34 * HH, u, 1);
      if (o.pearls) for (let i = -5; i <= 5; i++) {
        const a = i / 5 * 1.1, px = tcx + Math.sin(a) * 0.5 * T.a, py = chin + 0.04 * HH + (1 - Math.cos(a)) * 0.22 * T.a;
        p.ell(px, py, 4.2 * u, 4.2 * u, "#f6f2ea", 1.2 * u);
      }
      if (o.stetho) {
        for (const s of [-1, 1]) p.stroke([[tcx + s * 0.42 * T.a, chin + 0.02 * HH], [tcx + s * 0.36 * T.a, chin + 0.3 * HH], [tcx + s * 0.12 * T.a, chin + 0.5 * HH]], 3.2 * u, "#3a3a44");
        p.ell(tcx + 0.05 * T.a, chin + 0.55 * HH, 7 * u, 7 * u, "#c9ccd2", 2 * u);
      }
      if (o.fur) p.band([[tcx - 0.95 * T.a, chin + 0.08 * HH], [tcx - 0.3 * T.a, chin + 0.02 * HH], [tcx + 0.3 * T.a, chin + 0.02 * HH], [tcx + 0.95 * T.a, chin + 0.08 * HH]], o.fur, 0.14 * HH, 2 * u, "round");
      if (o.scarf) p.poly([[tcx - 0.55 * T.a, chin + 0.02 * HH], [tcx + 0.55 * T.a, chin + 0.02 * HH], [tcx + 4 * u, chin + 0.36 * HH]], o.scarf, 2 * u);
      if (o.hoseCoil) for (let k = 0; k < 3; k++) {
        const ring = ellPts(tcx - 0.62 * T.a + k * 4 * u, chin + 0.36 * HH + k * 3 * u, 0.5 * T.a, 0.4 * HH);
        p.stroke([...ring, ring[0]], 11 * u, INK);
        p.stroke([...ring, ring[0]], 7 * u, o.hoseCoil);
      }
      if (o.bowtie) {
        const by = chin + 0.06 * HH;
        for (const s of [-1, 1]) p.poly([[tcx, by], [tcx + s * 13 * u, by - 7 * u], [tcx + s * 13 * u, by + 7 * u]], o.bowtie, 1.6 * u);
        p.ell(tcx, by, 3.6 * u, 3.6 * u, o.bowtie, 1.4 * u);
      }
    }
    if (o.hat === "hijab") {
      const col = o.cap ?? "#1f2f5a", k = blobPts(300, hc + 0.42 * H.b, { ...H, a: H.a * 1.24, b: H.b * 1.42, asym: 0, egg: -0.1, seed: H.seed + 5 });
      p.shadedFill(k, col, mul(col, SH_CLOTH), light, H.a * 1.24);
      p.inkRing(k, ow * 0.9, thick);
    }
    const overHead = prop === "phone" || (prop === "receipt" || prop === "emerald" || prop === "hose") && (opts.reach ?? 0) > 0.8;
    for (const a of arms) if (a.front && !overHead) {
      drawArm(a);
      const [hx, hy] = a.pts[2];
      if (prop === "icecream") {
        p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
        p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
        p.dot(hx, hy, 5.5 * u);
      } else if (held) heldProp(p, prop, hx, hy, u);
      else if (Array.isArray(prop)) {
        const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
        const Rh = (pts) => rotPts(pts, ang, hx, hy);
        p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
        p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
        p.dot(hx, hy, 5.5 * u);
      }
    }
    if (prop === "shako") {
      const [hx, hy] = arms[0].pts[2];
      p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
      p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
      p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx0, cpy] = rotAbout([300, chin], rad(A), [300, hipY]), cpx = cpx0 + hipX;
    p.rot = Ah || hipX ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    headPaint(p, hp, H, 300, hc, skin, light);
    const emoHead = FACE_V3 && !!faceV(expr).emote;
    p.inkRing(hp, emoHead ? ow * 0.72 : ow, thick, emoHead ? 0.3 : 0.45);
    DRAG = opts.drag ?? 0;
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = BRIM.has(o.hat ?? "");
    GLASS_DROP = opts.glassesDrop ?? 0;
    TALK = opts.talk ?? 0;
    FACEX = { unibrow: o.unibrow, longNose: o.longNose, mole: o.mole, chops: o.chops, flare: opts.flare };
    HEAD_HP = hp;
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", o.beard, o.glasses, o.monocle);
    FACEX = {};
    GLASS_DROP = 0;
    HEAD_HP = null;
    extras(p, o, H, 300, hc, u, brim, false);
    DRAG = 0;
    if (overHead) {
      p.rot = A || hipX ? [rad(A), 300, hipY, hipX, 0] : null;
      for (const a of arms) if (a.front) {
        drawArm(a);
        heldProp(p, prop, a.pts[2][0], a.pts[2][1], u);
      }
    }
    p.rot = null;
  };

  // src/ctest.ts
  var MAC = { jacket: "#2c3d5e", pants: "#2a2a33", boots: "#3a2a22", hat: "cap", beanie: true, cap: "#8a3330", beard: "#d9d4cc", moustache: "#d9d4cc", skin: "#f1cfb4", watch: true, build: "stout" };
  var WALT = { jacket: "#d6a23a", pants: "#3b4152", boots: "#4a3426", hat: "hair", hair: "#5a3a26", skin: "#f5d3b8" };
  var cv = document.getElementById("c");
  var g = cv.getContext("2d");
  g.fillStyle = "#556";
  g.fillRect(0, 0, cv.width, cv.height);
  var row = (o, y, exprs) => exprs.forEach((e, i) => {
    g.setTransform(0.5, 0, 0, 0.5, i * 300, y);
    bodyFront(new Pen(g), o, { expr: e, mode: "stand", light: -2.3, seed: 3, blink: false });
  });
  row(MAC, 0, ["neutral", "sad", "cry", "stern"]);
  row(WALT, 500, ["laugh", "smile", "nervous", "shock"]);
  window.DONE = 1;
})();
