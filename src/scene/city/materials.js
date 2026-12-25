/** Canvas textures, shared materials and season palettes. */
import * as THREE from 'three';

export const TX = {};
export const ctex = (key, w, h, draw, rep) => {
  if (TX[key]) return TX[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rep) t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 4;
  return (TX[key] = t);
};
const speck = (x, w, h, base, cols, n, sz) => {
  x.fillStyle = base;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    x.fillStyle = cols[i % cols.length];
    x.globalAlpha = 0.2 + Math.random() * 0.35;
    const s = sz * (0.4 + Math.random());
    x.beginPath();
    x.ellipse(Math.random() * w, Math.random() * h, s, s * 0.7, Math.random() * 3, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
};
export const asphT = (k, r) =>
  ctex(
    'as' + k,
    128,
    128,
    (x, w, h) => speck(x, w, h, '#aaa5b5', ['#a29db0', '#b3aebd', '#a7a2b2', '#b0abba'], 900, 2.5),
    r,
  );
export const dirtT = () =>
  ctex(
    'dirt',
    128,
    128,
    (x, w, h) => speck(x, w, h, '#d8c39b', ['#a58c66', '#c4ad86', '#9a835e', '#bba27a'], 600, 5),
    [5, 5],
  );
export const paveT = (k, r) =>
  ctex(
    'pv' + k,
    64,
    64,
    (x, w, h) => {
      speck(x, w, h, '#eadfca', ['#e1d5bd', '#f1e8d6'], 120, 4);
      x.strokeStyle = '#b5b3ad';
      x.lineWidth = 1.5;
      for (let i = 0; i <= 64; i += 16) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i, 64);
        x.moveTo(0, i);
        x.lineTo(64, i);
        x.stroke();
      }
    },
    r,
  );
export const hatchT = () =>
  ctex(
    'hatch',
    64,
    64,
    (x, w, h) => {
      x.fillStyle = '#e6f0ea';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#7fa196';
      x.lineWidth = 2.2;
      for (let i = -64; i < 128; i += 9) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i + 64, 64);
        x.stroke();
      }
    },
    [3, 3],
  );
export const roofT = (c) =>
  ctex(
    'rf' + c,
    64,
    64,
    (x, w, h) => {
      x.fillStyle = c;
      x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(0,0,0,.16)';
      for (let i = 0; i < 64; i += 8) x.fillRect(0, i, 64, 2);
      x.fillStyle = 'rgba(255,255,255,.08)';
      for (let i = 4; i < 64; i += 8) x.fillRect(0, i, 64, 1);
    },
    [3, 3],
  );
export const facT = (c, glass) =>
  ctex('fc' + c + glass, 64, 64, (x, w, h) => {
    x.fillStyle = c;
    x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.08)';
    x.fillRect(0, 0, 64, 3);
    x.fillStyle = 'rgba(80,60,45,.12)';
    x.fillRect(0, 61, 64, 3);
    const sh = glass
      ? null
      : ['#5f7f5a', '#6b8f6a', '#4f6f62', '#8a6a4a'][Math.abs(c.charCodeAt(3) + c.charCodeAt(5)) % 4];
    for (const wx of [12, 40]) {
      if (glass) {
        x.fillStyle = glass;
        x.fillRect(wx - 6, 10, 24, 40);
        x.strokeStyle = 'rgba(60,50,45,.5)';
        x.lineWidth = 1;
        x.strokeRect(wx - 6, 10, 24, 40);
        continue;
      }
      x.fillStyle = '#f6efe2';
      x.fillRect(wx - 1, 11, 14, 34);
      x.fillStyle = '#3e4650';
      x.fillRect(wx + 1, 13, 10, 30);
      x.fillStyle = 'rgba(255,255,255,.3)';
      x.fillRect(wx + 1, 13, 10, 5);
      x.fillStyle = '#f6efe2';
      x.fillRect(wx + 5.5, 13, 1, 30);
      x.fillStyle = sh;
      x.fillRect(wx - 6, 12, 5, 32);
      x.fillRect(wx + 13, 12, 5, 32);
      x.strokeStyle = 'rgba(50,40,35,.55)';
      x.lineWidth = 0.8;
      x.strokeRect(wx - 6, 12, 5, 32);
      x.strokeRect(wx + 13, 12, 5, 32);
      x.strokeRect(wx - 1, 11, 14, 34);
      x.fillStyle = 'rgba(255,255,255,.55)';
      x.fillRect(wx - 3, 9, 20, 2);
    }
    x.fillStyle = 'rgba(255,255,255,.35)';
    x.fillRect(0, 56, 64, 3);
    x.fillStyle = 'rgba(70,50,40,.18)';
    x.fillRect(0, 59, 64, 2);
  });
export const MT = {};
export const matT = (k, o) =>
  MT[k] || (MT[k] = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.9, metalness: 0 }, o)));
export const facade = (c, w, h, glass) => {
  const k = 'f' + c + (glass || '') + Math.round(w / 2.4) + '_' + Math.round(h / 2.8);
  if (MT[k]) return MT[k];
  const t = facT(c, glass).clone();
  t.needsUpdate = true;
  t.repeat.set(Math.max(1, Math.round(w / 2.4)), Math.max(1, Math.round(h / 2.8)));
  return (MT[k] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
};
export const pm = (geo, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
};
export let SEASON = 'winter';
export function setSeason(season) {
  SEASON = season;
}
export const SEAS = {
  spring: {
    grass: ['#b0cf86', ['#a6c77c', '#bcd793', '#a9c981', '#f3e9a0', '#f6f2e8']],
    leaf: ['#8cc25e', '#9ad06a', '#7cb552', '#a6d777', '#f3b6c8', '#f7c9d6'],
    roof: null,
    sun: '#fff6e6',
    si: 1,
    bg: '#f2eedc',
    fx: 'petal',
    coat: ['#7fa0c9', '#e2b04a', '#c96a5a', '#8fb27a', '#e9e4d8', '#5d6f8a'],
  },
  summer: {
    grass: ['#a8c37e', ['#9fbb75', '#b2cc8a', '#a3bf7c', '#98b56f', '#bdd296']],
    leaf: ['#7fa560', '#8db36b', '#6f9a57', '#9dbd75', '#789f5c'],
    roof: null,
    sun: '#fff0cc',
    si: 1.1,
    bg: '#f3ead7',
    fx: null,
    coat: ['#e9e4d8', '#d9533f', '#3d6fa8', '#f2c230', '#ffffff', '#6aa3c9'],
  },
  autumn: {
    grass: ['#c6bd84', ['#bdb27a', '#cfc48e', '#d2a76a', '#b8b07a']],
    leaf: ['#d9822b', '#c8562e', '#e6b13c', '#a8692d', '#b9472c', '#8a8f3c'],
    roof: null,
    sun: '#ffd9a8',
    si: 0.9,
    bg: '#f1e4cf',
    fx: 'leaf',
    coat: ['#7a4e3a', '#a5633a', '#4d5b6b', '#8a7d5a', '#3f4a3a', '#b38b5d'],
  },
  winter: {
    grass: ['#eef2f5', ['#e2e8ee', '#f7f9fb', '#d9e1e8', '#ffffff']],
    leaf: null,
    roof: '#f1f4f6',
    sun: '#e6eeff',
    si: 0.8,
    bg: '#eef0ee',
    fx: 'snow',
    coat: ['#2f3a45', '#5a3e36', '#3d4f63', '#8b3a48', '#4a4d45', '#6b6f73'],
  },
};
export const SZ = () => SEAS[SEASON];
export const grassT = () => {
  const g = SZ().grass;
  return ctex('grass' + SEASON, 256, 256, (x, w, h) => speck(x, w, h, g[0], g[1], 1400, 9), [70, 70]);
};
export const cobT = () =>
  ctex(
    'cob' + SEASON,
    128,
    128,
    (x, w, h) => {
      const W = SEASON === 'winter';
      x.fillStyle = W ? '#dfe4e8' : '#d4c6ab'.slice(0, 7) || '#8d8780';
      x.fillRect(0, 0, w, h);
      for (let yy = 0; yy < h; yy += 8)
        for (let xx = ((yy / 8) % 2) * 5; xx < w; xx += 10) {
          const v = W ? 220 + Math.random() * 30 : 205 + Math.random() * 30;
          x.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
          x.beginPath();
          x.ellipse(xx + 5, yy + 4, 4.2, 3.2, 0, 0, 7);
          x.fill();
        }
    },
    [90, 90],
  );
export const waterT = () =>
  ctex(
    'water' + SEASON,
    128,
    128,
    (x, w, h) => {
      x.fillStyle = SEASON === 'winter' ? '#8fb3b5' : '#7cc3b6';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,255,255,.22)';
      x.lineWidth = 1.2;
      for (let i = 0; i < 40; i++) {
        const px = Math.random() * w,
          py = Math.random() * h;
        x.beginPath();
        x.moveTo(px, py);
        x.quadraticCurveTo(px + 6, py - 2, px + 12, py);
        x.stroke();
      }
    },
    [30, 30],
  );
