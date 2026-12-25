// Builders for parts that look like the real thing. Units: mm, Z up, every part stands on z = 0 and is centred on x and y.
// Default sizes come from standards or from the maker's drawing, named beside each builder. For any other part look the size up and pass it in.
THREE.ColorManagement.legacyMode = false; // without this, r147 shows every hex colour washed out
const Parts = (() => {
  const T = THREE, TAU = Math.PI * 2;
  const SIZES = {
    // socket head cap screws ISO 4762: thread, head diameter, head height, hex key (fasten.it/en/norms/norm/din_en_iso_4762)
    screw: { 'M2': [2, 3.8, 2, 1.5], 'M2.5': [2.5, 4.5, 2.5, 2], 'M3': [3, 5.5, 3, 2.5], 'M4': [4, 7, 4, 3], 'M5': [5, 8.5, 5, 4] },
    // hexagon nuts ISO 4032: thread, width across flats, height (fasteners.eu/standards/iso/4032)
    nut: { 'M2': [2, 4, 1.6], 'M2.5': [2.5, 5, 2], 'M3': [3, 5.5, 2.4], 'M4': [4, 7, 3.2], 'M5': [5, 8, 4.7] },
  };

  const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, metalness: 0, envMapIntensity: o.metalness ? 1 : .45, ...o });
  const M = {
    print: std(0xd3d1c8), print2: std(0x39424c, { roughness: .7 }), accent: std(0xff7a1a, { roughness: .5 }), clear: std(0xdfeaf2, { transparent: true, opacity: .28, roughness: .15, depthWrite: false }),
    steel: std(0xc3c8cd, { metalness: .9, roughness: .3 }), black: std(0x1b1d20, { roughness: .5 }), brass: std(0xd2ab58, { metalness: .85, roughness: .32 }), gold: std(0xe0b24c, { metalness: .9, roughness: .28 }),
    solder: std(0xd4d8dc, { metalness: .8, roughness: .38 }), green: std(0x0f6b46, { roughness: .42 }), blue: std(0x173a7a, { roughness: .42 }), darkBoard: std(0x15181c, { roughness: .38 }),
    fr4: std(0xb7a97a, { roughness: .8 }), white: std(0xdedcd3, { roughness: .55 }), rubber: std(0x17191c, { roughness: .95 }), silver: std(0xcfd4d8, { metalness: .55, roughness: .42 }),
    kapton: std(0xc8861f, { roughness: .35, metalness: .15 }), red: std(0xc4262e, { roughness: .5 }), wrap: std(0x1f84d6, { roughness: .36 }), glass: std(0x0b1626, { roughness: .12, metalness: .2 }),
    ply: std(0xd9b98a, { roughness: .85 }), plyEdge: std(0x8a6238, { roughness: .9 }), edge: new T.LineBasicMaterial({ color: 0x1c2730, transparent: true, opacity: .34 }),
  };

  const cache = {};
  const keep = (key, make) => cache[key] || (cache[key] = make());
  const mesh = (geo, mat) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
  const group = (...kids) => { const g = new T.Group(); kids.flat().forEach(k => k && g.add(k)); return g; };
  const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
  // thin drawn edges. lines() finds them on round and bevelled bodies; outline() draws the contour of a flat shape (clean on plates with holes).
  const outline = (shape, ...heights) => { const p = [], run = (c, z) => c.forEach((a, i) => { const b = c[(i + 1) % c.length]; p.push(a.x, a.y, z, b.x, b.y, z); }); heights.forEach(z => { run(shape.getPoints(20), z); shape.holes.forEach(h => run(h.getPoints(20), z)); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return new T.LineSegments(g, M.edge); };
  const lines = (m, angle = 28) => { m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry, angle), M.edge)); return m; };

  // ---- shapes
  const roundRect = (w, d, r) => {
    const s = new T.Shape(), x = w / 2, y = d / 2; r = Math.min(r, x - .01, y - .01);
    if (r <= 0) { s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return s; }
    s.absarc(x - r, y - r, r, 0, TAU / 4); s.absarc(-x + r, y - r, r, TAU / 4, TAU / 2); s.absarc(-x + r, -y + r, r, TAU / 2, TAU * .75); s.absarc(x - r, -y + r, r, TAU * .75, TAU); s.closePath(); return s;
  };
  const hole = (s, x, y, r) => { const h = new T.Path(); h.absarc(x, y, r, 0, TAU, true); s.holes.push(h); return s; };
  // Extrude upwards from z 0 to h. bevel rounds the upper and lower edges, as on moulded, milled and printed parts.
  const rise = (shape, h, bevel = 0, curve = 20) => {
    const b = Math.min(bevel, h / 2 - .01);
    const g = new T.ExtrudeGeometry(shape, { depth: h - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: curve });
    return b > 0 ? g.translate(0, 0, b) : g;
  };
  const box = (w, d, h, mat, r = .3, bevel = .15) => mesh(keep(`box${[w, d, h, r, bevel]}`, () => rise(roundRect(w, d, r), h, bevel, 8)), mat);
  const rod = (r, h, mat, seg = 40) => mesh(keep(`rod${[r, h, seg]}`, () => new T.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2).translate(0, 0, h / 2)), mat);
  // profile: [[radius, z], ...] turned around z. Every piece of the profile gets its own flat shading, so corners stay sharp.
  const lathe = (profile, seg) => {
    const pos = [], nor = [], idx = [], n = profile.length, area = profile.reduce((s, [r, z], i) => { const [q, y] = profile[(i + 1) % n]; return s + r * y - q * z; }, 0), way = area < 0 ? -1 : 1;
    for (let i = 0; i + 1 < n; i++) {
      const [r0, z0] = profile[i], [r1, z1] = profile[i + 1], l = Math.hypot(r1 - r0, z1 - z0), base = pos.length / 3; if (l < 1e-6) continue;
      const nr = way * (z1 - z0) / l, nz = -way * (r1 - r0) / l;
      for (let k = 0; k <= seg; k++) { const c = Math.cos(k / seg * TAU), q = Math.sin(k / seg * TAU); pos.push(r0 * c, r0 * q, z0, r1 * c, r1 * q, z1); nor.push(nr * c, nr * q, nz, nr * c, nr * q, nz); }
      for (let k = 0; k < seg; k++) { const j = base + k * 2; way > 0 ? idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3) : idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  };
  const turned = (profile, mat, seg = 48) => mesh(lathe(profile, seg), mat);
  const ring = (ri, ro, h, mat) => turned([[ri, 0], [ro, 0], [ro, h], [ri, h], [ri, 0]], mat);

  // ---- printed and cut parts
  // plate with rounded corners. holes: [[x, y, r], ...]
  const plate = (w, d, h, { r = 3, bevel = .6, holes = [], mat = M.print, edges = true } = {}) => {
    const s = roundRect(w, d, r); holes.forEach(p => hole(s, ...p));
    const m = mesh(rise(s, h, bevel), mat); if (edges) m.add(outline(s, h - bevel, bevel)); return m;
  };
  // open box. windows: [{ side: 'x+', at, z, w, h }] cuts a rectangle through one wall (at = position along that wall, z = lower edge)
  const shell = (w, d, h, { wall = 2, floor = 2, r = 4, mat = M.print, windows = [] } = {}) => {
    const out = () => roundRect(w, d, r), inner = () => roundRect(w - 2 * wall, d - 2 * wall, r - wall), g = group(mesh(rise(out(), floor, 0), mat), outline(out(), 0, h), outline(inner(), floor, h));
    const cuts = [...new Set([floor, h, ...windows.flatMap(v => [v.z, v.z + v.h])])].filter(z => z >= floor && z <= h).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [z0, z1] = [cuts[i], cuts[i + 1]], open = windows.filter(v => v.z < z1 - .001 && v.z + v.h > z0 + .001), o = out();
      if (!open.length) { o.holes.push(inner()); g.add(at(mesh(rise(o, z1 - z0, 0), mat), 0, 0, z0)); continue; }
      // cut the ring of the wall where the windows are: whole wall minus a bar for each window
      const P = [], n = 720, C = o.getSpacedPoints(n).slice(0, n), I = inner().getSpacedPoints(n).slice(0, n);
      const stops = open.map(v => { const x = v.side[0] === 'x', k = v.side[1] === '+' ? 1 : -1, e = (x ? w : d) / 2 * k; return { x, k, e, a: v.at - v.w / 2, b: v.at + v.w / 2 }; });
      const inside = p => stops.find(q => Math.abs((q.x ? p.x : p.y) - q.e) < .01 && (q.x ? p.y : p.x) > q.a && (q.x ? p.y : p.x) < q.b);
      const first = C.findIndex((p, j) => !inside(p) && inside(C[(j + n - 1) % n])); let run = null;
      const edge = (q, p, deep) => { const v = (q.x ? p.y : p.x) < (q.a + q.b) / 2 ? q.a : q.b, u = q.e - (deep ? q.k * wall : 0); return q.x ? new T.Vector2(u, v) : new T.Vector2(v, u); };
      const near = p => I.reduce((m, c) => (c.distanceToSquared(p) < m.distanceToSquared(p) ? c : m));
      for (let j = 0; j <= n; j++) {
        const p = C[(first + j) % n], q = inside(p), before = C[(first + j + n - 1) % n];
        if (q || j === n) { if (run) { const last = q || inside(C[first === 0 ? n - 1 : first - 1]); run.push(edge(last, before, false)); P.push([run, last, before]); run = null; } continue; }
        if (!run) run = [edge(inside(before), p, false)]; run.push(p);
      }
      for (const [pts, last, before] of P) { const back = pts.slice(1, -1).map(near).filter((c, j, l) => !j || c !== l[j - 1]).reverse(), s = new T.Shape([...pts, edge(last, before, true), ...back, edge(inside(C[(first + n - 1) % n]), pts[1], true)]); g.add(at(mesh(rise(s, z1 - z0, 0), mat), 0, 0, z0)); }
    }
    // drawn frame around each window, outside and inside
    windows.forEach(v => { const x = v.side[0] === 'x', k = v.side[1] === '+' ? 1 : -1, l = outline(roundRect(v.w, v.h, 0), 0, -wall); l.rotation.set(Math.PI / 2, 0, 0); const o = group(l); o.rotation.z = x ? k * Math.PI / 2 : k > 0 ? Math.PI : 0; g.add(at(o, x ? k * (w / 2 + .02) : v.at, x ? v.at : k * (d / 2 + .02), v.z + v.h / 2)); });
    return g;
  };
  // laser-cut plywood: light faces, dark burnt edge
  const cutBoard = (shape, t) => { const m = mesh(rise(shape, t, 0, 24), [M.ply, M.plyEdge]); m.add(outline(shape, 0, t)); return m; };

  // ---- electronics
  // bare board with solder mask, visible glass fibre edge and gold pads around the holes
  const board = (w, d, { t = 1.6, r = 1, mat = M.green, holes = [], pads = [] } = {}) => {
    const s = roundRect(w, d, r); holes.forEach(([x, y, q]) => hole(s, x, y, q));
    const g = group(mesh(rise(s, t, 0), [mat, M.fr4]));
    holes.forEach(([x, y, q]) => [t, -.02].forEach(z => g.add(at(ring(q, q + .55, .02, M.gold), x, y, z))));
    pads.forEach(([x, y, a = 1.6, b = 1.2]) => g.add(at(box(a, b, .04, M.gold, .2, 0), x, y, t)));
    return g;
  };
  // row of round pads with holes, pitch 2.54: castellated edges and pin rows
  const padRow = (n, { pitch = 2.54, r = .75, t = 1.6 } = {}) => group([...Array(n)].map((_, i) => at(ring(.45, r, t + .06, M.gold), (i - (n - 1) / 2) * pitch, 0, -.03)));
  // legs: number of pins on each of the two long sides (0 = none visible)
  const chip = (w, d, h = 1, legs = 0) => {
    const g = group(at(box(w, d, h - .1, M.black, .25, .12), 0, 0, .1), at(rod(Math.min(w, d) * .05, .02, M.silver, 20), -w / 2 + w * .16, -d / 2 + d * .16, h));
    for (let i = 0; i < legs; i++) for (const s of [-1, 1]) {
      const x = (i - (legs - 1) / 2) * (w * .86 / Math.max(1, legs - 1));
      g.add(at(box(w * .4 / Math.max(legs, 1), .55, .16, M.solder, .04, 0), x, s * (d / 2 + .5), 0), at(box(w * .4 / Math.max(legs, 1), .35, h * .55, M.solder, .04, 0), x, s * (d / 2 + .1), 0));
    }
    return g;
  };
  const shield = (w, d, h = 2) => lines(box(w, d, h, M.silver, .8, .3), 60);
  const smd = (l = 1.6, w = .8, h = .6, mat = M.black) => group(box(l * .6, w, h, mat, .05, .04), [-1, 1].map(s => at(box(l * .22, w, h * .96, M.solder, .05, .04), s * l * .39, 0, 0)));
  // USB-C receptacle, GCT drawing USB4105: 8.94 wide, 7.35 deep, 3.31 high, opening 8.34 x 2.56 with its middle 1.73 above the board. The opening looks to -y.
  // The slot in a case must let the plug's grip through, not only the socket: 12.8 x 7 mm around the same middle.
  const usbC = ({ w = 8.94, d = 7.35, h = 3.31, mid = 1.73 } = {}) => {
    const t = 2 * (h - mid), s = roundRect(w, t, t / 2 - .01); s.holes.push(roundRect(8.34, 2.56, 1.27));
    const up = g => g.rotateX(Math.PI / 2).translate(0, d / 2, mid);
    return group(lines(mesh(up(rise(s, d, 0)), M.steel), 60), at(mesh(up(rise(roundRect(8.34, 2.56, 1.27), .5, 0)), M.black), 0, -.3, 0), mesh(up(rise(roundRect(8.36, 2.58, 1.28), .3, 0)), M.steel), at(box(6.7, d - 1.4, .7, M.black, .2, .05), 0, .7, mid - .35),
      ...[-1, 1].map(k => at(box(6, d - 2.4, .04, M.gold, .1, 0), 0, .4, k > 0 ? mid + .35 : mid - .39)), ...[-1, 1].map(k => at(box(.4, 5.4, mid, M.steel, .05, 0), k * (w / 2 - .2), .7, 0)));
  };
  // JST PH battery socket with side entry, JST drawing ePH: soldered flat (S2B-PH-SM4-TB, on most hobby boards) 7.9 x 6 x 5.5, through the board (S2B-PH-K-S) 5.9 x 7.6 x 4.8.
  // The opening looks to -y. jstPlug (housing PHR-2, 5.8 x 4.5 x 6.85) goes to the same place with the same options; it belongs to the wires, not to the board.
  const jst = (pins = 2, { flat = true, mat = M.white } = {}) => {
    const run = (pins - 1) * 2, w = run + (flat ? 5.9 : 3.9), h = flat ? 5.5 : 4.8, d = flat ? 6 : 7.6, pin = flat ? h - 2.4 : h - 1.7, side = (w - run - 3.9) / 2 + .55, X = [...Array(pins)].map((_, i) => i * 2 - run / 2);
    return group(box(w, d, .9, mat, .2, .1), at(box(w, d, .6, mat, .2, .1), 0, 0, h - .6), ...[-1, 1].map(k => at(box(side, d, h, mat, .2, .1), k * (w - side) / 2, 0, 0)), at(box(w, 1.2, h, mat, .2, .1), 0, d / 2 - .6, 0),
      ...X.map(x => at(box(.5, d - 2, .5, M.solder, .05, 0), x, -.2, pin - .25)), ...(flat ? X.map(x => at(box(.5, 1.6, .2, M.solder, .05, 0), x, d / 2 + .7, 0)) : []));
  };
  const jstPlug = (pins = 2, { flat = true, mat = M.white } = {}) => {
    const run = (pins - 1) * 2, h = flat ? 5.5 : 4.8, d = flat ? 6 : 7.6, pin = flat ? h - 2.4 : h - 1.7, tall = h - 1.7, y = -d / 2 - 1.3;
    return group(at(box(run + 3.7, 6, tall, mat, .3, .15), 0, y + 3, 1), ...[...Array(pins)].map((_, i) => at(box(1.4, .1, 1.6, M.black, .1, 0), i * 2 - run / 2, y - .04, pin - .8)));
  };
  const led = (color = 0x4cff9b) => group(box(2, 1.25, .5, M.white, .05, .04), at(box(1.3, 1, .3, std(color, { emissive: color, emissiveIntensity: .9 }), .1, .05), 0, 0, .5));
  // text printed on a surface; h = letter height in mm
  const text = (s, h = 1.6, color = '#ffffff', font = '600') => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), px = 64; g.font = `${font} ${px}px "Red Hat Text", system-ui, sans-serif`;
    c.width = Math.ceil(g.measureText(s).width) + 8; c.height = px * 1.3; g.font = `${font} ${px}px "Red Hat Text", system-ui, sans-serif`; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(s, 4, c.height / 2);
    const x = new T.CanvasTexture(c); x.encoding = T.sRGBEncoding; x.anisotropy = 8; const k = h / px;
    const m = new T.Mesh(new T.PlaneGeometry(c.width * k, c.height * k), new T.MeshBasicMaterial({ map: x, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.name = 'text'; return m;
  };

  // ---- batteries
  // lies along x. 69 x 18: 18650 cell with protection circuit and leads, adafruit.com/product/1781. Makers differ by up to a millimetre, so look yours up.
  const roundCell = ({ d = 18, l = 69, wrap = M.wrap, name = '' } = {}) => {
    const r = d / 2, e = .7, g = group(
      turned([[r - 1.6, -.02], [r - e, 0], [r, e], [r, l - 1.4 - e], [r - e, l - 1.4], [r - 1.7, l - 1.38]], wrap), at(rod(r - 1.5, .2, M.steel), 0, 0, 0), at(rod(r - 1.7, .15, M.white), 0, 0, l - 1.55),
      turned([[0, l], [2.7, l], [3.1, l - .3], [3.1, l - 1.45], [0, l - 1.45]], M.steel));
    if (name) { const t = text(name, d * .2); t.rotation.y = -Math.PI / 2; at(t, -r - .04, 0, l / 2); g.add(t); }
    const o = group(g); g.rotation.y = Math.PI / 2; g.position.set(-l / 2, 0, r); return o;
  };
  // flat lithium polymer cell: soft edges, sealed rim, yellow tape where the circuit sits. The wires leave at -y.
  const pouchCell = (w, d, h) => group(mesh(keep(`pouch${[w, d, h]}`, () => rise(roundRect(w, d - 3.5, 1.6), h, Math.min(1.5, h * .4), 10)), M.silver), at(box(w, d, .25, M.silver, .6, 0), 0, 0, h * .45), at(box(w * .96, 3.4, h * .72, M.kapton, .4, .3), 0, -d / 2 + 1.75, h * .14));

  // ---- fasteners and mechanics. The head sits on z = 0 and the thread goes down.
  const thread = (r, l, pitch) => { const p = [[0, 0], [r * .86, 0]], n = Math.floor(l / pitch); for (let i = 0; i < n; i++) p.push([r * .86, -i * pitch], [r, -(i + .5) * pitch]); p.push([r * .86, -n * pitch], [r * .7, -l], [0, -l]); return turned(p, M.steel, 28); };
  const hexagon = af => new T.Shape([...Array(6)].map((_, i) => new T.Vector2(af / Math.sqrt(3) * Math.cos(i * TAU / 6), af / Math.sqrt(3) * Math.sin(i * TAU / 6))));
  const screw = (size, l) => {
    const [d, dk, k, s] = SIZES.screw[size], cap = new T.Shape(); cap.absarc(0, 0, dk / 2, 0, TAU); cap.holes.push(new T.Path(hexagon(s).getPoints()));
    return group(mesh(keep(`cap${size}`, () => rise(cap, k, .25, 28)), M.steel), at(rod(dk / 2 - .3, k * .45, M.black), 0, 0, .05), thread(d / 2, l, d * .16));
  };
  const nut = size => { const [d, s, m] = SIZES.nut[size], h = hexagon(s); hole(h, 0, 0, d / 2); return lines(mesh(keep(`nut${size}`, () => rise(h, m, .2, 28)), M.steel), 40); };
  const bearing = (d, D, B) => group(ring(D / 2 - (D - d) * .13, D / 2, B, M.steel), ring(d / 2, d / 2 + (D - d) * .13, B, M.steel), at(ring(d / 2 + (D - d) * .13, D / 2 - (D - d) * .13, B * .86, M.silver), 0, 0, B * .07));
  const spring = (r, h, turns = 6, wire = .5) => { class Coil extends T.Curve { getPoint(t) { const a = t * turns * TAU; return new T.Vector3((r - wire) * Math.cos(a), (r - wire) * Math.sin(a), wire + t * (h - 2 * wire)); } } return mesh(new T.TubeGeometry(new Coil(), turns * 36, wire, 8), M.steel); };
  // insulated wire through these points, with bare ends
  const wire = (points, color = M.red, r = .6) => {
    const c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), false, 'catmullrom', .35);
    return group(mesh(new T.TubeGeometry(c, points.length * 16, r, 10), color), mesh(new T.SphereGeometry(r * 1.02, 12, 8).translate(...points[0]), M.solder), mesh(new T.SphereGeometry(r * 1.02, 12, 8).translate(...points[points.length - 1]), M.solder));
  };

  return { SIZES, M, std, mesh, group, at, lines, outline, roundRect, hole, rise, box, rod, turned, ring, plate, shell, cutBoard, board, padRow, chip, shield, smd, usbC, jst, jstPlug, led, text, roundCell, pouchCell, screw, nut, bearing, spring, wire };
})();
