// The flat drawings and the fit check. Everything is worked out from dims.js, so drawings, 3D model and CAD agree.
{
const C = D.can, B = D.board, $ = id => document.getElementById(id), f1 = v => (Math.round(v * 10) / 10 || 0).toFixed(1).replace('-', '−'), n = v => +v.toFixed(2), MM = '\u00a0mm';
// Heights above the inside floor. cell = thickness of the battery, spring = height of the Wi-Fi spring above the board.
// stop = room for the stop strips between the clear pane and the frame of the screen, less 0.1 mm so that nothing presses.
const START = { H: C.H, cell: D.cell.t, spring: B.spring };
const stack = ({ H, cell, spring }) => {
  const under = D.tape.t + cell + D.shield.t, board = under + D.pad.t, top = board + B.t, lid = H - C.floor - C.cover, usb = top + B.usbMid, half = (D.notch.z1 - D.notch.z0) / 2, screen = lid - top - B.screen, stop = Math.floor((screen - D.pane.t - .1) * 10 + 1e-6) / 10;
  return { H, cell, spring, board, top, lid, usb, screen, stop, layers: Math.floor(stop / D.stop.t + 1e-6), air: lid - top - spring, n0: usb - half, n1: usb + half, below: usb + half < H - C.floor - C.skirt - .05, need: top + Math.max(spring, B.screen) + D.air + C.floor + C.cover, needStop: Math.max(top + spring + D.air, top + B.screen + D.pane.t + D.stop.t + .1) + C.floor + C.cover };
};
// draw into an element at its real width, so that text keeps its size on every screen. fs = size of the text in mm of the drawing
const paint = (el, w, h, body, label) => { const k = el.clientWidth / w; if (!k) return; const fs = Math.min(16, Math.max(13.4, k * 3.2)) / k; el.innerHTML = `<svg viewBox="0 0 ${w} ${n(typeof h === 'function' ? h(fs) : h)}" role="img" aria-label="${label}" style="font-size:${n(fs)}px;--w:${n(1 / k)}px">${body(fs).join('')}</svg>`; };
const rect = (c, x, y, w, h, r = 0) => `<rect class="${c}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${r}"` : ''}/>`, circle = (c, x, y, r) => `<circle class="${c}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`, path = (c, d) => `<path class="${c}" d="${d}"/>`;
const word = (s, x, y, a = 'middle', c = '') => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a}" class="${c}">${s}</text>`;
// dimension line with end strokes
const dim = (x1, y1, x2, y2, c = '') => { const v = Math.abs(x1 - x2) < .01, e = 1.1; return path('dim ' + c, `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}` + (v ? `M${n(x1 - e)} ${n(y1)}h${2 * e}M${n(x2 - e)} ${n(y2)}h${2 * e}` : `M${n(x1)} ${n(y1 - e)}v${2 * e}M${n(x2)} ${n(y2 - e)}v${2 * e}`)); };
const arc = (x, y, r, a, b, move = 'M') => { const p = d => `${n(x + r * Math.cos(d * Math.PI / 180))} ${n(y - r * Math.sin(d * Math.PI / 180))}`; return `${move}${p(a)}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${p(b)}`; };
const deg = (half, r) => Math.asin(half / r) * 180 / Math.PI;

// ---- side cut through the middle, seen from the front
function side(s) {
  const W = 92, x0 = 50, top = 9, Y = z => top + s.lid + C.cover - z, X = x => x0 + x, box = (c, a, b, z0, z1, r) => rect(c, X(a), Y(z1), b - a, z1 - z0, r), LT = s.lid + C.cover, SK = LT - C.skirt, RIM = s.H - 2 - C.floor, TB = LT - C.tray, PB = LT - C.plugH, LG = s.lid - C.ledge, w = D.window, t = s.top, U = u => u + D.boardX;
  const cx = U(B.springU), coil = [...Array(6)].map((_, i) => `M${n(X(cx - 1.6))} ${n(Y(t + .5 + (i + .5) * (s.spring - 1) / 6))}L${n(X(cx + 1.6))} ${n(Y(t + .5 + (i + 1) * (s.spring - 1) / 6))}`).join('');
  const bad = s.air < D.air ? ' bad' : '', strip = s.layers >= 1 ? s.layers * D.stop.t : s.stop >= .2 ? s.stop : 0, pane = s.lid - D.pane.t, cell1 = D.cell.x0 + D.cell.l;
  paint($('side'), W, Y(-C.floor) + .6, fs => {
    const name = (text, a, b, z0, z1, c) => text.length * fs * .58 < b - a - .6 && fs * .8 < z1 - z0 ? word(text, X((a + b) / 2), Y((z0 + z1) / 2) + fs * .35, 'middle', c) : '';
    return [
      box('plug', -50, -30.6, s.usb - 3.25, s.usb + 3.25, 1.6), name('USB plug', -50, -30.6, s.usb - 3.25, s.usb + 3.25, 'inl'), box('steel', -30.7, -24, s.usb - 1.2, s.usb + 1.2),
      ...D.tape.x.map(x => box('tape', x - 6, x + 6, 0, 1)), box('cell', D.cell.x0, cell1, 1, 1 + s.cell, 1.2), name('Battery', D.cell.x0 + 4.4, cell1, 1, 1 + s.cell, 'inl'), box('kapton', D.cell.x0, D.cell.x0 + 4.4, 1, 1 + s.cell, 1.2), box('foam', D.pad.x0, D.pad.x0 + D.pad.l, s.board - D.pad.t, s.board), box('cork', 21.5, C.BI, 0, s.board + 1.7), name('Cork', 21.5, C.BI, 0, s.board + 1.7, 'inl'),
      box('film', D.cell.x0, cell1, s.board - D.pad.t - D.shield.t, s.board - D.pad.t),
      ...[15.509, 44.709].map(u => box('steel', U(u) - 1.55, U(u) + 1.55, s.board - 1.35, s.board)), box('cream', U(.37), U(5.56), s.board - B.socket, s.board, .4), box('chip', U(19.15), U(26.15), s.board - .8, s.board), box('chip', U(7.9), U(12.92), s.board - .9, s.board),
      box('pcb', U(B.u0), U(B.u1), s.board, t), box('steel', U(B.usbFace), U(6.27), t, t + B.usbTop, .9), box('acrylic', U(13.61), U(46.61), t, t + B.screen, .3), name('Screen', U(13.61), U(46.61), t, t + B.screen - 1.3, 'inl'), box('glass', U(16.76), U(43.46), t + B.screen - 1.3, t + B.screen), path('spring', coil), box('brass', U(47.8), U(50.4), t, t + 1.8, .3),
      ...(strip ? D.stop.x.map(x => box('tape', x - D.stop.l / 2, x + D.stop.l / 2, pane - strip, pane)) : []),
      // the can, cut through
      path('can', `M${X(-35)} ${Y(-C.floor)}H${X(35)}V${Y(SK)}H${X(33.5)}V${Y(RIM)}H${X(32.5)}V${Y(SK - 1)}H${X(33.3)}V${Y(1.2)}L${X(32)} ${Y(0)}H${X(4.2)}Q${X(0)} ${Y(1.7)} ${X(-4.2)} ${Y(0)}H${X(-32)}L${X(-33.3)} ${Y(1.2)}V${Y(s.n0)}H${X(-35)}Z`),
      path('can', `M${X(35)} ${Y(SK)}V${Y(LT)}H${X(32.35)}V${Y(s.lid)}H${X(29)}V${Y(TB)}H${X(30)}V${Y(LG)}H${X(33.9)}V${Y(SK)}Z`), path('can', `M${X(-35)} ${Y(s.below ? SK : s.n1)}V${Y(LT)}H${X(-32.35)}V${Y(s.lid)}H${X(-29)}V${Y(LG)}H${X(-33.9)}V${Y(s.below ? SK : s.n1)}Z`),
      s.below ? path('can', `M${X(-35)} ${Y(s.n1)}V${Y(SK)}H${X(-33.5)}V${Y(RIM)}H${X(-32.5)}V${Y(SK - 1)}H${X(-33.3)}V${Y(s.n1)}Z`) : '',
      path('can', `M${X(-32)} ${Y(LT)}H${X(w.x - w.l / 2)}V${Y(s.lid)}H${X(-32)}Z`), path('can', `M${X(w.x + w.l / 2)} ${Y(LT)}H${X(32)}V${Y(s.lid)}H${X(28.8)}V${Y(PB)}H${X(28.2)}V${Y(s.lid)}H${X(w.x + w.l / 2)}Z`), box('film', w.x - D.pane.l / 2, w.x + D.pane.l / 2, pane, s.lid),
      path('table', `M0 ${n(Y(-C.floor))}H${W}`),
      // the two gaps that decide
      path('gap' + bad, `M${n(X(cx))} ${n(Y(LT) - 1)}V${n(Y(LT) - 2.6)}`), word(f1(s.air) + MM, X(cx), Y(LT) - 3.6, 'middle', 'b' + bad), rect('air' + bad, X(cx) - 2.2, Math.min(Y(s.lid), Y(t + s.spring)), 4.4, Math.max(.35, Math.abs(s.air))),
      path('gap', `M${n(X(w.x))} ${n(Y(t + B.screen) - .3)}V${n(Y(LT) - 2.6)}`), word(f1(s.screen) + MM, X(w.x), Y(LT) - 3.6, 'middle', 'b' + (s.screen < D.air ? ' bad' : '')),
      dim(X(38.4), Y(-C.floor), X(38.4), Y(LT)), word(f1(s.H), X(38.4), Y(LT) - 3.6, 'middle', 'b'),
    ];
  }, `Side cut of the closed can, ${f1(s.H)} mm high. ${f1(s.air)} mm of air above the Wi-Fi spring, ${f1(s.screen)} mm above the screen.`);
}

// ---- the cuts. "on" = drawn on the coral plastic, so in dark ink. "under" = lies below the flat top and is cut from below
function cuts(s) {
  const o = 41, W = 82, gap = d => [180 - d, 180 + d], half = D.trim.w / 2, sector = (r1, r2, h) => arc(o, o, r2, ...gap(deg(h, r2))) + arc(o, o, r1, 180 + deg(h, r1), 180 - deg(h, r1), 'L') + 'Z', words = [word('USB side', .4, 82.6, 'start'), word('dark: cut from below', W - .4, 82.6, 'end')];
  // main lid from above
  paint($('cutLid'), W, 84, () => [circle('can', o, o, 35), circle('lip', o, o, 32.35), circle('hid', o, o, 30.2), circle('hole', o, o, 29),
    path('under', sector(29, 30.2, half)), s.below ? '' : path('under', sector(33.7, 35, D.notch.w / 2)),
    circle('cut', o, o, 29), dim(o - 29, o, o + 29, o), word('58' + MM, o, o - 1.6, 'middle', 'b'), dim(o - 22.6, o - half, o - 22.6, o + half), word('27', o - 21, o + 8.6, 'start', 'b'), ...(s.below ? [] : [dim(2.4, o - 6.5, 2.4, o + 6.5), word('13', 2.4, o - 8.2, 'middle', 'b')]), path('dim', `M2.4 78.4V${o + 9.5}`), ...words], 'Main lid from above. Cut out the middle, 58 mm across. On the USB side cut 27 mm out of the thin ring from below; the flat top stays.');
  // small lid from above
  paint($('cutTop'), W, 84, fs => { const w = D.window, x = o + w.x - w.l / 2, y = o - w.y - w.w / 2, e = o - 32 - 4; return [circle('can', o, o, 32), circle('sticker', o, o, C.stickerR), circle('hid', o, o, 28.4), path('logo', `M${o - 26.4} ${o - 6.2}h4v9.6h6.4v3.3h-10.4Z`), path('logo', `M${o + 16.4} ${o + 6.7}v-12.9h6.4a4.5 4.5 0 0 1 0 9h-2.4v3.9ZM${o + 20.4} ${o - 3.1}v2.8h1.9a1.4 1.4 0 0 0 0 -2.8Z`),
    path('under', sector(27.9, 28.9, half)), path('dim on', `M${o - 32} ${o}h3M${o + 32} ${o}h-3M${o} ${o - 32}v3M${o} ${o + 32}v-3`), rect('hole cut', x, y, w.l, w.w, 1), path('dim', `M${o - 3} ${o}h6M${o} ${o - 3}v6`),
    dim(x, y + w.w + 2.6, x + w.l, y + w.w + 2.6, 'on'), word('26' + MM, x + w.l / 2, y + w.w + 3.6 + fs, 'middle', 'b on'), dim(x - 2.2, y, x - 2.2, y + w.w, 'on'), word('15', x - 2.2, y - 1.6, 'middle', 'b on'), dim(e, o - half, e, o + half), word('27', e, o - half - 1.7, 'middle', 'b'), path('dim', `M${e} 78.4V${o + half + 3}`), ...words]; }, 'Small lid from above. Window 26 by 15 mm between L and P. On the USB side 27 mm of the thin ring underneath are cut out from below.');
  // wall laid flat, from the antenna hole (left) to the notch (right). Heights above the table.
  const W2 = 92, base = 30, Y = z => base - z, h = D.hole.z + C.floor, xh = 14, xn = xh + Math.PI * C.RO / 2, lo = s.n0 + C.floor, hi = s.n1 + C.floor, seam = s.H - C.skirt, a = D.notch.w / 2;
  paint($('cutWall'), W2, fs => base + 5.4 + fs * 1.2, fs => [rect('can', 0, Y(s.H), W2, s.H), path('seam', `M0 ${n(Y(seam))}H${W2}`), rect('hole cut', xn - a, Y(hi), 2 * a, hi - lo, .4), circle('hole cut', xh, Y(h), D.hole.d / 2), path('dim', `M${xh - 2} ${Y(h)}h4M${xh} ${Y(h) - 2}v4`), path('table', `M0 ${base}H${W2}`),
    word('Main lid', 41, Y((seam + s.H) / 2) + fs * .35, 'middle', 'on'), word('Can body', 41, Y(seam / 2) + fs * .35, 'middle', 'on'),
    dim(xh, base + 3, n(xn), base + 3), word(`55${MM} along the wall`, (xh + xn) / 2, base + 4.8 + fs, 'middle', 'b'), dim(xh + 6.4, Y(h), xh + 6.4, base, 'on'), word(f1(h), xh + 7.8, Y(h / 2) + fs * .35, 'start', 'b on'), dim(xn - a - 3, Y(lo), xn - a - 3, base, 'on'), word(f1(lo), xn - a - 4.4, Y(lo / 2) + fs * .35, 'end', 'b on'), dim(xn + a + 3, Y(hi), xn + a + 3, base, 'on'), word(f1(hi), xn + a + 4.4, Y(lo / 2) + fs * .35, 'start', 'b on'),
    dim(xn - a, Y(s.H) - 2.4, xn + a, Y(s.H) - 2.4), word('13', xn - a - 1.8, Y(s.H) - 1.2, 'end', 'b'), word('Ø 6.5', xh, Y(s.H) - 1.4, 'middle', 'b')], `Side wall laid flat. Notch 13 mm wide from ${f1(lo)} to ${f1(hi)} mm above the table. Hole 6.5 mm, middle ${f1(h)} mm above the table, 55 mm further along the wall.`);
}

// ---- battery socket: the board from below, USB end on the right
function socket() {
  const X = u => 4 + (50.42 - u), Y = v => 11.5 + (12.7 - v), P = [[.889, -12.7], [46.609, -12.7], [46.609, -8.89], [50.419, -5.08], [50.419, 5.08], [46.609, 8.89], [46.609, 12.7], [.889, 12.7], [-1.27, 10.541], [-1.27, 5.271], [0, 4], [0, -4], [-1.27, -5.271], [-1.27, -10.541]], b = (c, u0, u1, v0, v1, r) => rect(c, X(u1), Y(v1), u1 - u0, v1 - v0, r);
  const pins = [...Array(18)].flatMap((_, i) => [11.405, -11.455].map(v => circle('pin', X(2.134 + 2.54 * i), Y(v), .85)));
  paint($('socket'), 72, 48.4, fs => [b('steel', -1.63, 3, -4.47, 4.47, .6), path('pcb', P.map(([u, v], i) => `${i ? 'L' : 'M'}${n(X(u))} ${n(Y(v))}`).join('') + 'Z'), ...pins, b('chip', 19.15, 26.15, -3.5, 3.5, .3), b('chip', 7.9, 12.92, -2.5, 2.5, .3), ...[[15.5, 7], [15.5, -7], [44.7, 7], [44.7, -7]].map(([u, v]) => circle('steel', X(u), Y(v), 1.55)),
    b('steel', 2.1, 4.5, -3.55, 4.1, .3), b('cream', .4, 5.56, -1.86, 2.39, .3), path('wire halo', `M${X(5)} ${Y(-.36)}H${X(8)}C${X(17)} ${Y(-.4)} ${X(12)} ${Y(-17)} ${X(26)} ${Y(-19.5)}H${X(50)}`), path('wire minus', `M${X(5)} ${Y(-.36)}H${X(8)}C${X(17)} ${Y(-.4)} ${X(12)} ${Y(-17)} ${X(26)} ${Y(-19.5)}H${X(50)}`), path('wire plus', `M${X(5)} ${Y(.89)}H${X(8)}C${X(17)} ${Y(1)} ${X(12)} ${Y(17)} ${X(26)} ${Y(19.5)}H${X(50)}`), b('plugbody', 4.6, 8.4, -1.5, 2.03, .3),
    word('+', X(3.2), Y(5) , 'middle', 'b inl big'), word('−', X(3.2), Y(-4.6) + fs * .7, 'middle', 'b inl big'),
    word('Red to +', X(50), Y(19.5) - fs * .75, 'start', 'b'), word('Black to −', X(50), Y(-19.5) + fs * 1.45, 'start', 'b'), word('PRG side', X(-3), Y(10.4) + fs * .35, 'start'), word('RST side', X(-3), Y(-10.4) + fs * .35, 'start'), word('USB', X(-3), Y(0) + fs * .35, 'start')], 'The board from below with its USB end on the right. The red wire goes to the contact on the PRG side, the black wire to the contact on the RST side.');
}

// ---- the fit check
const IN = { H: $('inH'), cell: $('inCell'), spring: $('inSpring') }, now = () => Object.fromEntries(Object.entries(IN).map(([k, e]) => [k, +e.value]));
// how thick the stop strips under the pane may be: { fit: for the fit check, step: for step 5 }
function strips(s) {
  const short = D.air - Math.min(s.air, s.screen), stop = short > .8 + 1e-6 ? 0 : short > 1e-6 ? s.stop + .8 : s.stop, n = s.layers; // the trick makes 0.8 mm more room
  if (stop >= D.stop.t - 1e-6) return { ok: true, fit: `${n} layer${n > 1 ? 's' : ''} of 1${MM} foam tape`, step: `Stick ${n > 1 ? n + ' layers of' : ''} 1 mm foam tape on the pane, left and right of the window, and leave the paper on: these stop strips keep the board from jumping up.`.replace('  ', ' ') };
  if (stop >= .2) return { fit: `tape of at most ${f1(stop)}${MM}, because 1${MM} foam tape would press on the screen`, step: `Your can has no room for stop strips of 1 mm: stick tape of at most ${f1(stop)} mm on the pane, left and right of the window.` };
  return { fit: 'none, there is no room for them', step: 'Your can has no room for stop strips under the pane, so leave them out.' };
}
function fit() {
  const s = stack(now()), room = Math.min(s.air, s.screen), save = .8, short = D.air - room;
  for (const [k, e] of Object.entries(IN)) $(e.id + 'Out').textContent = f1(+e.value) + MM;
  $('verdict').className = short <= 1e-6 ? 'yes' : short <= save + 1e-6 ? 'nearly' : 'no';
  $('verdict').innerHTML = short <= 1e-6 ? `<b>It fits${strips(s).ok ? '' : ', but not with 1' + MM + ' stop strips'}.</b> ${f1(s.air)}${MM} of air is left above the Wi-Fi spring and ${f1(s.screen)}${MM} above the screen.`
    : short <= save + 1e-6 ? `<b>Only with a trick.</b> ${f1(short)}${MM} is missing. Scrape the bump off the floor and use 0.2${MM} tape instead of foam tape: that gains 0.8${MM}. Then cut the notch 0.8${MM} lower.`
    : `<b>It does not fit.</b> ${f1(short)}${MM} is missing. Use a thinner battery, at most ${f1(s.cell - short)}${MM}.`;
  $('need').textContent = `Stop strips under the pane: ${strips(s).fit}. The closed can must be at least ${f1(s.need)}${MM} high${s.needStop - s.need < .05 ? '' : `, and ${f1(s.needStop)}${MM} for strips of 1${MM}`}.`;
  const rim = s.H - 2 - C.floor; $('nLow').textContent = f1(s.n0 + C.floor); $('nHigh').textContent = f1(s.n1 + C.floor);
  $('nText').textContent = s.below ? `It stays below the main lid, so only the body is cut, from ${f1(rim - s.n1)} to ${f1(rim - s.n0)}${MM} below its rim.` : `In the body that is ${f1(rim - s.n0)}${MM} down from the rim, in the main lid ${f1(s.n1 + C.floor - (s.H - C.skirt))}${MM} up from its edge.`;
  side(s); cuts(s); dispatchEvent(new Event('fit'));
}
Object.values(IN).forEach(e => e.addEventListener('input', fit));
document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { IN.H.value = b.dataset.h; IN.cell.value = START.cell; IN.spring.value = START.spring; fit(); });
window.__fit = { get: now, words: () => { const s = stack(now()); return { height: s.needStop - s.need < .05 ? `${f1(s.need)} mm` : `${f1(s.need)} mm, or ${f1(s.needStop)} mm for the 1 mm stop strips of step 5`, strips: strips(s).step, low: f1(s.n0 + C.floor), high: f1(s.n1 + C.floor), cut: s.below ? 'the body between the two lines. The notch stays below the main lid, so its edge remains whole' : 'the body from its rim down to the lower line, and the lid from its edge up to the upper line' }; }, set: o => { for (const [k, e] of Object.entries(IN)) if (o && isFinite(o[k])) e.value = o[k]; fit(); }, stack };
let width = 0; const watch = new ResizeObserver(() => { const w = $('side').clientWidth + $('socket').clientWidth * 1e4; if (w !== width) { width = w; fit(); socket(); } });
['side', 'socket', 'cutLid'].forEach(id => watch.observe($(id))); fit(); socket();
}
