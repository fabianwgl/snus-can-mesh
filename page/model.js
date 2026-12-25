// The case: where every part sits and how it moves. makeModel(art) returns { nodes, extras, dress }.
// nodes: id -> group. userData.home = place when built, userData.apart = the way it comes in (the checker follows it),
// userData.spread = where it floats when everything is pulled apart. dress(state) moves what is not a plain part: cables,
// pieces that fall out when you cut, the ruler, the USB cable, the screen's light.
// Shapes of the can: can.js (from cad/can.py). Board, battery, antenna: bought.js. All sizes: dims.js.
function makeModel(art) {
  const { std, group, at, box, rod, ring, roundRect, hole, rise, mesh } = Parts, { mat, face, picture } = Bought, T = THREE, TAU = Math.PI * 2, C = D.can, B = D.board;
  const zCell = D.tape.t, zShield = zCell + D.cell.t, zPad = zShield + D.shield.t, zBoard = zPad + D.pad.t, zTop = zBoard + B.t, LT = C.H - C.floor, UNDER = LT - C.cover, BX = D.boardX;
  const nodes = {}, extras = new T.Group(), clip = [];
  const node = (id, object, place, apart, spread) => { const g = group(object); g.name = id; g.userData = { home: place, apart, spread }; g.position.set(...place); nodes[id] = g; return g; };
  const extra = o => { o.visible = false; extras.add(o); return o; };

  // ---- the can
  const plastic = std(0xee7058, { roughness: .44, envMapIntensity: .6 }), cutFace = std(0xc23c2b, { roughness: .8, side: T.DoubleSide }), fresh = std(0xf58a70, { roughness: .62 });
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const solid = (name, m = plastic) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Float32Array.from(new Int16Array(bytes(CAN[name][0])), v => v / 100), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(CAN[name][1])), 1)); g.computeVertexNormals(); return mesh(g, m); };
  // label round the wall: angle -90 degrees (front) is the middle of the picture
  const wall = (map, a0, a1, z0, z1, r = C.RO + .03) => {
    const n = Math.ceil((a1 - a0) / 3), p = [], q = [], uv = [], ix = [];
    for (let i = 0; i <= n; i++) { const d = a0 + (a1 - a0) * i / n, a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); for (const z of [z0, z1]) { p.push(r * c, r * s, z); q.push(c, s, 0); uv.push((d + 90) / 360 + .5, (z - LABEL[0]) / (LABEL[1] - LABEL[0])); } if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: .5, envMapIntensity: .5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.name = 'text'; m.receiveShadow = true; return m;
  };
  const LABEL = [-.75, 14.85];
  const wrapper = whole => picture(4096, 291, (g, W, H) => {
    const px = W / 360, mm = W / (TAU * C.RO), X = d => (((d + 90) / 360 + .5) % 1 + 1) % 1 * W, Y = z => (LABEL[1] - z) / (LABEL[1] - LABEL[0]) * H, sans = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    g.fillStyle = '#e25a45'; g.fillRect(0, 0, W, H); g.fillStyle = '#fbe9da'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const d of [0, 60, 180, 240]) { if (Math.abs(d + 90) < 74 || d === 180) continue; g.font = `700 ${8.6 * mm}px ${sans}`; g.fillText('L', X(d) - 11 * mm, Y(6.6)); g.fillText('P', X(d) + 11 * mm, Y(6.6)); for (let i = 0; i < 9; i++) g.fillRect(X(d) - (5.5 - (i * 37 % 5) * .6) * mm, Y(9.6 - i * .72), (9 + i * 53 % 4 - (i * 37 % 5) * .5) * mm, .42 * mm); }
    const w = 84 * mm; g.fillStyle = '#f8ded4'; g.fillRect(W / 2 - w / 2, 0, w, H * .97); g.fillStyle = '#1f1614'; g.font = `700 ${3.55 * mm * 1.32}px ${sans}`;
    g.fillText('Denna produkt innehåller nikotin som är', W / 2, H * .33, w * .94); g.fillText('ett mycket beroendeframkallande ämne.', W / 2, H * .68, w * .94);
    if (!whole) { g.globalCompositeOperation = 'destination-out'; const a = Math.asin(D.notch.w / 2 / C.RO) * 180 / Math.PI; g.fillRect(X(180) - a * px, 0, 2 * a * px, Y(D.notch.z0)); if (X(180) - a * px < 0) g.fillRect(W + X(180) - a * px, 0, 2 * a * px, Y(D.notch.z0)); g.beginPath(); g.ellipse(X(90), Y(D.hole.z), D.hole.d / 2 * mm, D.hole.d / 2 / (LABEL[1] - LABEL[0]) * H, 0, 0, TAU); g.ellipse(X(90) || W, Y(D.hole.z), D.hole.d / 2 * mm, D.hole.d / 2 / (LABEL[1] - LABEL[0]) * H, 0, 0, TAU); g.fill(); }
  });
  const wrapCut = wall(wrapper(false), -270, 90, ...LABEL), wrapWhole = wall(wrapper(true), -270, 90, ...LABEL), body = solid('body');
  node('body', group(body, wrapCut, wrapWhole), [0, 0, 0], [0, 0, 0]);

  // antenna socket: goes in from the inside and out through the hole; washer, nut and antenna follow from outside
  const back = o => { o.rotation.x = -Math.PI / 2; return group(o); }, yCollar = 30.96, yWall = C.RO, yNut = yWall + D.sma.washer, yAnt = yNut + D.sma.nut + .5, ZH = D.hole.z;
  node('sma', back(Bought.sma()), [0, yCollar, ZH], [[0, -14, 0], [0, 0, 60]], [0, 9, 16]);
  node('washer', back(Bought.washer()), [0, yWall, ZH], [0, 14, 0], [0, 23, 16]);
  node('nut', back(Bought.nut()), [0, yNut, ZH], [0, 20, 0], [0, 29, 16]);
  node('antenna', back(Bought.antenna()), [0, yAnt, ZH], [0, 34, 0], [0, 39, 16]);

  // battery: two strips of tape beside the bump in the floor, clear sheet and foam on top
  const foam = std(0x34373c, { roughness: .95 }), foamTape = std(0xe2d9cb, { roughness: .85 }), sheet = std(0xdcebf2, { transparent: true, opacity: .3, roughness: .08, envMapIntensity: 1, depthWrite: false }), film = std(0xe6f1f6, { transparent: true, opacity: .12, roughness: .05, envMapIntensity: .8, depthWrite: false }), edge = new T.LineBasicMaterial({ color: 0x7fa9bb, transparent: true, opacity: .9 }), outlined = o => { o.castShadow = false; o.add(new T.LineSegments(new T.EdgesGeometry(o.geometry, 40), edge)); return o; };
  D.tape.x.forEach((x, i) => node('tape' + (i + 1), at(box(D.tape.w, D.tape.l, D.tape.t, foamTape, .4, .05), 0, 0, 0), [x, 0, 0], [0, 0, 60], [0, 0, 13]));
  node('cell', Bought.cell(), [D.cell.x0, 0, zCell], [0, 0, 70], [0, 0, 23]);
  node('shield', outlined(box(D.shield.l, D.shield.w, D.shield.t, sheet, 1.5, .02)), [D.cell.x0 + D.shield.l / 2, 0, zShield], [0, 0, 80], [0, 0, 32]);
  node('pad', box(D.pad.l, D.pad.w, D.pad.t, foam, 1, .15), [D.pad.x0 + D.pad.l / 2, 0, zPad], [0, 0, 90], [0, 0, 38]);
  // cork block: fills the space from the ends of board and battery to the wall, so that a pushed USB plug cannot move them.
  // Its outer face follows wall and floor of the can: [height, radius] of each level.
  const cork = std(0xffffff, { roughness: .9, envMapIntensity: .5, map: picture(256, 256, (g, W, H) => { let q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; g.fillStyle = '#c69a68'; g.fillRect(0, 0, W, H); for (let i = 0; i < 240; i++) { g.fillStyle = ['#b07f4b', '#d8b080', '#8f6236', '#ba8a56'][i % 4]; g.globalAlpha = .35 + rnd() * .5; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 1.5 + rnd() * 5, 1 + rnd() * 2.4, rnd() * 3, 0, TAU); g.fill(); } }) }); cork.map.wrapS = cork.map.wrapT = T.RepeatWrapping;
  const xEnd = B.u1 + BX + .02, hw = D.block.w / 2, levels = [[0, 31.85], [.45, 32.55], [.9, 33], [1.5, C.BI - .05], [D.block.z1, C.BI - .05]].map(([z, r]) => { const a = Math.asin(hw / r); return [[xEnd, -hw, z], ...[...Array(11)].map((_, i) => { const w = a * (i / 5 - 1); return [r * Math.cos(w), r * Math.sin(w), z]; }), [xEnd, hw, z]]; });
  const loft = (l, m, size) => { // solid through several outlines with the same number of corners
    const n = l[0].length, tri = [], p = [], uv = []; for (let k = 0; k + 1 < l.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri.push([l[k][i], l[k][j], l[k + 1][j]], [l[k][i], l[k + 1][j], l[k + 1][i]]); } const e = l[l.length - 1]; for (let i = 1; i + 1 < n; i++) tri.push([l[0][0], l[0][i + 1], l[0][i]], [e[0], e[i], e[i + 1]]);
    for (const t of tri) { const [a, b, c] = t.map(v => new T.Vector3(...v)), d = b.sub(a).cross(c.sub(a)).normalize(), f = Math.abs(d.z) > .7 ? [0, 1] : Math.abs(d.y) > .7 ? [0, 2] : [1, 2]; t.forEach(v => { p.push(...v); uv.push(v[f[0]] / size, v[f[1]] / size); }); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return mesh(g, m);
  };
  node('block', loft(levels, cork, 12), [0, 0, 0], [[-2, 0, 0], [0, 0, 90]], [9, 0, 48]);

  // the board
  const board = Bought.heltec(); node('heltec', board, [BX, 0, zTop], [0, 0, 100], [0, 0, 56]);
  let lamp = null; board.traverse(m => { if (m.isMesh && m.material.toneMapped === false) lamp = m; });

  // lids. The window takes the place of the smeared letters between L and P.
  const w = D.window, opening = (l = w.l, h = w.w) => roundRect(l, h, 1).getPoints(8).map(p => new T.Vector2(p.x + w.x, p.y + w.y)), ART = [-32, 32, -32, 32];
  const round = new T.Shape(); round.absarc(0, 0, C.stickerR, 0, TAU); round.holes.push(new T.Path(opening().reverse()));
  const sticker = at(face(round, art, ART, { o: { roughness: .5 } }), 0, 0, LT - .1);
  node('lid', solid('lid'), [0, 0, 0], [0, 0, 120], [0, 0, 82]);
  node('pane', outlined(box(D.pane.l, D.pane.w, D.pane.t, film, 1, .02)), [w.x, w.y, UNDER - D.pane.t], [0, 0, 110], [0, 0, 97]);
  // two strips of foam tape under the pane end just above the clear bars of the screen's frame and keep the board down
  D.stop.x.forEach((x, i) => node('stop' + (i + 1), box(D.stop.l, D.stop.w, D.stop.t, foamTape, .3, .05), [x, D.stop.y, UNDER - D.pane.t - D.stop.t], [0, 0, 105], [0, 0, 91]));
  node('top', group(solid('top'), sticker), [0, 0, 0], [0, 0, 130], [0, 0, 106]);

  // ---- cables. A cable has several shapes (lists of points); in between it is a mix of two of them.
  const N = 56, rope = pts => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal').getSpacedPoints(N), long = c => c.reduce((s, p, i) => i ? s + p.distanceTo(c[i - 1]) : 0, 0);
  const mix = (a, b, k) => a.map((p, i) => p.clone().lerp(b[i], k)), tube = (m, pts, r, n = 130, q = 10) => { // closed at both ends
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, q), p = [...g.attributes.position.array], v = [...g.attributes.normal.array], ix = [...g.index.array], end = (at, first, way) => { const c = p.length / 3, d = pts[at === 0 ? 0 : pts.length - 1].clone().sub(pts[at === 0 ? 1 : pts.length - 2]).normalize(); p.push(...pts[at === 0 ? 0 : pts.length - 1].toArray()); v.push(...d.toArray()); for (let i = 0; i < q; i++) way ? ix.push(c, first + i, first + i + 1) : ix.push(c, first + i + 1, first + i); };
    end(0, 0, true); end(1, n * (q + 1), false); m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); m.geometry.setAttribute('normal', new T.Float32BufferAttribute(v, 3)); m.geometry.setIndex(ix);
  };
  const ends = (m, r) => [0, 1].map(() => mesh(new T.SphereGeometry(r, 12, 8), m));
  // coax: from the back of the socket once round, over the foam block, onto the board
  const yTail = yCollar - D.sma.stiff + .4, IP = [B.ipexU + BX, 0, zTop + 1.55], HOVER = 24;
  const loop = (a, r, z) => [12.6 + r * Math.cos(a * Math.PI / 180), 21 + r * Math.sin(a * Math.PI / 180), z];
  const COAX = {
    home: rope([[0, yTail, ZH], [.2, 22.6, 7.9], [1.9, 18.2, 7.4], loop(215, 7.8, 6.8), loop(255, 7.6, 6.4), loop(300, 7.4, 6.1), loop(345, 7.4, 6), loop(30, 7.4, 6), loop(75, 7.3, 6.3), loop(120, 7.3, 7), loop(165, 7.3, 8.3), loop(210, 7.4, 9), loop(255, 7.4, 9.1), [18.5, 14.6, 9.4], [23.4, 13.3, 10.4], [26.3, 9.4, 12.2], [26.6, 5, 13.7], [25.4, 1.4, 14.5], [23.2, 0, IP[2]], [21.2, 0, IP[2]]]),
    loose: rope([[0, yTail, ZH], [.6, 22.4, 9.6], [2.6, 19.6, 14], [7, 17.6, 20], [14, 17, 25], [23, 17.6, 27.4], [32, 18.4, 25], [38.6, 18.4, 18], [43, 16.6, 9], [47.6, 12.6, 2], [52.4, 7, .2], [55.6, 1.4, .2], [56.6, -1.6, .2]]),
    hover: rope([[0, yTail, ZH], [.6, 22.4, 9.6], [2.6, 19.6, 14], [7.4, 18.6, 18.8], [14.6, 19.4, 22.4], [23, 21, 23.2], [31.4, 20.4, 22.2], [38, 16.6, 22], [40.8, 11, 24.4], [39.4, 5.6, 29], [35, 2, 34], [29, .2, 37.6], [24.6, 0, IP[2] + HOVER], [21.2, 0, IP[2] + HOVER]]),
  };
  const coaxTube = mesh(new T.BufferGeometry(), mat.sleeve), coaxSleeve = mesh(new T.BufferGeometry(), mat.rubber), coaxPlug = Bought.ipex();
  node('coax', group(coaxTube, coaxSleeve, coaxPlug, ...ends(mat.sleeve, .5)), [0, 0, 0], [0, 0, 60], [0, 9, 16]);
  // hold pulls one end of a cable to a point and lets the cable leave it along dir. A plug that sits on the board keeps the board's angle.
  const ease = x => x * x * (3 - 2 * x), hold = (pts, end, dir, first) => {
    const n = pts.length - 1, at = i => first ? i : n - i, off = end.clone().sub(pts[at(0)]), step = long(pts) / n, out = pts.map(p => p.clone());
    for (let i = 0; i <= n; i++) { out[at(i)].addScaledVector(off, 1 - ease(Math.min(1, i / (n * .6)))); const s = i * step; if (s < 6) out[at(i)].lerp(end.clone().addScaledVector(dir, s), 1 - ease(s / 6)); } return out;
  };
  const seat = (plug, k, x, y, z, turn) => { if (!k) return; const b = nodes.heltec; plug.position.lerp(new T.Vector3(x, y, z).applyQuaternion(b.quaternion).add(b.position).sub(plug.parent.parent.position), k); plug.quaternion.slerp(b.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), turn)), k); };
  const bendCoax = (pts, k = 1) => {
    tube(coaxTube, pts, .57); let n = 1, s = 0; while (s < 10.2 && n < N) { s += pts[n].distanceTo(pts[n - 1]); n++; } tube(coaxSleeve, pts.slice(0, Math.max(4, n)), 1.4, 24, 14);
    const e = pts[N], d = e.clone().sub(pts[N - 2]).normalize(); coaxPlug.position.set(e.x + d.x * 1.02, e.y + d.y * 1.02, e.z - 1.55 + d.z * .5); coaxPlug.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), Math.atan2(-d.y, -d.x) + Math.PI); seat(coaxPlug, k, B.ipexU, 0, 0, Math.PI);
    const b = nodes.coax.children[0].children; b[3].position.copy(pts[0]); b[4].position.copy(e);
  };
  // battery lead: a red and a black wire side by side. It starts at the plug; plus lies on the PRG side (+y).
  const PLUG = [-21.9, .265, zBoard - 1.8], LEAD = {
    home: rope([[PLUG[0] - .8, PLUG[1], PLUG[2]], [-20.9, -.4, 9.75], [-20.2, -2.6, 9.6], [-20.2, -6, 9.2], [-20.9, -9.6, 8.6], [-20.4, -13, 7.8], [-17.4, -15.2, 6.8], [-14.6, -16.9, 5.6], [-15.4, -18.9, 4.3], [-18.6, -17.9, 3.9], [-21.2, -15, 4.2], [-21.8, -12.2, 4.7], [-20.4, -10.6, 5], [-17.9, -10.5, 5]]),
    loose: rope([[-41, -22, 23.4], [-38, -21.4, 24.2], [-34, -20.4, 24.4], [-30.4, -19, 23], [-27.6, -17.4, 19.6], [-25.8, -15.8, 15], [-24.4, -14.2, 10.4], [-22.8, -12.2, 6.8], [-20.6, -10.8, 5.2], [-17.9, -10.5, 5]]),
    hover: rope([[PLUG[0] - .8, PLUG[1], PLUG[2] + HOVER], [-20.4, -.2, PLUG[2] + HOVER], [-18.2, -1.6, PLUG[2] + HOVER - .7], [-17, -4.6, 29.6], [-17.6, -8.6, 24.4], [-19.8, -12, 18.4], [-21.9, -13.6, 12.6], [-22.6, -13, 8], [-21.2, -11.4, 5.4], [-17.9, -10.5, 5]]),
  };
  const red = std(0xb8242a, { roughness: .45 }), black = std(0x17181a, { roughness: .45 }), wires = [mesh(new T.BufferGeometry(), red), mesh(new T.BufferGeometry(), black)], leadPlug = Bought.plug(), leadEnds = [...ends(red, .5), ...ends(black, .5)];
  node('lead', group(...wires, leadPlug, ...leadEnds), [0, 0, 0], [0, 0, 70], [0, 0, 23]);
  const bendLead = (pts, k = 1) => {
    let side = new T.Vector3(0, 1, 0); const two = [[], []];
    pts.forEach((p, i) => { const d = pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); side.addScaledVector(d, -side.dot(d)).normalize(); two[0].push(p.clone().addScaledVector(side, .62)); two[1].push(p.clone().addScaledVector(side, -.62)); });
    two.forEach((l, i) => { tube(wires[i], l, .54); leadEnds[i * 2].position.copy(l[0]); leadEnds[i * 2 + 1].position.copy(l[N]); });
    const d = pts[2].clone().sub(pts[0]).normalize(); leadPlug.position.copy(pts[0]).addScaledVector(d, -1.4); leadPlug.rotation.set(0, -Math.asin(d.z), Math.atan2(d.y, d.x), 'ZYX'); seat(leadPlug, k, PLUG[0] - .8 - 1.4 - BX, PLUG[1], PLUG[2] - zTop, 0);
  };
  let was = ''; const bend = (coax, lead, key, k1, k2) => { if (key === was) return; was = key; bendCoax(coax, k1); bendLead(lead, k2); };

  // ---- pieces that fall out when you cut. The can is drawn with its cuts; before a cut its piece fills the gap.
  const bits = {}; for (const [name, holder] of Object.entries({ bitDisc: 'lid', bitTrim: 'lid', bitSkirt: 'lid', bitNotch: 'body', bitHole: 'body', bitWindow: 'top', bitRing: 'top' })) { bits[name] = extra(group(solid(name))); bits[name].userData.holder = holder; }
  { const s = new T.Shape(opening()); bits.bitWindow.add(at(face(s, art, ART, { o: { roughness: .5 } }), 0, 0, LT - .1)); }
  // flat faces that show when the can is cut open along y = 0
  const caps = ['body', 'lid', 'top'].map(id => { const c = solid(id + 'Cut', cutFace); c.castShadow = false; return extra(Object.assign(group(c), { name: id })); });
  [plastic, wrapCut.material, wrapWhole.material, sticker.material].forEach(m => clip.push(m));
  // pen lines that show where to cut
  const pen = std(0x3a0f14, { roughness: .6 }), draw = (pts, shut = true) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), shut, 'catmullrom', .02), pts.length * 3, .22, 6, shut), pen), onWall = (a, z) => [(C.RO + .06) * Math.cos(a), (C.RO + .06) * Math.sin(a), z];
  const half = Math.asin(D.notch.w / 2 / C.RO), SK = LT - C.skirt, bow = (z, a = -1, b = 1) => [...Array(9)].map((_, i) => onWall(Math.PI + half * (a + (b - a) * i / 8), z)), side = (q, z0, z1) => [onWall(Math.PI + q * half, z0), onWall(Math.PI + q * half, (z0 + z1) / 2), onWall(Math.PI + q * half, z1)];
  const ends27 = (r0, r1, z0, z1) => group(...[-1, 1].map(q => { const y = q * D.trim.w / 2, x = r => -Math.sqrt(r * r - y * y); return draw([[x(r0 - .05), y, z1], [x(r0 - .05), y, z0 - .05], [x(r1 + .05), y, z0 - .05]], false); })); // the two ends of the gap in a thin ring
  const marks = {
    bitTrim: ['lid', ends27(C.trayRI, C.trayRO, LT - C.tray, UNDER - C.ledge)], bitRing: ['top', ends27(C.plugR0, C.plugR1, LT - C.plugH, UNDER)],
    bitDisc: ['lid', draw([...Array(72)].map((_, i) => [28.7 * Math.cos(i * TAU / 72), 28.7 * Math.sin(i * TAU / 72), LT - C.tray + 1.3]))],
    bitNotch: ['body', group(draw(bow(D.notch.z0), false), draw(side(-1, D.notch.z0, SK), false), draw(side(1, D.notch.z0, SK), false))], bitSkirt: ['lid', group(draw(bow(D.notch.z1), false), draw(side(-1, SK, D.notch.z1), false), draw(side(1, SK, D.notch.z1), false))],
    bitHole: ['body', draw([...Array(24)].map((_, i) => { const x = D.hole.d / 2 * Math.cos(i * TAU / 24); return [x, Math.sqrt((C.RO + .06) ** 2 - x * x), ZH + D.hole.d / 2 * Math.sin(i * TAU / 24)]; }))],
    bitWindow: ['top', draw(opening().map(p => [p.x, p.y, LT - .05]))],
  };
  Object.values(marks).forEach(([, m]) => { m.traverse(o => { o.castShadow = false; }); extra(m); });
  // steel ruler, 60 mm, stands beside the closed can
  const ruler = extra(group(at(box(11, .8, 60, mat.nickel, .3, .1), 0, 0, 0)));
  { const g = new T.PlaneGeometry(11, 60); g.rotateX(Math.PI / 2); const t = new T.Mesh(g, new T.MeshBasicMaterial({ transparent: true, map: picture(352, 1920, (c, W, H) => { c.fillStyle = '#211d1c'; c.font = '600 88px "Helvetica Neue",Helvetica,Arial,sans-serif'; c.textBaseline = 'middle'; for (let i = 0; i <= 59; i++) { const y = H - i * 32, l = i % 10 ? i % 5 ? 92 : 130 : 176; c.fillRect(0, y - 3, l, 6); if (i % 10 === 0 && i) c.fillText(i / 10, 206, y); } c.fillStyle = '#c92f22'; c.fillRect(0, H - 22 * 32 - 5, W, 10); }) })); t.name = 'text'; ruler.add(at(t, 0, -.42, 30)); }
  // USB-C cable in its socket
  const grip = std(0xded8cf, { roughness: .5 }), xUsb = B.usbFace + BX, zUsb = zTop + B.usbMid, usb = extra(new T.Group());
  { const lying = (s, l, m, b) => { const o = mesh(rise(s, l, b, 10), m); o.geometry.rotateY(-Math.PI / 2).rotateX(-Math.PI / 2); return o; }, g = lying(roundRect(D.plug.w, D.plug.h, 2.6), 21, grip, .7), p = lying(roundRect(8.25, 2.4, 1.19), 6.4, mat.nickel, .1), s = lying(roundRect(4.6, 4.6, 2.29), 7, grip, .3); g.position.set(xUsb, 0, zUsb); p.position.set(xUsb + 6.2, 0, zUsb); s.position.set(xUsb - 20.8, 0, zUsb);
    const c = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[xUsb - 27, 0, zUsb], [xUsb - 33, -.8, zUsb - .8], [xUsb - 40, -5, zUsb - 5.4], [xUsb - 45, -14, 3.4], [xUsb - 48, -28, .6], [xUsb - 53, -60, .6], [xUsb - 68, -110, .6], [xUsb - 92, -170, .6]].map(v => new T.Vector3(...v))), 120, 1.75, 14), grip); usb.add(g, p, s, c); }

  // ---- the assembly as a film: t counts steps, 0 to 10. track() eases between keys [time, value].
  const track = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, p] = keys[i - 1], [b, q] = keys[i], k = ease((t - a) / (b - a)); return Array.isArray(p) ? p.map((v, j) => v + (q[j] - v) * k) : p + (q - p) * k; } return keys[keys.length - 1][1]; };
  const O = [0, 0, 0], up = (z, y = 0) => [0, y, z];
  const LAST = [[5, up(54)], [5.26, up(150)], [9.4, up(90)], [9.92, O]], away = [5.26, 9.4]; // the small lid, with pane and strips on it, waits out of the picture
  const FILM = {
    body: { from: 0, at: [[0, O]] },
    lid: { from: 0, at: [[.4, O], [.92, up(27)], [1.5, up(27)], [1.66, up(46)], [2.04, up(46)], [2.22, up(27)], [3.02, up(27)], [3.26, O], [5.02, O], [5.3, up(120)], [9.02, up(80)], [9.5, O]], gone: [5.3, 9.02] },
    top: { from: 0, at: [[.32, O], [.86, up(54)], [1.02, up(54)], [1.2, up(140)], [2.06, up(140)], [2.26, up(54)], ...LAST], gone: away },
    pane: { from: 4.26, at: [[4.26, up(20)], [4.52, up(54)], ...LAST], gone: away }, stop1: { from: 4.56, at: [[4.56, up(20)], [4.78, up(54)], ...LAST], gone: away }, stop2: { from: 4.64, at: [[4.64, up(20)], [4.86, up(54)], ...LAST], gone: away },
    sma: { from: 5.2, at: [[5.2, up(56, -15)], [5.44, up(0, -15)], [5.56, O]] }, coax: { from: 5.2, at: [[5.2, up(56, -15)], [5.44, up(0, -15)], [5.56, O]] },
    washer: { from: 5.52, at: [[5.52, up(0, 44)], [5.66, O]] }, nut: { from: 5.58, at: [[5.58, up(0, 54)], [5.68, up(0, 10)], [5.78, O]], turn: [[5.66, 9], [5.78, 0]] }, antenna: { from: 5.72, at: [[5.72, up(0, 60)], [5.84, up(0, 8)], [5.97, O]], turn: [[5.8, 14], [5.97, 0]] },
    block: { from: 6.02, at: [[6.02, [-5, 0, 60]], [6.17, [-5, 0, 0]], [6.25, O]] }, tape1: { from: 6.24, at: [[6.24, up(60)], [6.4, O]] }, tape2: { from: 6.29, at: [[6.29, up(60)], [6.45, O]] }, cell: { from: 6.44, at: [[6.44, up(66)], [6.68, O]] }, lead: { from: 6.44, at: [[6.44, up(66)], [6.68, O]] },
    shield: { from: 6.66, at: [[6.66, up(60)], [6.82, O]] }, pad: { from: 6.78, at: [[6.78, up(60)], [6.96, O]] },
    heltec: { from: 7.02, at: [[7.02, up(95)], [7.26, up(HOVER)], [8.12, up(HOVER)], [8.8, O]], tip: [[7.5, 0], [7.68, -1.36], [8.02, -1.36], [8.3, 0]] },
  };
  // both lids lie on their backs while their thin rings are cut; the small one stays like that until pane and strips are on
  const AX = new T.Vector3(1, 0, 0), FLIPS = {
    lid: { keys: [[1.56, 0], [1.74, Math.PI], [2.02, Math.PI], [2.2, 0]], z: LT - C.tray / 2, all: ['lid'] },
    top: { keys: [[3.6, 0], [3.76, Math.PI], [5.02, Math.PI], [5.22, 0]], z: LT, all: ['top', 'pane', 'stop1', 'stop2'] },
  };
  const BITS = { bitDisc: [[1.18, O], [1.34, [0, 0, -9]], [1.5, [0, -58, -13]]], bitTrim: [[1.78, O], [1.87, [0, 0, -7]], [1.98, [-40, 0, -9]]], bitNotch: [[2.34, O], [2.66, [-30, 0, 3]]], bitSkirt: [[2.46, O], [2.78, [-32, 0, 2]]], bitHole: [[2.7, O], [2.97, [0, 34, 0]]], bitWindow: [[3.2, O], [3.38, [0, 0, 9]], [3.58, [0, -52, 14]]], bitRing: [[3.79, O], [3.88, [0, 0, -7]], [3.98, [-44, 0, -8]]] };

  // state: { mode: 'use' | 'steps' | 'parts', t, apart, cut, cable, open }
  function dress(S) {
    const film = S.mode === 'steps', t = S.t; let notch = true;
    for (const [id, n] of Object.entries(nodes)) {
      n.rotation.set(0, 0, 0); if (!film) continue;
      const f = FILM[id], p = track(t, f.at); n.visible = t >= f.from && !(f.gone && t >= f.gone[0] && t < f.gone[1]); n.position.set(...n.userData.home.map((v, i) => v + p[i])); if (f.turn) n.rotation.y = track(t, f.turn); if (f.tip) n.rotation.x = track(t, f.tip);
    }
    const turned = {}; for (const [id, f] of Object.entries(FLIPS)) { const a = turned[id] = film ? track(t, f.keys) : 0; if (!a) continue; const c = nodes[id].position.clone().add(new T.Vector3(0, 0, f.z)); for (const k of f.all) { const n = nodes[k]; n.position.sub(c).applyAxisAngle(AX, a).add(c); n.rotation.set(a, 0, 0); } }
    const follow = (o, id, p = O) => { const a = turned[id] || 0; o.rotation.set(a, 0, 0); o.position.set(...p).applyAxisAngle(AX, a).add(nodes[id].position); }; // moves and turns with its part
    for (const [name, b] of Object.entries(bits)) { const keys = BITS[name], end = keys[keys.length - 1][0], h = nodes[b.userData.holder]; b.visible = film && t < end && h.visible; if (b.visible) follow(b, b.userData.holder, track(t, keys)); }
    if (film) notch = t >= BITS.bitNotch[0][0];
    wrapWhole.visible = !notch; wrapCut.visible = notch;
    ruler.visible = film && t < .34; ruler.position.set(43 + track(t, [[.2, 0], [.34, 60]]), -10, -C.floor);
    usb.visible = S.mode === 'use' && !!S.cable;
    caps.forEach(c => { c.visible = S.mode !== 'steps' && !!S.cut && nodes[c.name].visible; c.position.copy(nodes[c.name].position); });
    for (const [name, [holder, m]] of Object.entries(marks)) { const cutAt = BITS[name][0][0]; m.visible = film && t > cutAt - .34 && t < cutAt + .02 && nodes[holder].visible; follow(m, holder); }
    if (film) {
      const click = track(t, [[7.28, 0], [7.48, 1]]), plugIn = track(t, [[7.7, 0], [7.9, 1]]), down = 1 - track(t, [[8.12, 1], [8.8, 0]]), b = nodes.heltec, q = b.quaternion, X = new T.Vector3(1, 0, 0);
      const spot = (x, y, z) => new T.Vector3(x, y, z).applyQuaternion(q).add(b.position), end1 = spot(IP[0] + 1.02 - BX, 0, 1.55), end2 = spot(PLUG[0] - .8 - BX, PLUG[1], PLUG[2] - zTop);
      let c = down > 0 ? mix(COAX.hover, COAX.home, down) : mix(COAX.loose, COAX.hover, click), l = down > 0 ? mix(LEAD.hover, LEAD.home, down) : mix(LEAD.loose, LEAD.hover, plugIn);
      if (click > 0 && down < 1) c = mix(c, hold(c, end1, X, false), click); if (plugIn > 0 && down < 1) l = mix(l, hold(l, end2, X, true), plugIn);
      bend(c, l, [click, plugIn, down, q.x].map(v => v.toFixed(3)).join(), click, plugIn);
      lamp.visible = t >= 7.92;
    } else { const k = S.mode === 'parts' ? S.apart : 0; bend(mix(COAX.home, COAX.loose, k), mix(LEAD.home, LEAD.loose, k), 'parts' + k.toFixed(3), k ? 0 : 1, k ? 0 : 1); lamp.visible = true; }
  }
  // for tests: length of every cable shape in mm
  dress.lengths = () => ({ coax: Object.fromEntries(Object.entries(COAX).map(([k, c]) => [k, +(long(c) + .4).toFixed(1)])), lead: Object.fromEntries(Object.entries(LEAD).map(([k, c]) => [k, +long(c).toFixed(1)])) });
  dress({ mode: 'use' });
  return { nodes, extras, dress, clip, cutPlane: new T.Plane(new T.Vector3(0, 1, 0), 0) };
}
