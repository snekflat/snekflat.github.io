/* ============================================================================
   Interactive snekflat logo.

   index.html contains a normal <img> of the logo inside #snake. This script
   draws the same logo from separate layers (gfx/snake/) on a canvas on top of
   it. If anything fails (no WebGL, no JavaScript) the <img> stays.

   All positions are in logo.png pixels (610 x 363).
   ========================================================================= */
(function () {
  'use strict';

  /* ---- Settings: everything you'd want to tweak ------------------------- */
  const CONFIG = {
    fps: 60,              // while you play with it. 12 = chunky stop-motion
    idleFps: 24,          // when nobody touches it. Lower = less battery
    maxPixelRatio: 2,     // canvas sharpness limit on high-dpi phones

    damping: 1.75,        // for all springs together. Higher = calmer, lower = more chaotic (1 = how it was at first)

    // Moving by itself when nobody touches it. amount 0 = off: a static logo until somebody grabs it. 1 = subtle
    idle: { amount: 0, bob: 1.3, tilt: 1.5, seconds: 4 },       // multiplier, degrees, degrees, loop length

    head: {
      stretch: 130,       // how far the head can be pulled away (px)
      speed: 1.5,         // spring speed after release (wobbles per second)
      damping: 0.15,      // 0 = wobbles forever, 1 = no wobble
    },
    body: { speed: 2.2, damping: 0.42, stiff: 25 },  // thin body. Lower speed = lazier, higher stiff (0 - 40) = less ripples, less jelly
    cord: { speed: 1.15, damping: 0.17 },            // yellow cord
    box: {
      tipForce: 1,        // higher = tips over more easily
      gravity: 13,        // how fast it falls back
      bounce: 0.5,        // 0 = thud, 1 = superball
      maxTilt: 25,        // degrees where it starts to refuse to tip further
    },
    stuffing: {           // easter egg: drag the head over the box to the right and it goes in
      from: 85, to: 120,  // degrees the head has swung (0 = as drawn, 76 = straight up) where it starts to go in / is in
      holdSeconds: 0.12,  // how long before it is stuck
    },
    glasses: {            // grab them and pull hard: they come off
      snap: 125,          // how hard to pull (px past the neck's reach)
      swing: 1,           // how much they swing when you move them around
      watch: 1,           // how much he looks at them while you hold them. 0 = not at all
      snatchSeconds: 0.32, // how fast the snake takes them back
    },
    letters: { maxDelay: 0.15, shrinkSeconds: [0.12, 0.4] }, // shrinking into the box: each letter waits 0 - maxDelay, then takes a random time in between these
    letterHover: {        // the letters bounce like the social icons, once the snake has been grabbed
      size: 1.15, turn: 3.5, random: 0.25, // same as in springy.css
      hint: 0.6, hintDelay: 0.05,          // first grab: strength of the strum (0 = none), seconds between the letters
    },
    intro: { speed: 1, startFrame: 6 },               // 6 = the first letters pop up immediately
    calmForReducedMotion: false, // true = no idle animation for visitors who switched off animations in their OS
    touchHoldMs: 130,     // touch: hold this long (or drag sideways) to grab, a quick swipe scrolls
  };

  const LOGO = { w: 610, h: 363 };
  const SMALL = { x: -360, y: -200, w: 1240, h: 720 }; // the canvas is a bit larger than the logo
  const VIEW = { ...SMALL };                          // and covers the window during the intro / loose glasses
  const PATH = 'gfx/snake/';
  const ART = 0.7272;     // logo pixels per pixel of artwork

  // name: x, y of the top left corner in the logo
  const LAYERS = {
    'shadow': [119.5, 278.25], 'lettering': [205, 305, 1], 'box': [247, 156.8], 'body-tail': [12.03, 50.7],
    'box-frame': [247, 156.8], 'body-lower': [12.03, 50.7], 'box-post': [247, 156.8], 'body-head': [12.03, 50.7],
    'mouth': [41.86, 118.26], 'glasses': [56.35, -0.16], 'rope': [-1.02, 34.57],
    'eye-left': [115, 108.5], 'eye-right': [192.9, 126.3],
  };
  const INTRO_LAYERS = ['intro-stuffed', 'intro-rise', 'intro-curl', 'hair'];

  const CORNER_L = [250, 305], CORNER_R = [387, 305], GROUND = 305;
  const EXIT = [382, 204];         // where the body leaves the box
  const HEAD = [145, 150];         // centre of the head
  const ANCHOR = [350, 200];       // the head swings around this point
  const OPENING = 2.11;            // swing angle at which the head fits into the box
  // left to right: x0, x1 in lettering.webp, intro frame where the letter pops up, vertical centre, how far it is moved aside in lettering.webp (a and t overlap)
  const LETTERS = [[4, 33, 7, 37], [33, 62, 8, 37], [62, 86, 9, 36], [86, 119.5, 10, 30], [119.5, 141, 11, 32], [142, 157, 8, 34], [157, 186, 10, 40], [194, 224, 7, 38, 14]];
  // Size of a letter in every frame since then, measured from the video. They start at different moments, so they also settle one by one.
  const LETTER_SIZE = [0, 0.645, 1.01, 1.16, 1.165, 1.05, 1, 1.08, 1.027, 0.99, 1];

  /* ---- Small maths helpers. Affine = [a, b, x, c, d, y] ------------------ */
  const { sin, cos, abs, min, max, hypot, atan2, PI, exp, sqrt } = Math;
  const TAU = PI * 2, RAD = PI / 180;
  const clamp = (v, lo, hi) => min(hi, max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const X = (m, x, y) => m[0] * x + m[1] * y + m[2];
  const Y = (m, x, y) => m[3] * x + m[4] * y + m[5];
  const mul = (m, n) => [
    m[0] * n[0] + m[1] * n[3], m[0] * n[1] + m[1] * n[4], X(m, n[2], n[5]),
    m[3] * n[0] + m[4] * n[3], m[3] * n[1] + m[4] * n[4], Y(m, n[2], n[5])];
  const invert = (m) => {
    const d = m[0] * m[4] - m[1] * m[3], a = m[4] / d, b = -m[1] / d, c = -m[3] / d, e = m[0] / d;
    return [a, b, -a * m[2] - b * m[5], c, e, -c * m[2] - e * m[5]];
  };
  // rotate + scale around `from`, then put that point at x, y
  const pose = (from, x, y, r, sx = 1, sy = sx) => {
    const a = cos(r) * sx, b = -sin(r) * sy, c = sin(r) * sx, d = cos(r) * sy;
    return [a, b, x - a * from[0] - b * from[1], c, d, y - c * from[0] - d * from[1]];
  };
  const IDENTITY = [1, 0, 0, 0, 1, 0];

  function catmull(points, step) {            // smooth line through points -> evenly spaced points
    const dense = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[min(points.length - 1, i + 2)];
      for (let k = 0; k < 12; k++) {
        const t = k / 12;
        dense.push(p1.map((_, n) => 0.5 * (2 * p1[n] + (p2[n] - p0[n]) * t + (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * t * t + (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * t * t * t)));
      }
    }
    dense.push(points[points.length - 1]);
    const at = [0];
    for (let i = 1; i < dense.length; i++) at.push(at[i - 1] + hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
    const count = Math.round(at[at.length - 1] / step), out = [];
    for (let i = 0, j = 0; i <= count; i++) {
      const s = at[at.length - 1] * i / count;
      while (j < at.length - 2 && at[j + 1] < s) j++;
      const t = clamp((s - at[j]) / (at[j + 1] - at[j] || 1), 0, 1);
      out.push(dense[j].map((v, n) => lerp(v, dense[j + 1][n], t)));
    }
    return out;
  }

  /* ---- Bendy strips: a row of cross-sections along a centre line --------- */
  // Row: x, y = centre. ax, ay / bx, by = both edges relative to the centre.
  function makeRows(points, step) {           // points: x, y, width on the left, width on the right
    const rows = catmull(points, step).map((p) => ({ x: p[0], y: p[1], wa: p[2], wb: p[3] }));
    rows.forEach((r, i) => {
      const p = rows[max(0, i - 1)], q = rows[min(rows.length - 1, i + 1)], l = hypot(q.x - p.x, q.y - p.y);
      r.tx = (q.x - p.x) / l; r.ty = (q.y - p.y) / l;
      r.ax = -r.ty * r.wa; r.ay = r.tx * r.wa; r.bx = r.ty * r.wb; r.by = -r.tx * r.wb;
    });
    return rows;
  }

  // The neck is a curve from the box to the head that keeps its length, so it
  // straightens when pulled and bulges out when the head comes closer.
  const curve = { x: 0, y: 0 };
  function curveAt(e, m, t) {
    const s = 1 - t, h0 = s * s * (1 + 2 * t), h1 = t * t * (3 - 2 * t), g0 = t * s * s * m, g1 = -t * t * s * m;
    curve.x = h0 * e[0] + h1 * e[4] + g0 * e[2] + g1 * e[6];
    curve.y = h0 * e[1] + h1 * e[5] + g0 * e[3] + g1 * e[7];
    return curve;
  }
  function curveLength(e, m) {
    let l = 0, px = e[0], py = e[1];
    for (let i = 1; i <= 12; i++) { curveAt(e, m, i / 12); l += hypot(curve.x - px, curve.y - py); px = curve.x; py = curve.y; }
    return l;
  }
  function fitCurve(e, length, lo, hi) {       // how far the curve bulges out to get this length
    for (let i = 0; i < 11; i++) { const m = (lo + hi) / 2; if (curveLength(e, m) > length) hi = m; else lo = m; }
    return lo;
  }
  function makeNeck(rows, first, last, start) {
    const a = rows[first], b = rows[last]; let length = 0;
    for (let i = first; i <= last; i++) {
      const r = rows[i], t = (i - first) / (last - first);
      if (i > first) length += hypot(r.x - rows[i - 1].x, r.y - rows[i - 1].y);
      r.u = t; r.w = 0.45 * t + 0.55 * t * t * (3 - 2 * t);
    }
    return { rows, first, last, length, start: start || [a.x, a.y, a.tx, a.ty], bulge: fitCurve([a.x, a.y, a.tx, a.ty, b.x, b.y, b.tx, b.ty], length, 20, 2000), end: [b.x, b.y], endDir: [b.tx, b.ty] };
  }
  const ends = new Float64Array(8);
  function bendNeck(neck, box, head) {         // writes the target position + angle of every neck row
    const from = neck.start; ends[0] = X(box, from[0], from[1]); ends[1] = Y(box, from[0], from[1]);
    const sx = box[0] * from[2] + box[1] * from[3], sy = box[3] * from[2] + box[4] * from[3], l = hypot(sx, sy); ends[2] = sx / l; ends[3] = sy / l;
    ends[4] = X(head, neck.end[0], neck.end[1]); ends[5] = Y(head, neck.end[0], neck.end[1]);
    const dx = head[0] * neck.endDir[0] + head[1] * neck.endDir[1], dy = head[3] * neck.endDir[0] + head[4] * neck.endDir[1];
    // the logo's own neck is flexible: it follows only half of small head rotations
    let end = atan2(dy, dx), turn = end - atan2(neck.endDir[1], neck.endDir[0]); turn -= TAU * Math.round(turn / TAU);
    if (neck.soft) end -= clamp(turn, -0.7, 0.7) * neck.soft;
    ends[6] = cos(end); ends[7] = sin(end);
    const size = sqrt(abs(head[0] * head[4] - head[1] * head[3])), rows = neck.rows;
    // Small head rotations: stretch the drawing. Large ones (head over the top): use the curve.
    const bend = neck.soft ? smooth(0.3, 0.95, abs(turn)) : 1;
    if (neck.soft) { const a = atan2(ends[3], ends[2]) - clamp(turn * 0.6, -0.3, 0.75) * bend; ends[2] = cos(a); ends[3] = sin(a); }  // leave the box towards the head
    const bulge = bend > 0 ? fitCurve(ends, neck.length * (neck.soft ? 1 - 0.3 * bend : 1), neck.bulge * 0.5, neck.bulge * 1.5) : 0;
    for (let i = neck.first; i <= neck.last; i++) {
      const r = rows[i], u = r.u, w = r.w;
      const px = X(box, r.x, r.y) * (1 - w) + X(head, r.x, r.y) * w, py = Y(box, r.x, r.y) * (1 - w) + Y(head, r.x, r.y) * w;
      r.s = lerp(1, size, u);
      if (bend > 0) { const c = curveAt(ends, bulge, u); r.X = lerp(px, c.x, bend); r.Y = lerp(py, c.y, bend); } else { r.X = px; r.Y = py; }
    }
  }
  function turnRows(rows, a, b, x, y) {        // how far every row has turned compared to the drawing
    let prev = 0;
    for (let i = a; i <= b; i++) {
      const p = rows[max(a, i - 1)], q = rows[min(b, i + 1)];
      let t = atan2(q[y] - p[y], q[x] - p[x]) - atan2(q.y - p.y, q.x - p.x); t -= TAU * Math.round((t - prev) / TAU); rows[i].a = prev = t;
    }
  }

  // Body as drawn in the logo: up through the box, out to the right, loop, back to the head
  const body = makeRows([
    [313, 302, 15, 17], [305, 280, 19, 20], [297, 258, 26, 18], [295, 240, 18, 18], [299, 224, 14, 18], [310, 212, 18, 18],
    [324, 206, 21, 20], [342, 202, 20, 20], [370, 202, 21, 21], [395, 205, 20, 23], [420, 207, 20, 26], [445, 203, 22, 24],
    [465, 194, 24, 20], [478, 180, 24, 20], [482, 166, 24, 23], [478, 147, 27, 22], [466, 134, 31, 22], [445, 128, 28, 25], [420, 130, 28, 25],
    [395, 133, 28, 23], [370, 141, 28, 22], [345, 150, 28, 22], [320, 163, 27, 25], [300, 171, 32, 32], [280, 176, 54, 48],
    [262, 176, 78, 62], [235, 171, 104, 78], [200, 165, 112, 90], [150, 157, 117, 99], [100, 150, 112, 96], [50, 148, 106, 91], [5, 147, 100, 86]], 9);
  const nearest = (rows, x, y) => rows.reduce((b, r, i) => (hypot(r.x - x, r.y - y) < hypot(rows[b].x - x, rows[b].y - y) ? i : b), 0);
  const SPLIT = nearest(body, 482, 166), NECK_A = nearest(body, 326, 206), IN_BOX = nearest(body, EXIT[0], EXIT[1]), NECK_B = nearest(body, 272, 176);
  const neck = makeNeck(body, NECK_A, NECK_B);  // bendy from behind the orange pole up to the head
  neck.soft = 0.5;

  const CORD_ROWS = 25;                        // same number of points as in snake-intro.js
  const cord = (() => {
    const p = [[66, 39.5], [58, 42], [52, 47], [50, 56], [44, 62], [34, 65], [27, 73], [22, 85], [18, 98], [13, 115], [10, 135], [10, 155], [13, 175], [18, 193], [26, 211], [36, 226],
      [46, 237], [57, 245], [62, 253], [69, 258], [79, 259], [84, 266], [83, 277], [88, 286], [97, 287], [108, 295], [122, 302], [138, 306], [153, 306], [168, 301], [183, 291], [197, 281],
      [210, 271], [221, 258], [227, 244], [233, 230], [244, 221], [253, 212], [262, 197], [267, 183], [267, 165], [267, 148], [269, 134], [277, 121], [280, 108], [277, 95], [270, 87], [262, 87], [259, 90]];
    const rows = makeRows(p.map((q) => [q[0], q[1], 9, 9]), 13), n = rows.length - 1;
    rows.forEach((r, i) => { r.u = i / n; });
    return rows;
  })();
  const CORD_A = 2, CORD_B = cord.length - 4;  // points in between hang freely, the ends are tied to the glasses
  const CORD_L = cord[0], CORD_R = cord[cord.length - 1];

  /* ---- State -------------------------------------------------------------- */
  let mode = 'play';                           // play | stuffed | intro
  const s = {                                  // springs: value + velocity
    swing: 0, vSwing: 0, reach: 0, vReach: 0,  // head around ANCHOR, 0 = as drawn
    roll: 0, vRoll: 0,                         // extra head rotation
    tilt: 0, vTilt: 0, lean: 0, vLean: 0, squash: 0, vSquash: 0, // box
    gx: 0, gy: 0, vgx: 0, vgy: 0, gr: 0, vgr: 0,                 // loose glasses
    lookX: 0, vLookX: 0, lookY: 0, vLookY: 0,  // eyes and mouth shift towards the loose glasses
    fit: 0, held: 0,
  };
  [body, cord].forEach((rows) => rows.forEach((r) => { r.X = r.qx = r.x; r.Y = r.qy = r.y; r.vx = r.vy = r.a = 0; r.s = 1; }));
  let boxM = IDENTITY, headM = IDENTITY, glassesM = IDENTITY;
  let clock = 0, headX = HEAD[0], headY = HEAD[1];
  const REST_A = atan2(HEAD[1] - ANCHOR[1], HEAD[0] - ANCHOR[0]), REST_R = hypot(HEAD[0] - ANCHOR[0], HEAD[1] - ANCHOR[1]);
  // the resting distance is a bit shorter above the box, so the head stays on screen
  const reachAt = (swing) => REST_R * (1 - 0.27 * smooth(0.2, 1.4, swing));

  const pointer = { x: 0, y: 0, grab: null, ox: 0, oy: 0 };
  let specs = 'on', specsT = 0, specsFrom = null;                // glasses: on | loose | snatch
  const BROW = [158, 123];                                       // point between the eyes
  const holdingHead = () => pointer.grab === 'head' || (pointer.grab === 'glasses' && specs === 'on');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isStill = () => !CONFIG.idle.amount || (CONFIG.calmForReducedMotion && reduced.matches);

  const damp = (d) => min(1, d * CONFIG.damping);
  function spring(key, vel, target, hz, damping, dt) {
    const w = TAU * hz; damping = damp(damping); s[vel] += ((target - s[key]) * w * w - 2 * damping * w * s[vel]) * dt; s[key] += s[vel] * dt;
  }

  function poseBox() {
    const pivot = s.tilt < 0 ? CORNER_L : CORNER_R, sx = 1 + s.squash, sy = 1 - s.squash;
    // squash + lean around the floor, then tilt around a corner
    const m = [sx, -s.lean, 318 - 318 * sx + s.lean * GROUND, 0, sy, GROUND - GROUND * sy];
    const p = [X(m, pivot[0], pivot[1]), pivot[1]];
    boxM = mul(pose(p, p[0], p[1], s.tilt), m);
  }
  function poseHead() {
    const swing = REST_A + s.swing + s.tilt * 0.55, reach = reachAt(s.swing) + s.reach;
    headX = X(boxM, ANCHOR[0], ANCHOR[1]) + cos(swing) * reach; headY = Y(boxM, ANCHOR[0], ANCHOR[1]) + sin(swing) * reach;
    headM = pose(HEAD, headX, headY, headRoll(), 1 - 0.38 * s.fit);
  }
  const headRoll = () => s.swing + s.roll + s.tilt * 0.55;

  /* ---- Physics ------------------------------------------------------------ */
  // Where does the mouse want the head? raw = distance to ANCHOR, inside = 0..1 how much it is being pushed into the box.
  // Solved in one go from the mouse and the spot you hold. Don't use the current head rotation in here: it would chase itself and shake.
  function aim() {
    const c = CONFIG.stuffing, ux = cos(REST_A), uy = sin(REST_A), ox = pointer.ox, oy = pointer.oy;
    const pivot = s.tilt < 0 ? CORNER_L : CORNER_R, m = pose(pivot, pivot[0], pivot[1], s.tilt);     // the box without its trembling
    const px = pointer.x - X(m, ANCHOR[0], ANCHOR[1]), py = pointer.y - Y(m, ANCHOR[0], ANCHOR[1]);
    const along = ux * ox + uy * oy, side = ux * oy - uy * ox;                             // the spot you hold, seen from the neck
    const raw = max(1, sqrt(max(0, px * px + py * py - side * side)) - along);
    let swing = atan2(py, px) - atan2(uy * raw + oy, ux * raw + ox) - s.tilt * 0.55; swing -= TAU * Math.floor((swing + 1.75) / TAU);
    const a = REST_A + swing + s.tilt * 0.55, dx = cos(a) * raw, dy = sin(a) * raw;
    const inside = max(smooth(c.from * RAD, c.to * RAD, swing), smooth(0.9, 1.3, swing) * smooth(115, 60, raw));
    return { dx, dy, raw, side, swing: clamp(swing, -0.33, OPENING), inside };
  }
  function step(dt) {
    clock += dt;
    const idle = isStill() ? 0 : CONFIG.idle.amount, beat = clock * TAU / CONFIG.idle.seconds;
    const bob = idle * CONFIG.idle.bob * RAD * (sin(beat) + 0.35 * sin(beat * 0.43 + 1));
    const nod = idle * CONFIG.idle.tilt * RAD * sin(beat + 0.9);

    // --- eyes: which way are the glasses? Length 0..1
    const look = { x: 0, y: 0 };
    if (specs === 'loose') {
      const dx = X(glassesM, BROW[0], BROW[1]) - BROW[0], dy = Y(glassesM, BROW[0], BROW[1]) - BROW[1], far = max(90, hypot(dx, dy)); look.x = dx / far; look.y = dy / far;
    }
    spring('lookX', 'vLookX', look.x * CONFIG.glasses.watch, 3, 0.5, dt); spring('lookY', 'vLookY', look.y * CONFIG.glasses.watch, 3, 0.5, dt);

    // --- head
    let pullX = 0, pullY = 0, wantFit = 0;     // force that tips the box
    if (holdingHead()) {
      const { dx, dy, raw, side, swing: to, inside } = aim();
      const free = reachAt(to), over = raw - free, limit = lerp(CONFIG.head.stretch, 70, smooth(0.3, 1.2, to));
      let reach = raw, swing = to;
      if (over > 0) reach = free + limit * (1 - exp(-over / limit));
      else if (raw < 112) reach = 112 - (112 - raw) * 0.12;                               // the box is in the way
      if (inside > 0) {                        // too far to the right: into the box you go
        swing = lerp(to, OPENING, inside); reach = lerp(reach, 48, inside); wantFit = inside * smooth(105, 62, reachAt(s.swing) + s.reach);
        swing += sin(clock * 47) * 0.05 * wantFit;                                        // it doesn't want to
      }
      spring('swing', 'vSwing', swing + bob * 0.3, 4.2, 0.85, dt);
      spring('reach', 'vReach', reach - reachAt(s.swing), 4.2, 0.85, dt);
      const twist = clamp(-side * raw / 90000, -0.3, 0.3) * smooth(20, 90, abs(over)) * (1 - inside);
      spring('roll', 'vRoll', twist + nod, 3.5, 0.6, dt);
      const pull = 80 * (1 - exp(-max(0, over - 65) / 80)) * (1 - inside); pullX = dx / raw * pull; pullY = dy / raw * pull;
      if (pointer.grab === 'glasses' && over > CONFIG.glasses.snap && inside < 0.4) { takeGlasses(); s.vReach -= 500; s.vRoll += 5; }
    } else if (specs === 'snatch' && specsT < 0.2) {   // lunge at the glasses
      const dx = X(glassesM, BROW[0], BROW[1]) + HEAD[0] - BROW[0] - X(boxM, ANCHOR[0], ANCHOR[1]), dy = Y(glassesM, BROW[0], BROW[1]) + HEAD[1] - BROW[1] - Y(boxM, ANCHOR[0], ANCHOR[1]);
      let swing = atan2(dy, dx) - REST_A; swing -= TAU * Math.floor((swing + 1.75) / TAU); swing = clamp(swing, -0.3, 1.6);
      spring('swing', 'vSwing', swing, 2.6, 0.7, dt); spring('reach', 'vReach', clamp(hypot(dx, dy) - reachAt(swing), -60, 120), 2.6, 0.7, dt); spring('roll', 'vRoll', 0, 3, 0.5, dt);
    } else if (specs === 'loose') {            // waiting for his glasses: leans, tilts and looks towards them
      const w = CONFIG.glasses.watch, ax = X(boxM, ANCHOR[0], ANCHOR[1]), ay = Y(boxM, ANCHOR[0], ANCHOR[1]);
      const dx = HEAD[0] + look.x * 30 * w - ax, dy = HEAD[1] + look.y * 30 * w - ay;
      let swing = atan2(dy, dx) - REST_A; swing -= TAU * Math.round(swing / TAU);
      spring('swing', 'vSwing', swing, 1.3, 0.35, dt); spring('reach', 'vReach', hypot(dx, dy) - reachAt(swing), 1.5, 0.35, dt);
      spring('roll', 'vRoll', (max(0, look.x) * 0.12 - look.y * 0.13) * w, 1.6, 0.3, dt);
    } else {
      const h = CONFIG.head;
      spring('swing', 'vSwing', bob, h.speed, h.damping, dt);
      spring('reach', 'vReach', 0, h.speed * 1.25, h.damping, dt);
      spring('roll', 'vRoll', nod - clamp(s.vSwing * 0.02, -0.25, 0.25), h.speed * 1.5, h.damping * 1.3, dt);
    }
    if (s.swing < -0.4) {                      // chin hits the floor
      if (s.vSwing < -3) s.vSquash += min(6, -s.vSwing * 0.35);
      s.swing = -0.4; s.vSwing *= -0.35;
    }
    s.fit += (wantFit - s.fit) * min(1, dt * 14);
    stepLetters(s.fit > (letters[0].to ? 0.5 : 0.35) ? 0 : 1, dt);
    if (wantFit > 0.8 && introReady) s.held += dt; else s.held = max(0, s.held - dt * 2);
    if (s.held > CONFIG.stuffing.holdSeconds) return getStuffed();

    // --- box: tips around a corner, falls back, bounces
    const b = CONFIG.box, grip = [386, 203];
    let fx = pullX, fy = pullY, gx = X(boxM, grip[0], grip[1]), gy = Y(boxM, grip[0], grip[1]), lean = 0;
    if (pointer.grab === 'box') {
      gx = X(boxM, pointer.ox, pointer.oy); gy = Y(boxM, pointer.ox, pointer.oy);
      const dx = pointer.x - gx, dy = pointer.y - gy, k = 0.75; fx = dx * k; fy = dy * k;
      lean = clamp(dx * 0.0011, -0.09, 0.09);
    }
    const torque = (c) => ((gx - c[0]) * fy - (gy - c[1]) * fx) / 280 * b.tipForce;
    const left = torque(CORNER_L), right = torque(CORNER_R);
    let acc = 0;
    if (s.tilt === 0 && s.vTilt === 0) {
      if (-left > b.gravity && -left >= right) acc = left + b.gravity; else if (right > b.gravity) acc = right - b.gravity;
      s.vTilt += acc * dt; s.tilt += s.vTilt * dt;
    } else {
      const side = s.tilt < 0 || (s.tilt === 0 && s.vTilt < 0) ? -1 : 1, t = abs(s.tilt), stop = max(0, t - b.maxTilt * RAD);
      acc = (side < 0 ? left : right) - side * (b.gravity * sin(0.77 - min(t, 0.7)) / sin(0.77) + stop * 260) - s.vTilt * (stop > 0 ? 6 : pointer.grab ? 3.5 : 0.6);   // no endless rocking while you hold it
      s.vTilt += acc * dt; s.tilt += s.vTilt * dt;
      if (s.tilt * side <= 0) {                // landed
        const hit = abs(s.vTilt); s.tilt = 0;
        s.vTilt = hit > 0.5 ? side * hit * b.bounce : 0;
        s.vSquash += hit * 1.1; s.vSwing -= hit * 0.35; s.vLean += side * hit * 0.12;
      }
    }
    spring('lean', 'vLean', lean, 4, 0.2, dt);
    spring('squash', 'vSquash', wantFit * (0.05 + 0.02 * sin(clock * 60)), 5, 0.22, dt);
    s.squash = clamp(s.squash, -0.2, 0.26);
    poseBox(); poseHead();

    stepGlasses(dt);
    stepRows(dt);
  }

  // The letters shrink one by one when the head goes into the box, and spring back if you pull it out again
  const letters = LETTERS.map((_, i) => ({ k: 1, v: 0, hz: [3.4, 4.6, 3.9, 5, 4.2, 5.4, 3.6, 4.4][i], to: 1, wait: 0, seconds: 0.2,
    pop: 0, vPop: 0, turn: 0, vTurn: 0, over: false, on: false, delay: 0, hold: 0, size: 0, kick: 0, speed: 1 }));
  function stepLetters(target, dt) {
    const c = CONFIG.letters;
    for (const l of letters) {
      stepBounce(l, dt);
      if (target !== l.to) {                   // every letter gets its own delay and speed, different every time
        l.to = target; l.wait = c.maxDelay * Math.random() * (target ? 0.5 : 1); l.seconds = lerp(c.shrinkSeconds[0], c.shrinkSeconds[1], Math.random());
      }
      if ((l.wait -= dt) > 0) continue;
      const w = target ? TAU * l.hz : 5.4 / l.seconds, d = target ? 0.35 : 1;
      l.v += ((target - l.k) * w * w - 2 * d * w * l.v) * dt; l.k = max(0, l.k + l.v * dt);
    }
  }
  // Hover: grow with a small bump, always reach the top, then spring back
  const vary = (amount) => 1 + (Math.random() * 2 - 1) * amount;
  const twist = (strength) => (Math.random() < 0.5 ? -1 : 1) * CONFIG.letterHover.turn * RAD * 0.85 * vary(CONFIG.letterHover.random * 2) * strength;
  function pluck(l, strength = 1, delay = 0) {
    if (l.on || l.delay > 0) return;
    const c = CONFIG.letterHover;
    l.size = (c.size - 1) * vary(c.random) * strength; l.speed = vary(c.random); l.kick = twist(strength); l.hold = 0.15 / l.speed; l.delay = delay; l.on = true; wake();
  }
  function stepBounce(l, dt) {
    if (l.delay > 0) { l.delay -= dt; return; }
    l.hold -= dt;
    if (l.on && l.hold <= 0 && !l.over) {
      l.on = false; if (l.hold < -0.1) { l.kick = twist(0.7); l.hold = 0.1; }              // stayed on it for a while: twist again
    }
    const spring = (value, target, v, w, d) => ((target - value) * w * w - 2 * d * w * v) * dt, w = 24 * l.speed;
    l.vPop += spring(l.pop, l.on ? l.size : 0, l.vPop, w, l.on ? 0.42 : 0.22); l.pop += l.vPop * dt;
    l.vTurn += spring(l.turn, l.hold > 0 ? l.kick : 0, l.vTurn, w, l.hold > 0 ? 0.42 : 0.22); l.turn += l.vTurn * dt;
  }
  const bouncing = (l) => l.on || l.delay > 0 || l.hold > 0 || abs(l.pop) > 0.002 || abs(l.vPop) > 0.04 || abs(l.turn) > 0.002 || abs(l.vTurn) > 0.04;
  function stopBounce() { letters.forEach((l) => { l.pop = l.vPop = l.turn = l.vTurn = l.delay = l.hold = 0; l.on = l.over = false; }); }
  function setLetters(k) { letters.forEach((l) => { l.k = l.to = k; l.v = l.wait = 0; }); }
  const letterNow = (i) => (letters[i].k < 0.03 ? 0 : letters[i].k);

  function takeGlasses() {                     // they come off: from now on they hang on the mouse
    specs = 'loose'; s.gx = X(glassesM, pointer.gx, pointer.gy); s.gy = Y(glassesM, pointer.gx, pointer.gy); s.gr = headRoll(); s.vgx = s.vgy = 0; s.vgr = 6; updateView();
  }
  function stepGlasses(dt) {
    if (specs === 'loose') {                   // dangling from the mouse, swinging with its speed
      // never so far that the glasses or the cord leave the window
      const inside = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi)), ox = 204 - pointer.gx, oy = 75 - pointer.gy;
      const tx = inside(pointer.x + ox, VIEW.x + 215, VIEW.x + VIEW.w - 190) - ox, ty = inside(pointer.y + oy, VIEW.y + 105, VIEW.y + VIEW.h - 260) - oy;
      spring('gx', 'vgx', tx, 9, 0.9, dt); spring('gy', 'vgy', ty, 9, 0.9, dt);
      const side = clamp((HEAD[1] - 40 - pointer.gy) / 120, -1, 1);
      spring('gr', 'vgr', clamp((s.vgx * 0.9 + s.vgy * 0.35 * side) * 0.0011 * CONFIG.glasses.swing, -1.25, 1.25), 1.7, 0.16, dt);
      glassesM = pose([pointer.gx, pointer.gy], s.gx, s.gy, s.gr);
      return;
    }
    if (specs === 'snatch') {                  // straight back onto the nose
      specsT += dt; const t = clamp(specsT / CONFIG.glasses.snatchSeconds, 0, 1), k = t * t * (3 - 2 * t), a = specsFrom;
      let turn = headRoll() - a[2]; turn -= TAU * Math.round(turn / TAU);
      const bx = X(headM, BROW[0], BROW[1]), by = Y(headM, BROW[0], BROW[1]);
      glassesM = pose(BROW, lerp(a[0], bx, k), lerp(a[1], by, k) - 26 * sin(PI * k), a[2] + turn * k, 1 + 0.08 * sin(PI * t));
      if (t === 1) { specs = 'on'; glassesM = headM; s.vRoll += 1.5; s.vSwing += 1.2; }
      return;
    }
    glassesM = headM;                          // glued to the head
  }

  // Rows a..b spring to their target (X, Y) and are pulled along by both neighbours.
  // Velocities first, positions after: mixing the two makes the chain explode.
  function follow(rows, a, b, hz, damping, wave, dt, stiff = 0) {
    const w = TAU * hz, w2 = w * w, c = 2 * damp(damping) * w;
    for (let i = a; i <= b; i++) {
      const r = rows[i], p = rows[i - 1], n = rows[i + 1], dx = r.qx - r.X, dy = r.qy - r.Y;
      r.vx += ((p.qx - p.X + n.qx - n.X - 2 * dx) * wave - dx * w2 - c * r.vx) * dt;
      r.vy += ((p.qy - p.Y + n.qy - n.Y - 2 * dy) * wave - dy * w2 - c * r.vy) * dt;
    }
    if (stiff) for (let i = a; i <= b; i++) {  // neighbours move together: takes out the small ripples
      const r = rows[i], p = rows[i - 1], n = rows[i + 1]; r.vx += (p.vx + n.vx - 2 * r.vx) * stiff * dt; r.vy += (p.vy + n.vy - 2 * r.vy) * stiff * dt;
    }
    for (let i = a; i <= b; i++) { const r = rows[i]; r.qx += r.vx * dt; r.qy += r.vy * dt; }
  }
  function stepRows(dt) {
    bendNeck(neck, boxM, headM);
    body[NECK_A].qx = body[NECK_A].X; body[NECK_A].qy = body[NECK_A].Y; body[NECK_B].qx = body[NECK_B].X; body[NECK_B].qy = body[NECK_B].Y;
    follow(body, NECK_A + 1, NECK_B - 1, CONFIG.body.speed, CONFIG.body.damping, 2500, dt, CONFIG.body.stiff);
    for (let i = NECK_A + 1; i < NECK_B; i++) {  // it may lag behind, but never so far that it comes off the head
      const r = body[i], most = 32 * sin(PI * r.u) + 1, dx = r.qx - r.X, dy = r.qy - r.Y, d = hypot(dx, dy);
      if (d > most) { const k = 1 - most / d; r.qx -= dx * k; r.qy -= dy * k; r.vx *= 0.9; r.vy *= 0.9; }
    }

    // cord: both ends are tied to the glasses, the rest hangs down and swings
    const lx = X(glassesM, CORD_L.x, CORD_L.y), ly = Y(glassesM, CORD_L.x, CORD_L.y), rx = X(glassesM, CORD_R.x, CORD_R.y), ry = Y(glassesM, CORD_R.x, CORD_R.y);
    const size = 1 - 0.38 * s.fit, n = cord.length - 1, side = cos(atan2(ry - ly, rx - lx) - atan2(CORD_R.y - CORD_L.y, CORD_R.x - CORD_L.x));
    for (let i = 0; i <= n; i++) {
      const r = cord[i], u = r.u;
      r.X = lerp(lx, rx, u) + (r.x - lerp(CORD_L.x, CORD_R.x, u)) * size * side; r.Y = lerp(ly, ry, u) + (r.y - lerp(CORD_L.y, CORD_R.y, u)) * size;
      if (i < CORD_A || i > CORD_B) { r.qx = X(glassesM, r.x, r.y); r.qy = Y(glassesM, r.x, r.y); r.X = r.qx; r.Y = r.qy; r.vx = r.vy = 0; }
    }
    follow(cord, CORD_A, CORD_B, CONFIG.cord.speed, CONFIG.cord.damping, 3000, dt);
    for (let i = CORD_A; i <= CORD_B; i++) {
      const r = cord[i];
      const dx = r.qx - r.X, dy = r.qy - r.Y, d = hypot(dx, dy);           // don't stretch endlessly
      if (d > 75) { const k = 1 - 75 / d; r.qx -= dx * k; r.qy -= dy * k; r.vx *= 0.93; r.vy *= 0.93; }
    }
  }

  function settled() {
    if (pointer.grab || specs !== 'on' || s.tilt || abs(s.vSwing) > 0.12 || abs(s.vReach) > 8 || abs(s.vRoll) > 0.2 || abs(s.vSquash) > 0.1 || abs(s.vLean) > 0.1) return false;
    for (let i = 0; i < cord.length; i += 3) if (hypot(cord[i].vx, cord[i].vy) > 30) return false;
    return true;
  }

  function atRest() {                          // so close to the drawing that nobody sees the difference
    if (!settled() || abs(s.swing) > 0.0015 || abs(s.roll) > 0.002 || abs(s.reach) > 0.25 || abs(s.lean) > 0.0008 || hypot(s.lookX, s.lookY) > 0.02 || abs(s.squash) > 0.0008) return false;
    return !letters.some((l) => bouncing(l) || abs(l.k - 1) > 0.004 || abs(l.v) > 0.05) && ![[cord, CORD_A, CORD_B, 0.5], [body, NECK_A, NECK_B, 0.3]].some(([rows, a, b, d]) => {
      for (let i = a; i <= b; i++) if (hypot(rows[i].qx - rows[i].x, rows[i].qy - rows[i].y) > d || hypot(rows[i].vx, rows[i].vy) > 4) return true;
      return false;
    });
  }
  function backToDrawing() { Object.keys(s).forEach((k) => { s[k] = 0; }); setLetters(1); placeAtRest(); }

  /* ---- Logo intro ---------------------------------------------------------- */
  let introReady = false, introLoading = false, introT = 0, clips = null, tracks = null, hairs = [];
  let stuffedAt = 0;

  function loadIntro() {                       // only downloaded once somebody grabs the snake
    if (introLoading) return; introLoading = true;
    const script = new Promise((ok, fail) => { const e = document.createElement('script'); e.src = 'js/snake-intro.js?v=1'; e.onload = ok; e.onerror = fail; document.head.appendChild(e); });
    Promise.all([script, ...INTRO_LAYERS.map(loadLayer)]).then(() => { prepareIntro(window.SNAKE_INTRO); introReady = true; }).catch((e) => console.warn('snake: intro not available', e));
  }

  // Affines are interpolated as rotation, scale, shear and the position of `at`
  const split = (m, at) => { const r = atan2(m[3], m[0]), c = cos(r), n = sin(r); return [r, m[0] * c + m[3] * n, m[4] * c - m[1] * n, m[1] * c + m[4] * n, X(m, at[0], at[1]), Y(m, at[0], at[1])]; };
  const join = (p, at) => { const c = cos(p[0]), n = sin(p[0]), a = c * p[1], b = c * p[3] - n * p[2], d = n * p[1], e = n * p[3] + c * p[2]; return [a, b, p[4] - a * at[0] - b * at[1], d, e, p[5] - d * at[0] - e * at[1]]; };
  function track(list, first) {                // smooth curve through all key frames
    return (t) => {
      const f = clamp(t - first, 0, list.length - 1), i = min(list.length - 2, Math.floor(f)), k = f - i;
      const p1 = list[i], p2 = list[i + 1], p0 = list[max(0, i - 1)], p3 = list[min(list.length - 1, i + 2)];
      return p1.map((v, n) => { const a = (p2[n] - p0[n]) / 2, b = (p3[n] - v) / 2, d = p2[n] - v; return v + k * (a + k * (3 * d - 2 * a - b + k * (a + b - 2 * d))); });
    };
  }
  function affineTrack(list, first, at) {
    const p = list.map((m) => split(m, at));
    for (let i = 1; i < p.length; i++) p[i][0] -= TAU * Math.round((p[i][0] - p[i - 1][0]) / TAU);
    const f = track(p, first); return (t) => join(f(t), at);
  }
  function prepareIntro(d) {
    const chin = [100, 142];
    const landing = d.glasses.slice(10);       // frames 19-23: head, mouth and glasses move as one
    tracks = {
      stuffed: track(d.stuffed, 0), stuffedMouth: affineTrack(d.mouth.slice(0, 9), 0, chin),
      mouth: affineTrack([...d.mouth.slice(9), ...landing], 9, chin), glasses: affineTrack(d.glasses, 9, HEAD),
      rise: affineTrack(d.head.slice(0, 5), 9, HEAD), curl: affineTrack(d.head.slice(5), 14, HEAD),
      eyes: track(d.eyes, 9), box: track(d.box.map((v) => [v]), 9), squash: track([...d.boxSquash, [1, 1]], 19), cord: track(d.rope, 9),
    };
    // The two extra body drawings from the animation: neck strip + head, in pixels of the drawing
    const clip = (place, size, points, cut, extra) => {
      const rows = makeRows(points.map((p) => [X(place, p[0], p[1]), Y(place, p[0], p[1]), p[2] * ART, p[3] * ART]), 7);
      const e = rows[rows.length - 1], l = place, w = cut[1] - cut[0];           // last row is exactly the edge of the head
      e.x = X(l, cut[0] + w / 2, cut[2]); e.y = Y(l, cut[0] + w / 2, cut[2]);
      const side = X(l, cut[1], cut[2]) - e.x, sy = Y(l, cut[1], cut[2]) - e.y; e.ax = -side; e.ay = -sy; e.bx = side; e.by = sy;
      if (e.tx * 0 + e.ax * -e.ty + e.ay * e.tx < 0) { e.ax = side; e.ay = sy; e.bx = -side; e.by = -sy; }
      return { place, size, rows, neck: makeNeck(rows, 0, rows.length - 1, [EXIT[0], EXIT[1], 1, 0]), quads: [[0, 0, size[0], cut[2]], ...extra] };
    };
    clips = {
      rise: clip([0.7341, -0.005, 263.8, 0.005, 0.7341, -143.9], [362, 598], [[150, 476, 27, 27], [185, 460, 27, 27], [212, 440, 28, 28], [235, 412, 30, 30], [243, 388, 34, 34], [242, 368, 42, 42]], [198, 286, 368], []),
      curl: clip([0.7122, 0.0145, 204.3, -0.0145, 0.7122, -111.1], [349, 575], [[138, 456, 27, 27], [140, 430, 27, 27], [137, 408, 28, 28], [123, 390, 28, 28], [98, 371, 28, 28], [74, 347, 28, 28], [62, 318, 29, 29], [52, 288, 33, 33], [46, 262, 36, 36]], [10, 82, 262], [[82, 262, 349, 310]]),
    };
  }

  function getStuffed() {
    mode = 'stuffed'; stuffedAt = clock; s.held = 0;
  }
  function wriggleFree() {                     // pulled away again without letting go
    mode = 'play'; s.fit = 0.9; s.swing = OPENING; s.reach = 60 - reachAt(OPENING); s.roll = s.vRoll = s.vSwing = 0; s.vReach = 500; s.vSquash = 2;
    placeAtRest();
  }
  function placeAtRest() {                     // put everything that lags straight on its target
    poseBox(); poseHead(); glassesM = headM;
    stepRows(0);
    [body, cord].forEach((rows) => rows.forEach((r) => { r.qx = r.X; r.qy = r.Y; r.vx = r.vy = 0; }));
  }
  function startIntro() {
    if (mode !== 'stuffed') setLetters(0);
    mode = 'intro'; introT = CONFIG.intro.startFrame; pointer.grab = null; specs = 'on'; measureRoom();
    hairs = Array.from({ length: 34 }, () => {
      const a = -PI * (0.05 + 0.9 * Math.random()), v = 180 + 520 * Math.random();
      return { x: 350 + 60 * (Math.random() - 0.5), y: 190 + 50 * (Math.random() - 0.5), vx: cos(a) * v, vy: sin(a) * v, r: Math.random() * TAU, vr: 8 * (Math.random() - 0.5), s: 0.1 + 0.13 * Math.random(), floor: 312 + 28 * Math.random() };
    });
  }
  function endIntro() {                        // hand over to the physics in the final pose
    mode = 'play'; const last = window.SNAKE_INTRO.glasses.length + 8, g = tracks.glasses(last), p = split(g, HEAD);
    const dx = p[4] - ANCHOR[0], dy = p[5] - ANCHOR[1];
    backToDrawing();
    s.swing = atan2(dy, dx) - REST_A; s.swing -= TAU * Math.round(s.swing / TAU); s.reach = hypot(dx, dy) - reachAt(s.swing); s.roll = p[0] - s.swing;
    s.vSwing = 0.9; s.vSquash = -0.4;
    placeAtRest(); for (let i = CORD_A; i <= CORD_B; i++) cord[i].vy = -90 * sin(PI * cord[i].u);
  }

  const room = { zoom: 1, pan: 0 };
  function measureRoom() {                     // the snake flies far: zoom out just enough to keep it on screen
    const r = host.getBoundingClientRect(), k = r.width / LOGO.w || 1, above = r.top / k;
    room.zoom = clamp((above + GROUND - 8) / 622, 0.5, 1);
    const right = (document.documentElement.clientWidth - r.left) / k, left = -r.left / k;
    room.pan = min(0, max(right - 8 - (318 + 552 * room.zoom), left + 8 - (318 - 112 * room.zoom)));
  }

  /* ---- Drawing --------------------------------------------------------------- */
  const host = document.getElementById('snake');
  if (!host) return;
  const canvas = document.createElement('canvas');
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  let gl, program, textures = {}, drawn = false;
  const verts = new Float32Array(3000 * 5), index = new Uint16Array(9000), calls = [];
  let vn = 0, vi = 0, camera = IDENTITY;

  function vertex(x, y, u, v, alpha) {
    const o = vn * 5; verts[o] = X(camera, x, y); verts[o + 1] = Y(camera, x, y); verts[o + 2] = u; verts[o + 3] = v; verts[o + 4] = alpha; return vn++;
  }
  function grid(cols, rows, start) {           // triangles for a cols x rows block of vertices
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
      const a = start + r * cols + c; index[vi++] = a; index[vi++] = a + 1; index[vi++] = a + cols; index[vi++] = a + 1; index[vi++] = a + cols + 1; index[vi++] = a + cols;
    }
  }
  function layer(name, build) {
    const t = textures[name]; if (!t) return;
    const from = vi; build(t); const last = calls[calls.length - 1];
    if (last && last.tex === t.tex) last.count += vi - from; else calls.push({ tex: t.tex, from, count: vi - from });
  }
  // a whole image, placed as in the logo and then moved by m
  function image(name, m, alpha = 1) {
    layer(name, (t) => {
      const [x, y, k = ART] = LAYERS[name], w = t.w * k, h = t.h * k, start = vn;
      for (const [px, py] of [[0, 0], [1, 0], [0, 1], [1, 1]]) vertex(X(m, x + px * w, y + py * h), Y(m, x + px * w, y + py * h), px, py, alpha);
      grid(2, 2, start);
    });
  }
  // rows a..b of a strip. place(row) must have set r.X/Y (centre) and r.AX.. (edges)
  function strip(name, rows, a, b, uv, cols = 4, fadeIn = 0) {
    layer(name, () => {
      const start = vn;
      for (let i = a; i <= b; i++) {
        const r = rows[i];
        for (let c = 0; c < cols; c++) {
          const t = c / (cols - 1), ex = lerp(r.ax, r.bx, t), ey = lerp(r.ay, r.by, t);
          vertex(r.px + r.m0 * ex + r.m1 * ey, r.py + r.m2 * ex + r.m3 * ey, uv[0] * (r.x + ex) + uv[1] * (r.y + ey) + uv[2], uv[3] * (r.x + ex) + uv[4] * (r.y + ey) + uv[5], fadeIn ? min(1, (i - a) / fadeIn) : 1);
        }
      }
      grid(cols, b - a + 1, start);
    });
  }
  const uvOf = (name) => { const t = textures[name], [x, y] = LAYERS[name]; return [1 / (ART * t.w), 0, -x / (ART * t.w), 0, 1 / (ART * t.h), -y / (ART * t.h)]; };
  const rigid = (r, m) => { r.px = X(m, r.x, r.y); r.py = Y(m, r.x, r.y); r.m0 = m[0]; r.m1 = m[1]; r.m2 = m[3]; r.m3 = m[4]; };
  const loose = (r, x, y, a, k) => { r.px = x; r.py = y; r.m0 = r.m3 = cos(a) * k; r.m1 = -sin(a) * k; r.m2 = sin(a) * k; };
  function towards(r, m, t) { if (t <= 0) return; r.m0 = lerp(r.m0, m[0], t); r.m1 = lerp(r.m1, m[1], t); r.m2 = lerp(r.m2, m[3], t); r.m3 = lerp(r.m3, m[4], t); }

  function drawBase(tilt, letterSize = letterNow) {
    layer('shadow', (t) => {                   // fades and spreads where the box is off the floor
      const [x, y] = LAYERS.shadow, w = t.w * ART, h = t.h * ART, start = vn, n = 14, mid = GROUND;
      for (let i = 0; i <= n; i++) {
        const px = x + w * i / n, lift = max(0, tilt < 0 ? px - CORNER_L[0] : CORNER_R[0] - px) * sin(abs(tilt)), a = 1 / (1 + lift / 70), grow = 1 + lift / 260;
        vertex(px, mid + (y - mid) * grow, i / n, 0, a); vertex(px, mid + (y + h - mid) * grow, i / n, 1, a);
      }
      for (let i = 0; i < n; i++) { const o = start + i * 2; index.set([o, o + 2, o + 1, o + 1, o + 2, o + 3], vi); vi += 6; }
    });
    layer('lettering', (t) => {
      const [x, y] = LAYERS.lettering;
      LETTERS.forEach((l, i) => {
        const k = letterSize(i) * (1 + letters[i].pop); if (k <= 0) return;
        const a = cos(letters[i].turn) * k, b = sin(letters[i].turn) * k;
        const move = x - (l[4] || 0), cx = move + (l[0] + l[1]) / 2, cy = y + l[3], start = vn;
        for (const [px, py] of [[l[0], 0], [l[1], 0], [l[0], t.h], [l[1], t.h]]) vertex(cx + (move + px - cx) * a - (y + py - cy) * b, cy + (move + px - cx) * b + (y + py - cy) * a, px / t.w, py / t.h, 1);
        grid(2, 2, start);
      });
    });
  }
  function drawBox(m, throughRow) {            // box with the lower body woven through it
    image('box', m); image('body-tail', m); image('box-frame', m);
    strip('body-lower', body, 0, throughRow, uvOf('body-lower'));
    image('box-post', m);
  }
  function drawCord(rows) {
    const uv = uvOf('rope'), n = rows.length - 1;
    turnRows(rows, 0, n, 'qx', 'qy'); rows.forEach((r) => loose(r, r.qx, r.qy, r.a, 1));
    strip('rope', rows, 0, n, uv, 2);
  }
  function drawMain(box, head, mouth, glasses, eyes = head) {
    turnRows(body, NECK_A, NECK_B, 'qx', 'qy');
    for (let i = 0; i < body.length; i++) {
      const r = body[i];
      if (i <= NECK_A) rigid(r, box); else if (i >= NECK_B) rigid(r, head);
      else { loose(r, r.qx, r.qy, r.a, r.s); towards(r, box, smooth(NECK_A + 5, NECK_A, i)); towards(r, head, smooth(NECK_B - 9, NECK_B, i)); }
    }
    drawBox(box, SPLIT);
    strip('body-head', body, SPLIT, body.length - 1, uvOf('body-head'));
    image('eye-left', eyes); image('eye-right', eyes); image('mouth', mouth); image('glasses', glasses);
  }

  function drawPlay() {
    const face = (px) => [headM[0], headM[1], headM[2] + s.lookX * px, headM[3], headM[4], headM[5] + s.lookY * px];
    drawBase(s.tilt); drawMain(boxM, headM, face(8), glassesM, face(14)); drawCord(cord);
  }
  function drawStuffedPose(t, m) {             // the "head stuck in the box" drawing on a 6 x 6 grid
    const p = tracks.stuffed(t);
    layer('intro-stuffed', () => {
      const start = vn; for (let i = 0; i < 36; i++) vertex(X(m, p[i * 2], p[i * 2 + 1]), Y(m, p[i * 2], p[i * 2 + 1]), (i % 6) / 5, Math.floor(i / 6) / 5, 1);
      grid(6, 6, start);
    });
    image('mouth', mul(m, tracks.stuffedMouth(t)));
  }
  function drawStuffed() {
    const t = clock - stuffedAt, k = 1 + 0.16 * exp(-t * 7) * cos(t * 26), shake = 0.012 * sin(clock * 55);
    drawBase(0); drawStuffedPose(1.8 + 1.8 * sin(clock * 9), [2 - k, -shake, 318 * (k - 1) + shake * GROUND, 0, k, GROUND * (1 - k)]);
  }

  function drawClip(c, name, box, head) {
    const { rows, size, place } = c, inv = invert(place), uv = [inv[0] / size[0], inv[1] / size[0], inv[2] / size[0], inv[3] / size[1], inv[4] / size[1], inv[5] / size[1]], n = rows.length - 1;
    bendNeck(c.neck, box, head); turnRows(rows, 0, n, 'X', 'Y');
    for (let i = 0; i <= n; i++) { const r = rows[i]; loose(r, r.X, r.Y, r.a, r.s); towards(r, head, smooth(n - 5, n, i)); }
    rigid(rows[n], head);
    for (let i = 0; i <= IN_BOX + 1; i++) rigid(body[i], box);
    drawBox(box, IN_BOX + 1);
    strip(name, rows, 0, n, uv, 4, 1);
    const m = mul(head, place);
    layer(name, () => c.quads.forEach((q) => {
      const start = vn; for (const [x, y] of [[q[0], q[1]], [q[2], q[1]], [q[0], q[3]], [q[2], q[3]]]) vertex(X(m, x, y), Y(m, x, y), x / size[0], y / size[1], 1);
      grid(2, 2, start);
    }));
  }
  const letterCurve = track(LETTER_SIZE.map((v) => [v]), 0);
  function drawIntro(dt) {
    const t = introT, POP = 8.5, flight = t >= POP;
    const near = smooth(POP, POP + 0.7, t) * (1 - smooth(18, 19.6, t)), z = lerp(1, room.zoom, near);
    camera = [z, 0, 318 - 318 * z + room.pan * near, 0, z, GROUND - GROUND * z];
    const letter = (i) => max(letterNow(i), letterCurve(t - LETTERS[i][2] + 1)[0]);
    if (!flight) { drawBase(0, letter); drawStuffedPose(t, IDENTITY); return; }

    // first half frame: everything shoots out of the box
    const out = clamp((t - POP) / 0.5, 0, 1), k = lerp(0.4, 1, 1 - (1 - out) * (1 - out)), from = [365, 185];
    const burst = [k, 0, from[0] * (1 - k), 0, k, from[1] * (1 - k)];
    const landed = t >= 19, fall = clamp(t - 18, 0, 1);
    const tilt = landed ? 0 : t > 18 ? tracks.box(18)[0] * (1 - fall * fall) : tracks.box(t)[0] * out;
    const q = landed ? tracks.squash(min(t, 24)) : [1 + 0.24 * smooth(18.75, 19, t), 1 - 0.24 * smooth(18.75, 19, t)];
    const box = mul(pose(CORNER_R, CORNER_R[0], CORNER_R[1], tilt), [q[0], 0, 318 * (1 - q[0]), 0, q[1], GROUND * (1 - q[1])]);
    const mouth0 = tracks.mouth(t), mouth = mul(burst, mouth0), glasses = mul(burst, tracks.glasses(t));
    drawBase(tilt, letter);
    // the cut from one drawing to the next happens halfway two key frames; the mouth carries the head across
    const carry = (clipTrack, frame) => mul(mouth0, mul(invert(tracks.mouth(frame)), clipTrack(frame)));
    const cordNow = t < 19 ? tracks.cord(min(t, 18)) : null, land = smooth(18, 19, t);
    if (t < 18.5) {
      const rise = t < 13.5, head = rise ? (t < 13 ? tracks.rise(t) : carry(tracks.rise, 13)) : t < 14 ? carry(tracks.curl, 14) : t > 18 ? carry(tracks.curl, 18) : tracks.curl(t);
      drawClip(rise ? clips.rise : clips.curl, rise ? 'intro-rise' : 'intro-curl', box, mul(burst, head));
      const e = t < 18 ? tracks.eyes(t) : null, em = t < 18 ? burst : mul(mouth0, invert(tracks.mouth(18))), ee = e || tracks.eyes(18);
      [['eye-left', 0], ['eye-right', 2]].forEach(([n, i]) => { const l = LAYERS[n], x = X(em, ee[i], ee[i + 1]), y = Y(em, ee[i], ee[i + 1]); image(n, [k, 0, x - (l[0] + 7.8) * k, 0, k, y - (l[1] + 6.8) * k]); });
      image('mouth', mouth); image('glasses', glasses);
    } else {
      bendNeck(neck, box, mouth); body.forEach((r) => { r.qx = r.X; r.qy = r.Y; });
      drawMain(box, mouth, mouth, glasses);
    }
    cord.forEach((r) => {
      let x = X(glasses, r.x, r.y), y = Y(glasses, r.x, r.y);
      if (cordNow) { const f = r.u * (CORD_ROWS - 1), i = min(CORD_ROWS - 2, Math.floor(f)), v = f - i, cx = lerp(cordNow[i * 2], cordNow[i * 2 + 2], v), cy = lerp(cordNow[i * 2 + 1], cordNow[i * 2 + 3], v); x = lerp(X(burst, cx, cy), x, land); y = lerp(Y(burst, cx, cy), y, land); }
      r.qx = x; r.qy = y;
    });
    drawCord(cord);

    layer('hair', (h) => hairs.forEach((p) => {
      p.vy += 1100 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.y > p.floor) { p.y = p.floor; p.vy *= -0.25; p.vx *= 0.6; p.vr *= 0.5; }
      const w = h.w * p.s, v = h.h * p.s, c = cos(p.r), n = sin(p.r), start = vn, a = 1 - smooth(19, 23, t);
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) vertex(p.x + c * x * w - n * y * v, p.y + n * x * w + c * y * v, (x + 1) / 2, (y + 1) / 2, a);
      grid(2, 2, start);
    }));
  }
  function drawRing() {                        // shockwave, behind the snake
    const t = introT - 8.6, on = mode === 'intro' && t > 0 && t < 3.6;
    ring.style.display = on ? 'block' : 'none'; if (!on) return;
    const k = host.clientWidth / LOGO.w, r = (60 + 300 * t) * camera[0] * k;
    ring.style.opacity = 0.75 * (1 - smooth(1.4, 3.6, t)) * smooth(0, 0.3, t);
    ring.style.transform = `translate(${X(camera, 330, 220) * k}px,${Y(camera, 330, 220) * k}px) scale(${r / 100}) rotate(${t * 7}deg)`;
  }

  function render(dt) {
    updateView(); vn = vi = 0; calls.length = 0; camera = IDENTITY;
    if (mode === 'intro') drawIntro(dt); else if (mode === 'stuffed') drawStuffed(); else drawPlay();
    drawRing();
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, vn * 5), gl.DYNAMIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index.subarray(0, vi), gl.DYNAMIC_DRAW);
    for (const c of calls) { gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.drawElements(gl.TRIANGLES, c.count, gl.UNSIGNED_SHORT, c.from * 2); }
    if (!drawn) { drawn = true; host.classList.add('is-live'); }
  }

  /* ---- Frame loop: slow when idle, fully stopped when off screen -------------- */
  let last = 0, next = 0, rest = 0, scheduled = 0, timer = 0, visible = true, running = false;
  const STEP = 1 / 120;

  function frame(now) {
    scheduled = 0; if (!running) return;
    if (now < next - 2) return schedule(now);
    const dt = min(0.1, max(0, (now - last) / 1000)); last = now;
    if (mode === 'intro') {
      introT += dt * window.SNAKE_INTRO.fps * CONFIG.intro.speed; clock += dt; for (let t = 0; t < dt; t += STEP) stepLetters(0, STEP);
      if (introT >= 23) endIntro();
    } else if (mode === 'stuffed') {
      clock += dt; for (let t = 0; t < dt; t += STEP) stepLetters(0, STEP);
      if (aim().inside < 0.45) wriggleFree();
    } else {
      for (rest += dt; rest >= STEP && mode === 'play'; rest -= STEP) step(STEP);
    }
    const still = mode === 'play' && isStill() && atRest();
    if (still) { backToDrawing(); stopBounce(); }
    render(dt);
    if (!visible && mode === 'play' && specs === 'on') return sleep();      // scrolled away: stop, but only once the glasses are back on
    if (still) { running = false; return; }                                // exactly the logo again: stop completely
    const calm = mode === 'play' && !isStill() && settled();
    const wait = 1000 / clamp(calm ? CONFIG.idleFps : CONFIG.fps, 1, 240);
    next = max(next + wait, now - 1); if (next > now + wait) next = now + wait;
    schedule(now);
  }
  function schedule(now) {
    const wait = next - now;
    if (wait > 24) timer = setTimeout(() => { timer = 0; scheduled = requestAnimationFrame(frame); }, wait - 14);  // sleep instead of polling
    else scheduled = requestAnimationFrame(frame);
  }
  function wake() {
    if (!gl || !visible) return;
    if (running && !timer) return;
    clearTimeout(timer); timer = 0; next = 0;
    if (!running) { running = true; last = performance.now(); }
    if (!scheduled) scheduled = requestAnimationFrame(frame);
  }
  function sleep() { running = false; clearTimeout(timer); cancelAnimationFrame(scheduled); timer = scheduled = 0; }

  /* ---- Mouse and touch --------------------------------------------------------- */
  function locate(e) {
    pointer.cx = e.clientX; pointer.cy = e.clientY;
    const r = host.getBoundingClientRect(), k = LOGO.w / r.width; pointer.x = (e.clientX - r.left) * k; pointer.y = (e.clientY - r.top) * k;
  }
  const FRAME = [[[109, 113], [84, 95], [78, 60], [62, 27], [88, 6], [124, 28]], [[109, 113], [207, 133]], [[207, 133], [262, 96], [288, 56], [310, 42], [331, 60], [308, 82]]];
  function nearLine(x, y, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return hypot(x - a[0] - dx * t, y - a[1] - dy * t);
  }
  function hit() {
    if (mode !== 'play') return null;
    const { x, y } = pointer, h = invert(headM), hx = X(h, x, y) - HEAD[0], hy = Y(h, x, y) - HEAD[1];
    if (specs === 'on') {
      const g = invert(glassesM), gx = X(g, x, y), gy = Y(g, x, y);
      if (FRAME.some((l) => l.some((p, i) => i && nearLine(gx, gy, l[i - 1], p) < 11)) || hypot(gx - 109, gy - 113) < 27 || hypot(gx - 207, gy - 133) < 25) return { part: 'glasses', x: hx, y: hy, gx, gy };
    }
    if ((hx * hx) / (132 * 132) + (hy * hy) / (94 * 94) < 1) return { part: 'head', x: hx, y: hy };
    const b = invert(boxM), bx = X(b, x, y), by = Y(b, x, y);
    if (bx > 247 && bx < 391 && by > 156 && by < 307) return { part: 'box', x: bx, y: by };
    return null;
  }
  let touched = false;                         // the letters only react after the snake has been grabbed once
  const letterAt = (x, y) => (y < LAYERS.lettering[1] + 3 || y > LAYERS.lettering[1] + 62 ? -1 : LETTERS.findIndex((l) => { const u = x - LAYERS.lettering[0] + (l[4] || 0); return u >= l[0] && u < l[1]; }));
  const mouse = { x: 0, y: 0, time: 0 };
  function strum(e) {
    if (!touched) return;
    const r = host.getBoundingClientRect(), k = LOGO.w / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    const free = mode === 'play' && !pointer.grab && visible, here = free ? letterAt(x, y) : -1;
    if (free && e.timeStamp - mouse.time < 100) {                                          // a fast mouse jumps over letters: pluck those too
      const n = min(100, Math.ceil(hypot(x - mouse.x, y - mouse.y) / 6));
      for (let i = 1; i < n; i++) { const l = letterAt(lerp(mouse.x, x, i / n), lerp(mouse.y, y, i / n)); if (l >= 0) pluck(letters[l]); }
    }
    mouse.x = x; mouse.y = y; mouse.time = e.timeStamp;
    letters.forEach((l, i) => { l.over = i === here; }); if (here >= 0) pluck(letters[here]);
  }
  const noStrum = () => letters.forEach((l) => { l.over = false; });
  function grab(h) {
    if (!touched) { touched = true; if (CONFIG.letterHover.hint) letters.forEach((l, i) => pluck(l, CONFIG.letterHover.hint, 0.001 + i * CONFIG.letterHover.hintDelay)); }
    noStrum();
    pointer.grab = h.part; pointer.ox = h.x; pointer.oy = h.y; pointer.gx = h.gx; pointer.gy = h.gy;
    host.classList.add('is-grabbed'); loadIntro(); wake();
  }
  function release() {
    if (!pointer.grab) return;
    if (specs === 'loose') { specs = 'snatch'; specsT = 0; specsFrom = [X(glassesM, BROW[0], BROW[1]), Y(glassesM, BROW[0], BROW[1]), s.gr]; }
    pointer.grab = null; host.classList.remove('is-grabbed');
    if (mode === 'stuffed') startIntro();
    wake();
  }
  function listen() {
    host.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      locate(e); const h = hit(); if (h) { e.preventDefault(); grab(h); }
    });
    window.addEventListener('pointermove', (e) => { if (pointer.grab && e.pointerType !== 'touch') { locate(e); if (e.buttons === 0) release(); } });
    window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') release(); });
    window.addEventListener('blur', () => { release(); noStrum(); });
    window.addEventListener('pointermove', strum, { passive: true }); window.addEventListener('pointerdown', strum, { passive: true });
    document.documentElement.addEventListener('pointerleave', noStrum);
    ['pointerup', 'pointercancel'].forEach((n) => window.addEventListener(n, (e) => { if (e.pointerType === 'touch') noStrum(); }));
    window.addEventListener('scroll', () => { if (pointer.grab) locate({ clientX: pointer.cx, clientY: pointer.cy }); }, { passive: true });  // stay at the mouse
    host.addEventListener('pointermove', (e) => { if (!pointer.grab && e.pointerType === 'mouse') { locate(e); host.classList.toggle('is-grabbable', !!hit()); } });
    host.addEventListener('dragstart', (e) => e.preventDefault());

    // Touch: a quick vertical swipe scrolls the page as usual. Holding or dragging sideways grabs.
    let touch = null;
    host.addEventListener('touchstart', (e) => {
      if (pointer.grab) return;
      clearTimeout(touch && touch.timer); touch = null; if (e.touches.length !== 1) return;
      const t = e.touches[0]; locate(t); const h = hit(); if (!h) return;
      touch = { id: t.identifier, x: t.clientX, y: t.clientY, h, timer: setTimeout(() => grab(h), CONFIG.touchHoldMs) };
    }, { passive: true });
    host.addEventListener('touchmove', (e) => {
      if (!touch) return;
      const t = Array.from(e.changedTouches).find((c) => c.identifier === touch.id); if (!t) return;
      if (touch.held && !pointer.grab) return;  // was released because the logo scrolled away
      if (!pointer.grab) {
        if (abs(t.clientX - touch.x) > abs(t.clientY - touch.y)) { clearTimeout(touch.timer); grab(touch.h); } else { clearTimeout(touch.timer); touch = null; return; }
      }
      touch.held = true;
      if (e.cancelable) e.preventDefault();
      locate(t);
    }, { passive: false });
    const end = (e) => { if (touch && Array.from(e.changedTouches).some((c) => c.identifier === touch.id)) { clearTimeout(touch.timer); touch = null; release(); } };
    host.addEventListener('touchend', end); host.addEventListener('touchcancel', end);
    host.addEventListener('contextmenu', (e) => { if (pointer.grab) e.preventDefault(); });
  }

  /* ---- Setup ---------------------------------------------------------------------- */
  const images = {};
  // Opened by double-clicking index.html? Then WebGL may not read image files, so use the copy in snake-art.js.
  const fromDisk = location.protocol !== 'file:' ? Promise.resolve({}) : new Promise((ok) => {
    const e = document.createElement('script'); e.src = 'js/snake-art.js'; e.onload = () => ok(window.SNAKE_ART); e.onerror = () => ok({}); document.head.appendChild(e);
  });
  async function loadLayer(name) {
    const art = await fromDisk;
    return new Promise((ok, fail) => {
      const i = new Image(); i.onload = () => { try { images[name] = i; upload(name); ok(); } catch (e) { fail(e); } }; i.onerror = () => fail(new Error('missing ' + name)); i.src = art[name] || PATH + name + '.webp';
    });
  }
  function upload(name) {
    const i = images[name], tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    textures[name] = { tex, w: i.naturalWidth, h: i.naturalHeight };
  }
  function setupGL() {
    const shader = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p,t;attribute float a;uniform vec4 v;varying vec2 u;varying float o;void main(){u=t;o=a;gl_Position=vec4((p.x-v.x)*v.z*2.-1.,1.-(p.y-v.y)*v.w*2.,0,1);}'));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D s;varying vec2 u;varying float o;void main(){vec2 i=step(vec2(0.),u)*step(u,vec2(1.));gl_FragColor=texture2D(s,u)*o*i.x*i.y;}'));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('shader');
    gl.useProgram(program); viewLoc = gl.getUniformLocation(program, 'v');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    [['p', 2, 0], ['t', 2, 8], ['a', 1, 16]].forEach(([n, size, at]) => { const l = gl.getAttribLocation(program, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 20, at); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  }
  let viewLoc = null, wide = false;
  function updateView() {                      // small canvas around the logo, or one that covers the window
    const full = mode === 'intro' || specs !== 'on', px = min(window.devicePixelRatio || 1, CONFIG.maxPixelRatio);
    const k = host.clientWidth / LOGO.w; if (!k) return;
    if (full) {
      const r = host.getBoundingClientRect(), w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
      VIEW.x = -r.left / k; VIEW.y = -r.top / k; VIEW.w = w / k; VIEW.h = h / k;
    } else if (wide) Object.assign(VIEW, SMALL);
    if (full !== wide) {
      wide = full; canvas.classList.toggle('is-wide', full);
      canvas.style.display = 'none'; void canvas.offsetWidth; canvas.style.display = '';   // Chrome otherwise keeps sizing it to the window: giant snake
    }
    const w = Math.round(VIEW.w * k * px), h = Math.round(VIEW.h * k * px);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform4f(viewLoc, VIEW.x, VIEW.y, 1 / VIEW.w, 1 / VIEW.h);
  }
  function makeRing() {
    ring.setAttribute('viewBox', '-130 -130 260 260'); ring.setAttribute('class', 'snake-ring');
    const line = (r, n) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, q = r + n * (sin(a * 3 + r) + 0.8 * sin(a * 7 + 2 * r) + 0.5 * sin(a * 11)); return (cos(a) * q).toFixed(1) + ' ' + (sin(a) * q).toFixed(1); }).join('L');
    ring.innerHTML = `<path fill="#ffeccb" fill-rule="evenodd" d="M${line(106, 5)}ZM${line(88, 4)}Z"/>`;
  }

  try {
    gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) throw new Error("no WebGL");
    setupGL();
  } catch (e) { console.warn('snake: no WebGL in this browser, showing the static logo', e); return; }

  canvas.setAttribute('aria-hidden', 'true'); canvas.className = 'snake-canvas';
  const percent = { '--x': SMALL.x / LOGO.w, '--y': SMALL.y / LOGO.h, '--w': SMALL.w / LOGO.w, '--h': SMALL.h / LOGO.h };
  Object.keys(percent).forEach((k) => canvas.style.setProperty(k, percent[k] * 100 + '%'));
  makeRing();

  Promise.all(Object.keys(LAYERS).map(loadLayer)).then(() => {
    host.append(ring, canvas); listen(); wake();
    new ResizeObserver(() => { if (drawn) render(0); }).observe(host);
    new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) wake(); else release(); }, { rootMargin: '150px' }).observe(host);
    reduced.addEventListener('change', wake);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); sleep(); host.classList.remove('is-live'); drawn = false; });
    canvas.addEventListener('webglcontextrestored', () => { textures = {}; setupGL(); gl.viewport(0, 0, canvas.width, canvas.height); Object.keys(images).forEach(upload); wake(); });
  }).catch((e) => console.warn('snake: showing the static logo instead.', e));

  // For the browser console: snake.config.fps = 12, snake.intro()
  window.snake = {
    config: CONFIG,
    intro() { loadIntro(); (function go() { if (introReady) { startIntro(); wake(); } else setTimeout(go, 50); })(); },
    debug: { state: s, body, cord, pointer, get mode() { return mode; }, get specs() { return specs; }, get ready() { return introReady; }, grab, release, hit,
      letters, aim, reset() { mode = 'play'; specs = 'on'; pointer.grab = null; backToDrawing(); stopBounce(); }, run(seconds) { sleep(); for (let t = 0; t < seconds; t += STEP) if (mode === 'play') step(STEP); render(0); }, get time() { return introT; }, render(t) { sleep(); if (t !== undefined) { mode = 'intro'; measureRoom(); introT = t; setLetters(0); } render(0); } },
  };
})();
