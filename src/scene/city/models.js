/** Detailed landmark models. Parts follow the same order as `parts` in src/game/landmarks.ts. */
import * as THREE from 'three';
import { GOLD, Kit, LP, U, alem, beam, box, cyl, gC, grp, hemi, lathe, mat, mesh, minaretO, ring, sg } from './kit.js';

export const LM = [];
{
  // Galata (detailed): kept at its own scale, about 2.75 m per unit
  const m = '#b9ae9b',
    d = '#2b2724',
    st = '#9c9484',
    band = '#a69b87',
    roof = '#5f6872',
    gold = '#c9a23a',
    P = [];
  P.push(
    LP(() => {
      const K = Kit(1);
      K.cyl(5.2, 5.4, 0.6, st, 0, 0, 0, 32, { ink: 1 });
      K.cyl(4.2, 4.4, 0.3, band, 0, 0.6, 0, 32);
      return K;
    }),
  );
  for (let q = 0; q < 4; q++)
    P.push(
      LP(() => {
        const K = Kit(1),
          y = 0.6 + 3 * q;
        K.cyl(3.6 - q * 0.02, 3.65 - q * 0.02, 3, m, 0, y, 0, 32, { ink: 1 });
        K.cyl(3.72 - q * 0.02, 3.72 - q * 0.02, 0.18, band, 0, y + 2.86, 0, 32);
        if (!q) K.cyl(3.78, 3.8, 0.5, band, 0, y, 0, 32);
        return K;
      }),
    );
  P.push(
    LP(() => {
      const K = Kit(1);
      K.win(1.1, 2.1, d, 0, 0.9, 3.62, 0);
      K.put(U.arcb(0.12, sg(12), Math.PI), band, 0, 2.45, 3.66, { sx: 0.75, sy: 0.75, sz: 0.75 });
      K.box(1.7, 0.18, 0.5, band, 0, 0.9, 3.7);
      return K;
    }),
  );
  P.push(
    LP(() => {
      const K = Kit(1);
      [1, 2, 3].forEach((q) => {
        K.around(
          8,
          3.62 - q * 0.02,
          (x, z, a) => K.win(0.5, 1.15, d, x, 2.1 + 3 * q - 0.9, z, a, 0, 0.3),
          q % 2 ? Math.PI / 8 : 0,
        );
        K.sep();
      });
      K.around(6, 3.63, (x, z, a) => K.win(0.35, 0.7, d, x, 1.6, z, a, 0, 0.3), Math.PI / 6);
      return K;
    }),
  );
  P.push(
    LP(() => {
      const K = Kit(1);
      K.cyl(4.3, 3.58, 0.7, band, 0, 12.6, 0, 32);
      K.around(32, 3.95, (x, z, a) => K.box(0.18, 0.55, 0.5, band, x, 12.15, z, { ry: a }));
      K.cyl(4.35, 4.35, 0.3, band, 0, 13.3, 0, 32);
      K.around(40, 4.22, (x, z) => K.box(0.07, 0.75, 0.07, band, x, 13.6, z));
      K.cyl(4.24, 4.24, 0.08, band, 0, 14.32, 0, 32, { open: 1 });
      K.cyl(3.4, 3.42, 2.6, m, 0, 13.6, 0, 32, { ink: 1 });
      K.around(10, 3.42, (x, z, a) => K.win(0.7, 1.7, d, x, 14, z, a, 0, 0.3));
      K.cyl(3.62, 3.5, 0.35, band, 0, 16.2, 0, 32);
      K.cyl(3.7, 3.7, 0.15, band, 0, 16.55, 0, 32);
      return K;
    }),
  );
  P.push(
    LP(() => {
      const K = Kit(1);
      K.cone(3.95, 6.2, roof, 0, 16.7, 0, 32);
      K.cyl(3.98, 3.98, 0.2, roof, 0, 16.6, 0, 32);
      return K;
    }),
  );
  P.push(
    LP(() => {
      const K = Kit(1);
      K.cyl(0.07, 0.09, 1.9, gold, 0, 22.7, 0, 8);
      K.sph(0.22, gold, 0, 24.7, 0, 12);
      K.sph(0.12, gold, 0, 24.1, 0, 10);
      return K;
    }),
  );
  LM.push({ P, plot: 6.8, sxz: 0.78, az: -2.45, el: 0.42, view: 1.3, fogK: 2.2, archA: 2.62, archR: 9 });
}
{
  // Pisa
  const m = '#e9e4d8',
    col = '#f1eee6',
    d = '#c3bcac',
    st = '#9c9484',
    P = [];
  P.push(() => grp(mesh(cyl(4, 4.1, 0.6, 32), st, 0, 0.3, 0)));
  P.push(() => {
    const g = grp(mesh(cyl(3, 3, 3.2, 32), m, 0, 2.2, 0), mesh(cyl(3.25, 3.25, 0.25, 32), col, 0, 3.8, 0));
    ring(12, 3, 2, () => new THREE.Mesh(box(0.9, 2.2, 0.12), mat(d)), g);
    return g;
  });
  for (let k = 0; k < 6; k++)
    P.push(() => {
      const y0 = 3.9 + 2.4 * k,
        g = grp(mesh(cyl(2.5, 2.5, 2.4, 24), d, 0, y0 + 1.2, 0), mesh(cyl(3.25, 3.25, 0.25, 32), col, 0, y0 + 2.3, 0));
      ring(18, 3.02, y0 + 1.05, () => new THREE.Mesh(cyl(0.12, 0.12, 2.1, 6), mat(col)), g);
      return g;
    });
  P.push(() => {
    const g = grp(mesh(cyl(1.9, 1.9, 2.2, 24), d, 0, 19.5, 0), mesh(cyl(2.4, 2.4, 0.25, 24), col, 0, 20.6, 0));
    ring(10, 2.25, 19.4, () => new THREE.Mesh(cyl(0.11, 0.11, 2, 6), mat(col)), g);
    return g;
  });
  P.push(() => grp(mesh(cyl(2.45, 2.45, 0.3, 24), m, 0, 20.85, 0), mesh(cyl(1.3, 1.5, 0.5, 16), col, 0, 21.25, 0)));
  LM.push({ P, tilt: -0.09 });
}
{
  // Eiffel
  const m = '#6b5a48',
    dk = '#54473a',
    st = '#9c9484',
    P = [],
    S = [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ];
  P.push(() => grp(...S.map(([a, b]) => mesh(box(2.6, 0.6, 2.6), st, 6.2 * a, 0.3, 6.2 * b))));
  const legs = (sx) => () =>
    grp(
      ...S.filter(([a]) => a === sx).map(([a, b]) =>
        beam([6.2 * a, 0.6, 6.2 * b], [2.7 * a, 7.4, 2.7 * b], 1.05, 0.72, m),
      ),
      beam([4.8 * sx, 3.4, -4.8], [4.8 * sx, 3.4, 4.8], 0.16, 0.16, dk),
      beam([3.6 * sx, 5.8, -3.6], [3.6 * sx, 5.8, 3.6], 0.14, 0.14, dk),
    );
  P.push(legs(-1), legs(1));
  P.push(() => {
    const g = grp();
    [
      [0, 4.9, 0],
      [0, -4.9, 0],
      [4.9, 0, 1],
      [-4.9, 0, 1],
    ].forEach(([x, z, r]) => {
      const t = mesh(new THREE.TorusGeometry(4.6, 0.2, 6, 28, Math.PI), dk, x, 1.1, z);
      if (r) t.rotation.y = Math.PI / 2;
      g.add(t);
    });
    return g;
  });
  P.push(() => grp(mesh(box(10.6, 0.8, 10.6), dk, 0, 7.7, 0), mesh(box(10.8, 0.5, 10.8), m, 0, 8.3, 0)));
  P.push(() =>
    grp(
      ...S.map(([a, b]) => beam([2.9 * a, 8.4, 2.9 * b], [1.5 * a, 14.2, 1.5 * b], 0.55, 0.42, m)),
      ...[10, 12.4].map((y) => {
        const w = 2 * (2.9 - ((y - 8.4) / 5.8) * 1.4);
        return grp(
          beam([-w / 2, y, w / 2], [w / 2, y, w / 2], 0.1, 0.1, dk),
          beam([-w / 2, y, -w / 2], [w / 2, y, -w / 2], 0.1, 0.1, dk),
          beam([w / 2, y, -w / 2], [w / 2, y, w / 2], 0.1, 0.1, dk),
          beam([-w / 2, y, -w / 2], [-w / 2, y, w / 2], 0.1, 0.1, dk),
        );
      }),
    ),
  );
  P.push(() => grp(mesh(box(4.6, 0.6, 4.6), dk, 0, 14.5, 0)));
  P.push(() =>
    grp(
      ...S.map(([a, b]) => beam([1.45 * a, 14.8, 1.45 * b], [0.35 * a, 25, 0.35 * b], 0.36, 0.16, m)),
      ...[18, 21.5].map((y) => {
        const w = 2 * (1.45 - ((y - 14.8) / 10.2) * 1.1);
        return grp(
          beam([-w / 2, y, w / 2], [w / 2, y, w / 2], 0.07, 0.07, dk),
          beam([-w / 2, y, -w / 2], [w / 2, y, -w / 2], 0.07, 0.07, dk),
          beam([w / 2, y, -w / 2], [w / 2, y, w / 2], 0.07, 0.07, dk),
          beam([-w / 2, y, -w / 2], [-w / 2, y, w / 2], 0.07, 0.07, dk),
        );
      }),
    ),
  );
  P.push(() => grp(mesh(box(1.5, 0.6, 1.5), dk, 0, 25.3, 0), mesh(box(0.9, 0.8, 0.9), m, 0, 26, 0)));
  P.push(() => grp(mesh(cyl(0.05, 0.11, 3.2, 8), dk, 0, 28, 0)));
  LM.push({ P });
}
{
  // Colosseum
  const m = '#cdb58c',
    inn = '#b8a27c',
    d = '#4a4035',
    top = '#d8c7a2',
    P = [];
  P.push(() =>
    grp(mesh(cyl(9.8, 9.9, 0.6, 48), '#a39c78', 0, 0.3, 0), mesh(cyl(6, 6, 0.64, 40), '#d9cfae', 0, 0.3, 0)),
  );
  for (let k = 0; k < 3; k++) {
    const y0 = 0.6 + 3.6 * k;
    P.push(() => {
      const t = mesh(new THREE.RingGeometry(7.6, 9.15, 48), top, 0, y0 + 3.6, 0, 1);
      t.rotation.x = -Math.PI / 2;
      return grp(
        mesh(cyl(9, 9, 3.6, 48, 1), m, 0, y0 + 1.8, 0, 1),
        mesh(cyl(7.6, 7.6, 3.6, 48, 1), inn, 0, y0 + 1.8, 0, 1),
        t,
      );
    });
    P.push(() => ring(30, 9.03, y0 + 1.6, () => new THREE.Mesh(box(1, 2.5, 0.2), mat(d)), grp(), k * 0.5));
  }
  P.push(() => {
    const t = mesh(new THREE.RingGeometry(7.6, 9.2, 48), top, 0, 13.2, 0, 1);
    t.rotation.x = -Math.PI / 2;
    return grp(mesh(cyl(9, 9, 2.4, 48, 1), m, 0, 12, 0, 1), mesh(cyl(7.6, 7.6, 2.4, 48, 1), inn, 0, 12, 0, 1), t);
  });
  P.push(() => ring(30, 9.03, 12.2, () => new THREE.Mesh(box(0.55, 0.7, 0.2), mat(d)), grp(), 0.25));
  LM.push({ P, sx: 1.25 });
}
{
  // Taj Mahal
  const m = '#f1eee6',
    d = '#cfc6b3',
    pl = '#e9e4d8',
    gold = '#c9a23a',
    P = [];
  P.push(() => grp(mesh(box(23, 1.2, 23), pl, 0, 0.6, 0)));
  P.push(() =>
    grp(
      mesh(box(11, 7, 11), m, 0, 4.7, 0),
      ...[
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ].map(([a, b]) => mesh(box(1.6, 7.2, 1.6), '#e9e4d8', 5.3 * a, 4.8, 5.3 * b)),
    ),
  );
  P.push(() =>
    grp(
      ...[0, 1, 2, 3].map((i) => {
        const g = grp(
          mesh(box(3.4, 5.2, 0.3), d, 0, 4.2, 5.45),
          mesh(new THREE.ConeGeometry(1.7, 1.2, 4), d, 0, 7.3, 5.45),
        );
        g.rotation.y = (i * Math.PI) / 2;
        return g;
      }),
    ),
  );
  P.push(() =>
    grp(
      ...[0, 1, 2, 3].map((i) => {
        const g = grp(...[-3.5, 3.5].flatMap((x) => [2.8, 5.9].map((y) => mesh(box(1.4, 2.2, 0.2), d, x, y, 5.5))));
        g.rotation.y = (i * Math.PI) / 2;
        return g;
      }),
    ),
  );
  P.push(() => grp(mesh(cyl(3.1, 3.1, 2, 32), m, 0, 9.2, 0)));
  P.push(() =>
    grp(
      lathe(
        [
          [0, 0],
          [3.1, 0],
          [3.55, 1.2],
          [3.65, 2.4],
          [3.25, 3.9],
          [2.2, 5.1],
          [1, 5.9],
          [0.25, 6.5],
          [0, 6.7],
        ],
        m,
        10.2,
      ),
    ),
  );
  P.push(() =>
    grp(mesh(cyl(0.08, 0.08, 1.6, 8), gold, 0, 17.6, 0), mesh(new THREE.SphereGeometry(0.2, 12, 8), gold, 0, 18.5, 0)),
  );
  P.push(() =>
    grp(
      ...[
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ].flatMap(([a, b]) => [
        mesh(cyl(0.9, 0.9, 1.4, 8), m, 3.9 * a, 8.9, 3.9 * b),
        mesh(hemi(0.95), m, 3.9 * a, 9.6, 3.9 * b),
      ]),
    ),
  );
  const mn = (sx) => () =>
    grp(
      ...[1, -1].flatMap((b) => {
        const x = 9.7 * sx,
          z = 9.7 * b;
        return [
          mesh(cyl(0.55, 0.7, 13, 12), '#f1eee6', x, 7.7, z),
          ...[5, 9, 12.6].map((y) => mesh(cyl(0.95, 0.95, 0.22, 12), d, x, y, z)),
          mesh(cyl(0.6, 0.6, 0.8, 8), m, x, 14.6, z),
          mesh(hemi(0.68), m, x, 15, z),
        ];
      }),
    );
  P.push(mn(-1), mn(1));
  LM.push({ P });
}
{
  // Burj Khalifa
  const m = '#9fb3c6',
    lt = '#d8dee4',
    P = [];
  P.push(() => grp(mesh(cyl(7, 7.2, 0.8, 40), '#a39c78', 0, 0.4, 0)));
  const H = [7, 6.5, 6, 5.5, 5, 4.5],
    Lw = [6, 5.2, 4.4, 3.6, 2.8, 2];
  let y = 0.8;
  H.forEach((h, k) => {
    const y0 = y,
      w = 2.4 - 0.25 * k;
    y += h;
    P.push(() => {
      const g = grp(mesh(cyl(w * 0.75, w * 0.75, h, 16), m, 0, y0 + h / 2, 0));
      [0, 1, 2].forEach((i) => {
        const a = (i * Math.PI * 2) / 3,
          L = Lw[k];
        const b = mesh(box(L, h, w), m, (Math.cos(a) * L) / 2, y0 + h / 2, (Math.sin(a) * L) / 2);
        b.rotation.y = -a;
        g.add(b);
        const t = mesh(box(L + 0.05, 0.25, w + 0.05), lt, (Math.cos(a) * L) / 2, y0 + h - 0.12, (Math.sin(a) * L) / 2);
        t.rotation.y = -a;
        g.add(t);
      });
      return g;
    });
  });
  P.push(() => grp(mesh(cyl(0.05, 0.5, 9, 8), lt, 0, y + 4.5, 0)));
  LM.push({ P });
}
{
  // ===== Türkiye landmarks (3D) =====
  const LD = '#5f6872',
    GD = '#c9a23a',
    DK = '#2f2a26',
    ST = '#9c9484';
  const win = (w, h) => new THREE.Mesh(box(w, h, 0.25), mat(DK));
  const dome = (r, c, x, y, z, k = 1) => {
    const m = mesh(hemi(r), c, x, y, z);
    m.scale.y = k;
    return m;
  };
  const half = (r, c, x, y, z, ry, k = 1) => {
    const m = mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI, 0, Math.PI / 2), c, x, y, z, 1);
    m.rotation.y = ry;
    m.scale.y = k;
    return m;
  };
  const finial = (y, x = 0, z = 0, s = 1) =>
    grp(
      mesh(cyl(0.07 * s, 0.07 * s, 1.6 * s, 8), GD, x, y + 0.8 * s, z),
      mesh(new THREE.SphereGeometry(0.2 * s, 12, 8), GD, x, y + 1.7 * s, z),
    );
  const minaret = (x, z, h, r, n, c) => {
    const g = grp(
      mesh(box(r * 2.6, 1.2, r * 2.6), c, x, 0.6 + 0.6, z),
      mesh(cyl(r * 0.86, r, h, 12), c, x, 1.2 + h / 2, z),
    );
    for (let i = 1; i <= n; i++) {
      const y = 1.2 + h * (0.5 + (0.42 * i) / n);
      g.add(
        mesh(cyl(r * 1.65, r * 1.15, 0.35, 12), c, x, y, z),
        mesh(cyl(r * 1.7, r * 1.7, 0.08, 12), '#d8d2c4', x, y + 0.45, z),
      );
    }
    g.add(
      mesh(new THREE.ConeGeometry(r * 0.95, h * 0.2, 12), LD, x, 1.2 + h + h * 0.1, z),
      mesh(cyl(0.04, 0.04, 1.1, 6), GD, x, 1.2 + h * 1.2 + 0.5, z),
      mesh(new THREE.SphereGeometry(0.12, 8, 6), GD, x, 1.2 + h * 1.2 + 1.1, z),
    );
    return g;
  };
  const facesWin = (hx, hz, y, n, w, h, g) => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5;
      [
        [t * hx * 2, hz + 0.02, 0],
        [t * hx * 2, -hz - 0.02, Math.PI],
        [hx + 0.02, t * hz * 2, Math.PI / 2],
        [-hx - 0.02, t * hz * 2, -Math.PI / 2],
      ].forEach(([x, z, r]) => {
        const m = win(w, h);
        m.position.set(x, y, z);
        m.rotation.y = r;
        g.add(m);
      });
    }
    return g;
  };

  {
    // Hagia Sophia (detailed): metres -> units at 1:5 (the map scale), apse to +x, narthex to -x, north to -z
    const k = 1 / 5,
      PL = '#d49b74',
      PT = '#b9785c',
      CR = '#ead2b4',
      DKW = '#3a3029',
      LDh = '#5f6872',
      WH = '#e8e2d4',
      BR = '#a5533a',
      P = [];
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(114, 1.2, 96, ST, -4, 0, 0, { ink: 1 });
        K.box(30, 0.6, 10, '#b9ae9b', -58, 0, 0);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(66, 22, 68, PL, 1, 1.2, 0, { ink: 1 }); // aisles and galleries
        K.box(14, 18, 62, PL, -39, 1.2, 0, { ink: 1 }); // inner narthex
        K.box(7, 10, 58, PT, -49.5, 1.2, 0, { ink: 1 }); // outer narthex
        K.cyl(9, 9, 21, PL, 34, 1.2, 0, 10); // apse
        [
          [66, 1, 68, 23.2],
          [14, 0.6, 62, 19.2],
          [7, 0.6, 58, 11.2],
        ].forEach(([w, h, d, y], i) => K.box(w + 0.8, h, d + 0.8, CR, [1, -39, -49.5][i], y, 0));
        K.box(66, 1.4, 68, LDh, 1, 24.2, 0);
        K.box(14, 1.6, 62, LDh, -39, 19.8, 0);
        K.box(7, 1, 58, LDh, -49.5, 11.8, 0); // lead roofs
        [-1, 1].forEach((sz) => K.box(66.6, 0.5, 0.5, CR, 1, 12, sz * 34.1)); // string course between floors
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((sz) => {
          const z = sz * 34.3,
            ry = sz > 0 ? 0 : Math.PI;
          for (let i = 0; i < 11; i++) {
            const x = -27 + i * 5.6;
            if (Math.abs(Math.abs(x) - 17) > 5.6) K.win(2.2, 4.6, DKW, x, 3.2, z, ry);
          }
          K.sep(); // ground floor
          [-27, 0, 27.5].forEach((cx) => {
            for (let j = -1; j <= 1; j++) K.win(2.4, j ? 5 : 6.2, DKW, cx + j * 3.3, 13.6, z, ry);
          });
          K.sep();
        }); // gallery triples
        for (let j = -2; j <= 2; j++) K.win(2.4, 6, DKW, -53.2, 2.6, j * 9, -Math.PI / 2);
        K.sep(); // outer narthex
        for (let j = -3; j <= 3; j++) K.win(2.4, 5, DKW, -46.2, 12.4, j * 8, -Math.PI / 2);
        K.sep(); // narthex gallery
        [-0.55, 0, 0.55].forEach((a) =>
          K.win(2.4, 6.5, DKW, 34 + Math.cos(a) * 9.1, 9, Math.sin(a) * 9.1, Math.PI / 2 - a),
        );
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((sz) =>
          [-17, 17].forEach((x) => {
            K.box(9, 32, 13, PT, x, 1.2, sz * 40.5, { ink: 1 }); // the four great buttresses
            K.prism(
              [
                [-6.5, 0],
                [6.5, 0],
                [-6.5, 6],
              ],
              9,
              PT,
              x,
              33.2,
              sz * 40.5,
              sz > 0 ? -Math.PI / 2 : Math.PI / 2,
              'hb',
            );
          }),
        );
        [-1, 1].forEach((sz) => {
          K.box(7, 19, 8, PT, -31, 1.2, sz * 38, { ink: 1 });
          K.box(7, 17, 7, PT, 31, 1.2, sz * 37.5, { ink: 1 });
        }); // lesser and Sinan's buttresses
        [-1, 1].forEach((sz) => K.box(4, 6, 10, PT, 36, 22, sz * 24)); // flying spurs at the east end
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(33, 17, 36, PL, 0, 25.6, 0, { ink: 1 }); // square tower under the dome
        [-1, 1].forEach((sz) => {
          const z = sz * 18.1,
            ry = sz > 0 ? 0 : Math.PI;
          K.put(U.arcb(0.06, sg(24), Math.PI), CR, 0, 26, z, { ry, sx: 15.2, sy: 15.2, sz: 15.2 }); // the great arch over the tympanum
          for (let i = 0; i < 7; i++) K.win(2, 4, DKW, -12 + i * 4, 27.4, z, ry);
          for (let i = 0; i < 5; i++) K.win(2, 4, DKW, -8 + i * 4, 33, z, ry);
          for (let i = 0; i < 3; i++) K.win(1.8, 3, DKW, -4 + i * 4, 38.2, z, ry);
        });
        [-1, 1].forEach((sx) =>
          [-1, 1].forEach((sz) => {
            K.box(6.5, 20, 6.5, PT, sx * 16.2, 25.6, sz * 16.2, { ink: 1 });
            K.cone(4.6, 3, LDh, sx * 16.2, 45.6, sz * 16.2, 4, { ry: Math.PI / 4 });
          }),
        ); // corner turrets
        K.box(34, 0.8, 37, CR, 0, 42.6, 0);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((sx) => {
          const ry = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          K.half(15.5, LDh, sx * 16.5, 30, 0, ry, 0.72, 24);
          K.ribs(15.5, 10, LDh, sx * 16.5, 30, 0, 0.72, 0.22, ry - Math.PI, Math.PI);
          K.cyl(15.8, 15.8, 4.8, PL, sx * 16.5, 25.6, 0, 16, { open: 1, ds: 1 });
          for (let i = 0; i < 5; i++) {
            const a = ry - Math.PI / 2 + ((i + 0.5) / 5) * Math.PI;
            K.win(1.6, 2.6, DKW, sx * 16.5 + Math.sin(a) * 15.9, 26.6, Math.cos(a) * 15.9, a);
          }
          [-1, 1].forEach((sz) => {
            const a = sx > 0 ? (sz > 0 ? Math.PI / 4 : (3 * Math.PI) / 4) : sz > 0 ? -Math.PI / 4 : (-3 * Math.PI) / 4,
              cx = sx * 24 + Math.sin(a) * 2,
              cz = sz * 10 + Math.cos(a) * 2;
            K.cyl(7, 7, 3, PL, cx, 23.6, cz, 12, { open: 1, ds: 1 });
            K.half(7, LDh, cx, 26.6, cz, a, 0.7, 16);
          });
        });
        K.half(9, LDh, 34, 22.2, 0, Math.PI / 2, 0.72, 16);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.cyl(15.9, 16.1, 4.2, PL, 0, 43.4, 0, 40);
        K.around(40, 16.4, (x, z, a) => K.box(1.1, 4.4, 2, PT, x, 43.4, z, { ry: a }));
        K.around(40, 16.05, (x, z, a) => K.win(1.3, 2.8, DKW, x, 44, z, a), Math.PI / 40);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.dome(16.1, LDh, 0, 47.4, 0, 0.52, 40);
        K.ribs(16.1, 40, LDh, 0, 47.4, 0, 0.52, 0.22);
        K.cyl(1.6, 1.9, 0.8, LDh, 0, 55.6, 0, 10);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        minaretO(K, -49, -41, 60, 1.55, 2, WH);
        K.sep();
        minaretO(K, -49, 41, 60, 1.55, 2, WH);
        K.sep();
        minaretO(K, 39, 40, 56, 1.7, 1, BR, { c2: '#b9ae9b', trim: '#d9c8ae', facets: 10 });
        K.sep();
        minaretO(K, 38, -40, 57, 1.35, 1, WH, { facets: 16 });
        return K;
      }),
    );
    P.push(LP(() => alem(Kit(k), 0, 56.4, 0, 1.4)));
    LM.push({ P, az: 0.75 });
  }
  {
    // Blue Mosque (detailed): metres at about 1:5.5, prayer hall to -z, courtyard to +z
    const k = 1 / 5.5,
      SW = '#cfc9bb',
      TR = '#e6e1d6',
      LDb = '#5f6872',
      DKW = '#2f2a26',
      H = -32,
      P = [];
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(140, 1.2, 134, ST, 0, 0, 0, { ink: 1 });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(62, 22, 62, SW, 0, 1.2, H, { ink: 1 });
        K.box(63.2, 1, 63.2, TR, 0, 22.2, H);
        K.box(62, 0.9, 62, LDb, 0, 23.2, H);
        [-1, 1].forEach((s) => {
          for (let i = -2; i <= 2; i++) {
            K.box(2.4, 21, 1.2, TR, i * 13.5, 1.2, H + s * 31.2);
            K.box(1.2, 21, 2.4, TR, s * 31.2, 1.2, H + i * 13.5);
          }
        }); // pilasters
        [-1, 1].forEach((s) => K.box(64, 0.6, 0.8, TR, 0, 12, H + s * 31.3));
        [-1, 1].forEach((s) => K.box(0.8, 0.6, 64, TR, s * 31.3, 12, H));
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          bays = [-20.25, -6.75, 6.75, 20.25];
        const face = (f) => {
          bays.forEach((c) => [-2.6, 2.6].forEach((o) => f(c + o, 0)));
          K.sep();
          bays.forEach((c) => [-2.6, 2.6].forEach((o) => f(c + o, 1)));
          K.sep();
          bays.forEach((c) => f(c, 2));
          K.sep();
        };
        const put = (x, z, ry) => (u, row) =>
          row === 0
            ? K.box(2.2, 3.4, 0.5, DKW, ...(ry % Math.PI ? [x, 3.2, z + u] : [x + u, 3.2, z]), { ry })
            : row === 1
              ? K.win(2, 5, DKW, ...(ry % Math.PI ? [x, 9.4, z + u] : [x + u, 9.4, z]), ry, 1)
              : K.win(2.6, 4.6, DKW, ...(ry % Math.PI ? [x, 15.6, z + u] : [x + u, 15.6, z]), ry, 1);
        face(put(0, H - 31.3, Math.PI));
        face(put(31.3, H, Math.PI / 2));
        face(put(-31.3, H, -Math.PI / 2));
        bays.forEach((c) => K.win(2.4, 4, DKW, c, 15.6, H + 31.3, 0, 1));
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          z0 = 0,
          z1 = 64,
          cz = 32,
          R = [];
        [
          [0, z1 - 1, 64, 2],
          [-31, cz, 2, 64],
          [31, cz, 2, 64],
        ].forEach(([x, z, w, d]) => K.box(w, 8, d, SW, x, 1.2, z, { ink: 1 })); // outer walls
        for (let i = 0; i < 8; i++) {
          const t = -28 + i * 8;
          R.push([t, z0 + 4, 0], [t, z1 - 4, 0]);
          if (i && i < 7) {
            R.push([-27, z0 + t + 32, 1], [27, z0 + t + 32, 1]);
          }
        }
        R.forEach(([x, z]) => {
          K.cyl(2.9, 3.1, 0.9, SW, x, 9.6, z, 8);
          K.dome(2.9, LDb, x, 10.5, z, 0.7, 14);
        });
        K.box(46, 0.25, 48, '#e2ddd2', 0, 1.2, cz);
        K.box(62, 1.4, 8, SW, 0, 8.2, z0 + 4);
        K.box(62, 1.4, 8, SW, 0, 8.2, z1 - 4);
        K.box(8, 1.4, 48, SW, -27, 8.2, cz);
        K.box(8, 1.4, 48, SW, 27, 8.2, cz);
        for (let i = 0; i <= 8; i++) {
          const t = -32 + i * 8;
          [
            [t, 8.2],
            [t, z1 - 8.2],
          ].forEach(([x, z]) => {
            if (Math.abs(x) < 32) K.cyl(0.5, 0.55, 7, '#e9e4d8', x, 1.2, z, 8);
          });
        }
        for (let i = 1; i < 8; i++) {
          const t = i * 8;
          [-23.2, 23.2].forEach((x) => K.cyl(0.5, 0.55, 7, '#e9e4d8', x, 1.2, t, 8));
        }
        for (let i = 0; i < 8; i++) {
          const t = -28 + i * 8;
          K.win(6.6, 6, DKW, t, 1.2, z0 + 8.05, 0, 1, 0.2);
          K.win(6.6, 6, DKW, t, 1.2, z1 - 8.05, Math.PI, 1, 0.2);
        }
        for (let i = 1; i < 7; i++) {
          const t = i * 8 + 4;
          K.win(6.6, 6, DKW, -23.05, 1.2, t, Math.PI / 2, 1, 0.2);
          K.win(6.6, 6, DKW, 23.05, 1.2, t, -Math.PI / 2, 1, 0.2);
        }
        K.cyl(4, 4.3, 3.4, '#e9e4d8', 0, 1.2, cz, 6);
        K.cone(5, 3.2, LDb, 0, 4.6, cz, 6);
        alem(K, 0, 7.6, cz, 0.4); // ablution fountain
        K.box(12, 15, 5, SW, 0, 1.2, z1 + 0.5, { ink: 1 });
        K.win(6, 10, DKW, 0, 1.2, z1 + 3.05, 0, 1);
        K.dome(3.6, LDb, 0, 16.2, z1 + 0.5, 0.8, 14);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((a) =>
          [-1, 1].forEach((b) => {
            const x = a * 12.2,
              z = H + b * 12.2;
            K.cyl(2.7, 3, 10, SW, x, 23.6, z, 8, { ink: 1 });
            K.cyl(3.1, 3.1, 0.6, TR, x, 33.6, z, 8);
            K.dome(2.6, LDb, x, 34.2, z, 0.9, 12);
            alem(K, x, 36.4, z, 0.35);
            K.cyl(7.2, 7.4, 2.6, SW, a * 22.5, 23.6, H + b * 22.5, 16);
            K.dome(7.2, LDb, a * 22.5, 26.2, H + b * 22.5, 0.62, 18);
          }),
        );
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ].forEach(([a, b]) => {
          const x = a * 11.9,
            z = H + b * 11.9,
            ry = Math.atan2(a, b);
          K.cyl(12, 12, 4.2, SW, x, 23.6, z, 24, { open: 1, ds: 1 });
          K.half(11.9, LDb, x, 27.8, z, ry, 0.78, 24);
          for (let i = 0; i < 7; i++) {
            const t = ry - Math.PI / 2 + ((i + 0.5) / 7) * Math.PI;
            K.win(1.3, 2.2, DKW, x + Math.sin(t) * 12.05, 24.4, z + Math.cos(t) * 12.05, t, 1);
          }
          [-1, 1].forEach((s) => {
            const t = ry + (s * Math.PI) / 3.2,
              ex = x + Math.sin(t) * 8.5,
              ez = z + Math.cos(t) * 8.5;
            K.cyl(5.2, 5.2, 2.2, SW, ex, 23.6, ez, 12, { open: 1, ds: 1 });
            K.half(5.2, LDb, ex, 25.8, ez, t, 0.75, 14);
          });
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(25, 4.4, 25, SW, 0, 27.4, H, { ink: 1 });
        K.box(25.8, 0.6, 25.8, TR, 0, 31.6, H);
        K.cyl(12.4, 12.6, 3.8, SW, 0, 31.8, H, 32);
        K.around(28, 12.9, (x, z, a) => K.box(1, 3.8, 1.6, SW, x, 31.8, H + z, { ry: a }));
        K.around(28, 12.45, (x, z, a) => K.win(1.2, 2.6, DKW, x, 32.3, H + z, a, 1), Math.PI / 28);
        K.cyl(12.8, 12.8, 0.5, TR, 0, 35.6, H, 32);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.dome(12.3, LDb, 0, 36, H, 0.6, 40);
        K.cyl(1.4, 1.7, 0.6, LDb, 0, 43.3, H, 10);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [
          [-1, -64.5],
          [1, -64.5],
          [-1, 0.5],
          [1, 0.5],
        ].forEach(([a, z]) => {
          minaretO(K, a * 34.5, z, 64, 1.45, 3, '#e3ddd0', { facets: 16 });
          K.sep();
        });
        minaretO(K, -34.5, 64.5, 58, 1.45, 2, '#e3ddd0', { facets: 16 });
        K.sep();
        minaretO(K, 34.5, 64.5, 58, 1.45, 2, '#e3ddd0', { facets: 16 });
        return K;
      }),
    );
    P.push(LP(() => alem(Kit(k), 0, 43.8, H, 1.3)));
    LM.push({ P, az: 0.75 });
  }
  {
    // Maiden's Tower (detailed): metres at 1:3 on its islet
    const k = 1 / 3,
      W = '#f1eee6',
      SQ = '#b9ae9b',
      TR = '#ddd6c8',
      LDm = '#5f6872',
      DKW = '#2f2a26',
      P = [],
      tx = 8.5;
    P.push(
      LP(() => {
        const K = Kit(k);
        K.cyl(34.5, 34.5, 0.45, '#6fa7b0', 0, 0, 0, 40);
        [
          [0, 0, 17],
          [9, 6, 12],
          [-9, -4, 13],
          [4, -9, 11],
          [-6, 10, 9],
        ].forEach(([x, z, s]) =>
          K.put(new THREE.DodecahedronGeometry(1, 0), '#8f8a80', x, 0.6, z, { sx: s, sy: s * 0.24, sz: s }),
        );
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.cyl(19.6, 21, 3, SQ, 0, 0, 0, 12, { ink: 1 });
        K.cyl(19.6, 19.6, 0.4, TR, 0, 3, 0, 12);
        K.cyl(19.3, 19.3, 0.9, TR, 0, 3.4, 0, 12, { open: 1, ds: 1 });
        K.box(8, 1.2, 6, SQ, 22, 0, 4);
        for (let i = 0; i < 3; i++) K.box(2.2, 0.3, 6, TR, 24.6 + i * 1.2, 1.2 - i * 0.3, 4);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(19, 6.6, 15, W, -5, 3.4, 0, { ink: 1 });
        K.box(19.6, 0.5, 15.6, TR, -5, 3.4, 0);
        K.box(19.5, 0.35, 15.5, TR, -5, 6.6, 0);
        K.box(19.8, 0.6, 15.8, TR, -5, 9.8, 0);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(8, 12.6, 8, W, tx, 3.4, 0, { ink: 1 });
        [
          [4.5, 4.5],
          [4.5, -4.5],
          [12.5, 4.5],
          [12.5, -4.5],
        ].forEach(([x, z]) => K.box(0.7, 12.6, 0.7, SQ, x, 3.4, z));
        K.box(8.6, 0.5, 8.6, TR, tx, 9.8, 0);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((s) => {
          for (let i = 0; i < 5; i++) {
            const x = -12.5 + i * 3.7;
            [4, 7.2].forEach((y) => K.win(1.3, 2.2, DKW, x, y, s * 7.55, s > 0 ? 0 : Math.PI));
          }
          K.sep();
        });
        [-4.5, -1.5, 1.5, 4.5].forEach((z) =>
          [4, 7.2].forEach((y) => K.win(1.3, 2.2, DKW, -14.55, y, z, -Math.PI / 2)),
        );
        K.sep();
        [
          [0, 1],
          [0, -1],
          [1, 0],
        ].forEach(([a, b]) => {
          [5, 11.2, 13.6].forEach((y, j) =>
            K.win(1.4, j ? 1.9 : 2.6, DKW, tx + a * 4.05, y, b * 4.05, Math.atan2(a, b)),
          );
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(21, 0.4, 17, LDm, -5, 10.4, 0);
        K.cone(14.5, 2.7, LDm, -5, 10.8, 0, 4, { ry: Math.PI / 4, sz: 0.8 });
        K.box(0.6, 2.2, 0.6, TR, -9, 11.6, -3);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(10, 0.5, 10, TR, tx, 16, 0);
        K.around(28, 4.8, (a, b) => K.box(0.15, 1, 0.15, TR, tx + a, 16.5, b));
        K.cyl(4.85, 4.85, 0.12, TR, tx, 17.45, 0, 12, { open: 1 });
        K.cyl(3.4, 3.4, 3.2, W, tx, 16.5, 0, 8, { ink: 1 });
        K.around(8, 3.42, (a, b, t) => K.win(1.1, 2, DKW, tx + a, 17.1, b, t));
        K.cyl(3.8, 3.8, 0.4, TR, tx, 19.7, 0, 8);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.dome(3.6, LDm, tx, 20.1, 0, 0.8, 20);
        K.cyl(0.85, 0.85, 1.5, W, tx, 22.7, 0, 8);
        K.cone(1.05, 1.9, LDm, tx, 24.2, 0, 8);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.cyl(0.12, 0.14, 4.4, TR, tx, 25.8, 0, 6);
        K.box(2.6, 1.7, 0.08, '#c8102e', tx + 1.35, 28.4, 0);
        K.put(U.arcb(0.22, sg(10), Math.PI * 1.5), '#f4f2ec', tx + 1.1, 29.25, 0.06, {
          rz: -Math.PI * 0.25,
          sx: 0.38,
          sy: 0.38,
          sz: 0.1,
        });
        return K;
      }),
    );
    LM.push({ P, az: -1.15, noPlot: 1 });
  }
  {
    // Topkapı Palace (detailed): Gate of Salutation, Imperial Council, kitchens and the Tower of Justice; metres at 1:5, gate faces +z
    const k = 1 / 5,
      W = '#ebe6da',
      TR = '#d8d2c4',
      LDt = '#5f6872',
      DKW = '#2f2a26',
      P = [];
    const merl = (K, x0, x1, y, z, ax) => {
      for (let t = x0; t < x1; t += 2.2) K.box(ax ? 0.9 : 1.2, 1.3, ax ? 1.2 : 0.9, W, ax ? z : t, y, ax ? t : z);
    };
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(126, 1.2, 86, ST, 0, 0, 0, { ink: 1 });
        K.box(30, 0.4, 16, '#b9ae9b', 0, 1.2, 36);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [
          [-34, 40],
          [34, 40],
        ].forEach(([x, w]) => {
          K.box(w, 12, 8, W, x, 1.2, 27.5, { ink: 1 });
          K.box(w + 0.6, 0.6, 8.6, TR, x, 13.2, 27.5);
          merl(K, x - w / 2 + 1, x + w / 2, 13.8, 31.4);
          merl(K, x - w / 2 + 1, x + w / 2, 13.8, 23.6);
        });
        K.box(22, 15, 9, W, 0, 1.2, 27.5, { ink: 1 });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-15, 15].forEach((x) => {
          K.cyl(5, 5.3, 22, W, x, 1.2, 30, 8, { ink: 1 });
          K.cyl(5.6, 5.6, 0.8, TR, x, 23.2, 30, 8);
          K.cyl(5.3, 5, 1.4, TR, x, 21.8, 30, 8);
          for (let i = 0; i < 3; i++)
            K.box(0.8, 1.8, 0.3, DKW, x + Math.sin(i * 0.9 - 0.9) * 5.2, 15, 30 + Math.cos(i * 0.9 - 0.9) * 5.2, {
              ry: i * 0.9 - 0.9,
            });
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.win(6, 9, DKW, 0, 1.2, 32.1, 0);
        K.put(U.arcb(0.08, sg(14), Math.PI), TR, 0, 7.2, 32.15, { sx: 3.6, sy: 3.6, sz: 3.6 });
        K.box(8, 2.4, 0.3, '#2e4b3c', 0, 11.2, 32.2);
        K.box(6.4, 0.5, 0.32, GOLD, 0, 12.2, 32.25);
        K.box(26, 0.5, 7, LDt, 0, 15.4, 34.6, { rx: 0.2 });
        for (let i = -3; i <= 3; i++) K.box(0.4, 0.4, 4.5, '#8a6a48', i * 3.8, 14.6, 33.4, { rx: 0.5 });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-15, 15].forEach((x) => {
          K.cone(5.9, 11, LDt, x, 24, 30, 8);
          alem(K, x, 34.6, 30, 0.7);
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(28, 8, 18, W, -20, 1.2, -10, { ink: 1 });
        K.box(34, 0.8, 24, LDt, -20, 9.2, -10);
        K.cone(19, 3, LDt, -20, 10, -10, 4, { ry: Math.PI / 4, sz: 0.7 }); // Imperial Council (Kubbealtı)
        [-28, -20, -12].forEach((x) => {
          K.cyl(4, 4.2, 1.4, W, x, 11.2, -12, 10);
          K.dome(4, LDt, x, 12.6, -12, 0.7, 14);
          alem(K, x, 15.3, -12, 0.3);
        });
        for (let i = 0; i < 8; i++) K.cyl(0.45, 0.5, 7, '#e9e4d8', -32.5 + i * 3.6, 1.2, 0, 8);
        K.box(40, 10, 22, W, 30, 1.2, -12, { ink: 1 });
        K.box(46, 0.8, 28, LDt, 30, 11.2, -12);
        K.cone(26, 4.5, LDt, 30, 12, -12, 4, { ry: Math.PI / 4, sx: 1.05, sz: 0.66 });
        for (let i = 0; i < 9; i++) [2.2, 6.2].forEach((y) => K.box(1.6, 2.6, 0.3, DKW, 13.6 + i * 4.1, 1.2 + y, -0.9));
        K.box(26, 7, 16, W, -6, 1.2, -34, { ink: 1 });
        K.box(30, 0.7, 20, LDt, -6, 8.2, -34);
        K.cyl(5, 5.2, 1.2, W, -6, 8.9, -34, 12);
        K.dome(5, LDt, -6, 10.1, -34, 0.75, 16);
        alem(K, -6, 13.8, -34, 0.35);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        for (let i = 0; i < 8; i++) {
          const x = 12 + i * 5.4;
          K.box(5.2, 9, 12, W, x, 1.2, -31, { ink: 1 });
          K.cyl(2.2, 2.4, 0.8, W, x, 10.2, -31, 10);
          K.dome(2.2, LDt, x, 11, -31, 0.8, 12);
          K.cyl(0.9, 0.9, 6, W, x, 12.4, -31, 8);
          K.cyl(1.2, 1.2, 0.5, TR, x, 18.2, -31, 8);
          K.cone(1.1, 1.2, LDt, x, 18.7, -31, 8);
          K.sep();
        }
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          x = -40,
          z = -10;
        K.box(10, 22, 10, W, x, 1.2, z, { ink: 1 });
        K.box(11.4, 1, 11.4, TR, x, 23.2, z);
        K.box(11, 9, 11, W, x, 24.2, z, { ink: 1 });
        K.box(12, 1, 12, TR, x, 33.2, z);
        [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ].forEach(([a, b]) => {
          const ry = Math.atan2(a, b);
          for (let i = -1; i <= 1; i++) {
            const u = i * 3.3;
            K.win(1.9, 5.6, DKW, x + a * 5.52 + b * u, 25.6, z + b * 5.52 + a * u, ry);
            K.box(0.6, 8, 0.4, TR, x + a * 5.6 + b * (u + 1.65), 24.4, z + b * 5.6 + a * (u + 1.65), { ry });
          }
          [8, 15].forEach((y) => K.win(1.2, 2.8, DKW, x + a * 5.05, y, z + b * 5.05, ry));
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          x = -40,
          z = -10;
        K.cyl(5.2, 5.2, 2.2, W, x, 34.2, z, 8);
        K.cone(5.8, 11, LDt, x, 36.4, z, 8);
        alem(K, x, 47.2, z, 0.8);
        return K;
      }),
    );
    LM.push({ P, az: 0.5 });
  }
  {
    // Dolmabahçe Palace (detailed): central block with the Ceremonial Hall; metres at 1:6, sea facade to +z
    const k = 1 / 6,
      W = '#f1eee6',
      C = '#e2d7c2',
      C2 = '#d6c8ad',
      LDd = '#5f6872',
      DKW = '#3a3632',
      P = [],
      bays = [];
    for (let i = 0; i < 10; i++) {
      const x = 27 + i * 5;
      bays.push(x, -x);
    }
    const hood = (K, x, y, z, ry, w) => {
      K.box(w + 0.9, 0.35, 0.5, C, x, y, z, { ry });
      K.prism(
        [
          [-w / 2 - 0.4, 0],
          [w / 2 + 0.4, 0],
          [0, 0.9],
        ],
        0.4,
        C,
        x,
        y + 0.35,
        z,
        ry,
        'hd' + w,
      );
    };
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(158, 1.2, 64, ST, 0, 0, 0, { ink: 1 });
        K.box(158, 0.8, 6, '#b9ae9b', 0, 0, 33);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((s) => {
          K.box(52, 8.6, 40, W, s * 50, 1.2, 0, { ink: 1 });
          for (let y = 2.4; y < 9.6; y += 1.2) K.box(52.2, 0.18, 40.2, C, s * 50, y, 0);
          K.box(10, 8.6, 42, W, s * 72, 1.2, 0, { ink: 1 });
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        bays.forEach((x) => {
          if (Math.abs(x) > 71) return;
          [-1.9, 1.9].forEach((o) => K.cyl(0.32, 0.36, 7.6, C, x + o + 2.5 * Math.sign(x), 1.6, 20.6, 10));
        });
        [-1, 1].forEach((s) => [-1, 1].forEach((t) => K.cyl(0.38, 0.42, 7.6, C, s * 72 + t * 3.6, 1.6, 21.6, 10)));
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((s) => {
          K.box(52.8, 0.9, 40.8, C, s * 50, 9.8, 0);
          K.box(52, 8.4, 40, W, s * 50, 10.7, 0, { ink: 1 });
          K.box(10.8, 0.9, 42.8, C, s * 72, 9.8, 0);
          K.box(10, 8.4, 42, W, s * 72, 10.7, 0, { ink: 1 });
        });
        bays.forEach((x) => {
          if (Math.abs(x) > 71) return;
          [-1.9, 1.9].forEach((o) => K.box(0.7, 8.2, 0.5, C, x + o + 2.5 * Math.sign(x), 10.8, 20.2));
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [
          [20.05, 0],
          [-20.05, Math.PI],
        ].forEach(([z, ry]) => {
          [2.4, 11.6].forEach((y) => {
            bays.forEach((x) => {
              if (Math.abs(x) > 66) return;
              const xx = x + 2.5 * Math.sign(x);
              K.win(2.2, 5.2, DKW, xx, y, z, ry);
              hood(K, xx, y + 5.4, z + (ry ? -0.15 : 0.15), ry, 2.2);
            });
            K.sep();
          });
        });
        [-1, 1].forEach((s) =>
          [2.4, 11.6].forEach((y) =>
            [-1.8, 1.8].forEach((o) => {
              K.win(2, 5, DKW, s * 72 + o, y, 21.05, 0);
            }),
          ),
        );
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(48, 26, 56, W, 0, 1.2, -2, { ink: 1 });
        K.box(30, 22, 4, W, 0, 1.2, 27, { ink: 1 });
        [-1, 0, 1].forEach((i) => {
          K.win(4, 12, DKW, i * 8, 4, 29.05, 0);
          K.win(3.4, 6, DKW, i * 8, 17.2, 29.05, 0);
        });
        [-15.5, -11.6, 11.6, 15.5, -4, 4].forEach((x) => K.cyl(0.55, 0.6, 20.6, C, x, 1.6, 29.6, 12));
        [
          [24.05, Math.PI / 2],
          [-24.05, -Math.PI / 2],
        ].forEach(([x, ry]) => [-20, -8, 4, 16].forEach((z) => [4, 16].forEach((y) => K.win(3, 7, DKW, x, y, z, ry))));
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((s) => {
          K.box(53.6, 1.2, 41.6, C, s * 50, 19.1, 0);
          K.box(11.6, 1.2, 43.6, C, s * 72, 19.1, 0);
          for (let x = 27; x < 76; x += 1.5) K.cyl(0.22, 0.26, 1.4, C, s * x, 20.3, 20.4, 6);
          K.box(49, 0.4, 0.7, C, s * 51.5, 21.7, 20.4);
          [30, 45, 60].forEach((x) => {
            K.cyl(0.5, 0.35, 1.2, C, s * x, 22.1, 20.4, 8);
            K.sph(0.45, C, s * x, 23.7, 20.4, 8);
          });
          K.prism(
            [
              [-6.5, 0],
              [6.5, 0],
              [0, 4],
            ],
            1,
            C,
            s * 72,
            20.3,
            21.3,
            0,
            'dpw',
          );
        });
        K.box(49.6, 1.4, 57.6, C, 0, 27.2, -2);
        K.box(31.6, 1.2, 5.6, C, 0, 23.2, 27);
        K.prism(
          [
            [-16, 0],
            [16, 0],
            [0, 6.5],
          ],
          1.4,
          C,
          0,
          24.4,
          28.4,
          0,
          'dpc',
        );
        K.put(U.cyl(1, sg(16)), '#2e4b3c', 0, 26.8, 29.1, { rx: Math.PI / 2, sx: 1.7, sy: 0.3, sz: 1.7 });
        K.put(U.arcb(0.1, sg(16), Math.PI * 2), GOLD, 0, 26.8, 29.3, { sx: 1.7, sy: 1.7, sz: 1.7 });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(46, 0.6, 54, LDd, 0, 28.6, -2);
        K.cone(34, 5, LDd, 0, 29.2, -2, 4, { ry: Math.PI / 4, sz: 1.12 });
        K.cyl(11.5, 12, 2.4, W, 0, 31.4, -2, 24);
        K.around(16, 11.7, (x, z, a) => K.win(1.6, 1.9, DKW, x, 31.6, -2 + z, a));
        K.dome(11.6, LDd, 0, 33.8, -2, 0.42, 32);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.cyl(1.6, 1.8, 1.2, LDd, 0, 38.6, -2, 10);
        alem(K, 0, 39.8, -2, 0.7);
        return K;
      }),
    );
    LM.push({ P, az: 0.4 });
  }
  {
    // Anıtkabir (Hall of Honour, detailed): metres at 1:5, the 42-step stair and the square to +z
    const k = 1 / 5,
      TV = '#d8cbb0',
      TS = '#cdbf9f',
      TL = '#e6dcc6',
      BZ = '#5a4a36',
      DKW = '#2f2a26',
      SQ1 = '#e2d8c4',
      SQ2 = '#9a8f7c',
      SQ3 = '#a5685a',
      P = [];
    const cx0 = -19.6,
      dxF = 5.6,
      z0 = -27.3,
      dzS = 4.2; // peristyle: 8 pillars front and back, 14 down each side
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(60, 0.5, 98, SQ1, 0, 0, 4, { ink: 1 }); // paving of the hall terrace and the square edge
        for (let i = -5; i <= 5; i++) K.box(0.4, 0.06, 96, i % 5 ? SQ2 : SQ3, i * 5.4, 0.5, 4); // kilim-like stripes in the stone
        for (let j = -8; j <= 9; j++) K.box(58, 0.06, 0.4, j % 3 ? SQ2 : SQ3, 0, 0.5, j * 5.4 + 4);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(51.4, 3.4, 62, TS, 0, 0.5, 0, { ink: 1 });
        K.box(52.2, 0.5, 62.8, TL, 0, 3.9, 0); // lower podium with its coping
        K.box(46, 3, 57.2, TV, 0, 4.4, 0, { ink: 1 });
        K.box(46.8, 0.45, 58, TL, 0, 7.4, 0); // upper podium, floor of the colonnade at 7.85
        for (let i = 0; i < 9; i++) [-1, 1].forEach((s) => K.box(0.25, 2.4, 2.4, TS, s * 25.8, 0.9, -24 + i * 6)); // panel ribs on the podium sides
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        for (let i = 0; i < 42; i++) {
          const d = 14 - i * 0.33;
          K.box(40, 0.176, d, i % 2 ? TL : TV, 0, 0.5 + i * 0.176, 31 + d / 2);
        } // 42 steps in one broad flight
        K.box(11, 7.3, 6.5, TS, 0, 0.5, 41, { ink: 1 });
        K.box(11.6, 0.4, 7.1, TL, 0, 7.8, 41); // the rostrum standing out of the stair
        K.box(7, 2.2, 0.2, '#b8a989', 0, 4.4, 44.3); // its relief panel
        [-1, 1].forEach((s) => {
          K.prism(
            [
              [0, 0],
              [0, 7.75],
              [-14, 0.9],
              [-14, 0],
            ],
            2.2,
            TS,
            s * 21.1,
            0.5,
            31,
            Math.PI / 2,
            'ancheek',
          );
        }); // sloping stair cheeks
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(30, 15, 42, TS, 0, 7.85, -4, { ink: 1 }); // the hall (cella)
        K.box(6, 10.5, 0.6, BZ, 0, 7.85, 17.1);
        K.box(6.8, 0.6, 0.7, TL, 0, 18.35, 17.1); // bronze door and its lintel
        [-1, 1].forEach((s) => {
          K.box(7.5, 5, 0.25, TL, s * 9.5, 11.5, 17.05);
          for (let r = 0; r < 6; r++) K.box(6, 0.18, 0.06, DKW, s * 9.5, 12.1 + r * 0.68, 17.2);
        }); // inscription panels
        [-1, 1].forEach((s) => {
          for (let i = 0; i < 5; i++) K.box(0.3, 8, 2.6, TV, s * 15.1, 9.5, -20 + i * 8);
        }); // pilasters on the side walls
        for (let i = 0; i < 5; i++) K.box(2.6, 8, 0.3, TV, -10 + i * 5, 9.5, -25.1);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          pil = (x, z) => {
            K.box(1.9, 0.5, 1.9, TL, x, 7.85, z);
            K.box(1.5, 13.3, 1.5, TV, x, 8.35, z, { ink: 1 });
            K.box(1.9, 0.6, 1.9, TL, x, 21.65, z);
          };
        for (let i = 0; i < 8; i++) pil(cx0 + i * dxF, -z0);
        K.sep(); // front row (to the square)
        for (let i = 0; i < 8; i++) pil(cx0 + i * dxF, z0);
        K.sep(); // back row
        [-1, 1].forEach((s) => {
          for (let j = 1; j < 7; j++) pil(s * -cx0, z0 + j * dzS);
          K.sep();
          for (let j = 7; j < 13; j++) pil(s * -cx0, z0 + j * dzS);
          K.sep();
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(41.8, 2.2, 57.4, TV, 0, 22.25, 0, { ink: 1 }); // architrave all round
        [-1, 1].forEach((s) => {
          for (let i = 0; i < 28; i++) {
            K.box(0.7, 0.7, 0.08, i % 2 ? SQ3 : DKW, -19 + i * 1.4, 23.2, s * 28.75);
          }
          for (let i = 0; i < 40; i++) K.box(0.08, 0.7, 0.7, i % 2 ? SQ3 : DKW, s * 20.95, 23.2, -27.3 + i * 1.4);
        }); // band of Turkish motifs
        K.box(43.4, 0.9, 59, TL, 0, 24.45, 0); // cornice
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(36, 1.8, 51.6, TS, 0, 25.35, 0, { ink: 1 });
        K.box(36.6, 0.35, 52.2, TL, 0, 27.15, 0); // stepped attic
        K.box(30, 1.5, 45, TV, 0, 27.5, -1, { ink: 1 });
        K.box(30.5, 0.3, 45.5, TL, 0, 29, -1);
        K.box(26, 0.25, 40, '#b6ab92', 0, 29.3, -1); // flat roof
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          x = -27,
          z = 50;
        K.cyl(1.6, 1.9, 1.4, TS, x, 0.5, z, 12);
        K.cyl(1.1, 1.2, 1, TL, x, 1.9, z, 12);
        K.cyl(0.18, 0.32, 30, '#8e9399', x, 2.9, z, 10);
        K.sph(0.45, GOLD, x, 33, z, 10);
        K.box(6, 4, 0.12, '#c8102e', x + 3.2, 28.6, z);
        K.put(U.cyl(1, sg(16)), '#f4f1ec', x + 2.3, 30.6, z, { rx: Math.PI / 2, sx: 1, sy: 0.14, sz: 1 }); // flag with a white disc for the crescent and star
        K.put(U.cyl(1, sg(16)), '#c8102e', x + 2.55, 30.6, z, { rx: Math.PI / 2, sx: 0.82, sy: 0.16, sz: 0.82 });
        return K;
      }),
    );
    LM.push({ P, az: 0.55, el: 0.3 });
  }
  {
    // Library of Celsus (detailed): metres at 1:2, the two-storey façade to +z
    const k = 1 / 2,
      MB = '#ece6d8',
      MS = '#ddd5c4',
      MC = '#f2ede2',
      MR = '#cfc6b3',
      DKW = '#3a332c',
      P = [];
    const lowX = [-8.6, -2.9, 2.9, 8.6],
      upX = [-5.75, 0, 5.75],
      CW = 0.85; // pair centres; columns stand .85 either side
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(26, 0.4, 24, '#cfc4ad', 0, 0, 1, { ink: 1 }); // marble paving of the forecourt
        for (let i = -6; i <= 6; i++) K.box(0.06, 0.04, 24, '#b9ae98', i * 2, 0.4, 1);
        for (let j = -5; j <= 6; j++) K.box(26, 0.04, 0.06, '#b9ae98', 0, 0.4, j * 2 + 1);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        for (let i = 0; i < 9; i++) {
          const zf = 8.2 + (8 - i) * 0.35;
          K.box(21.6, 0.18, zf - 3.7, i % 2 ? MS : MB, 0, 0.4 + i * 0.18, (zf + 3.7) / 2);
        } // nine steps up to the podium
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(21, 15.2, 1.6, MS, 0, 2, 4.5, { ink: 1 }); // the façade wall
        [
          [-1, 1],
          [1, 1],
        ].forEach(([s]) => K.box(1.4, 5.2, 13, '#d3cab6', s * 9.8, 2, -3.6)); // ruined side walls of the reading hall
        K.box(21, 3, 1.4, '#d3cab6', 0, 2, -9.4);
        K.box(5, 1.6, 1.4, '#d3cab6', -6, 5, -9.4);
        K.box(2.4, 5.2, 0.3, DKW, 0, 2, 5.35);
        K.box(3.4, 0.55, 0.45, MB, 0, 7.2, 5.45);
        [-1, 1].forEach((s) => K.box(0.4, 5.2, 0.4, MB, s * 1.4, 2, 5.45)); // central door, frame and lintel
        [-5.75, 5.75].forEach((x) => {
          K.box(1.9, 4.3, 0.3, DKW, x, 2, 5.35);
          K.box(2.8, 0.5, 0.45, MB, x, 6.3, 5.45);
          [-1, 1].forEach((s) => K.box(0.35, 4.3, 0.4, MB, x + s * 1.12, 2, 5.45));
        });
        upX.forEach((x) => {
          K.box(1.6, 2.8, 0.3, DKW, x, 12, 5.35);
          K.box(2.2, 0.35, 0.45, MB, x, 14.8, 5.45);
        }); // upper windows
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        lowX.forEach((cx) => {
          K.box(2.9, 1.6, 1.9, MB, cx, 2, 6.95, { ink: 1 });
          K.box(3.1, 0.3, 2.1, MC, cx, 3.6, 6.95); // projecting pedestal
          [-CW, CW].forEach((o) => {
            K.cyl(0.36, 0.42, 0.4, MC, cx + o, 3.9, 6.95, 12);
            K.cyl(0.33, 0.38, 5.3, MC, cx + o, 4.3, 6.95, 14);
            K.box(0.95, 0.5, 0.95, MC, cx + o, 9.6, 6.95);
          }); // base, shaft, capital
          K.sep();
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        lowX.forEach((cx) => {
          K.box(3, 0.5, 1.9, MB, cx, 10.1, 6.85);
          K.box(3.2, 0.35, 2.05, MC, cx, 10.6, 6.85);
          K.box(3.3, 0.3, 2.2, MS, cx, 10.95, 6.85);
        }); // entablature blocks over the pairs
        K.box(21, 0.9, 0.6, MB, 0, 10.1, 5.6);
        K.box(21.2, 0.3, 0.8, MC, 0, 11, 5.6); // recessed band between them
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        lowX.forEach((cx) => {
          K.box(1.3, 3.6, 0.35, '#4a423a', cx, 4.3, 5.45);
          K.win(1.3, 3.8, '#4a423a', cx, 4.3, 5.5, 0, 0, 0.1); // niche
          K.box(0.9, 0.4, 0.7, MR, cx, 4.3, 5.85);
          K.cyl(0.32, 0.42, 2.2, MR, cx, 4.7, 5.85, 10);
          K.sph(0.27, MR, cx, 7.2, 5.85, 10);
          K.box(0.7, 0.25, 0.3, MR, cx, 6.6, 5.85);
        }); // the four Virtues
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        upX.forEach((cx) => {
          // the upper pairs span between the lower ones, each column above a lower column
          [-2.05, 2.05].forEach((o) => {
            K.box(0.95, 0.8, 1.1, MB, cx + o, 11.25, 6.85);
            K.cyl(0.3, 0.35, 0.3, MC, cx + o, 12.05, 6.85, 12);
            K.cyl(0.27, 0.31, 3.9, MC, cx + o, 12.35, 6.85, 14);
            K.box(0.8, 0.4, 0.8, MC, cx + o, 16.25, 6.85);
          });
          K.box(5.2, 0.45, 1.3, MB, cx, 16.65, 6.75);
          K.sep();
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-5.75, 5.75].forEach((cx) => {
          K.prism(
            [
              [-2.7, 0],
              [2.7, 0],
              [0, 1.35],
            ],
            1.2,
            MC,
            cx,
            17.1,
            6.75,
            0,
            'cetri',
          );
          K.prism(
            [
              [-2.2, 0.2],
              [2.2, 0.2],
              [0, 1.08],
            ],
            0.1,
            MS,
            cx,
            17.1,
            7.38,
            0,
            'cetri2',
          );
        }); // triangular pediments
        {
          const seg = [];
          for (let i = 0; i <= 12; i++) {
            const t = 0.733 + (i / 12) * (Math.PI - 1.466);
            seg.push([+(3.64 * Math.cos(t)).toFixed(3), +(-2.44 + 3.64 * Math.sin(t)).toFixed(3)]);
          }
          K.prism(seg, 1.2, MC, 0, 17.1, 6.75, 0, 'ceseg');
        }
        K.box(5.6, 0.25, 1.3, MB, 0, 17.1, 6.75); // segmental pediment in the middle
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(21.4, 0.5, 1.9, MB, 0, 17.2, 4.6);
        K.box(21.8, 0.25, 2.1, MC, 0, 17.7, 4.6);
        for (let i = 0; i < 22; i++) K.box(0.35, 0.2, 0.3, MC, -10.5 + i * 1, 16.95, 5.55);
        return K;
      }),
    ); // top cornice with dentils
    LM.push({ P, az: 0.3, el: 0.28, plot: 6 });
  }
  {
    // Selimiye Mosque (detailed): metres at 1:5, prayer hall to -z (qibla), courtyard to +z
    const k = 1 / 5,
      SW = '#d9c39b',
      TR = '#e8d9b8',
      LDs = '#5f6872',
      DKW = '#2f2a26',
      MN = '#e3d4b5',
      H = -23,
      P = [];
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(78, 1.2, 106, '#a99c82', 0, 0, 1, { ink: 1 });
        K.box(60, 0.2, 48, '#e2d6bd', 0, 1.2, 24);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(60, 20, 46, SW, 0, 1.2, H, { ink: 1 });
        K.box(61, 0.8, 47, TR, 0, 21.2, H);
        K.box(60, 0.6, 46, LDs, 0, 22, H); // prayer hall with cornice and lead roof
        [-1, 1].forEach((s) => {
          for (let i = 0; i < 7; i++) {
            K.box(1.4, 20, 1, TR, -27 + i * 9, 1.2, H + s * 23.2);
          }
          for (let i = 0; i < 5; i++) K.box(1, 20, 1.4, TR, s * 30.2, 1.2, H - 18 + i * 9);
        }); // pilasters
        K.sep();
        [-1, 1].forEach((s) => {
          const x = s * 32.6;
          K.box(5.2, 12, 40, SW, x, 1.2, H, { ink: 1 });
          K.box(5.8, 0.6, 40.6, TR, x, 13.2, H);
          K.prism(
            [
              [-2.9, 0],
              [2.9, 0],
              [-2.9, 1.6],
            ].map(([a, b]) => [a * s, b]),
            40.6,
            LDs,
            x,
            13.8,
            H,
            0,
            'segal' + s,
          ); // two-storey side galleries
          for (let i = 0; i < 9; i++) {
            const z = H - 17.6 + i * 4.4;
            K.win(2.6, 4.6, DKW, x + s * 2.65, 1.2, z, (s * Math.PI) / 2, 0, 0.3);
            K.win(2.2, 3.6, DKW, x + s * 2.65, 7.2, z, (s * Math.PI) / 2, 0, 0.3);
          }
        });
        K.sep();
        [
          [0, 46.8, 60, 2.4],
          [-28.8, 24, 2.4, 48],
          [28.8, 24, 2.4, 48],
        ].forEach(([x, z, w, d]) => K.box(w, 9, d, SW, x, 1.2, z, { ink: 1 })); // courtyard walls
        [
          [0, 4, 52, 8],
          [0, 44, 52, 8],
          [-24, 24, 8, 32],
          [24, 24, 8, 32],
        ].forEach(([x, z, w, d]) => {
          K.box(w, 0.9, d, SW, x, 8.4, z);
        }); // portico roofs
        const D = [];
        for (let i = 0; i < 7; i++) {
          D.push([-24 + i * 8, 4], [-24 + i * 8, 44]);
        }
        for (let j = 1; j < 5; j++) {
          D.push([-24, 4 + j * 8], [24, 4 + j * 8]);
        }
        D.forEach(([x, z]) => {
          K.cyl(3.3, 3.5, 1, SW, x, 9.3, z, 8);
          K.dome(3.3, LDs, x, 10.3, z, 0.72, 14);
        });
        for (let i = 0; i <= 7; i++) {
          [8.2, 39.8].forEach((z) => K.cyl(0.45, 0.5, 7.2, '#ece4d4', -28 + i * 8, 1.4, z, 8));
        }
        for (let j = 1; j < 4; j++)
          [-20, 20].forEach((x) => K.cyl(0.45, 0.5, 7.2, '#ece4d4', x, 1.4, 4 + j * 8 + 4, 8));
        for (let i = 0; i < 6; i++) {
          K.win(6.6, 6.4, DKW, -20 + i * 8, 1.4, 8.1, 0, 1, 0.2);
          K.win(6.6, 6.4, DKW, -20 + i * 8, 1.4, 39.9, Math.PI, 1, 0.2);
        }
        for (let j = 0; j < 3; j++) {
          K.win(6.6, 6.4, DKW, -19.9, 1.4, 16 + j * 8, Math.PI / 2, 1, 0.2);
          K.win(6.6, 6.4, DKW, 19.9, 1.4, 16 + j * 8, -Math.PI / 2, 1, 0.2);
        }
        K.cyl(3.6, 3.9, 3, '#ece4d4', 0, 1.4, 24, 8);
        K.cone(4.6, 3, LDs, 0, 4.4, 24, 8);
        alem(K, 0, 7.2, 24, 0.4); // şadırvan
        K.box(12, 14, 4, SW, 0, 1.2, 48, { ink: 1 });
        K.win(5.6, 9, DKW, 0, 1.2, 50.05, 0, 1);
        K.box(12.6, 0.6, 4.6, TR, 0, 15.2, 48); // courtyard portal
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          row = (f) => {
            [2.6, 9, 15].forEach((y, r) => {
              f(y, r);
              K.sep();
            });
          };
        row((y, r) => {
          for (let i = 0; i < 6; i++) {
            const x = -22.5 + i * 9;
            r
              ? K.win(2.2, r > 1 ? 4 : 4.4, DKW, x, y, H - 23.1, Math.PI, 1)
              : K.box(2.2, 3.8, 0.5, DKW, x, y, H - 23.1);
          }
        }); // qibla wall
        [-1, 1].forEach((s) => {
          for (let i = 0; i < 4; i++) K.win(2.2, 3.6, DKW, s * 30.3, 16.2, H - 13.5 + i * 9, (s * Math.PI) / 2, 1);
        });
        K.sep(); // side walls above the galleries
        [15].forEach((y) => {
          for (let i = 0; i < 6; i++) K.win(2.2, 4, DKW, -22.5 + i * 9, y, 0.1, 0, 1);
        });
        K.sep();
        [-1, 1].forEach((s) => {
          K.put(U.cyl(1, sg(14)), '#cfc2a4', s * 13, 18, 0.15, { rx: Math.PI / 2, sx: 1.4, sy: 0.2, sz: 1.4 });
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.cyl(21, 21.4, 6, SW, 0, 22.6, H, 8, { ry: Math.PI / 8, ink: 1 });
        K.cyl(21.6, 21.6, 0.6, TR, 0, 28.6, H, 8, { ry: Math.PI / 8 }); // octagonal base of the dome
        K.around(8, 21.2, (x, z) => {
          K.cyl(2.5, 2.9, 13.2, SW, x, 22.6, H + z, 8, { ink: 1 });
          K.cyl(3.1, 3.1, 0.6, TR, x, 35.8, H + z, 8);
          K.dome(2.6, LDs, x, 36.4, H + z, 0.95, 12);
          alem(K, x, 38.8, H + z, 0.35);
          K.sep();
        }); // eight buttress turrets
        [0, 1, 2, 3].forEach((i) => {
          const a = Math.PI / 4 + (i * Math.PI) / 2,
            x = Math.sin(a) * 22,
            z = Math.cos(a) * 22;
          K.cyl(7, 7, 1.4, SW, x, 22.6, H + z, 16, { open: 1, ds: 1 });
          K.half(7, LDs, x, 24, H + z, a, 0.72, 18);
        }); // corner semi-domes
        [0, 1, 2, 3].forEach((i) => {
          const a = (i * Math.PI) / 2;
          for (let j = -1; j <= 1; j++) {
            const t = a + j * 0.2;
            K.win(1.8, 3.4, DKW, Math.sin(t) * 19.6, 23.6, H + Math.cos(t) * 19.6, t, 1);
          }
        }); // windows of the tympana
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.cyl(16.6, 16.9, 3.6, SW, 0, 29.2, H, 32, { ink: 1 });
        K.around(24, 17.1, (x, z, a) => K.box(1, 3.6, 1.8, SW, x, 29.2, H + z, { ry: a }));
        K.around(24, 16.7, (x, z, a) => K.win(1.2, 2.4, DKW, x, 29.6, H + z, a, 1), Math.PI / 24);
        K.cyl(17.2, 17.2, 0.5, TR, 0, 32.8, H, 32);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.dome(16.5, LDs, 0, 33.3, H, 0.6, 44);
        K.ribs(16.5, 32, '#56606a', 0, 33.3, H, 0.6, 0.14);
        K.cyl(1.6, 2, 0.8, LDs, 0, 43, H, 12);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((s) => {
          minaretO(K, s * 33.2, H - 24, 71, 1.9, 3, MN, { facets: 12, trim: '#efe6d2' });
          K.sep();
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-1, 1].forEach((s) => {
          minaretO(K, s * 33.2, 1.2, 71, 1.9, 3, MN, { facets: 12, trim: '#efe6d2' });
          K.sep();
        });
        return K;
      }),
    );
    P.push(LP(() => alem(Kit(k), 0, 43.6, H, 1.5)));
    LM.push({ P, az: 0.75, el: 0.36 });
  }
  {
    // Sümela Monastery (detailed): metres at 1:4, built along a ledge of the cliff, the valley to +z
    const k = 1 / 4,
      W = '#ece4d0',
      W2 = '#e0d6bf',
      RK = '#8a8577',
      RK2 = '#7b766a',
      RK3 = '#9a9486',
      SN = '#b9ae9b',
      TL = '#b0583d',
      WD = '#7a5a3e',
      DKW = '#2f2a26',
      P = [];
    const dod = () => gC('dod', () => new THREE.DodecahedronGeometry(1, 0));
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(88, 2, 20, RK2, 0, -2, -1, { ink: 1 }); // the ledge
        [
          [0, -13, -1, 46, 13, 12, RK],
          [-34, -8, 0, 16, 9, 9, RK2],
          [34, -9, 0, 16, 10, 9, RK2],
          [-14, -22, 3, 18, 12, 9, RK3],
          [16, -24, 3, 18, 13, 9, RK],
          [0, -40, 2, 38, 18, 13, RK2],
          [-26, -34, 4, 14, 12, 9, RK3],
          [28, -36, 4, 14, 12, 9, RK3],
        ].forEach(([x, y, z, sx, sy, sz, c], i) => K.put(dod(), c, x, y, z, { sx, sy, sz, ry: i * 0.5 })); // the rock falling away below it
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.prism(
          [
            [-46, -2],
            [-48, 30],
            [-42, 44],
            [-30, 50],
            [-18, 54],
            [-6, 52],
            [6, 58],
            [18, 54],
            [30, 49],
            [40, 42],
            [48, 30],
            [46, -2],
          ],
          12,
          RK,
          0,
          0,
          -14,
          0,
          'sucliff',
        ); // the cliff wall
        [
          [0, 26, -26, 50, 34, 16, RK2],
          [-40, 16, -18, 15, 24, 12, RK],
          [40, 14, -18, 15, 22, 12, RK2],
          [-20, 40, -20, 22, 18, 12, RK3],
          [22, 38, -20, 22, 18, 12, RK],
        ].forEach(([x, y, z, sx, sy, sz, c], i) => K.put(dod(), c, x, y, z, { sx, sy, sz, ry: i * 0.6 + 0.3 })); // the mountain behind it
        K.prism(
          [
            [-30, 44],
            [-20, 40],
            [-8, 42],
            [6, 38],
            [20, 42],
            [30, 45],
            [26, 54],
            [-26, 52],
          ],
          10,
          RK2,
          0,
          0,
          -8,
          0,
          'suover',
        ); // overhang above the buildings
        [
          [-44, 20, -8, 6],
          [-38, 40, -8, 5],
          [40, 14, -8, 6],
          [44, 34, -8, 5],
          [-2, 50, -1, 5],
          [22, 52, -1, 4],
          [-26, 50, -1, 4],
          [14, 32, -8, 4],
          [36, 26, -8, 4],
          [-36, 8, -8, 4],
        ].forEach(([x, y, z, r], i) =>
          K.put(dod(), i % 3 ? RK3 : RK2, x, y, z, { sx: r, sy: r * 1.7, sz: r * 0.3, ry: i * 0.4 }),
        );
        for (let i = 0; i < 14; i++) {
          const x = -46 + i * 7 + (i % 3) * 1.3;
          K.box(0.7, 22 + (i % 4) * 7, 0.5, i % 2 ? RK2 : '#6f6a5f', x, -2 + (i % 3) * 6, -7.9);
        } // cracks and strata in the face
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.box(62, 19, 2.6, SN, 1, -16, 6.8, { ink: 1 });
        K.box(62.6, 0.6, 3, '#a39886', 1, 3, 6.8); // retaining wall with its coping
        for (let i = 0; i < 6; i++) K.box(2.4, 17, 2, SN, -27 + i * 11.2, -16, 8.6); // buttresses
        for (let i = 0; i < 8; i++) K.box(0.6, 1.2, 0.2, DKW, -24 + i * 7, -4, 8.15); // slit windows
        for (let i = 0; i < 22; i++) K.box(2.4, 0.8, 1.6, '#a39886', 33 + i * 0.55, -16 + i * 0.75, 9.6 - i * 0); // the long entrance stair along the wall
        K.box(2.8, 17, 0.6, SN, 45.6, -16, 9.6);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        [-47, -42, -37, -32].forEach((x) => K.box(1.8, 38, 2.6, SN, x, -26, 0, { ink: 1 })); // piers down the cliff
        [-44.5, -39.5, -34.5].forEach((x) =>
          K.put(U.arcb(0.32, sg(12), Math.PI), SN, x, 9, 0, { sx: 2.4, sy: 2.4, sz: 2.4 }),
        ); // arches between them
        K.box(19, 2.6, 2.8, SN, -39.5, 11.6, 0);
        K.box(19.4, 0.5, 3.2, '#a39886', -39.5, 14.2, 0); // water channel on top
        [-44.5, -39.5, -34.5].forEach((x) =>
          K.put(U.arcb(0.32, sg(12), Math.PI), SN, x, -2, 0, { sx: 2.4, sy: 2.4, sz: 2.4 }),
        );
        return K;
      }),
    );
    const BL = [
      [-19, -1.5, 18, 11, 16],
      [2, -1, 20, 12, 21],
      [22, -1.5, 16, 9, 12],
      [5, -4, 14, 6, 7],
    ]; // x, z, width, depth, height (the last block sits on the middle one)
    P.push(
      LP(() => {
        const K = Kit(k);
        BL.forEach(([x, z, w, d, h], i) => {
          const y = i === 3 ? 21 : 0;
          K.box(w, h, d, i % 2 ? W2 : W, x, y, z, { ink: 1 });
          for (let f = 1; f < h / 4; f++) K.box(w + 0.3, 0.3, d + 0.3, '#d6ccb4', x, y + f * 4, z);
          if (i < 3)
            [8, 12].forEach((fy) => {
              if (fy < h - 1) {
                K.box(w * 0.6, 0.25, 1.4, WD, x, y + fy, z + d / 2 + 0.7);
                for (let j = 0; j < 5; j++)
                  K.box(0.18, 0.18, 1.4, WD, x - w * 0.28 + j * w * 0.14, y + fy - 0.6, z + d / 2 + 0.6);
                K.box(w * 0.6, 0.9, 0.1, WD, x, y + fy + 0.25, z + d / 2 + 1.35);
              }
            }); // wooden balconies
          K.sep();
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        BL.forEach(([x, z, w, d, h], i) => {
          const y = i === 3 ? 21 : 0,
            n = Math.floor(w / 2.6);
          for (let f = 0; f < h / 4 - 0.5; f++) {
            for (let j = 0; j < n; j++)
              K.win(1.1, 1.9, DKW, x - w / 2 + ((j + 0.5) * w) / n, y + f * 4 + 1.1, z + d / 2 + 0.05, 0, 0, 0.2);
            K.sep();
          }
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        BL.forEach(([x, z, w, d, h], i) => {
          const y = (i === 3 ? 21 : 0) + h,
            r = Math.min(3.4, d * 0.3);
          K.box(w + 1.4, 0.35, d + 1.4, '#8c4a34', x, y, z);
          K.prism(
            [
              [-(d / 2 + 0.7), 0],
              [d / 2 + 0.7, 0],
              [0, r],
            ],
            w + 1.4,
            TL,
            x,
            y + 0.35,
            z,
            Math.PI / 2,
            'suroof' + i,
          );
        });
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k);
        K.win(19, 17, '#2e2a26', -13, 16.5, -7.85, 0, 0, 0.4); // mouth of the cave church
        K.box(12, 9, 0.4, '#d8c9a8', -13, 20.5, -7.4); // its painted outer wall
        [
          ['#3f5f8a', -17],
          ['#b98a3a', -13],
          ['#9b3b2e', -9],
        ].forEach(([c, x]) => {
          K.box(3.2, 3.4, 0.1, c, x, 24.4, -7.15);
          K.box(3.2, 3.2, 0.1, ['#9b3b2e', '#3f5f8a', '#b98a3a'][(Math.abs(x + 13) / 4) | 0], x, 21, -7.15);
        });
        K.win(1.6, 3, DKW, -13, 20.5, -7.1, 0, 0, 0.2);
        return K;
      }),
    );
    P.push(
      LP(() => {
        const K = Kit(k),
          x = 34,
          z = -1;
        K.box(4.4, 20, 4.4, W, x, 0, z, { ink: 1 });
        K.box(4.8, 0.4, 4.8, '#d6ccb4', x, 14.6, z);
        [0, 1, 2, 3].forEach((i) => {
          const a = (i * Math.PI) / 2;
          K.win(1.4, 2.6, DKW, x + Math.sin(a) * 2.22, 15.6, z + Math.cos(a) * 2.22, a, 0, 0.2);
        });
        K.put(U.cyl(0, 4), TL, x, 22.2, z, { ry: Math.PI / 4, sx: 3.6, sy: 4.4, sz: 3.6 });
        K.box(0.2, 2, 0.2, GOLD, x, 24.4, z);
        K.box(1.1, 0.2, 0.2, GOLD, x, 25.6, z);
        return K;
      }),
    );
    LM.push({ P, az: 0.25, el: 0.3, plot: 5, hidePlot: 1, archA: Math.PI / 2, archR: 9.6 });
  }
}

const ORDER = [
  'Istanbul',
  'Pisa',
  'Paris',
  'Rome',
  'Agra',
  'Dubai',
  'Hagia Sophia',
  'Blue Mosque',
  'Maiden Tower',
  'Topkapi Palace',
  'Dolmabahce Palace',
  'Anitkabir',
  'Library of Celsus',
  'Selimiye Mosque',
  'Sumela Monastery',
];
export const modelOf = (landmarkId) => LM[ORDER.indexOf(landmarkId)];
