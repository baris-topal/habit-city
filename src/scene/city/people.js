/** Low-poly people and their walk and work animations. */
import * as THREE from 'three';

const MS = {};
const matS = (c) => MS[c] || (MS[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
const sm = (geo, c, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(geo, matS(c));
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
};
const limb = (r1, r2, L, c) => {
  const g = new THREE.CylinderGeometry(r1, r2, L, 10);
  g.translate(0, -L / 2, 0);
  return sm(g, c);
};
export function makeHuman(o) {
  o = o || {};
  const R = o.R || Math.random,
    g = new THREE.Group(),
    body = new THREE.Group();
  g.add(body);
  const skin = o.skin || ['#e8c4a8', '#c99a78', '#a87454', '#f0d2bd', '#8a5a3c'][Math.floor(R() * 5)],
    top = o.top || '#5d6f8a',
    pants = o.pants || '#3a3f4a',
    shoe = o.shoe || '#2b2b2b';
  const mkLeg = (x) => {
    const hip = new THREE.Group();
    hip.position.set(x, 0.93, 0);
    hip.add(limb(0.078, 0.064, 0.46, pants));
    const knee = new THREE.Group();
    knee.position.y = -0.46;
    hip.add(knee);
    knee.add(limb(0.062, 0.05, 0.42, pants));
    const b = sm(new THREE.BoxGeometry(0.11, 0.09, 0.25), shoe, 0, -0.45, 0.05);
    knee.add(b);
    body.add(hip);
    return { hip, knee };
  };
  const L = mkLeg(-0.095),
    Rr = mkLeg(0.095);
  const torso = new THREE.Group();
  torso.position.y = 0.93;
  body.add(torso);
  const tg = new THREE.CylinderGeometry(0.2, 0.16, 0.58, 12);
  tg.translate(0, 0.29, 0);
  const t = sm(tg, top);
  t.scale.z = 0.62;
  torso.add(t);
  {
    const pel = sm(new THREE.SphereGeometry(0.17, 12, 8), pants, 0, 0, 0);
    pel.scale.set(1, 0.45, 0.7);
    torso.add(pel);
  }
  if (o.vest) {
    const vg = new THREE.CylinderGeometry(0.212, 0.172, 0.5, 12);
    vg.translate(0, 0.3, 0);
    const v = sm(vg, '#ff7a1a');
    v.scale.z = 0.66;
    torso.add(v);
    [0.18, 0.36].forEach((y) => {
      const sg = new THREE.CylinderGeometry(0.214, 0.2 - y * 0.05, 0.04, 12);
      const s = sm(sg, '#e9eef0', 0, y, 0);
      s.scale.z = 0.67;
      torso.add(s);
    });
  }
  if (o.coat) {
    const cg = new THREE.CylinderGeometry(0.215, 0.22, 0.72, 12);
    cg.translate(0, 0.2, 0);
    const c = sm(cg, top);
    c.scale.z = 0.66;
    torso.add(c);
  }
  torso.add(sm(new THREE.CylinderGeometry(0.05, 0.055, 0.09, 8), skin, 0, 0.62, 0));
  const head = sm(new THREE.SphereGeometry(0.112, 16, 12), skin, 0, 0.76, 0);
  head.scale.set(0.92, 1.05, 1);
  torso.add(head);
  const hat = o.hat || (R() < 0.5 ? 'hair' : 'none'),
    hc = o.hair || ['#2b211b', '#4a3426', '#7a5a3a', '#151515', '#b8a48a'][Math.floor(R() * 5)];
  if (hat === 'hard') {
    torso.add(
      sm(new THREE.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), o.hatc || '#f2c230', 0, 0.79, 0),
      sm(new THREE.CylinderGeometry(0.165, 0.165, 0.016, 16), o.hatc || '#f2c230', 0, 0.79, 0.02),
    );
  } else if (hat === 'beanie')
    torso.add(
      sm(new THREE.SphereGeometry(0.118, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), o.hatc || '#8b3a48', 0, 0.78, 0),
    );
  else if (hat === 'cap')
    torso.add(
      sm(new THREE.SphereGeometry(0.116, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), o.hatc || '#e9e4d8', 0, 0.8, 0),
      sm(new THREE.BoxGeometry(0.14, 0.015, 0.1), o.hatc || '#e9e4d8', 0, 0.8, 0.12),
    );
  else torso.add(sm(new THREE.SphereGeometry(0.116, 14, 8, 0, Math.PI * 2, 0, Math.PI / 1.8), hc, 0, 0.775, -0.01));
  const mkArm = (x) => {
    const sh = new THREE.Group();
    sh.position.set(x, 0.54, 0);
    sh.add(limb(0.05, 0.044, 0.3, o.vest ? '#3d5a80' : top));
    const el = new THREE.Group();
    el.position.y = -0.3;
    sh.add(el);
    el.add(limb(0.042, 0.036, 0.26, o.gloves ? '#c9a23a' : o.short ? skin : o.vest ? '#3d5a80' : top));
    el.add(sm(new THREE.SphereGeometry(0.045, 8, 6), o.gloves ? '#c9a23a' : skin, 0, -0.29, 0));
    torso.add(sh);
    return { sh, el };
  };
  const A = mkArm(-0.235),
    B_ = mkArm(0.235);
  if (o.tool) {
    const tl = sm(new THREE.BoxGeometry(0.03, 0.03, 0.22), '#6b6f73', 0, -0.3, 0.1);
    B_.el.add(tl);
  }
  g.userData.h = { L, R: Rr, A, B: B_, torso, body };
  g.scale.setScalar(o.h || 1);
  return g;
}
export function animWalk(o, ph) {
  const h = o.userData.h;
  if (!h) return;
  const s = Math.sin(ph),
    c = Math.cos(ph);
  h.L.hip.rotation.x = s * 0.5;
  h.R.hip.rotation.x = -s * 0.5;
  h.L.knee.rotation.x = Math.max(0, -c) * 0.7;
  h.R.knee.rotation.x = Math.max(0, c) * 0.7;
  h.A.sh.rotation.x = -s * 0.4;
  h.B.sh.rotation.x = s * 0.4;
  h.A.el.rotation.x = -0.25;
  h.B.el.rotation.x = -0.25;
  h.body.position.y = Math.abs(c) * 0.025;
}
export function animWork(o, ph, reach) {
  const h = o.userData.h;
  if (!h) return;
  const s = Math.sin(ph),
    q = (1 - Math.cos(ph)) / 2;
  h.torso.rotation.x = 0.18 + 0.25 * q * (reach || 1);
  h.L.knee.rotation.x = 0.15 * q;
  h.R.knee.rotation.x = 0.15 * q;
  h.L.hip.rotation.x = -0.12 * q;
  h.R.hip.rotation.x = -0.12 * q;
  h.B.sh.rotation.x = -0.9 - 0.6 * q;
  h.B.el.rotation.x = -0.4 - 0.5 * (1 - q);
  h.A.sh.rotation.x = -0.6 - 0.3 * Math.sin(ph + 1);
  h.A.el.rotation.x = -0.6;
  h.B.sh.rotation.z = -0.1 * s;
}
