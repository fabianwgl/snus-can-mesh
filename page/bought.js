// The bought parts: Heltec WiFi LoRa 32 V3, battery, antenna. Shapes are drawn here; places and sizes come from Heltec's own
// CAD file and from photos of the kit. Board frame: u from the USB end, v across (+ is the PRG side), z = 0 on top of the board.
const Bought = (() => {
  const { M, std, mesh, group, at, roundRect, hole, rise, box, rod, turned, ring, usbC, smd } = Parts, T = THREE, TAU = Math.PI * 2, B = D.board;
  const mat = {
    mask: std(0xe9e7e0, { roughness: .5 }), edge: std(0xa79a5e, { roughness: .8 }), pad: std(0xb9ad95, { metalness: .75, roughness: .35 }), copper: std(0xc79a45, { metalness: .85, roughness: .32 }),
    acrylic: std(0xf2f7fa, { transparent: true, opacity: .36, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false }), glass: std(0x15181c, { roughness: .08, metalness: .25, envMapIntensity: 1.1 }), dark: std(0x07080a, { roughness: .1, metalness: .2, envMapIntensity: .9 }),
    flex: std(0xb2741d, { roughness: .4, metalness: .2 }), cream: std(0xe9ddbd, { roughness: .6 }), cap: std(0xa98a66, { roughness: .7 }), capEnd: std(0xcfd2d2, { metalness: .7, roughness: .4 }), res: std(0x24262a, { roughness: .5 }),
    brass: std(0xc2983c, { metalness: .9, roughness: .38, envMapIntensity: .7 }), nickel: std(0xd2cdc2, { metalness: .9, roughness: .3 }), chip: std(0x17181b, { roughness: .55 }), foil: std(0xb4babf, { metalness: .62, roughness: .34 }), tape: std(0xd8941c, { roughness: .28, metalness: .1, transparent: true, opacity: .93 }),
    rubber: std(0x141518, { roughness: .62 }), sleeve: std(0x1c1d20, { roughness: .8 }), hexGold: std(0xc2953f, { metalness: .9, roughness: .4, envMapIntensity: .62 }), wax: std(0xf3f1ea, { roughness: .5 }),
  };
  // ---- pictures drawn on thin faces. They carry the name "text", so the checker leaves them out.
  const picture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
  // flat face of any outline; uv runs over the box [x0, x1, y0, y1]. down = it looks downwards
  const face = (shape, map, [x0, x1, y0, y1], { down = false, o = {} } = {}) => {
    const g = new T.ShapeGeometry(shape, 40), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (down ? x1 - p.getX(i) : p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0));
    if (down) { const k = g.index.array; for (let i = 0; i < k.length; i += 3) [k[i], k[i + 1]] = [k[i + 1], k[i]]; g.computeVertexNormals(); }
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: .55, metalness: 0, envMapIntensity: .45, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, ...o })); m.name = 'text'; m.receiveShadow = true; return m;
  };
  // many equal parts in one draw call: list = [[x, y, z, turn], ...]
  const many = (geo, material, list) => { const m = new T.InstancedMesh(geo, material, list.length), o = new T.Object3D(); list.forEach(([x, y, z, a = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, a); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };
  const slab = (w, d, h, r = .05, b = .04) => rise(roundRect(w, d, r), h, b, 3);

  const SMALL_TOP = ['C',7.05,3.18,90,'C',8,-2.29,0,'C',8.77,-4.95,0,'C',9.54,-7.87,90,'C',42.05,-4.95,90,'C',42.05,-2.4,90,'c',18.35,2.15,0,'c',18.35,-0.25,0,'c',18.8,0.96,90,'c',20.87,-8.64,0,'c',21.61,3.63,90,'c',22.5,-8.64,0,'c',22.8,3.17,0,'c',24.76,0.89,0,'c',25.59,2.52,0,'c',26.01,-8.64,0,'c',26.27,7.01,90,'c',26.71,8.31,0,'c',27.16,7.01,90,'c',31.06,7.23,90,'c',31.95,7.23,90,'c',32.84,7.23,90,'c',33.24,2.24,45,'c',33.66,6.33,90,'c',33.84,1,45,'c',34.48,1.63,45,'c',34.51,6.33,90,'c',35.09,0.39,45,'c',35.81,5.88,0,'c',35.81,6.78,0,'c',37.08,6.33,90,'c',38.38,5.88,0,'c',38.83,4.54,90,'c',39.28,3.2,0,'c',41.28,-0.48,0,'c',41.28,3.2,0,'c',42.32,1.04,45,'c',43.37,-0.45,90,'c',44.7,0,0,'c',46.04,-0.45,90,'l',6.99,-8.66,0,'l',6.99,-7.26,0,'r',5.97,9.29,90,'r',6.73,-9.65,0,'r',6.86,-6.1,0,'r',7.61,-0.38,0,'r',7.61,0.38,0,'r',7.61,-1.14,0,'r',7.61,1.14,0,'r',7.75,8.26,90,'r',8.7,9.34,90,'r',9.03,5.79,0,'r',9.91,2.41,0,'r',10.68,-5.65,90,'r',11.67,-5.65,90,'r',18.35,-1.14,0,'r',27.21,-0.62,0,'r',32.67,4.89,45,'r',40.83,8,90,'r',41.77,8,90,'r',42.05,-7.18,90];
  const SMALL_UNDER = ['C',5.33,-7.62,90,'C',5.33,7.11,90,'C',21.72,8.51,0,'c',0.2,-7.87,90,'c',0.2,6.87,90,'c',4.88,5.46,0,'c',6.35,-7.87,90,'c',6.61,1.37,0,'c',6.61,3.3,0,'c',7.29,4.39,0,'c',8.23,-4.69,90,'c',14.15,6.79,90,'c',15.18,-2.03,0,'c',15.37,7.24,0,'c',15.58,2.03,0,'c',15.75,4.28,90,'c',16.64,4.28,90,'c',17.06,7.56,45,'c',17.57,6.42,45,'c',17.59,1.48,45,'c',17.98,-3.81,0,'c',18.09,5.26,45,'c',19.24,4.75,45,'c',20.89,5.4,45,'c',21.72,6.42,90,'c',22.15,7.69,0,'c',23.07,6.73,0,'c',24.76,-4.57,0,'c',24.76,-5.48,0,'c',32.64,-3.71,90,'c',32.64,-2.11,90,'r',-0.25,-6.41,0,'r',-0.25,8.32,0,'r',6.61,0.5,0,'r',6.61,-0.39,0,'r',6.61,2.4,0,'r',7.74,8.32,90,'r',9.36,3.43,0,'r',9.65,8.04,90,'r',17.72,-1.32,45,'r',20.72,-5.01,45,'r',23.06,-8.37,0,'r',29.59,-2.91,90,'r',30.16,-6.35,0,'r',31.31,2.77,90,'r',34.99,-6.35,0,'r',41.78,8,90,'r',47.5,-4.83,90,'r',48.9,-4.83,90];
  const NAMES_PRG = ['GND', '3V3', '3V3', '37', '46', '45', '42', '41', '40', '39', '38', '1', '2', '3', '4', '5', '6', '7'], NAMES_RST = ['GND', '5V', 'Ve', 'Ve', 'RX', 'TX', 'RST', '0', '36', '35', '34', '33', '47', '48', '26', '21', '20', '19'];
  const PIN = i => 2.134 + 2.54 * i, PV = [11.405, -11.455], SCREWS = [[15.509, 7], [15.509, -7], [44.709, 7], [44.709, -7]], LEGS = [[1.24, 4.32], [1.24, -4.32], [5.67, 4.32], [5.67, -4.32]];
  const outline = () => { const s = new T.Shape(); [[.889, -12.7], [46.609, -12.7], [46.609, -8.89], [50.419, -5.08], [50.419, 5.08], [46.609, 8.89], [46.609, 12.7], [.889, 12.7], [-1.27, 10.541], [-1.27, 5.271], [0, 4], [0, -4], [-1.27, -5.271], [-1.27, -10.541]].forEach(([u, v], i) => i ? s.lineTo(u, v) : s.moveTo(u, v)); s.closePath(); return s; };
  const drill = s => { for (let i = 0; i < 18; i++) PV.forEach(v => hole(s, PIN(i), v, .55)); return s; };

  // ---- printing on the board. X, Y = canvas place of a point; the underside is drawn as you see it from below, USB end on the right.
  function silk(under) {
    const k = 40, W = Math.round(51.69 * k), H = Math.round(25.4 * k);
    return picture(W, H, g => {
      const X = u => (under ? 50.42 - u : u + 1.27) * k, Y = v => (12.7 - v) * k, ink = '#1b1b1d', s = under ? -1 : 1;
      g.fillStyle = '#efeee8'; g.fillRect(0, 0, W, H);
      const rect = (u, v, w, h, c) => { g.fillStyle = c; g.fillRect(X(u) - w * k / 2, Y(v) - h * k / 2, w * k, h * k); };
      const type = (t, u, v, mm, { c = ink, turn = 0, w = 700, f = '"DM Mono","Courier New",monospace' } = {}) => { g.save(); g.translate(X(u), Y(v)); g.rotate(turn); g.fillStyle = c; g.font = `${w} ${mm * 1.38 * k}px ${f}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };
      const line = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v))); g.stroke(); };
      // tracks shine faintly through the white lacquer, and the ground planes are full of tiny vias
      for (let i = 1; i < 17; i += 2) { line([[PIN(i), 11], [PIN(i), 8.6 - i % 3], [PIN(i) * .65 + 8, 4 + i % 4]], 'rgba(150,140,110,.13)', .22); line([[PIN(i), -11], [PIN(i), -8.8 + i % 4], [PIN(i) * .7 + 7.8, -3.5 - i % 3]], 'rgba(150,140,110,.13)', .22); }
      for (let i = 0; i < 130; i++) { const u = 1 + (i * 7.37) % 45, v = -9 + (i * 4.13) % 18; g.fillStyle = 'rgba(120,112,90,.34)'; g.beginPath(); g.arc(X(u), Y(v), .09 * k, 0, TAU); g.fill(); }
      // header holes: tinned rings, pin 1 square
      for (let i = 0; i < 18; i++) PV.forEach(v => { g.fillStyle = i ? '#a59b8b' : '#8d7468'; if (!i) g.fillRect(X(PIN(i)) - .82 * k, Y(v) - .82 * k, 1.64 * k, 1.64 * k); else { g.beginPath(); g.arc(X(PIN(i)), Y(v), .84 * k, 0, TAU); g.fill(); } });
      line([[under ? .75 : 6.6, 10.35], [46.4, 10.35]], ink, .13); line([[under ? .75 : 6.6, -10.3], [46.4, -10.3]], ink, .13);
      if (under) { line([[.75, 10.35], [.75, 12.6]], ink, .13); line([[.75, -10.3], [.75, -12.6]], ink, .13); }
      // a frame with gaps round every small part
      for (const L = under ? SMALL_UNDER : SMALL_TOP, i = { n: 0 }; i.n < L.length; i.n += 4) {
        const [t, u, v, a] = L.slice(i.n, i.n + 4), long = t === 'C' || t === 'l' ? 2.5 : 1.7, wide = t === 'C' || t === 'l' ? 1.25 : .86; g.save(); g.translate(X(u), Y(v)); g.rotate(-s * a * Math.PI / 180); g.fillStyle = '#c4c2b8'; g.fillRect(-long * .42 * k, -wide * .38 * k, long * .84 * k, wide * .76 * k);
        g.strokeStyle = ink; g.lineWidth = .11 * k; g.beginPath(); [[-1], [1]].forEach(([q]) => { g.moveTo(q * long * .2 * k, -wide / 2 * k); g.lineTo(q * long / 2 * k, -wide / 2 * k); g.lineTo(q * long / 2 * k, wide / 2 * k); g.lineTo(q * long * .2 * k, wide / 2 * k); }); g.stroke(); g.restore();
      }
      const sans = '"Helvetica Neue",Helvetica,Arial,sans-serif';
      if (!under) {
        type('PRG', 2.35, 5.55, 1.15); type('RST', 2.35, -5.45, 1.15); LEGS.forEach(([u, v]) => rect(u, v, 1.7, .9, '#a59b8b')); rect(6.9, 0, 1.4, 8, '#b9b5a6');
        rect(48.4, 3.95, 3, 2.1, ink); type('V3', 48.4, 3.9, 1.35, { c: '#f3f1ea', f: sans, w: 'italic 700' }); type('V3.1', 48.2, -4.5, .95); rect(49.1, 0, 3.2, 3.4, '#b9b5a6');
        g.fillStyle = '#c79a45'; g.beginPath(); g.arc(X(11.8), Y(7.2), .8 * k, 0, TAU); g.fill(); type('Designed & Produced by Heltec', 24, -9.75, .8, { f: sans });
        [7.91, -7.91].forEach(v => rect(2.16, v, 5.6, 1.7, '#b9b5a6'));
      } else {
        for (let i = 0; i < 18; i++) { type(NAMES_PRG[i], PIN(i), 9.55, .98); type(NAMES_RST[i], PIN(i), -9.55, .98); }
        type('HELTEC', 44.3, .2, 1.95, { turn: -Math.PI / 2, f: sans, w: 'italic 900' }); type('AUTOMATION', 42.6, .9, .85, { turn: -Math.PI / 2, f: sans, w: 'italic 800' });
        g.strokeStyle = ink; g.lineWidth = .95 * k; g.lineCap = 'butt'; [39.9, 35.7].forEach(u => { g.beginPath(); g.arc(X(u), Y(5.4), 2.1 * k, Math.PI * .5, Math.PI * 1.5); g.stroke(); }); line([[37.7, 5.4], [35.8, 5.4]], ink, .8);
        type('WiFi_LoRa_32_V3', 28.4, 5.5, 1); type('www.heltec.cn', 30.6, -7.6, 1); type('17', 38.6, -5.6, 1); type('18', 38.6, -7.5, 1); [-5.6, -7.5].forEach(v => { g.fillStyle = '#77726a'; g.beginPath(); g.arc(X(36.8), Y(v), .62 * k, 0, TAU); g.fill(); });
        type('LF', 49, -3.1, .9, { turn: -Math.PI / 2 }); type('HF', 47.5, -3.1, .9, { turn: -Math.PI / 2 }); type('+', .2, 1.9, 1.4, { f: sans }); type('−', .2, -1.5, 1.4, { f: sans });
        rect(22.65, 0, 8.4, 8.4, 'rgba(196,194,184,1)'); rect(22.65, 0, 7.9, 7.9, '#efeee8'); rect(10.41, 0, 6, 6, '#c4c2b8'); LEGS.forEach(([u, v]) => { rect(u, v, 1.9, 1, '#8c8478'); }); SCREWS.forEach(([u, v]) => { g.fillStyle = '#c4c2b8'; g.beginPath(); g.arc(X(u), Y(v), 1.75 * k, 0, TAU); g.fill(); });
      }
    });
  }

  // ---- the screen: 128 x 64 dots, an invented message
  const FONT = { A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', G: '3E4149497A', H: '7F0808087F', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E', R: '7F09192946', S: '4649494931', a: '2054545478', b: '7F48444438', c: '3844444420', d: '384444487F', e: '3854545418', f: '087E090102', g: '0C5252523E', h: '7F08040478', i: '00447D4000', k: '7F10284400', l: '00417F4000', m: '7C04180478', n: '7C08040478', o: '3844444438', p: '7C14141408', r: '7C08040408', s: '4854545420', t: '043F444020', u: '3C4040207C', v: '1C2040201C', w: '3C4030403C', x: '4428102844', y: '0C5050503C', 0: '3E5149453E', 1: '00427F4000', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E', ':': '0036360000', '!': '00005F0000', ',': '0050300000', '.': '0060600000', '%': '2313086462', "'": '0005030000' };
  function screen() {
    const s = 8, dots = new Uint8Array(128 * 64), set = (x, y, v = 1) => { if (x >= 0 && x < 128 && y >= 0 && y < 64) dots[y * 128 + x] = v; }, fill = (x, y, w, h, v = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, v); };
    const write = (t, x, y, z = 1, v = 1) => { for (const c of t) { const f = FONT[c]; if (f) for (let i = 0; i < 5; i++) { const q = parseInt(f.slice(i * 2, i * 2 + 2), 16); for (let j = 0; j < 7; j++) if (q >> j & 1) fill(x + i * z, y + j * z, z, z, v); } x += (c === ' ' ? 4 : 6) * z; } };
    fill(0, 0, 128, 13); write('MESH', 3, 3, 1, 0); write('14:32', 50, 3, 1, 0); for (let i = 0; i < 4; i++) fill(88 + i * 4, 9 - i * 2, 3, 2 + i * 2, 0); fill(108, 3, 15, 7, 0); fill(109, 4, 13, 5); fill(110, 5, 9, 3, 0); fill(123, 5, 2, 3, 0);
    write('On my way!', 5, 19, 2); write('from Ranger', 5, 39); write('2 hops', 90, 39); fill(0, 51, 128, 1); write('3 nodes near', 5, 55);
    return picture(128 * s, 64 * s, (g, W, H) => { g.fillStyle = '#04070b'; g.fillRect(0, 0, W, H); g.fillStyle = '#7fe0ff'; for (let i = 0; i < dots.length; i++) if (dots[i]) g.fillRect(i % 128 * s + .5, Math.floor(i / 128) * s + .5, s - 1, s - 1); });
  }

  // ---- the board
  function heltec() {
    const g = group(), t = B.t, up = B.screen - 5, add = (...o) => o.forEach(x => g.add(x)), low = (o, u, v) => { o.rotation.x = Math.PI; return at(o, u, v, -t); };
    const s = drill(outline()); SCREWS.forEach(([u, v]) => hole(s, u, v, .9)); hole(s, 11.8, 7.2, .3); hole(s, -.1, 6.05, .5);
    add(at(mesh(rise(s, t, 0, 10), [mat.mask, mat.edge]), 0, 0, -t));
    add(at(face(drill(outline()), silk(false), [-1.27, 50.42, -12.7, 12.7]), 0, 0, .012), at(face(drill(outline()), silk(true), [-1.27, 50.42, -12.7, 12.7], { down: true }), 0, 0, -t - .012));
    // USB-C, buttons
    const usb = usbC({ w: 8.94, d: 7.9, h: B.usbTop, mid: B.usbMid }); usb.rotation.z = -Math.PI / 2; add(at(usb, B.usbFace + 3.95, 0, 0));
    for (const v of [7.91, -7.91]) { const b = group(box(3.7, 2.8, 1.1, mat.res, .3, .1), at(box(3.9, 2.95, .45, mat.nickel, .35, .1), 0, 0, 1.05), ...[-1, 1].map(k => at(box(.7, 1.2, .3, mat.nickel, .1, .04), k * 2.15, 0, 0)), at(rod(.85, .54, mat.res, 28), 0, 0, 1.46)); add(at(b, 2.16, v, 0)); }
    // antenna socket for the LoRa cable
    add(at(box(2.6, 2.6, .4, mat.wax, .15, .05), 49.36, 0, 0), at(ring(.72, 1, 1.26, mat.brass), 49.11, 0, 0), at(rod(.17, 1, mat.brass, 16), 49.11, 0, 0), ...[-1, 1].map(k => at(box(2.2, .4, .16, mat.brass, .05, 0), 49.11, k * 1.4, 0)));
    // screen: clear bridge on four feet, glass, view area, ledge with the driver chip, flex cable round the edge
    const rimLight = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 }), clear = o => { o.castShadow = false; o.renderOrder = 3; o.add(new T.LineSegments(new T.EdgesGeometry(o.geometry, 40), rimLight)); return o; };
    const plate = at(mesh(rise(roundRect(33, 18.6, .3), 1.9, .08, 6), mat.acrylic), 30.11, 0, 1.8 + up), bars = [14.945, 45.275].map(u => at(mesh(slab(2.67, 18.6, 1.3, .2, .08), mat.acrylic), u, 0, 3.7 + up)), feet = [15.485, 44.735].flatMap(u => [6.65, -6.65].map(v => { const f = roundRect(3.75, 5.3, .3); hole(f, u < 30 ? .024 : -.026, v > 0 ? .35 : -.35, .8); return at(mesh(rise(f, 1.8 + up, 0, 8), mat.acrylic), u, v, 0); }));
    add(...[plate, ...bars, ...feet].map(clear));
    add(at(mesh(slab(26.7, 14.73, 1.3, .12, .05), mat.glass), 30.11, 1.935, 3.7 + up), at(face(roundRect(23.4, 12.41, .25), null, [0, 1, 0, 1], { o: { color: 0x030405, roughness: .06, envMapIntensity: .8 } }), 30.11, 1.935, 5.012 + up));
    const lit = new T.Mesh(new T.PlaneGeometry(B.litW, B.litH), new T.MeshBasicMaterial({ map: screen(), polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false })); lit.name = 'text'; add(at(lit, B.viewU, B.viewV, 5.03 + up));
    add(at(mesh(slab(26.7, 4.57, .63, .1, .04), mat.glass), 30.11, -7.715, 4.37 + up), at(face(roundRect(19, 1.5, .1), null, [0, 1, 0, 1], { o: { color: 0x0a0b0d, roughness: .3 } }), 30.4, -7.2, 5.012 + up));
    const bend = new T.Shape(), R = 2.5 + up / 2; bend.moveTo(1.41, 0); bend.lineTo(10, 0); bend.absarc(10, R, R, -Math.PI / 2, Math.PI / 2); bend.lineTo(10, 2 * R - .3); bend.absarc(10, R, R - .3, Math.PI / 2, -Math.PI / 2, true); bend.lineTo(1.41, .3); bend.closePath();
    const strip = (w, m, q = 0) => { const o = mesh(new T.ExtrudeGeometry(bend, { depth: w, bevelEnabled: false, curveSegments: 14 }), m); o.geometry.rotateX(Math.PI / 2).rotateZ(-Math.PI / 2); return at(o, 30.11 + w / 2, 0, 0); };
    add(strip(14.6, mat.flex)); const over = mesh(new T.CylinderGeometry(R + .03, R + .03, 12.6, 32, 1, true, 0, Math.PI), std(0x202226, { roughness: .35, side: T.DoubleSide })); over.name = 'text'; over.geometry.rotateZ(Math.PI / 2); over.rotation.x = Math.PI; add(at(over, 30.11, -10, R));
    // screws that hold the clear bridge from below
    SCREWS.forEach(([u, v]) => { const o = group(turned([[0, -1.35], [.75, -1.32], [1.25, -.95], [1.55, -.3], [1.55, 0], [.78, 0], [.78, 4.9], [.5, 5.1], [0, 5.1]], mat.nickel, 28)); [0, 1].forEach(q => { const x = new T.Mesh(new T.PlaneGeometry(1.7, .42), new T.MeshBasicMaterial({ color: 0x3a3835 })); x.name = 'text'; x.rotation.set(Math.PI, 0, q * Math.PI / 2); o.add(at(x, 0, 0, -1.36)); }); o.children[0].geometry.translate(0, 0, 0); add(at(o, u, v, -t)); });
    // the small gold spring is the Wi-Fi antenna
    class Coil extends T.Curve { getPoint(k) { const a = k * 6.2 * TAU, z = .35 + k * (B.spring - .6); return new T.Vector3(1.55 * Math.cos(a), 1.55 * Math.sin(a), z); } }
    add(at(mesh(new T.TubeGeometry(new Coil(), 220, .25, 8), mat.brass), 11.8, 7.2, 0)); { const leg = rod(.22, 1.2, mat.brass, 12); add(at(leg, 11.8, 7.2, -.6)); const arm = rod(.2, 1.55, mat.brass, 12); arm.rotation.y = Math.PI / 2; add(at(arm, 11.8, 7.2, .4)); }
    // chips: [u, v, along u, along v, height, legs, under the board?]
    const legs = [], body = (u, v, w, d, h, n, under, m = mat.chip) => { const o = box(w, d, h - .08, m, .12, .08); add(under ? low(o, u, v) : at(o, u, v, 0)); if (n) for (let i = 0; i < n[0]; i++) for (const k of [-1, 1]) legs.push([u + k * n[1], v + (n[0] > 1 ? (i / (n[0] - 1) - .5) * n[2] : 0), under ? -t - .16 : 0]); };
    body(7.75, 6.86, 1.7, 2.8, 1.1, [2, 1.15, 1.9]); body(11.45, 3.74, 1.7, 2.8, 1.1, [2, 1.15, 1.9]); body(8.54, 3.42, .8, 1.6, .5, [2, .5, 1]); body(11.43, -7.72, 1.5, 2, .9, [4, .9, 1.5]); body(29.21, 3.27, 4, 4, .95, 0); body(25.92, 4.61, 1, 1.7, .9, 0, false, mat.nickel); body(40.83, 5.5, 1.7, 2.8, 1.1, [2, 1.15, 1.9]);
    body(22.65, 0, 7, 7, .8, 0, true); body(10.41, 0, 5, 5, .9, 0, true); body(2.75, 7.37, 1.6, 2.9, 1.2, [3, 1.15, 1.9], true); body(2.75, -7.37, 1.6, 2.9, 1.2, [3, 1.15, 1.9], true); body(7.75, 6.77, 1.7, 2.8, 1.1, [2, 1.15, 1.9], true); body(10.18, -4.71, 1.3, 2, 1, [3, .95, 1.4], true); body(11.6, -7.69, 1.7, 2.8, 1.1, [2, 1.15, 1.9], true); body(20.62, -7.42, 1.7, 2.8, 1.1, [2, 1.15, 1.9], true); body(15.38, 0, 2, 2.5, .6, 0, true, mat.nickel); body(31.11, -2.91, 1.5, 3, .65, 0, true);
    add(many(slab(.75, .42, .16, .04, 0), mat.capEnd, legs));
    // contacts of the two big chips
    const pads = []; [[22.65, 0, 3.72, 14, .45], [10.41, 0, 2.72, 7, .5]].forEach(([u, v, r, n, p]) => { for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * p; pads.push([u + r, v + q, -t - .06], [u - r, v + q, -t - .06], [u + q, v + r, -t - .06, Math.PI / 2], [u + q, v - r, -t - .06, Math.PI / 2]); } }); add(many(slab(.4, .24, .06, .02, 0), mat.capEnd, pads));
    // resistors, capacitors, lights
    const kinds = { r: [1, .5, .34, mat.res], c: [1, .5, .5, mat.cap], C: [1.6, .8, .8, mat.cap], l: [1.6, .8, .6, mat.wax] };
    for (const [k, [l, w, h, m]] of Object.entries(kinds)) { const mid = [], ends = []; [[SMALL_TOP, 0], [SMALL_UNDER, 1]].forEach(([L, under]) => { for (let i = 0; i < L.length; i += 4) if (L[i] === k) { const a = L[i + 3] * Math.PI / 180, z = under ? -t - h : 0; mid.push([L[i + 1], L[i + 2], z, a]); [-1, 1].forEach(q => ends.push([L[i + 1] + q * Math.cos(a) * l * .39, L[i + 2] + q * Math.sin(a) * l * .39, z, a])); } }); if (mid.length) add(many(slab(l * .56, w * .96, h * .96), m, mid), many(slab(l * .22, w, h), mat.capEnd, ends)); }
    // battery socket underneath: cream body open towards the middle of the board, metal tabs at both sides
    const so = B.socket, sock = o => { o.position.z -= t; add(o); };
    sock(at(box(4.2, 7.25, .5, mat.cream, .2, .08), 3.46, .265, -.5)); sock(at(box(4.2, 4.25, .55, mat.cream, .25, .1), 3.46, .265, -so)); sock(at(box(.7, 4.25, so - .9, mat.cream, .1, .05), 1.71, .265, -so + .45)); [-1.79, 2.32].forEach(v => sock(at(box(4.2, .55, so - .9, mat.cream, .1, .05), 3.46, v, -so + .45)));
    [-3, 3.53].forEach(v => sock(at(box(2.4, 1.1, 1.9, mat.nickel, .25, .1), 3.3, v, -1.9))); [-.36, .89].forEach(v => { sock(at(box(3, .32, .32, mat.capEnd, .04, 0), 3.4, v, -1.95)); sock(at(box(1.3, .5, .16, mat.capEnd, .04, 0), .95, v, -.16)); });
    return g;
  }

  // ---- battery: foil pouch 40 x 25 x 8, circuit under yellow tape at the left end, print on top
  function cell() {
    const { l, w, t } = D.cell, g = group(), pouch = new T.Shape(), r = 2.2; // cross-section: rounded long sides
    { const q = roundRect(w - .5, t, r); pouch.copy(q); }
    const body = mesh(new T.ExtrudeGeometry(pouch, { depth: l - 4.6, bevelEnabled: true, bevelThickness: .6, bevelSize: .6, bevelOffset: -.6, bevelSegments: 3, curveSegments: 10 }), mat.foil); body.geometry.rotateY(Math.PI / 2).rotateX(Math.PI / 2); body.geometry.computeBoundingBox(); { const b = body.geometry.boundingBox; body.geometry.translate(l - b.max.x, -(b.min.y + b.max.y) / 2, -b.min.z); } g.add(body);
    // folded side seams
    [-1, 1].forEach(k => g.add(at(box(l - 5, .24, t * .62, mat.foil, .1, .08), l / 2 + 2.2, k * (w / 2 - .12), t * .19)));
    // circuit end: board wrapped in yellow tape
    g.add(at(mesh(rise(roundRect(4.2, w - .6, .5), t - .7, .5, 6), mat.tape), 2.1, 0, .35), at(box(2.6, w - 3, 1, std(0x1f5a35, { roughness: .5 }), .1, .05), 2, 0, t * .42));
    const print = face(roundRect(l - 7, w - 4.6, .5), picture(1320, 816, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#4a4d52'; c.font = '700 104px "DM Mono","Courier New",monospace'; c.textBaseline = 'middle'; c.fillText('−  PL802540  3.7V', 30, H * .36, W - 80); c.fillText('+  800mAh  2.96Wh', 30, H * .63, W - 80); }), [-(l - 7) / 2, (l - 7) / 2, -(w - 4.6) / 2, (w - 4.6) / 2]);
    print.castShadow = false; g.add(at(print, l / 2 + 2.6, 0, t + .012)); return g;
  }

  // ---- antenna parts, gold plated. All stand on z = 0 and point up; the model turns them to the back.
  const six = (af, h, m, d = 0, b = .2) => { const s = new T.Shape([...Array(6)].map((_, i) => new T.Vector2(af / Math.sqrt(3) * Math.cos(i * TAU / 6), af / Math.sqrt(3) * Math.sin(i * TAU / 6)))); if (d) hole(s, 0, 0, d / 2); return mesh(rise(s, h, b, 24), m); };
  // thread from z0 to z1 as a stack of rings: looks like a thread and stays a closed solid
  const threaded = (r, z0, z1, m, core = 0) => { const p = [[core, z0], [r * .9, z0]], n = Math.round((z1 - z0) / .7); for (let i = 0; i < n; i++) p.push([r, z0 + (i + .5) * (z1 - z0) / n], [r * .9, z0 + (i + 1) * (z1 - z0) / n]); p.push([core, z1]); if (core) p.push([core, z0]); return turned(p, m, 40); };
  // bulkhead socket: z = 0 is the inner face of its collar; the thread goes up through the wall, the cable leaves downwards
  function sma() {
    const S = D.sma, g = group(six(S.hex, S.flange, mat.hexGold), at(threaded(S.thread / 2, S.flange, S.flange + S.barrel, mat.hexGold, 2.1), 0, 0, 0), at(rod(2.12, 6, mat.wax, 28), 0, 0, S.flange - .1), at(ring(.45, .8, 3, mat.hexGold), 0, 0, S.flange + 5.8));
    g.add(at(rod(2, S.stiff, mat.sleeve, 28), 0, 0, -S.stiff)); return g;
  }
  const washer = () => ring(D.sma.thread / 2 + .1, 4.6, D.sma.washer, mat.hexGold);
  const nut = () => six(D.sma.hex, D.sma.nut, mat.hexGold, D.sma.thread + .1);
  // stub antenna: hexagon with the pin inside, then the rubber rod with two rings near its tip
  function antenna() {
    const A = D.antenna, r = A.d / 2, z = A.neck + A.hex, e = z + A.l;
    return group(turned([[D.sma.thread / 2 + .12, 0], [3.7, 0], [3.9, .2], [3.9, A.neck], [D.sma.thread / 2 + .12, A.neck], [D.sma.thread / 2 + .12, 0]], mat.hexGold, 40), at(six(A.hexAF || 8, A.hex, mat.hexGold, 0, .35), 0, 0, A.neck),
      turned([[0, z], [r - .15, z], [r, z + .3], [r, e - 9.2], [r - .35, e - 9], [r - .35, e - 8.4], [r, e - 8.2], [r, e - 6.2], [r - .35, e - 6], [r - .35, e - 5.4], [r, e - 5.2], [r, e - 1.6], [r - .3, e - .7], [r - 1.2, e], [0, e]], mat.rubber, 48));
  }
  // plug that clicks onto the board: z = 0 is the top of its socket's base, the cable leaves along x
  const ipex = () => group(at(ring(1.02, 1.3, 1.5, mat.brass), 0, 0, 0), at(rod(1.3, .3, mat.brass, 28), 0, 0, 1.45), at(box(2, 1.2, 1, mat.brass, .2, .1), -1.9, 0, .75));
  // battery plug, 2 pins, 1.25 mm apart: its front looks along -x
  const plug = () => group(at(box(4.4, 4.05, 2.3, mat.wax, .15, .1), 0, 0, -1.15), at(box(2.4, 1.3, .35, mat.wax, .1, .05), .4, 0, 1.1));
  return { mat, picture, face, heltec, cell, sma, washer, nut, antenna, ipex, plug, screen };
})();
