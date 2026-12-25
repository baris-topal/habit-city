/** Flat SVG drawings of the landmarks. Parts follow `parts` in src/game/landmarks.ts. */
const R = (x, y, w, h, f, s) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1"` : ''}/>`;
const arch = (x, y, w, h, f) =>
  `<path d="M${x} ${y}v-${h - w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${f}"/>`;
const rng = (n) => [...Array(n).keys()];
const B = [];
{
  // Galata Kulesi
  const st = '#cdb48e',
    ol = '#5a4a3a',
    p = [['Foundation', R(160, 212, 80, 8, '#8f7a5e')]];
  rng(4).forEach((k) => p.push([`Tower ring ${k + 1}`, R(170, 186 - 26 * k, 60, 26, st, ol)]));
  p.push(['Entrance door', arch(194, 212, 12, 16, '#3d3228')]);
  p.push([
    'Windows',
    [160, 134, 108].map((y) => [180, 196, 212].map((x) => arch(x, y + 20, 8, 12, '#3d3228')).join('')).join(''),
  ]);
  p.push([
    'Viewing gallery',
    R(164, 102, 72, 6, '#8f7a5e') +
      R(174, 84, 52, 18, '#e3d2b2', ol) +
      rng(5)
        .map((j) => arch(178 + j * 9.5, 100, 6, 12, '#3d3228'))
        .join(''),
  ]);
  p.push(['Conical roof', `<path d="M168 86L200 26L232 86Z" fill="#5f7280" stroke="#3a4650"/>`]);
  p.push([
    'Finial',
    `<path d="M200 26V12" stroke="#3a4650" stroke-width="2"/><circle cx="200" cy="11" r="3" fill="#c9a23a"/>`,
  ]);
  B.push({ n: 'Galata Tower', c: 'Istanbul', p, m: '#9e9482' });
}
{
  // Pisa Kulesi
  const m = '#efe8da',
    ol = '#8a7d6b',
    p = [
      ['Foundation', R(166, 212, 68, 8, '#b9ab92')],
      [
        'Ground floor',
        R(172, 188, 56, 24, m, ol) +
          rng(5)
            .map((j) => arch(175 + j * 10.5, 210, 7, 16, '#d8cdb8'))
            .join(''),
      ],
    ];
  rng(6).forEach((k) => {
    const y = 170 - 18 * k;
    p.push([
      `Gallery ${k + 1}`,
      R(168, y, 64, 18, m, ol) +
        rng(7)
          .map((j) => arch(171 + j * 8.6, y + 18, 5, 13, '#cfc3ad'))
          .join('') +
        R(166, y - 2, 68, 3, '#d8cdb8'),
    ]);
  });
  p.push([
    'Bell chamber',
    R(176, 66, 48, 18, m, ol) +
      rng(4)
        .map((j) => arch(180 + j * 11, 84, 6, 13, '#cfc3ad'))
        .join(''),
  ]);
  p.push(['Roof', R(180, 60, 40, 6, '#cfc3ad', ol)]);
  B.push({ n: 'Leaning Tower of Pisa', c: 'Pisa', p, g: 'rotate(4 200 220)', m: '#d8d2c4' });
}
{
  // Eyfel Kulesi
  const f = '#6e5136',
    L = (a, b, c, d) => `<path d="M${a}L${b}L${c}L${d}Z" fill="${f}"/>`;
  B.push({
    n: 'Eiffel Tower',
    c: 'Paris',
    m: '#6b5a48',
    p: [
      ['Leg footings', R(118, 214, 30, 6, '#8c8070') + R(252, 214, 30, 6, '#8c8070')],
      ['Left leg', L('122 214', '146 214', '178 155', '164 155')],
      ['Right leg', L('278 214', '254 214', '222 155', '236 155')],
      ['Great arch', `<path d="M144 214Q200 140 256 214" stroke="${f}" stroke-width="5" fill="none"/>`],
      ['First platform', R(154, 148, 92, 8, f)],
      [
        'Middle section',
        L('168 148', '232 148', '218 104', '182 104') +
          `<path d="M172 146L214 106M228 146L186 106" stroke="#f6efe0" stroke-width="1"/>`,
      ],
      ['Second platform', R(176, 98, 48, 6, f)],
      [
        'Upper section',
        L('184 98', '216 98', '203 38', '197 38') +
          `<path d="M188 94L202 44M212 94L198 44" stroke="#f6efe0" stroke-width=".8"/>`,
      ],
      ['Summit platform', R(191, 32, 18, 6, f)],
      ['Antenna', `<path d="M200 32V12" stroke="${f}" stroke-width="2"/>`],
    ],
  });
}
{
  // Kolezyum
  const w = '#d6b98d',
    ol = '#7a6248',
    d = '#5b4632',
    p = [['Foundation', R(100, 212, 200, 8, '#a88a5e')]];
  rng(3).forEach((k) => {
    const y = 180 - 32 * k;
    p.push([`Level ${k + 1} wall`, R(110, y, 180, 32, w, ol) + R(106, y, 188, 3, '#c4a473')]);
    p.push([
      `Level ${k + 1} arches`,
      rng(9)
        .map((j) => arch(116 + j * 19.6, y + 30, 11, 22, d))
        .join(''),
    ]);
  });
  p.push(['Attic storey', R(110, 94, 180, 22, '#cfb185', ol) + R(106, 92, 188, 3, '#c4a473')]);
  p.push([
    'Attic windows',
    rng(6)
      .map((j) => R(122 + j * 29, 100, 8, 8, d))
      .join(''),
  ]);
  B.push({ n: 'Colosseum', c: 'Rome', p, m: '#c4a978' });
}
{
  // Tac Mahal
  const w = '#f6f1e7',
    ol = '#a39478',
    mn = (x) =>
      R(x - 4, 118, 8, 90, w, ol) +
      R(x - 7, 150, 14, 3, '#e2d7c2') +
      R(x - 7, 124, 14, 3, '#e2d7c2') +
      `<path d="M${x - 7} 118q7 -16 14 0z" fill="${w}" stroke="${ol}"/>`;
  B.push({
    n: 'Taj Mahal',
    c: 'Agra',
    m: '#e3ddcf',
    p: [
      ['Plinth', R(86, 208, 228, 12, '#e8dcc6', ol)],
      ['Main hall', R(150, 150, 100, 58, w, ol)],
      ['Great iwan', `<path d="M184 208V172Q200 146 216 172V208Z" fill="#e4d8c2" stroke="${ol}"/>`],
      ['Side niches', [158, 234].map((x) => arch(x, 204, 8, 20, '#e4d8c2') + arch(x, 178, 8, 20, '#e4d8c2')).join('')],
      ['Dome drum', R(178, 132, 44, 18, w, ol)],
      ['Onion dome', `<path d="M176 132C168 100 192 86 200 66C208 86 232 100 224 132Z" fill="${w}" stroke="${ol}"/>`],
      [
        'Finial',
        `<path d="M200 66V50" stroke="#c9a23a" stroke-width="2"/><circle cx="200" cy="49" r="2.5" fill="#c9a23a"/>`,
      ],
      [
        'Chhatris',
        [161, 239]
          .map((x) => R(x - 7, 138, 14, 12, w, ol) + `<path d="M${x - 8} 138q8 -14 16 0z" fill="${w}" stroke="${ol}"/>`)
          .join(''),
      ],
      ['Left minaret', mn(100)],
      ['Right minaret', mn(300)],
    ],
  });
}
{
  // Burj Khalifa
  const g = '#a9bfcd',
    ol = '#4f6575',
    p = [['Foundation', R(160, 212, 80, 8, '#8c8070')]];
  let y = 212;
  [
    [64, 40],
    [52, 36],
    [42, 32],
    [32, 28],
    [24, 24],
    [16, 20],
  ].forEach(([w, h], k) => {
    y -= h;
    p.push([
      `Section ${k + 1}`,
      R(200 - w / 2, y, w, h, g, ol) + `<path d="M200 ${y + 2}V${y + h}" stroke="#e8f0f5" stroke-width="1"/>`,
    ]);
  });
  p.push(['Spire', `<path d="M200 ${y}V${y - 30}" stroke="${ol}" stroke-width="2.5"/>`]);
  B.push({ n: 'Burj Khalifa', c: 'Dubai', p, m: '#8ea3b8' });
}
{
  // ===== Türkiye landmarks (2D parts; names match the 3D parts) =====
  const D = (cx, y, r, ry, f, s) =>
    `<path d="M${cx - r} ${y}A${r} ${ry} 0 0 1 ${cx + r} ${y}Z" fill="${f}"${s ? ` stroke="${s}"` : ''}/>`;
  const MN = (x, y0, h, w, f) =>
    R(x - w / 2, y0 - h, w, h, f) +
    R(x - w, y0 - h * 0.55, w * 2, 3, f) +
    R(x - w, y0 - h * 0.8, w * 2, 3, f) +
    `<path d="M${x - w / 2 - 1} ${y0 - h}L${x} ${y0 - h - 16}L${x + w / 2 + 1} ${y0 - h}Z" fill="#5f7280"/>`;
  const W = (xs, y, w, h) => xs.map((x) => arch(x, y, w, h, '#3d3228')).join('');
  const st = '#9c9484',
    dk = '#3d3228',
    ld = '#5f7280',
    gd = '#c9a23a',
    fin = (x, y) =>
      `<path d="M${x} ${y}V${y - 12}" stroke="${gd}" stroke-width="2"/><circle cx="${x}" cy="${y - 13}" r="2.5" fill="${gd}"/>`;
  // Hagia Sophia
  {
    const w = '#c98b6d',
      o = '#7a5040';
    B.push({
      n: 'Hagia Sophia',
      c: 'Istanbul',
      m: '#b98a70',
      p: [
        ['Foundation', R(110, 212, 180, 8, st)],
        ['Lower walls', R(130, 160, 140, 52, w, o)],
        ['Windows', W([142, 162, 182, 210, 230, 250], 205, 8, 16) + W([150, 170, 224, 244], 180, 7, 12)],
        ['Buttress piers', R(120, 140, 18, 72, '#b9785c', o) + R(262, 140, 18, 72, '#b9785c', o)],
        ['Upper walls', R(150, 130, 100, 30, w, o) + W([170, 186, 202, 218], 150, 7, 12)],
        ['Half domes', D(160, 130, 22, 18, ld) + D(240, 130, 22, 18, ld)],
        ['Dome drum', R(162, 118, 76, 12, w, o) + W([168, 180, 192, 204, 216, 228], 128, 5, 7)],
        ['Main dome', D(200, 118, 40, 30, ld)],
        ['Minarets', MN(104, 212, 96, 6, '#e3ddd0') + MN(296, 212, 96, 6, '#e3ddd0')],
        ['Finial', fin(200, 88)],
      ],
    });
  }
  // Blue Mosque
  {
    const w = '#c9c2b2',
      o = '#77705f';
    B.push({
      n: 'Blue Mosque',
      c: 'Istanbul',
      m: '#9aa3ad',
      p: [
        ['Foundation', R(90, 212, 220, 8, st)],
        ['Prayer hall walls', R(140, 160, 120, 52, w, o)],
        ['Windows', W([150, 168, 186, 206, 224, 242], 205, 8, 15) + W([156, 176, 216, 236], 182, 7, 12)],
        [
          'Courtyard arcade',
          R(96, 184, 44, 28, w, o) +
            R(260, 184, 44, 28, w, o) +
            D(108, 184, 8, 7, ld) +
            D(128, 184, 8, 7, ld) +
            D(272, 184, 8, 7, ld) +
            D(292, 184, 8, 7, ld),
        ],
        [
          'Corner turrets',
          R(138, 146, 10, 14, w, o) + R(252, 146, 10, 14, w, o) + D(143, 146, 6, 6, ld) + D(257, 146, 6, 6, ld),
        ],
        ['Half domes', D(166, 160, 24, 16, ld) + D(234, 160, 24, 16, ld)],
        ['Dome drum', R(166, 128, 68, 18, w, o) + W([174, 188, 202, 216], 144, 5, 8)],
        ['Main dome', D(200, 128, 38, 32, ld)],
        [
          'Minarets',
          MN(88, 212, 104, 6, '#e3ddd0') +
            MN(124, 212, 112, 6, '#e3ddd0') +
            MN(276, 212, 112, 6, '#e3ddd0') +
            MN(312, 212, 104, 6, '#e3ddd0'),
        ],
        ['Finial', fin(200, 96)],
      ],
    });
  }
  // Maiden's Tower
  {
    const w = '#f1eee6',
      o = '#8a8577';
    B.push({
      n: "Maiden's Tower",
      c: 'Istanbul',
      m: '#c9cfd2',
      p: [
        ['Foundation', '<path d="M110 220Q140 200 200 202Q262 200 292 220Z" fill="#8f8a80"/>'],
        ['Sea wall', R(126, 196, 148, 12, '#b9ae9b', o)],
        ['Main building', R(140, 166, 70, 30, w, o)],
        ['Tower shaft', R(212, 110, 34, 86, w, o)],
        ['Windows', W([150, 166, 182, 198], 190, 7, 12) + W([224, 234], 150, 6, 12) + W([224, 234], 128, 6, 10)],
        ['Lead roof', '<path d="M136 166L175 150L214 166Z" fill="' + ld + '"/>'],
        ['Tower gallery', R(208, 90, 42, 20, w, o) + W([214, 226, 238], 108, 5, 10)],
        ['Cupola', D(229, 90, 19, 22, ld)],
        ['Spire & flag', '<path d="M229 68V44" stroke="' + gd + '" stroke-width="2"/>' + R(230, 44, 16, 10, '#c8102e')],
      ],
    });
  }
  // Topkapı
  {
    const w = '#ebe6da',
      o = '#8a8577';
    B.push({
      n: 'Topkapı Palace',
      c: 'Istanbul',
      m: '#c3bdb0',
      p: [
        ['Foundation', R(90, 212, 220, 8, st)],
        ['Gate wall', R(110, 176, 180, 36, w, o)],
        ['Gate towers', R(156, 130, 22, 82, w, o) + R(222, 130, 22, 82, w, o)],
        ['Gate passage', arch(190, 212, 20, 30, dk) + R(176, 166, 48, 6, ld)],
        ['Conical roofs', '<path d="M154 130L167 92L180 130ZM220 130L233 92L246 130Z" fill="' + ld + '"/>'],
        [
          'Pavilions',
          R(92, 186, 40, 26, w, o) +
            '<path d="M90 186L112 174L134 186Z" fill="' +
            ld +
            '"/>' +
            R(262, 186, 40, 26, w, o) +
            '<path d="M260 186L282 174L304 186Z" fill="' +
            ld +
            '"/>',
        ],
        ['Kitchen chimneys', [268, 280, 292].map((x) => R(x, 160, 6, 16, w, o) + D(x + 3, 160, 4, 4, ld)).join('')],
        ['Tower of Justice', R(116, 96, 22, 80, w, o) + R(112, 88, 30, 10, w, o) + W([122, 130], 120, 4, 10)],
        ['Justice tower spire', '<path d="M112 88L127 40L142 88Z" fill="' + ld + '"/>' + fin(127, 40)],
      ],
    });
  }
  // Dolmabahçe
  {
    const w = '#f1eee6',
      o = '#8a8577';
    B.push({
      n: 'Dolmabahçe Palace',
      c: 'Istanbul',
      m: '#d6d2c8',
      p: [
        ['Foundation', R(80, 212, 240, 8, st)],
        ['Ground floor', R(90, 180, 220, 32, w, o)],
        [
          'Ground colonnade',
          [96, 112, 128, 144, 160, 240, 256, 272, 288, 304].map((x) => R(x - 2, 182, 4, 30, '#e2d7c2')).join(''),
        ],
        ['First floor', R(90, 148, 220, 32, w, o)],
        ['Windows', W([100, 116, 132, 148, 164, 236, 252, 268, 284, 300], 176, 7, 14)],
        ['Central hall', R(166, 120, 68, 92, w, o) + W([176, 194, 212], 170, 8, 20)],
        [
          'Cornice & pediments',
          R(88, 144, 224, 5, '#e2d7c2') +
            '<path d="M166 120L200 102L234 120ZM92 148L110 138L128 148ZM272 148L290 138L308 148Z" fill="#e2d7c2" stroke="' +
            o +
            '"/>',
        ],
        ['Ceremonial hall dome', R(180, 92, 40, 10, w, o) + D(200, 92, 22, 20, ld)],
        ['Finial', fin(200, 72)],
      ],
    });
  }
  // Anıtkabir
  {
    const w = '#d6c9ad',
      o = '#8a7c62';
    B.push({
      n: 'Anıtkabir',
      c: 'Ankara',
      m: '#c9b998',
      p: [
        ['Foundation', R(70, 212, 260, 8, st)],
        ['Stepped podium', R(90, 200, 220, 12, w, o) + R(104, 190, 192, 10, w, o)],
        ['Ceremonial stairs', [0, 1, 2, 3].map((k) => R(170 + k * 4, 206 - k * 5, 60 - k * 8, 5, '#e2d7c2')).join('')],
        ['Hall walls', R(134, 128, 132, 62, '#cfc2a4', o)],
        [
          'Colonnade',
          [112, 128, 144, 160, 176, 192, 208, 224, 240, 256, 272, 288].map((x) => R(x - 4, 124, 8, 66, w, o)).join(''),
        ],
        ['Roof entablature', R(104, 110, 192, 14, w, o)],
        ['Roof attic', R(120, 100, 160, 10, '#cfc2a4', o)],
        ['Flag mast', '<path d="M318 190V96" stroke="#6b6f73" stroke-width="2"/>' + R(319, 96, 22, 14, '#c8102e')],
      ],
    });
  }
  // Celsus
  {
    const w = '#e9e4d8',
      o = '#9c9484';
    B.push({
      n: 'Library of Celsus',
      c: 'Ephesus',
      m: '#d8d0bf',
      p: [
        ['Foundation', R(110, 212, 180, 8, st)],
        ['Front steps', [0, 1, 2].map((k) => R(126 + k * 6, 206 - k * 5, 148 - k * 12, 5, '#e2d7c2')).join('')],
        [
          'Back wall',
          R(130, 90, 140, 106, '#ddd5c4', o) +
            arch(192, 196, 16, 30, dk) +
            arch(160, 196, 12, 22, dk) +
            arch(228, 196, 12, 22, dk),
        ],
        ['Lower columns', [136, 148, 176, 188, 212, 224, 252, 264].map((x) => R(x - 3, 148, 6, 48, w, o)).join('')],
        [
          'Lower entablature',
          R(130, 140, 32, 8, w, o) + R(170, 140, 24, 8, w, o) + R(206, 140, 24, 8, w, o) + R(246, 140, 24, 8, w, o),
        ],
        [
          'Statues',
          [156, 200, 244].map((x) => R(x - 3, 168, 6, 22, '#cfc6b3')).join('') +
            '<circle cx="156" cy="166" r="3" fill="#cfc6b3"/>',
        ],
        ['Upper columns', [156, 168, 196, 204, 232, 244].map((x) => R(x - 3, 104, 6, 36, w, o)).join('')],
        [
          'Pediments',
          '<path d="M150 104L162 92L174 104ZM190 104A10 8 0 0 1 210 104ZM226 104L238 92L250 104Z" fill="' +
            w +
            '" stroke="' +
            o +
            '"/>',
        ],
        ['Cornice', R(126, 86, 148, 5, w, o)],
      ],
    });
  }
  // Selimiye
  {
    const w = '#d9c39b',
      o = '#8a7356';
    B.push({
      n: 'Selimiye Mosque',
      c: 'Edirne',
      m: '#c9b287',
      p: [
        ['Foundation', R(90, 212, 220, 8, st)],
        ['Base walls', R(136, 162, 128, 50, w, o)],
        ['Windows', W([146, 164, 182, 206, 224, 242], 206, 8, 16) + W([150, 170, 222, 242], 182, 7, 12)],
        [
          'Octagon & turrets',
          R(150, 140, 100, 22, w, o) +
            [150, 174, 226, 250].map((x) => R(x - 4, 130, 8, 12, w, o) + D(x, 130, 5, 5, ld)).join(''),
        ],
        ['Dome drum', R(160, 126, 80, 14, w, o) + W([168, 182, 196, 210, 224], 138, 5, 8)],
        ['Main dome', D(200, 126, 44, 34, ld)],
        ['East minarets', MN(116, 212, 150, 5, '#e3d4b5') + MN(132, 212, 150, 5, '#e3d4b5')],
        ['West minarets', MN(268, 212, 150, 5, '#e3d4b5') + MN(284, 212, 150, 5, '#e3d4b5')],
        ['Finial', fin(200, 92)],
      ],
    });
  }
  // Sümela
  {
    const w = '#ece4d0',
      o = '#8a8577',
      rk = '#8a8577';
    B.push({
      n: 'Sümela Monastery',
      c: 'Trabzon',
      m: '#a9a396',
      p: [
        ['Foundation', R(80, 212, 240, 8, '#7d7a6e')],
        ['Cliff face', '<path d="M80 212L84 60L130 30L210 20L290 34L320 70L320 212Z" fill="' + rk + '"/>'],
        ['Retaining wall', R(120, 170, 160, 42, '#b9ae9b', '#6b665a')],
        ['Aqueduct', R(84, 150, 40, 6, '#b9ae9b') + W([90, 104], 176, 8, 24)],
        ['Monastery blocks', R(130, 120, 60, 50, w, o) + R(196, 108, 70, 62, w, o)],
        [
          'Arched windows',
          W([138, 152, 166, 180], 160, 6, 12) +
            W([204, 218, 232, 246], 150, 6, 12) +
            W([204, 218, 232, 246], 128, 6, 12),
        ],
        ['Tiled roofs', '<path d="M126 120L160 108L194 120ZM192 108L231 94L270 108Z" fill="#a5533a"/>'],
        ['Rock church', `<path d="M150 106A26 18 0 0 1 196 104Z" fill="${dk}"/>`],
        ['Bell tower', R(272, 96, 16, 22, w, o) + '<path d="M270 96L280 82L290 96Z" fill="#a5533a"/>'],
      ],
    });
  }
}
const CR = '#efeadf';
const OPEN = new Set([
  '#3d3228',
  '#5b4632',
  '#d8cdb8',
  '#cfc3ad',
  '#e4d8c2',
  '#e2d7c2',
  '#e8f0f5',
  '#f6efe0',
  '#dff1fb',
  '#e3d2b2',
  '#e8dcc6',
  '#c4a473',
  '#cfb185',
]);
const tint = (str, M) =>
  str.replace(/<[^>]+>/g, (t) => {
    const sw = +(t.match(/stroke-width="([\d.]+)"/) || [0, 1])[1];
    return t.replace(
      /(fill|stroke)="(#[0-9a-f]{6})"/g,
      (x, a, h) => a + '="' + (a === 'stroke' ? (sw >= 2 ? M : CR) : OPEN.has(h) ? CR : M) + '"',
    );
  });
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
/** SVG markup of the first `parts` parts, drawn in a 400 by 220 box that stands on y = 220. */
export function landmarkArt(landmarkId, parts = Infinity) {
  const b = B[ORDER.indexOf(landmarkId)];
  return `<g${b.g ? ` transform="${b.g}"` : ''}>${b.p
    .slice(0, parts)
    .map((part) => tint(part[1], b.m))
    .join('')}</g>`;
}
