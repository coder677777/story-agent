// Dances keyed frame by frame from the reference TikToks (Roblox emote recordings).
// Each key: t (seconds into the loop), R and L arm = { u: upper-arm direction, f: forearm direction } as [out, up, forward]
// in the character's own frame ("out" = away from the body's middle on that arm's side), plus body:
//   y bob (units), lean (+ = to the character's right), twist (+ = turns to its left), tilt (head, + = to its right), nod (+ = down),
//   turn (head yaw, + = to its left), rl / ll = [pitch (- = forward), out] for the right / left leg, face.
// Between keys the directions follow a smooth Catmull-Rom curve, so moves flow like the real emote instead of snapping.
import * as THREE from "three";

const A = (u, f) => ({ u, f });
const OPEN_ = (a) => ({ ...a, open: true });
// arm poses measured off the reference frames (hand targets solved for this avatar's proportions)
const DOWN = A([0.08, -1, 0.04], [0.02, -1, 0.22]);
const LOOSE = A([0.15, -1, 0.05], [0.12, -1, 0.15]);
const LIFT = A([0.06, -1, 0.15], [-0.15, -0.6, 0.78]);          // fists starting to come up
const BELLY = A([0, -1, 0.15], [-0.61, -0.06, 0.79]);           // fists forward at the belly
const CHEST = A([0.05, -0.9, 0.45], [-0.65, 0.17, 0.75]);       // fists in front of the chest
const CHEST_HI = A([0, -0.85, 0.5], [-0.6, 0.52, 0.58]);        // fists up just under the chin
const CHIN = A([-0.3, -0.75, 0.6], [-0.66, 0.66, 0.3]);         // hand at the chin
const MOUTH = OPEN_(A([-0.35, -0.6, 0.72], [-0.68, 0.67, 0.29]));      // hand over the mouth
const ACROSS = A([-0.2, -0.6, 0.77], [-0.95, 0.15, 0.25]);      // forearm across the chest
const BELLY_X = A([-0.1, -0.9, 0.42], [-0.85, -0.25, 0.45]);    // hand drifting across the belly
const POINT_DOWN = A([0.15, -0.75, 0.65], [0.05, -0.55, 0.83]);   // arm reaching forward-down
const WAVE = OPEN_(A([0.9, -0.1, 0.4], [-0.15, 0.98, -0.05]));         // open hand up beside the head
const SALUTE = OPEN_(A([0.75, 0.35, 0.55], [-0.85, 0.3, 0.2]));        // hand on the forehead
const SHOULDER_UP = OPEN_(A([0.95, -0.2, 0.25], [0.45, 0.85, 0.25]));   // elbow out, forearm up
const TO_SHOULDER = A([-0.3, -0.6, 0.74], [-0.89, 0.37, 0.3]);  // hand to the other shoulder
const FOLD = A([0.3, -0.55, 0.78], [-0.95, 0.12, 0.29]);        // forearms level, fists meet in the middle
const OUT = A([0.95, -0.1, 0.3], [0.9, -0.05, 0.42]);           // arm straight out to the side

export const MOCAP = {
  // "lil jig" — street, teal jacket (refs: @gd_player_aa, @soobinluvrgrl). Loop 2.30 s.
  jig: {
    period: 2.333, bpm: 103,
    keys: [
      { t: 0.00, R: DOWN, L: DOWN, y: 0, tilt: -0.06, rl: [0.22, 0], face: "smile" },
      { t: 0.08, R: DOWN, L: DOWN, y: 0.0, rl: [0.1, 0] },
      { t: 0.11, R: LIFT, L: LIFT, y: -0.005, rl: [0, 0] },
      { t: 0.16, R: BELLY, L: BELLY, y: 0.0 },
      { t: 0.21, R: CHEST, L: CHEST, y: 0.012 },
      { t: 0.27, R: CHEST_HI, L: CHEST_HI, y: 0.028, nod: -0.06, face: "grin" },
      { t: 0.33, R: CHEST_HI, L: CHEST_HI, y: 0.022, nod: -0.05 },
      { t: 0.40, R: CHEST_HI, L: CHEST, y: 0.0, twist: -0.04 },
      { t: 0.47, R: CHEST, L: CHEST_HI, y: -0.008, twist: -0.06, face: "smile" },
      { t: 0.53, R: CHEST, L: CHEST, y: -0.015, twist: -0.1, lean: 0.03 },
      { t: 0.60, R: CHIN, L: POINT_DOWN, y: -0.035, lean: 0.06, twist: -0.2, tilt: 0.12 },
      { t: 0.67, R: CHIN, L: POINT_DOWN, y: -0.035, lean: 0.07, twist: -0.22, tilt: 0.14 },
      { t: 0.73, R: CHIN, L: A([0.25, -0.75, 0.6], [0.05, -0.15, 0.98]), y: -0.025, lean: 0.05, twist: -0.15, tilt: 0.1 },
      { t: 0.80, R: CHIN, L: CHEST_HI, y: -0.01, twist: -0.05, tilt: 0.05 },
      { t: 0.87, R: MOUTH, L: CHEST, y: -0.01, nod: 0.1, tilt: 0.03 },
      { t: 0.93, R: ACROSS, L: DOWN, y: 0.0, nod: 0.02 },
      { t: 1.00, R: BELLY_X, L: DOWN, y: 0.0 },
      { t: 1.04, R: LOOSE, L: A([0.45, -0.85, 0.3], [0.6, -0.3, 0.75]), y: 0.0 },
      { t: 1.09, R: DOWN, L: A([0.85, -0.3, 0.42], [0.45, 0.8, 0.4]), y: 0.01, lean: 0.03, rl: [-0.15, 0] },
      { t: 1.20, R: DOWN, L: WAVE, y: 0.01, lean: 0.05, rl: [-0.3, 0.04] },
      { t: 1.27, R: DOWN, L: SALUTE, y: 0.0, lean: 0.05, tilt: -0.08, rl: [-0.1, 0], face: "oh" },
      { t: 1.33, R: DOWN, L: WAVE, y: -0.005, lean: 0.05, face: "oh" },
      { t: 1.40, R: DOWN, L: SHOULDER_UP, y: -0.01, lean: 0.05, face: "oh" },
      { t: 1.47, R: DOWN, L: SALUTE, y: -0.01, lean: 0.05, tilt: -0.08, face: "smile" },
      { t: 1.53, R: DOWN, L: A([0.8, -0.45, 0.4], [0.35, 0.7, 0.6]), y: -0.005, lean: 0.03 },
      { t: 1.60, R: DOWN, L: A([0.1, -1, 0.2], [-0.45, 0.25, 0.86]), y: 0.0 },
      { t: 1.67, R: DOWN, L: DOWN, y: 0.0 },
      { t: 1.80, R: LIFT, L: DOWN, y: -0.005 },
      { t: 1.87, R: BELLY_X, L: DOWN, y: -0.01, rl: [-0.15, 0] },
      { t: 1.93, R: TO_SHOULDER, L: A([0.4, -0.85, 0.35], [0.55, -0.4, 0.73]), y: -0.015, twist: 0.06, rl: [0, 0], face: "grin" },
      { t: 2.00, R: TO_SHOULDER, L: OUT, y: -0.02, twist: 0.08 },
      { t: 2.07, R: FOLD, L: FOLD, y: -0.03, nod: 0.04 },
      { t: 2.13, R: LOOSE, L: LOOSE, y: -0.025, face: "smile" },
      { t: 2.20, R: DOWN, L: DOWN, y: -0.01, tilt: 0.05 },
      { t: 2.26, R: DOWN, L: DOWN, y: -0.005, tilt: -0.04 },
    ],
  },
};

// "sick lil jig" on the red/yellow stage (ref: @elgoonmaster174). Loop 4.4 s:
// 0-2.27 s flail: arms loose and wide, one open hand thrown up in front every ~0.53 s (alternating sides), feet kicking each 0.27 s with a hop;
// 2.33-4.33 s: fists rolling round each other in front of the chest, head down, eyes shut, swaying.
const OPEN = (a) => ({ ...a, open: true });
const WIDE = OPEN(A([0.55, -0.83, 0.1], [0.45, -0.55, 0.7]));
const WIDE_MID = OPEN(A([0.65, -0.7, 0.25], [0.6, -0.3, 0.75]));
const HAND_UP = OPEN(A([0.6, -0.2, 0.77], [0.55, 0.6, 0.58]));     // open hand thrown up in front, beside the head
const HAND_FRONT = OPEN(A([0.2, -0.6, 0.77], [-0.45, 0.65, 0.6]));   // open hand in front of the chest/face
const ARM_OUT = OPEN(A([0.95, -0.25, 0.2], [0.9, -0.05, 0.4]));
function stageKeys() {
  const keys = [], P = 0.267;
  // which hand goes up on each half-cycle (0 = right, 1 = left), measured from the reference
  const raises = [[0.27, 0], [0.53, 1], [0.83, 0], [1.1, 1], [1.43, 0], [1.73, 1], [2.03, 0]];
  for (let i = 0; i <= 8; i++) {
    const t = +(i * P).toFixed(3); if (t > 2.2) break;
    const kickR = i % 2 === 0;
    keys.push({ t, R: WIDE, L: WIDE, y: 0.03, lean: kickR ? -0.08 : 0.08, twist: kickR ? 0.1 : -0.1, tilt: kickR ? 0.12 : -0.12,
      rl: kickR ? [-0.95, 0.08, 1.15] : [0.05, 0, 0.12], ll: kickR ? [0.05, 0, 0.12] : [-0.95, 0.08, 1.15], face: "laugh" });
    keys.push({ t: +(t + P / 2).toFixed(3), R: WIDE_MID, L: WIDE_MID, y: -0.02, lean: 0, twist: 0, rl: [-0.15, 0, 0.25], ll: [-0.15, 0, 0.25] });
  }
  for (const [t0, side] of raises) {   // overlay the hand throws: up -> in front -> back down
    for (const [dt, pose] of [[0, HAND_UP], [0.07, HAND_UP], [0.14, HAND_FRONT]]) {
      const t = +(t0 + dt).toFixed(3); let k = keys.find((x) => Math.abs(x.t - t) < 0.02);
      if (!k) { k = { t }; keys.push(k); }
      k[side ? "L" : "R"] = pose; if (!k[side ? "R" : "L"]) k[side ? "R" : "L"] = side ? WIDE : WIDE;
    }
  }
  keys.push({ t: 2.27, R: HAND_FRONT, L: ARM_OUT, y: 0, face: "grin" });
  // rolling fists: forearms level in front of the chest, circling each other ~2.4 times a second, swaying side to side
  for (let t = 2.36; t < 4.3; t += 0.05) {
    const ph = (t - 2.36) * 2.4 * Math.PI * 2, sw = Math.sin((t - 2.36) * Math.PI * 1.25);
    keys.push({ t: +t.toFixed(3), R: A([0.35, -0.75, 0.55], [-0.9, 0.38 * Math.sin(ph), 0.3 + 0.25 * Math.cos(ph)]),
      L: A([0.35, -0.75, 0.55], [-0.9, -0.38 * Math.sin(ph), 0.3 - 0.25 * Math.cos(ph)]),
      y: -0.03 + 0.02 * Math.abs(Math.sin(ph / 2)), twist: 0.22 * sw, lean: -0.05 * sw, nod: 0.28, tilt: 0.08 * sw, rl: [0, 0], ll: [0, 0], face: "eyes_closed" });
  }
  keys.push({ t: 4.33, R: WIDE_MID, L: ARM_OUT, y: 0.02, nod: 0, face: "laugh", rl: [0.1, 0, 0.9] });
  keys.sort((a, b) => a.t - b.t);
  return keys;
}
MOCAP.stage = { period: 4.4, bpm: 112, keys: stageKeys() };

// arm swipe in the white room (refs: @dolliqutie_2014, the "chicken out of the freezer" meme). Loop 0.75 s:
// wide stance, knees soft; the arms take turns sweeping up across the face to above the other shoulder (~every 0.375 s), the other fist waits at the belly.
function swipeKeys() {
  const REST = A([0.15, -0.95, 0.25], [-0.35, -0.3, 0.88]), MID = A([-0.25, -0.45, 0.86], [-0.85, 0.35, 0.4]), TOP = A([-0.35, 0.25, 0.9], [-0.9, 0.35, 0.25]);
  const keys = [];
  for (const [t0, side] of [[0, "R"], [0.4, "L"]]) {
    const other = side === "R" ? "L" : "R", s = side === "R" ? 1 : -1;
    const stance = { rl: [0.05, 0.32, 0.2], ll: [0.05, 0.32, 0.2] };
    keys.push({ t: t0, [side]: REST, [other]: REST, y: -0.05, lean: 0, twist: 0, ...stance, face: "grin" });
    keys.push({ t: t0 + 0.16, [side]: MID, [other]: REST, y: -0.03, lean: -0.06 * s, twist: 0.2 * s, turn: -0.1 * s, ...stance });
    keys.push({ t: t0 + 0.27, [side]: TOP, [other]: REST, y: -0.02, lean: -0.09 * s, twist: 0.34 * s, turn: -0.15 * s, nod: 0.08, ...stance });
    keys.push({ t: t0 + 0.35, [side]: MID, [other]: REST, y: -0.045, lean: -0.04 * s, twist: 0.12 * s, ...stance });
  }
  return keys;
}
MOCAP.swipe = { period: 0.8, bpm: 150, keys: swipeKeys() };

// ----- solver: upper-arm + forearm directions -> shoulder quaternion and elbow bend (elbow bends toward local +z)
const vU = new THREE.Vector3(), vF = new THREE.Vector3(), vP = new THREE.Vector3(), vX = new THREE.Vector3(), vY = new THREE.Vector3(), M = new THREE.Matrix4();
export function solveArm(arm, side, u, f) {
  vU.set(side * u[0], u[1], u[2]).normalize(); vF.set(side * f[0], f[1], f[2]).normalize();
  vP.copy(vF).addScaledVector(vU, -vF.dot(vU));
  if (vP.lengthSq() < 1e-4) vP.set(0, 0, 1).addScaledVector(vU, -vU.z);
  vP.normalize();
  vY.copy(vU).negate(); vX.crossVectors(vY, vP).normalize();
  M.makeBasis(vX, vY, vP); arm.g.quaternion.setFromRotationMatrix(M);
  const th = Math.acos(Math.max(-1, Math.min(1, vU.dot(vF))));
  if (arm.elbow) arm.elbow.rotation.set(-th, 0, 0);
  else { vU.add(vF).normalize(); vY.copy(vU).negate(); vX.crossVectors(vY, vP).normalize(); vP.crossVectors(vX, vY); M.makeBasis(vX, vY, vP); arm.g.quaternion.setFromRotationMatrix(M); }
}

// cubic Hermite between p1 and p2 with tangents scaled to the real key spacing (no overshoot when keys are unevenly spaced)
const cr = (p0, p1, p2, p3, s, d0 = 1, d1 = 1, d2 = 1) => {
  const m1 = ((p2 - p0) / (d0 + d1)) * d1 * 0.85, m2 = ((p3 - p1) / (d1 + d2)) * d1 * 0.85;
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p1 + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2 + (s3 - s2) * m2;
};
const num = (k, n) => (k[n] == null ? 0 : k[n]);
// value of field `get` at time t along the looping key list (Catmull-Rom through neighbouring keys)
function sample(keys, period, t, get) {
  const N = keys.length; let i = N - 1;
  for (let k = 0; k < N; k++) if (keys[k].t > t) { i = k - 1; break; }
  if (i < 0) i = N - 1;
  const k1 = keys[i], k2 = keys[(i + 1) % N], k0 = keys[(i - 1 + N) % N], k3 = keys[(i + 2) % N];
  const t1 = k1.t, t2 = k2.t > t1 ? k2.t : k2.t + period;
  let tt = t < t1 ? t + period : t;
  const s = Math.max(0, Math.min(1, (tt - t1) / Math.max(1e-6, t2 - t1)));
  const a = get(k0), b = get(k1), c = get(k2), d = get(k3);
  const gap = (x, y) => { let g = y.t - x.t; if (g <= 0) g += period; return Math.max(0.01, g); };
  const d0 = gap(k0, k1), d1 = gap(k1, k2), d2 = gap(k2, k3);
  if (Array.isArray(b)) return b.map((_, j) => cr(a[j], b[j], c[j], d[j], s, d0, d1, d2));
  return cr(a, b, c, d, s, d0, d1, d2);
}
// carry the last stated value forward (keys may leave fields out)
function fill(keys) {
  if (keys._filled) return keys;
  const last = { R: DOWN, L: DOWN, y: 0, lean: 0, twist: 0, tilt: 0, nod: 0, turn: 0, rl: [0, 0], ll: [0, 0], face: "smile" };
  for (const k of keys) for (const f of Object.keys(last)) { if (k[f] == null) k[f] = ["y", "lean", "twist", "tilt", "nod", "turn"].includes(f) ? 0 : last[f]; last[f] = k[f]; }
  keys._filled = true; return keys;
}
// pose character `c` at time t (seconds) of dance `name`; returns the face to show
// Smoothing: every channel is averaged over a short Gaussian window around t (like motion blur for poses),
// which takes out the hitches between hand-placed keys and gives the soft, eased motion of a real Roblox emote.
const TAPS = [-3, -2, -1, 0, 1, 2, 3], W = TAPS.map((k) => Math.exp(-(k * k) / (2 * 1.4 * 1.4))), WS = W.reduce((a, b) => a + b, 0);
function smooth(keys, P, t, get, sig) {
  if (!sig) return sample(keys, P, t, get);
  let acc = null;
  TAPS.forEach((k, i) => {
    const v = sample(keys, P, ((t + (k * sig) / 1.4) % P + P) % P, get), w = W[i] / WS;
    if (Array.isArray(v)) { acc = acc || v.map(() => 0); v.forEach((x, j) => (acc[j] += x * w)); } else acc = (acc || 0) + v * w;
  });
  return acc;
}
export function playMocap(c, name, t) {
  const D = MOCAP[name]; if (!D) return null;
  const keys = fill(D.keys), P = D.period, tt = ((t % P) + P) % P, sig = D.smooth ?? 0.055;
  const g = (side, part) => (k) => k[side][part];
  const Ru = smooth(keys, P, tt, g("R", "u"), sig), Rf = smooth(keys, P, tt, g("R", "f"), sig), Lu = smooth(keys, P, tt, g("L", "u"), sig), Lfv = smooth(keys, P, tt, g("L", "f"), sig);
  solveArm(c.arms[1], -1, Ru, Rf); solveArm(c.arms[0], 1, Lu, Lfv);
  const v = (n) => smooth(keys, P, tt, (k) => num(k, n), sig);
  const S = (c.D?.torsoH || 0.62) / 0.62;
  c.body.position.y += v("y") * 1.1 * S;
  c.spine.rotation.z = v("lean") * 1.0; c.body.rotation.y += v("twist");
  c.neck.rotation.z = v("tilt"); c.neck.rotation.x = v("nod"); c.neck.rotation.y = v("turn");
  const rl = smooth(keys, P, tt, (k) => [k.rl[0], k.rl[1], k.rl[2] || 0], sig), ll = smooth(keys, P, tt, (k) => [k.ll[0], k.ll[1], k.ll[2] || 0], sig);
  c.legs[1].rotation.x = rl[0]; c.legs[1].rotation.z = -rl[1]; c.legs[0].rotation.x = ll[0]; c.legs[0].rotation.z = ll[1];
  if (c.legs[1].knee) { c.legs[1].knee.rotation.x = Math.max(0, rl[2]); c.legs[0].knee.rotation.x = Math.max(0, ll[2]); }
  // open hands vs fists: the hand state of the nearest key
  let hk = keys[0]; for (const k of keys) if (k.t <= tt) hk = k;
  for (const [i, side] of [[1, "R"], [0, "L"]]) { const a = c.arms[i]; if (!a.palm) continue; const open = (hk[side] && hk[side].open) || hk.open === side || hk.open === true; a.palm.visible = !!open; a.fist.visible = !open; }
  let face = keys[0].face; for (const k of keys) if (k.t <= tt) face = k.face;
  return face;
}
