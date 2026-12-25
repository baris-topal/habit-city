/** The building site: camera, landmark, crews and job animations. */
import * as THREE from 'three';
import { partProgress } from '../../game';
import {
  flyPieces,
  frameOn,
  isIron,
  bodyMeshes,
  layBlocks,
  lineSlabPieces,
  nearestHand,
  slabPieces,
} from './assembly.js';
import { OUTM } from './batch.js';
import { LOW } from './device.js';
import { galataReal, sMat } from './galata.js';
import { instanceObjects, mergeStatic } from './instances.js';
import { box, cyl, discard, free, grp, mat, mesh, V } from './kit.js';
import { makeCrane, makeEx, makeMe } from './machines.js';
import { dirtT, grassT, matT, pm, SEASON, setSeason, SZ } from './materials.js';
import { modelOf } from './models.js';
import { makeVeh, moveTo } from './movers.js';
import { ghostOf, inkify } from './outlines.js';
import { animWork, makeHuman } from './people.js';
import { prepareReal, realEnv, RMV } from './realMap.js';
import { digState, frameOf, partState, scaffoldFor } from './stages.js';
import { broad, context, genericMovers, rnd32, roads } from './surroundings.js';
import { ease, playback, tw } from './tween.js';
import { addWeather, stepWeather } from './weather.js';

// three.js dropped the legacy light units the scene was tuned with; multiplying by PI restores them.
const SUN = 0.577 * Math.PI;
const SKY = 0.58 * Math.PI;

let kept = null;
/** The invented streets around a landmark without a real map. The last ones are kept, as they take long to build. */
function streets(cname) {
  const key = cname + SEASON;
  if (kept?.key !== key) {
    const buildings = context(cname);
    inkify(buildings);
    kept = { key, group: mergeStatic(grp(buildings, roads())) };
  }
  return kept.group;
}

const seedOf = (landmarkId) => landmarkId.length * 131 + 7;

/** One small object for every kind of material that sites are drawn with. */
function samples() {
  const map = grassT();
  const materials = [
    mat('#ffffff'),
    sMat('#ffffff'),
    sMat('#a8a196', { side: THREE.DoubleSide }),
    matT('grass' + SEASON, { map }),
    matT('sample both sides', { map, side: THREE.DoubleSide }),
    matT('sample vertex colours', { vertexColors: true }),
  ];
  const geometry = box(1, 1, 1);
  geometry.setAttribute('color', geometry.attributes.normal.clone());
  const group = grp(...materials.map((material) => new THREE.Mesh(geometry, material)));
  materials.slice(0, 4).forEach((material, i) => {
    group.add(new THREE.InstancedMesh(geometry, material, 1));
    if (i > 1) return;
    const tinted = new THREE.InstancedMesh(geometry, material, 1);
    tinted.setColorAt(0, new THREE.Color());
    group.add(tinted);
  });
  group.add(ghostOf(mesh(box(1, 1, 1), '#ffffff')), new THREE.LineSegments(geometry, OUTM()));
  return group;
}

/** The crews waiting on a bench by the fence. */
function drawIdleCrews(st, colors) {
  const L = modelOf(st.site.landmarkId);
  if (st.idleCrews) discard(st.idleCrews);
  st.idleCrews = null;
  if (!colors.length || L.noPlot) return;
  const PH = L.plot || 12,
    bx = -PH - 1.6,
    bz = PH + 1.6,
    n = colors.length;
  st.idleCrews = grp(
    mesh(box(n * 1.1 + 0.8, 0.42, 0.55), '#8a6a4a', bx, 0.21, bz + 0.45),
    mesh(box(2, 1.6, 1.6), '#e0b33a', bx - n * 0.55 - 1.6, 0.8, bz),
    ...colors.map((color, i) => {
      const wk = makeHuman({ vest: true, hat: 'hard', hatc: color, top: '#3d5a80', pants: '#3b4a5a', h: 0.74 });
      wk.position.set(bx - n * 0.55 + 0.55 + i * 1.1, 0, bz);
      return wk;
    }),
  );
  st.world.add(st.idleCrews);
}

/** Rebuilds the whole site for `site`: surroundings, finished parts, ghosts, crane and crew. */
function setCity(st, site) {
  const { landmarkId: cname, plan: PL, done: shown, season } = site;
  st.site = site;
  setSeason(season);
  st.beforeNotebook = null;
  st.goalAz = st.goalEl = undefined;
  const w = st.world;
  free(w);
  w.clear();
  const L = modelOf(cname);
  const all = new THREE.Group();
  L.P.forEach((f) => all.add(f()));
  const bx = new THREE.Box3().setFromObject(all),
    H = bx.max.y,
    W = Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z) * (L.sx || L.sxz || 1);
  st.dist = Math.max(H * 2.3, W * 2.7, 52) * (L.view || 1);
  st.az = L.az ?? 0.75;
  st.el = L.el ?? 0.8;
  st.auto = true;
  st.fogK = L.fogK || 0;
  st.tgt.set(0, H * 0.32, 0);
  st.homeT = st.tgt.clone();
  st.homeD = st.dist;
  st.setZoomed(false);
  st.goalT = st.tgt.clone();
  st.goalD = st.dist;
  if (L.tz !== undefined) {
    st.tgt.x = L.tx;
    st.tgt.z = L.tz;
    st.homeT.copy(st.tgt);
    st.goalT.copy(st.tgt);
  }
  st.movers = [];
  st.bystanders = [];
  st.waters = [];
  st.weather = null;
  const RR = rnd32(seedOf(cname));
  st.scene.background.set(SZ().bg);
  st.scene.fog.color.set(SZ().bg);
  st.sun.color.set(SZ().sun);
  st.sun.intensity = SUN * SZ().si;
  st.ground.material = matT('grass' + SEASON, { map: grassT() });
  st.ground.visible = cname !== 'Istanbul';
  if (cname === 'Istanbul') {
    const { group, movers, bystanders, waters } = galataReal();
    w.add(group);
    Object.assign(st, { movers, bystanders, waters });
  } else if (RMV[cname]) w.add(realEnv(st, RR, cname));
  else {
    w.add(streets(cname));
    genericMovers(st, RR);
  }
  st.traffic = instanceObjects([...st.movers.map((mover) => mover.o), ...st.bystanders]);
  w.add(st.traffic.group);
  addWeather(st);
  const N = PL.steps.length,
    sub = partProgress(PL, shown);
  const PH = L.plot || 12,
    PK = PH / 12;
  const plot = pm(box(PH * 2, 0.1, PH * 2), shown < N ? matT('dirt', { map: dirtT() }) : mat('#c9c6bd'), 0, 0.05, 0);
  plot.castShadow = false;
  plot.userData.site = true;
  if (L.noPlot || L.hidePlot) plot.visible = false;
  w.add(plot);
  {
    const A = makeMe(),
      R_ = L.archR || (L.noPlot ? 7.8 : PH + 1.7),
      aa = L.archA ?? st.az + 0.8;
    A.position.set(Math.sin(aa) * R_, 0, Math.cos(aa) * R_);
    A.rotation.y = aa;
    st.archA = aa;
    if (L.noPlot) {
      const bo = makeVeh('boat', '#c94f3d');
      bo.scale.setScalar(1.3);
      bo.rotation.y = Math.PI / 2;
      bo.position.y = -0.35;
      A.children.forEach((c) => {
        c.position.y += 0.35;
      });
      A.add(bo);
    }
    w.add(A);
    st.arch = A;
  }
  st.idleCrews = null;
  drawIdleCrews(st, site.idleCrewColors);
  if (shown >= N && PH > 10 && !L.noPlot && !RMV[cname]) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      w.add(broad(Math.cos(a) * 12.8, Math.sin(a) * 12.8, 0.7, rnd32(i + 3)));
    }
  }
  const parts = new THREE.Group();
  parts.userData.site = true;
  if (L.tilt) parts.rotation.z = L.tilt;
  if (L.sx) parts.scale.x = L.sx;
  if (L.sxz) parts.scale.set(L.sxz, 1, L.sxz);
  w.add(parts);
  st.parts = parts;
  st.objs = [];
  st.ghosts = [];
  st.scaf = [];
  st.fx = new THREE.Group();
  w.add(st.fx);
  PL.parts.forEach((p) => {
    const s = sub[p.index];
    if (s > 0) {
      const o = partState(L, p, s);
      st.objs[p.index] = o;
      parts.add(o);
    }
    if (s < p.jobs) {
      const gh = ghostOf(L.P[p.index]());
      st.ghosts[p.index] = gh;
      parts.add(gh);
    }
  });
  st.objs.forEach((o) => o && inkify(o));
  // Finished and unbuilt parts stay as they are until they are replaced as a whole.
  PL.parts.forEach((p) => {
    if (sub[p.index] >= p.jobs) mergeStatic(st.objs[p.index]);
    if (st.ghosts[p.index]) mergeStatic(st.ghosts[p.index]);
  });
  parts.updateMatrixWorld(true);
  PL.parts.forEach((p) => {
    const s = sub[p.index];
    if (p.kind === 'work' && s > 0 && s < p.jobs) {
      const f = L.P[p.index]();
      parts.add(f);
      parts.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(f);
      parts.remove(f);
      const sc = scaffoldFor(bb, bb.min.y + ((bb.max.y - bb.min.y) * s) / p.jobs);
      st.fx.add(sc);
      st.scaf[p.index] = sc;
    }
  });
  if (shown < N) {
    const fence = new THREE.Group();
    for (let i = -PH; i <= PH + 0.01; i += PH / 6)
      [
        [i, -PH],
        [i, PH],
        [-PH, i],
        [PH, i],
      ].forEach(([x, z]) => {
        if (z === PH && Math.abs(x) < 3 * PK) return;
        fence.add(mesh(box(0.14, 1.2, 0.14), '#e9e7e1', x, 0.6, z));
      });
    [
      [0, -PH, PH * 2, 0.06],
      [-PH, 0, 0.06, PH * 2],
      [PH, 0, 0.06, PH * 2],
      [-PH * 0.625, PH, PH * 0.75, 0.06],
      [PH * 0.625, PH, PH * 0.75, 0.06],
    ].forEach(([x, z, a, b]) => {
      fence.add(mesh(box(a, 0.14, b), '#e07b2e', x, 1.05, z), mesh(box(a, 0.1, b), '#f1efe8', x, 0.7, z));
    });
    w.add(mergeStatic(fence));
    const cr = makeCrane(H + 7);
    cr.userData.site = true;
    const CP = PH * 0.79;
    cr.position.set(CP, 0, -CP);
    const ang = Math.atan2(CP, -CP);
    cr.userData.top.rotation.y = ang;
    w.add(cr);
    st.crane = cr;
    const D = Math.hypot(CP, CP);
    cr.userData.trolley.position.x = D;
    cr.userData.hook.position.x = D;
    cr.userData.cable.position.x = D;
    setCable(cr, H + 7 - 6);
    if (PH > 10)
      w.add(
        mesh(box(4.2, 2.2, 2), '#3d6fa8', -8.5, 1.1, -9.6),
        mesh(box(0.9, 1.6, 0.05), '#2c5282', -8.5, 0.9, -8.58),
        mesh(box(4.3, 0.12, 2.1), '#e9e7e1', -8.5, 2.26, -9.6),
      );
    const pal = grp(mesh(box(1.6, 0.2, 1.2), '#a07a52', -PH * 0.75, 0.1, PH * 0.73));
    for (let i = 0; i < 4; i++) pal.add(mesh(box(1.5, 0.28, 1.1), '#b5523b', -PH * 0.75, 0.35 + i * 0.3, PH * 0.73));
    w.add(pal);
    w.add(mesh(new THREE.ConeGeometry(1.4 * Math.min(1, PK * 1.4), 1.2, 8), '#c9b48a', -PH * 0.53, 0.6, PH * 0.75));
  } else st.crane = null;
}
function setCable(cr, yb) {
  const { cable, hook, Hc } = cr.userData,
    len = Math.max(0.5, Hc + 0.75 - yb);
  cable.scale.y = len;
  cable.position.y = 0.75 - len / 2;
  hook.position.y = 0.75 - len - 0.3;
}

/** Animates one job. `onStart` runs once the camera has arrived. */
async function playJob(st, index, speed, onStart) {
  const { landmarkId, plan } = st.site,
    L = modelOf(landmarkId),
    step = plan.steps[index],
    p = plan.parts[step.part],
    s = step.job,
    k = p.index;
  const old = st.objs[k];
  if (old) discard(old);
  const g = partState(L, p, s);
  st.objs[k] = g;
  st.parts.add(g);
  if (s >= p.jobs && st.ghosts[k]) {
    discard(st.ghosts[k]);
    st.ghosts[k] = null;
  }
  if (st.scaf[k]) {
    discard(st.scaf[k]);
    st.scaf[k] = null;
  }
  st.parts.updateMatrixWorld(true);
  const full = L.P[k]();
  st.parts.add(full);
  st.parts.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(full);
  st.parts.remove(full);
  st.setZoomed(false);
  if (speed >= 1) {
    const H_ = bb.max.y - bb.min.y;
    let y0 = bb.min.y,
      y1 = bb.max.y;
    if (p.kind === 'work') {
      y0 = bb.min.y + (H_ * (s - 1)) / p.jobs;
      y1 = bb.min.y + (H_ * s) / p.jobs;
    } else if (p.kind === 'crane' && s > 1) {
      y0 = bb.min.y + (H_ * (s - 2)) / (p.jobs - 1);
      y1 = bb.min.y + (H_ * (s - 1)) / (p.jobs - 1);
    } else if (p.kind === 'dig') {
      y0 = 0;
      y1 = 2;
    }
    frameOn(st, bb, y0, y1);
    await new Promise((res) => {
      const t0 = performance.now(),
        chk = () => {
          if (
            (st.tgt.distanceTo(st.goalT) < 0.04 && Math.abs(st.dist - st.goalD) < Math.max(0.08, st.goalD * 0.006)) ||
            performance.now() - t0 > 3000 ||
            playback.skip
          )
            res();
          else requestAnimationFrame(chk);
        };
      chk();
    });
  }
  const D = 2000 * speed;
  if (speed >= 1) {
    let ir = false;
    if (p.kind === 'work') {
      const rf = L.P[k]();
      st.parts.add(rf);
      ir = isIron(bodyMeshes(rf));
      st.parts.remove(rf);
    }
    onStart({ kind: p.kind, job: s, iron: ir, duration: D * 1.4 });
  }
  const crew = (y) => {
    const ws = [],
      sc = scaffoldFor(bb, y, ws),
      wk = Math.min(1.8, Math.max(1, (bb.max.x - bb.min.x + (bb.max.z - bb.min.z)) / 20));
    ws.forEach((w) => w.scale.setScalar(0.74 * wk));
    st.fx.add(sc);
    sc.updateMatrixWorld(true);
    const ph = ws.map(() => Math.random() * 6);
    const anim = (t) => ws.forEach((w, i) => animWork(w, ((t * D) / 1000) * 3.2 + ph[i]));
    return { ws, sc, anim, done: () => discard(sc) };
  };

  if (p.kind === 'dig') {
    if (s === 1 || s === 3) {
      const n0 = s === 1 ? 0 : digState(L.P[k](), 2).children.length,
        ch = g.children.slice(n0),
        c = crew(0),
        hand = nearestHand(c.ws),
        home = ch.map((o) => o.position.clone()),
        src = home.map((h) => hand(h));
      ch.forEach((o) => (o.visible = false));
      await tw(D * 1.2, (t) => {
        c.anim(t);
        ch.forEach((o, i) => {
          const u = Math.min(1, Math.max(0, (t - (i / ch.length) * 0.85) / 0.15));
          o.visible = u > 0;
          const e = ease(u);
          o.position.set(
            src[i].x + (home[i].x - src[i].x) * e,
            src[i].y + (home[i].y - src[i].y) * e + Math.sin(Math.PI * u) * 0.8,
            src[i].z + (home[i].z - src[i].z) * e,
          );
        });
      });
      ch.forEach((o, i) => {
        o.visible = true;
        o.position.copy(home[i]);
      });
      c.done();
    } else if (s === 2) {
      const ex = makeEx(),
        { boom, stick } = ex.userData,
        [x0, , , z1] = g.userData.digbox,
        pile = mesh(new THREE.ConeGeometry(1.6, 1.4, 7), '#9c7f5a', x0 - 2.5, 0, z1 + 2.5);
      pile.scale.set(0.01, 0.01, 0.01);
      st.fx.add(ex, pile);
      const c = crew(0);
      const x1_ = x0 - 5,
        zz = z1 + 1.4;
      await tw(D, (t) => {
        c.anim(t);
        const x = t < 0.2 ? x1_ - 25 + 25 * ease(t / 0.2) : t > 0.85 ? x1_ - 30 * ease((t - 0.85) / 0.15) : x1_;
        ex.position.set(x, 0, zz);
        const dg = t > 0.2 && t < 0.8 ? Math.sin(((t - 0.2) / 0.6) * Math.PI * 6) : 0;
        boom.rotation.z = 0.25 + 0.35 * dg;
        stick.rotation.z = -0.3 - 0.4 * dg;
        const pr = Math.min(1, Math.max(0.01, (t - 0.2) / 0.5));
        pile.scale.set(pr, pr, pr);
      });
      discard(ex);
      c.done();
      pile.position.y = 0;
      st.fx.remove(pile);
      g.add(pile);
    } else {
      const h = bb.max.y - bb.min.y + 0.4;
      g.position.y = -h;
      const mx = grp(
        mesh(box(2.2, 1.4, 4.4), '#e9e7e1', 0, 1.1, 0),
        mesh(box(2.2, 1.6, 1.6), '#e0b33a', 0, 1.2, 2.8),
        mesh(cyl(0.9, 1.1, 2.6, 10), '#cfcfcf', 0, 2.2, -0.6),
      );
      mx.children[2].rotation.x = Math.PI / 2;
      mx.position.set(bb.min.x - 5, 0, bb.max.z + 2);
      st.fx.add(mx);
      const c = crew(0);
      await tw(D, (t) => {
        c.anim(t);
        mx.children[2].rotation.y = t * 30;
        const q = Math.min(1, Math.max(0, (t - 0.25) / 0.6));
        g.position.y = -h * (1 - ease(q));
      });
      g.position.y = 0;
      discard(mx);
      c.done();
    }
  } else if (p.kind === 'work') {
    const f0 = (s - 1) / p.jobs,
      f1 = s / p.jobs,
      H_ = bb.max.y - bb.min.y,
      yA = bb.min.y + H_ * f0,
      yB = bb.min.y + H_ * f1,
      ref = L.P[k]();
    st.parts.add(ref);
    const ms = bodyMeshes(ref);
    const iron = isIron(ms);
    st.parts.remove(ref);
    g.scale.y = Math.max(0.001, f0);
    const c = crew(yA);
    if (iron) {
      const ref2 = L.P[k]();
      st.parts.add(ref2);
      const pcs = slabPieces(ref2, yA, yB, 150);
      st.parts.remove(ref2);
      await flyPieces(st, pcs, nearestHand(c.ws), D * 1.4, (t) => c.anim(t));
    } else {
      let run = true;
      const an = () => {
          if (!run) return;
          c.anim((performance.now() - t0) / D);
          requestAnimationFrame(an);
        },
        t0 = performance.now();
      an();
      await layBlocks(st, ms, yA, yB, c.ws, D * 1.4);
      run = false;
    }
    c.done();
    g.scale.y = f1;
    if (s < p.jobs) {
      const sc = scaffoldFor(bb, yB);
      st.fx.add(sc);
      st.scaf[k] = sc;
    }
  } else if (p.kind === 'multi') {
    const n0 = Math.max(0, s > 1 ? Math.ceil((p.pieces * (s - 1)) / p.jobs) : 0),
      ch = g.children.slice(n0);
    const tg = new THREE.Group();
    ch.forEach((o) => tg.add(o.clone()));
    g.add(tg);
    st.parts.updateMatrixWorld(true);
    const tb_ = new THREE.Box3().setFromObject(tg);
    const pcs = tb_.isEmpty() ? [] : slabPieces(tg, tb_.min.y, tb_.max.y, 170);
    g.remove(tg);
    ch.forEach((o) => (o.visible = false));
    const c = crew(bb.min.y);
    await flyPieces(st, pcs, nearestHand(c.ws), D * 1.5, (t) => {
      c.anim(t);
    });
    c.done();
    ch.forEach((o) => (o.visible = true));
  } else {
    const cr = st.crane,
      Hc = cr ? cr.userData.Hc : 40;
    if (s === 1) {
      const ref2 = L.P[k](),
        fr = frameOf(ref2);
      st.parts.add(fr);
      const pcs = lineSlabPieces(fr);
      st.parts.remove(fr);
      g.visible = false;
      const hook = (v) => new THREE.Vector3(v.x * 0.3, Math.max(v.y + 4, bb.max.y + 3), v.z * 0.3);
      const c = crew(bb.min.y);
      if (cr) setCable(cr, bb.max.y + 3);
      await flyPieces(st, pcs, hook, D * 1.4, (t) => c.anim(t));
      c.done();
      g.visible = true;
      if (cr) setCable(cr, Hc - 6);
    } else {
      const pv = g.children[0],
        f0 = (s - 2) / (p.jobs - 1),
        f1 = (s - 1) / (p.jobs - 1),
        H_ = bb.max.y - bb.min.y,
        c = crew(bb.min.y);
      pv.scale.y = Math.max(0.001, f0);
      const ref2 = L.P[k]();
      st.parts.add(ref2);
      const pcs = slabPieces(ref2, bb.min.y + H_ * f0, bb.min.y + H_ * f1, 150);
      st.parts.remove(ref2);
      const hd = nearestHand(c.ws);
      await flyPieces(
        st,
        pcs,
        (v) => (v.y > bb.min.y + 3 && cr ? new THREE.Vector3(v.x * 0.4, v.y + 3.5, v.z * 0.4) : hd(v)),
        D * 1.4,
        (t) => {
          c.anim(t);
          if (cr) setCable(cr, bb.min.y + H_ * (f0 + (f1 - f0) * t) + 3.5);
        },
      );
      c.done();
      pv.scale.y = f1;
      if (cr) setCable(cr, Hc - 6);
    }
  }
  inkify(g);
  if (speed >= 1) st.setZoomed(true);
}

export function createSite(renderer, { onTap, onZoom }) {
  const canvas = renderer.domElement;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog('#dfe9e0', 70, 150);
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 500);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cdbf9f', SKY));
  const sun = new THREE.DirectionalLight('#fff3dd', SUN);
  sun.position.set(-11.6, 81.8, 21.4);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(LOW ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 260 });
  sun.shadow.bias = -0.0005;
  renderer.shadowMap.autoUpdate = false;
  const ground = pm(new THREE.CircleGeometry(220, 64), matT('grass' + SEASON, { map: grassT() }));
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;
  const world = new THREE.Group();
  scene.add(sun, sun.target, ground, world);

  // goalT, goalD, goalAz and goalEl are where the camera is heading; tgt, dist, az and el are where it is.
  const st = {
    scene,
    cam,
    sun,
    ground,
    world,
    movers: [],
    waters: [],
    az: 0.75,
    el: 0.8,
    tgt: V(0, 8, 0),
    dist: 60,
    auto: true,
    drag: null,
    on: false,
    busy: false,
    zoomed: false,
    setZoomed(zoomed) {
      st.zoomed = zoomed;
      onZoom(zoomed);
    },
  };

  const listeners = new AbortController();
  const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: listeners.signal });
  listen(canvas, 'pointerdown', (e) => {
    if (!st.on || !e.isPrimary) return;
    st.drag = { x: e.clientX, y: e.clientY, az: st.az, el: st.el, t: performance.now() };
    st.auto = false;
  });
  listen(window, 'pointermove', (e) => {
    if (!st.drag || !e.isPrimary) return;
    st.az = st.drag.az - (e.clientX - st.drag.x) * 0.008;
    st.el = Math.min(1.35, Math.max(0.25, st.drag.el + (e.clientY - st.drag.y) * 0.004));
  });
  listen(window, 'pointercancel', () => (st.drag = null));
  listen(window, 'pointerup', (e) => {
    if (!e.isPrimary) return;
    const drag = st.drag;
    st.drag = null;
    if (!drag || e.target !== canvas || performance.now() - drag.t >= 500) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 8) return;
    if (st.zoomed) api.zoomOut();
    else onTap(hitsBuilding(e));
  });

  const raycaster = new THREE.Raycaster();
  const isSite = (object) => object !== null && (object.userData.site || isSite(object.parent));
  function hitsBuilding(e) {
    const b = canvas.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 2 - 1;
    const y = 1 - ((e.clientY - b.top) / b.height) * 2;
    raycaster.setFromCamera(new THREE.Vector2(x, y), cam);
    if (raycaster.intersectObjects(world.children, true).some((hit) => isSite(hit.object))) return true;
    // Thin towers are hard to hit, so a near miss counts too.
    const bounds = new THREE.Box3().setFromObject(st.parts);
    const top = bounds.isEmpty() ? 2 : bounds.max.y;
    return raycaster.ray.distanceToPoint(V(0, top / 2, 0)) < Math.max(9, top * 0.7);
  }

  let stale = false;
  /** Whether the camera still has a visible way to go. */
  const travelling = () =>
    Math.abs(st.goalD - st.dist) > st.dist * 0.01 ||
    st.tgt.distanceTo(st.goalT) > st.dist * 0.01 ||
    Math.abs((st.goalAz ?? st.az) - st.az) > 0.01 ||
    Math.abs((st.goalEl ?? st.el) - st.el) > 0.01;

  function moveCamera(dt) {
    const k = 1 - Math.exp(-dt * (st.beforeNotebook ? 4.5 : st.busy ? 3.4 : 2.2));
    const settle = (value, goal, done) => {
      const next = st[value] + (st[goal] - st[value]) * k;
      st[value] = next;
      if (!st.beforeNotebook && Math.abs(st[goal] - next) < done) st[goal] = undefined;
    };
    if (st.goalEl !== undefined) settle('el', 'goalEl', 0.003);
    if (st.goalAz !== undefined) settle('az', 'goalAz', 0.005);
    else if (st.auto && !st.busy) st.az += dt * 0.05;
    st.tgt.lerp(st.goalT, k);
    st.dist += (st.goalD - st.dist) * k;

    const distance = st.dist * Math.max(1, 0.8 / cam.aspect);
    scene.fog.near = distance * (st.fogK || 1.1);
    scene.fog.far = distance * (st.fogK ? st.fogK * 3 : 2.8);
    const flat = Math.cos(st.el) * distance;
    cam.position.set(Math.sin(st.az) * flat, Math.sin(st.el) * distance, Math.cos(st.az) * flat).add(st.tgt);
    cam.lookAt(st.tgt);
  }

  const api = {
    show(site) {
      setCity(st, site);
    },
    /** Builds the slow part of a site while another screen is open. */
    prepare(landmarkId, season) {
      if (st.on) return;
      setSeason(season);
      if (landmarkId === 'Istanbul') galataReal();
      else if (RMV[landmarkId]) prepareReal(rnd32(seedOf(landmarkId)), landmarkId);
      else streets(landmarkId);
    },
    /** Builds the shapes of a landmark, which are kept. */
    prepareModel: (landmarkId) => modelOf(landmarkId).P.forEach((part) => part()),
    setIdleCrews(colors) {
      if (st.site) drawIdleCrews(st, colors);
    },
    async play(index, speed, onStart) {
      st.busy = true;
      try {
        await playJob(st, index, speed, onStart);
      } finally {
        st.busy = false;
      }
    },
    zoomOut() {
      st.setZoomed(false);
      st.goalT.copy(st.homeT);
      st.goalD = st.homeD;
    },
    /** Moves the camera to the architect's notebook. */
    openNotebook() {
      if (st.beforeNotebook) return;
      st.beforeNotebook = { target: st.goalT.clone(), dist: st.goalD, auto: st.auto, az: st.az, el: st.el, zoomed: st.zoomed };
      const turn = Math.PI * 2;
      st.goalAz = st.archA + Math.round((st.az - st.archA) / turn) * turn;
      st.goalEl = 0.16;
      st.auto = false;
      st.setZoomed(false);
      st.arch.updateMatrixWorld(true);
      st.arch.userData.nb.getWorldPosition(st.goalT);
      st.goalD = 2.3;
    },
    closeNotebook() {
      const before = st.beforeNotebook;
      if (!before) return;
      st.beforeNotebook = null;
      st.goalT.copy(before.target);
      Object.assign(st, { goalD: before.dist, auto: before.auto, goalAz: before.az, goalEl: before.el });
      if (before.zoomed) st.setZoomed(true);
    },
    /** Low-power devices render at half rate unless something is moving fast. */
    get smooth() {
      return !LOW || st.busy || st.drag !== null || travelling();
    },
    /** Prepares the drawing programs of a site ahead of time, so the first site opens without a pause. */
    warmUp: () => renderer.compileAsync(samples(), cam, scene),
    setActive(on) {
      st.on = on;
      st.drag = null;
    },
    resize(width, height) {
      cam.aspect = width / height;
      cam.updateProjectionMatrix();
    },
    render(dt) {
      moveCamera(dt);
      st.movers.forEach((mover) => moveTo(mover, dt));
      st.traffic.update(st.movers.map((mover) => mover.o));
      stepWeather(st, dt);
      st.waters.forEach((water) => {
        water.offset.x += dt * 0.01;
        water.offset.y += dt * 0.004;
      });
      // The shadows of the traffic are tiny, so phones only redraw them every other frame.
      stale = !stale;
      renderer.shadowMap.needsUpdate = !LOW || st.busy || dt === 0 || stale;
      renderer.render(scene, cam);
    },
    dispose() {
      listeners.abort();
      free(world);
      ground.geometry.dispose();
    },
  };
  return api;
}
