/** The architect, workers, excavator and crane. */
import * as THREE from 'three';
import { mergeStatic } from './instances.js';
import { beam, box, cyl, grp, hemi, mesh } from './kit.js';
import { makeHuman } from './people.js';

export function makeEx() {
  const g = new THREE.Group();
  g.add(mesh(box(3.2, 0.8, 2.2), '#3a3a36', 0, 0.4, 0));
  const body = grp(
    mesh(box(2.6, 1, 2), '#e3b23c', -0.2, 0.5, 0),
    mesh(box(1.1, 1.2, 1.1), '#e3b23c', 0.4, 1.6, -0.4),
    mesh(box(0.9, 0.7, 0.05), '#cfd6dd', 0.4, 1.7, 0.17),
  );
  body.position.y = 0.8;
  g.add(body);
  const boom = new THREE.Group();
  boom.position.set(0.9, 1.1, 0.5);
  body.add(boom);
  boom.add(mesh(box(3.2, 0.4, 0.4), '#d0a030', 1.6, 0, 0));
  const stick = new THREE.Group();
  stick.position.set(3.2, 0, 0);
  boom.add(stick);
  stick.add(mesh(box(0.32, 2.3, 0.32), '#d0a030', 0, -1.15, 0));
  stick.add(mesh(box(0.9, 0.6, 1), '#3a3a36', 0.25, -2.4, 0));
  g.userData = { boom, stick };
  return g;
}
export function makeMe() {
  const g = new THREE.Group(),
    sk = '#e2b796',
    jean = '#2f3f5f',
    vest = '#f28c28',
    hair = '#3b2a20';
  [-0.085, 0.085].forEach((x) =>
    g.add(mesh(cyl(0.068, 0.06, 0.84, 8), jean, x, 0.46, 0), mesh(box(0.11, 0.1, 0.22), '#4a3426', x, 0.05, 0.04)),
  );
  g.add(
    mesh(cyl(0.17, 0.15, 0.2, 10), jean, 0, 0.9, 0),
    mesh(cyl(0.16, 0.19, 0.56, 10), '#f4f1ea', 0, 1.17, 0),
    mesh(cyl(0.172, 0.198, 0.42, 10), vest, 0, 1.2, 0),
  );
  [1.08, 1.24].forEach((y) => g.add(mesh(cyl(0.176, 0.2, 0.035, 10), '#e8eef2', 0, y, 0)));
  g.add(mesh(cyl(0.05, 0.06, 0.08, 8), sk, 0, 1.47, 0), mesh(new THREE.SphereGeometry(0.12, 16, 12), sk, 0, 1.6, 0));
  const hb = mesh(new THREE.SphereGeometry(0.128, 16, 12), hair, 0, 1.62, -0.02);
  hb.scale.set(1, 1, 0.95);
  g.add(hb);
  g.add(
    mesh(new THREE.SphereGeometry(0.06, 10, 8), hair, 0, 1.56, -0.14),
    mesh(cyl(0.045, 0.02, 0.26, 8), hair, 0, 1.42, -0.17),
  );
  [-0.042, 0.042].forEach((x) => g.add(mesh(new THREE.SphereGeometry(0.016, 8, 6), '#1f1a16', x, 1.625, 0.11)));
  g.add(mesh(box(0.05, 0.014, 0.02), '#b0625a', 0, 1.555, 0.112));
  g.add(mesh(hemi(0.15), '#f7f7f3', 0, 1.7, -0.01), mesh(cyl(0.162, 0.162, 0.018, 16), '#f7f7f3', 0, 1.7, 0));
  [-1, 1].forEach((s) => {
    g.add(
      beam([0.19 * s, 1.38, 0], [0.2 * s, 1.12, 0.12], 0.05, 0.045, '#f4f1ea'),
      beam([0.2 * s, 1.12, 0.12], [0.12 * s, 1.12, 0.31], 0.045, 0.04, '#f4f1ea'),
      mesh(new THREE.SphereGeometry(0.042, 8, 6), sk, 0.12 * s, 1.12, 0.33),
    );
  });
  const nb = new THREE.Group();
  nb.add(
    mesh(box(0.36, 0.03, 0.26), '#6b3f2a', 0, 0, 0),
    mesh(box(0.33, 0.012, 0.24), '#f6efdc', 0, 0.02, 0),
    mesh(box(0.012, 0.014, 0.24), '#8b3a48', 0, 0.03, 0),
  );
  nb.position.set(0, 1.16, 0.34);
  nb.rotation.x = -0.55;
  g.add(nb);
  g.userData.nb = nb;
  g.scale.setScalar(0.8);
  return g;
}
export function makeWorker() {
  return makeHuman({
    vest: true,
    hat: 'hard',
    hatc: Math.random() < 0.7 ? '#f2c230' : '#f3f1ea',
    top: '#3d5a80',
    pants: '#3b4a5a',
    gloves: true,
    tool: true,
    h: 0.74,
  });
}
export function makeCrane(Hc) {
  const g = new THREE.Group(),
    Y = '#d0a030',
    D = '#3a3a36';
  g.add(mesh(box(2.2, 0.6, 2.2), '#a39c78', 0, 0.3, 0));
  [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ].forEach(([a, b]) => g.add(mesh(box(0.12, Hc, 0.12), Y, 0.4 * a, Hc / 2, 0.4 * b)));
  for (let y = 1; y < Hc; y += 1.6) {
    [
      [0, 0.4],
      [0, -0.4],
      [0.4, 0],
      [-0.4, 0],
    ].forEach(([x, z], i) => {
      const m = mesh(box(i < 2 ? 0.8 : 0.07, 0.07, i < 2 ? 0.07 : 0.8), Y, x, y, z);
      g.add(m);
    });
    g.add(
      beam([-0.4, y, 0.4], [0.4, y + 1.6, 0.4], 0.03, 0.03, Y, 3),
      beam([-0.4, y, -0.4], [0.4, y + 1.6, -0.4], 0.03, 0.03, Y, 3),
    );
  }
  const top = new THREE.Group();
  top.position.y = Hc;
  g.add(top);
  top.add(mesh(box(1.2, 1, 1.2), Y, 0, 0.5, 0), mesh(box(0.9, 0.8, 0.9), '#efeadf', 0.6, 0.4, 0.6));
  const jib = mesh(box(22, 0.6, 0.6), Y, 11, 1.2, 0),
    cj = mesh(box(7, 0.5, 0.8), Y, -3.5, 1.2, 0),
    cw = mesh(box(1.6, 1.4, 1.2), '#6b705c', -6.2, 0.8, 0),
    apex = mesh(new THREE.ConeGeometry(0.6, 4, 4), Y, 0, 3.6, 0);
  top.add(
    jib,
    cj,
    cw,
    apex,
    beam([0, 5.4, 0], [16, 1.5, 0], 0.04, 0.04, D, 3),
    beam([0, 5.4, 0], [-6, 1.5, 0], 0.04, 0.04, D, 3),
  );
  const trolley = mesh(box(0.8, 0.3, 0.7), D, 10, 0.75, 0);
  top.add(trolley);
  const cable = mesh(cyl(0.03, 0.03, 1, 4), D, 10, 0, 0);
  top.add(cable);
  const hook = mesh(box(0.5, 0.6, 0.5), '#8b3a48', 10, -3, 0);
  top.add(hook);
  mergeStatic(top, [trolley, cable, hook]);
  mergeStatic(g, [top]);
  g.userData = { top, trolley, cable, hook, Hc };
  return g;
}
