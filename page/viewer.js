// The 3D stage: finished case, assembly step by step, all parts pulled apart. Shapes and movements come from model.js, texts from project.js.
(async () => {
const $ = id => document.getElementById(id), T = window.THREE, P = PROJECT;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = x => x * x * (3 - 2 * x);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), kind = id => P.parts[id] ? id : id.replace(/\d+$/, '');
const mm = v => v ? v.map(x => +x.toFixed(1)).join(' × ') + ' mm' : '';

$('list').innerHTML = Object.entries(P.parts).map(([id, [name, what, size, count, from]]) => `<li><h3>${esc(name)}${count > 1 ? `, ${count} pieces` : ''}</h3><p>${esc(what)}</p><p class="nums">${[mm(size), /^https:/.test(from) ? `<a href="${esc(from)}">Heltec WiFi LoRa 32 V3, also sold as a kit with battery and antenna</a>` : esc(from)].filter(Boolean).join('<br>')}</p><button class="btn" data-show="${esc(id)}" aria-label="Show ${esc(name)} in 3D">Show</button></li>`).join('');
for (const id of ['checked', 'open']) $(id).innerHTML = P[id].map(x => `<li>${esc(x)}</li>`).join('');

try {
  if (!T || !T.OrbitControls || !T.RoomEnvironment) throw new Error('The 3D library did not load. Check the connection and open the page again.');
  const art = await new Promise(done => new T.TextureLoader().load('sticker.png', done, undefined, () => done(null)));
  if (art) { art.encoding = T.sRGBEncoding; art.anisotropy = 8; }

  // ---------------------------------------------------------------- scene
  const canvas = $('view'), stage = $('stage'), gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.localClippingEnabled = true;
  gl.toneMapping = T.NoToneMapping; // keeps the coral of the can as it is
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 20, 3000); cam.up.set(0, 0, 1);
  const pm = new T.PMREMGenerator(gl), room = new T.RoomEnvironment(); room.rotation.x = Math.PI / 2; scene.environment = pm.fromScene(room, .035).texture;
  const { nodes, extras, dress, clip, cutPlane } = makeModel(art), ids = Object.keys(nodes), root = new T.Group(); ids.forEach(id => { root.add(nodes[id]); nodes[id].position.set(...nodes[id].userData.home); }); scene.add(root, extras);
  const whole = new T.Box3().setFromObject(root), mid = whole.getCenter(new T.Vector3()), R = 62; // radius of the finished case with its antenna
  const hemi = new T.HemisphereLight(0xffffff, 0xcf9c8b, .1); hemi.position.set(0, 0, 1);
  const sun = new T.DirectionalLight(0xfff4ea, .62); sun.position.set(-70, -95, 190); sun.target.position.set(0, 14, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .16; sun.shadow.radius = 3.4;
  { const c = sun.shadow.camera; c.left = c.bottom = -130; c.right = c.top = 130; c.near = 20; c.far = 460; }
  const fill = new T.DirectionalLight(0xffe9e0, .1); fill.position.set(120, 60, 60);
  const floor = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.ShadowMaterial({ opacity: .2, color: 0x3a0f14 })); floor.position.z = whole.min.z - .02; floor.receiveShadow = true;
  scene.add(hemi, sun, sun.target, fill, floor);
  const orbit = new T.OrbitControls(cam, canvas); orbit.enablePan = false; orbit.enableDamping = true; orbit.dampingFactor = .12; orbit.minDistance = 60; orbit.maxDistance = 900; orbit.maxPolarAngle = Math.PI * .96; canvas.style.touchAction = 'pan-y';

  // ---------------------------------------------------------------- camera: view = [turn, height, zoom, x, y, z of the middle]. zoom 1 shows a ball of radius R.
  const fly = { on: false }, V = (x, y, z) => new T.Vector3(x, y, z);
  const place = ([turn, up, zoom], aim, r = R) => { const a = turn * Math.PI / 180, e = up * Math.PI / 180, k = Math.tan(cam.fov * Math.PI / 360), d = r / Math.min(k, k * cam.aspect) / zoom * (cam.aspect < 1 ? .92 : 1); return aim.clone().add(V(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)).multiplyScalar(d)); };
  const aimOf = v => v.length > 3 ? V(v[3], v[4], v[5]) : mid.clone();
  const look = (view, aim, now, r) => { fly.p1 = place(view, aim, r); fly.t1 = aim.clone(); fly.p0 = cam.position.clone(); fly.t0 = orbit.target.clone(); fly.k = 0; fly.on = true; if (now || calm) { fly.on = false; cam.position.copy(fly.p1); orbit.target.copy(fly.t1); orbit.update(); } dirty = 3; };
  const HOME = P.view, FAR = P.apartView, FAR_R = 84;
  for (const e of ['pointerdown', 'wheel']) canvas.addEventListener(e, () => { fly.on = false; seen = true; }, { passive: true });

  // ---------------------------------------------------------------- state
  const N = P.steps.length, S = { mode: 'use', t: 0, play: false, until: null, rest: 0, apart: 1, open: false, cut: false, cable: true, pick: null };
  let dirty = 3, seen = true, last = 0, step = -1; $('time').max = N;
  const put = (id, f) => {
    const n = nodes[id], a = S.mode === 'parts' && n.userData.spread ? n.userData.spread : n.userData.apart, legs = Array.isArray(a[0]) ? a : [a], len = legs.map(l => Math.hypot(...l)), p = [...n.userData.home]; let left = f * len.reduce((s, v) => s + v, 0);
    legs.forEach((l, i) => { const k = len[i] ? Math.min(1, left / len[i]) : 0; left = Math.max(0, left - len[i]); l.forEach((v, j) => p[j] += v * k); }); n.position.set(...p);
  };
  const LIDS = ['lid', 'stop1', 'stop2', 'pane', 'top'];
  const paint = () => ids.forEach(id => { const on = S.pick && kind(id) === kind(S.pick); nodes[id].traverse(m => { if (!m.isMesh) return; const all = Array.isArray(m.material) ? m.material : [m.material]; if (!all.some(x => x.emissive)) return; if (on && !m.userData.was) { m.userData.was = m.material; const hot = x => { const c = x.clone(); if (c.emissive) { c.emissive.set(0xd23a26); c.emissiveIntensity = .5; } return c; }; m.material = Array.isArray(m.material) ? m.material.map(hot) : hot(m.material); } else if (!on && m.userData.was) { m.material = m.userData.was; delete m.userData.was; } }); });
  function show() {
    for (const id of ids) if (S.mode === 'parts') { nodes[id].visible = true; put(id, S.apart); } else if (S.mode === 'use') { nodes[id].visible = !(S.open && LIDS.includes(id)); put(id, 0); }
    dress(S); paint(); floor.material.opacity = S.mode === 'parts' ? .2 - .13 * S.apart : .2;
    const cut = S.cut && S.mode === 'use' ? [cutPlane] : null; ids.concat('').forEach(id => (id ? nodes[id] : extras).traverse(m => { if (m.isMesh && (clip.includes(m.material) || clip.includes(m.userData.was))) { m.material.clippingPlanes = cut; m.material.clipShadows = true; } }));
    const i = clamp(Math.ceil(S.t - .0001) - 1, 0, N - 1);
    if (S.mode === 'steps') {
      $('time').value = S.t; $('timeOut').textContent = `${i + 1} of ${N}`; $('play').textContent = S.play && S.until === null ? 'Pause' : S.t >= N ? 'Play again' : 'Play all'; $('prev').disabled = S.t <= 0; $('next').disabled = S.t >= N;
      if (i !== step) { step = i; tell(); const s = P.steps[i]; if (!S.hold) look(s.view, aimOf(s.view), S.jump); }
    } else {
      step = -1; const p = S.pick && P.parts[kind(S.pick)];
      $('say').innerHTML = p ? `<b>${esc(p[0])}</b> ${esc(p[1])} ${mm(p[2])}` : S.mode === 'parts' ? '<b>All parts</b> Tap a part to see its name and size.' : `<b>The finished case</b> ${esc(P.use)}`;
    }
    for (const k of ['open', 'cut', 'cable']) $({ open: 'inside', cut: 'cut', cable: 'cable' }[k]).setAttribute('aria-pressed', S[k]);
    dirty = 3; seen = true; // whoever uses a control is looking at the stage
  }
  // the text of a step, with the numbers of the fit check
  const tell = () => { if (S.mode !== 'steps' || step < 0) return; const s = P.steps[step], w = window.__fit ? window.__fit.words() : {}; $('say').innerHTML = `<b>${step + 1}. ${esc(s.title)}</b> ${esc(s.text.replace(/\{(\w+)\}/g, (all, k) => w[k] ?? all))}`; };
  addEventListener('fit', tell);
  function mode(m, now) {
    S.mode = m; S.pick = null; S.play = false; S.until = null; S.rest = 0;
    for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-selected', b.dataset.mode === m), b.tabIndex = b.dataset.mode === m ? 0 : -1;
    for (const x of ['use', 'steps', 'parts']) $('pane-' + x).hidden = x !== m;
    if (m === 'use') look(HOME, aimOf(HOME), now);
    if (m === 'parts') look(FAR, V(...FAR.slice(3)), now, FAR_R);
    if (m === 'steps') { S.t = 0; step = -1; S.play = !calm && !now; S.until = S.play ? 1 : null; } // shows the first step, then waits for Next
    S.jump = now; show(); S.jump = false;
  }

  // ---------------------------------------------------------------- names beside the parts, in "All parts"
  const TAGS = { top: [-24, -20, 20], pane: [-12, -8, 19], stop: [-14, -6, 18.6], lid: [-30, -16, 18], heltec: [-24, -10, 13], pad: [-10, -10, 10], block: [28, -6, 8], shield: [-16, -11, 9], cell: [-12, -12.5, 5], lead: [-24, -14, 6], tape: [-12, -11, .6], body: [-26, -23, 8], sma: [0, 29, 12], coax: [46, 16, 12], washer: [0, 35, 12.6], nut: [0, 37, 12.6], antenna: [0, 66, 12.4] };
  const tags = $('tags'), mark = Object.fromEntries(Object.keys(TAGS).map(k => { const b = document.createElement('button'); b.className = 'tag'; b.textContent = P.parts[k][0]; b.dataset.tag = k; b.tabIndex = -1; tags.append(b); return [k, b]; })), wires = $('leads');
  tags.addEventListener('click', e => { const k = e.target.dataset.tag; if (k) { S.pick = S.pick && kind(S.pick) === k ? null : ids.find(x => kind(x) === k); show(); } });
  function name() {
    const w = stage.clientWidth, h = stage.clientHeight, on = S.mode === 'parts' && S.apart > .6 && w > 620 && h > 420; tags.hidden = !on; wires.toggleAttribute('hidden', !on); if (!on) return;
    const pts = Object.entries(TAGS).map(([k, p]) => { const id = ids.find(x => kind(x) === k), n = nodes[id], q = V(...p); if (id !== k) q.x = n.userData.home[0]; const o = n.position, home = n.userData.home; q.add(V(o.x - home[0], o.y - home[1], o.z - home[2])).project(cam); return { k, x: (q.x + 1) / 2 * w, y: (1 - q.y) / 2 * h }; });
    const RIGHT = ['antenna', 'nut', 'washer', 'sma', 'coax', 'block'], sides = [pts.filter(p => !RIGHT.includes(p.k)), pts.filter(p => RIGHT.includes(p.k))]; let d = '';
    sides.forEach((l, right) => { l.sort((a, b) => a.y - b.y); const gap = 34; let y = 22; l.forEach(p => { p.ty = Math.max(y, p.y); y = p.ty + gap; }); let over = y - gap - (h - 60); for (let i = l.length - 1; i >= 0 && over > 0; i--) { l[i].ty -= over; over = i ? Math.max(0, l[i - 1].ty + gap - l[i].ty) : 0; }
      l.forEach(p => { const b = mark[p.k], bw = b.offsetWidth, x = right ? Math.min(w - bw - 14, w / 2 + h * .4) : Math.max(14, w / 2 - h * .42 - bw); b.style.transform = `translate(${Math.round(x)}px,${Math.round(p.ty - b.offsetHeight / 2)}px)`; b.setAttribute('aria-pressed', !!S.pick && kind(S.pick) === p.k); const x1 = right ? x : x + bw, x2 = x1 + (right ? -18 : 18); d += `M${x1} ${p.ty}L${x2} ${p.ty}L${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }); });
    wires.setAttribute('viewBox', `0 0 ${w} ${h}`); wires.firstElementChild.setAttribute('d', d);
  }

  // ---------------------------------------------------------------- controls
  for (const b of document.querySelectorAll('[data-mode]')) b.onclick = () => mode(b.dataset.mode);
  $('tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], all = [...document.querySelectorAll('[data-mode]')]; if (d) { const b = all[(all.findIndex(x => x.dataset.mode === S.mode) + d + all.length) % all.length]; mode(b.dataset.mode); b.focus(); } });
  $('inside').onclick = () => { S.open = !S.open; show(); if (S.open) look([-104, 56, 1.35, 0, 4, 10], V(0, 4, 10)); else look(HOME, aimOf(HOME)); };
  $('cut').onclick = () => { S.cut = !S.cut; show(); if (S.cut) look([-97, 14, 1.42, -3, 0, 10], V(-3, 0, 10)); else look(HOME, aimOf(HOME)); };
  $('cable').onclick = () => { S.cable = !S.cable; show(); };
  $('play').onclick = () => { if (S.t >= N) S.t = 0; S.play = !(S.play && S.until === null); S.until = null; S.rest = 0; show(); };
  $('next').onclick = () => { const i = Math.floor(S.t + .0001); S.play = true; S.rest = 0; S.until = Math.min(N, i + 1); if (calm) { S.t = S.until; S.play = false; } show(); };
  $('prev').onclick = () => { S.play = false; S.t = Math.max(0, Math.ceil(S.t - .0001) - 1); show(); };
  $('time').oninput = e => { S.play = false; S.t = +e.target.value; show(); };
  $('pull').oninput = e => { S.apart = e.target.value / 100; $('pullOut').textContent = e.target.value + ' %'; show(); };
  const zoom = k => { fly.on = false; seen = true; cam.position.sub(orbit.target).multiplyScalar(k).clampLength(orbit.minDistance, orbit.maxDistance).add(orbit.target); dirty = 3; };
  $('zin').onclick = () => zoom(.8); $('zout').onclick = () => zoom(1.25); $('zreset').onclick = () => { step = -1; S.mode === 'steps' ? show() : mode(S.mode); };
  let down = null; const ray = new T.Raycaster();
  canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || S.mode === 'steps') return;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const hit = ray.intersectObjects(ids.filter(id => nodes[id].visible).map(id => nodes[id]), true).find(h => h.object.isMesh && !(S.cut && S.mode === 'use' && h.point.y < 0 && clip.includes(h.object.userData.was || h.object.material))); let o = hit && hit.object; while (o && !nodes[o.name]) o = o.parent;
    S.pick = o ? o.name : null; show();
  });
  $('list').addEventListener('click', e => { const id = e.target.dataset && e.target.dataset.show; if (!id) return; mode('parts'); S.pick = ids.find(x => kind(x) === id); show(); stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); });

  // keep what the reader has set when a new version of the page arrives
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ mode: S.mode, t: S.t, apart: S.apart, open: S.open, cut: S.cut, cable: S.cable, fit: window.__fit ? window.__fit.get() : null }));
  const again = d => { if (!d || !['use', 'steps', 'parts'].includes(d.mode)) return; mode(d.mode, true); S.t = clamp(+d.t || 0, 0, N); S.apart = clamp(d.apart ?? 1, 0, 1); S.open = !!d.open; S.cut = !!d.cut; S.cable = d.cable !== false; $('pull').value = S.apart * 100; $('pullOut').textContent = Math.round(S.apart * 100) + ' %'; if (d.fit && window.__fit) window.__fit.set(d.fit); S.jump = true; show(); S.jump = false; };

  // ---------------------------------------------------------------- loop: draws only when something changed
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; gl.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio || 1))); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = 3; };
  let first = true; const ro = new ResizeObserver(() => { const was = cam.aspect; size(); if (!first && Math.abs(was - cam.aspect) > .15 && !S.play) { step = -1; S.mode === 'steps' ? show() : S.mode === 'use' ? look(HOME, aimOf(HOME), true) : look(FAR, V(...FAR.slice(3)), true, FAR_R); } first = false; }); ro.observe(stage);
  // draws only while the stage is on screen. Several reports can arrive at once, the last one counts.
  const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; dirty = 3; }); io.observe(stage);
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; requestAnimationFrame(frame); if (!seen) return;
    if (S.play && S.rest > 0) S.rest -= dt;
    else if (S.play) { // "Play all" waits after each step until its text can be read, at about 200 words a minute
      const sec = P.secondsPerStep || 4, end = S.until ?? N, stop = Math.floor(S.t + 1e-6) + 1; S.t = Math.min(end, stop, S.t + dt / sec);
      if (S.t >= end) { S.play = false; S.until = null; } else if (S.t >= stop) S.rest = $('say').textContent.split(/\s+/).length / 3.4 - sec;
      show();
    }
    if (fly.on) { fly.k = Math.min(1, fly.k + dt / 1.1); const k = ease(fly.k); cam.position.lerpVectors(fly.p0, fly.p1, k); orbit.target.lerpVectors(fly.t0, fly.t1, k); if (fly.k >= 1) fly.on = false; dirty = 3; }
    if (orbit.update()) dirty = 2;
    if (dirty > 0) { dirty--; gl.render(scene, cam); name(); }
  }
  size(); mode('use', true); $('wait').hidden = true; requestAnimationFrame(frame);
  if (hot && hot.ready) hot.ready(again); else if (hot && hot.data) again(hot.data);

  // for the checker, the stills and the film
  window.__page = {
    ids, nodes, kind, steps: N, state: () => ({ ...S }), mode: m => mode(m, true), open: v => { S.open = v; show(); }, set: o => { Object.assign(S, o); show(); }, look: (v, a) => look(v, a ? V(...a) : aimOf(v), true),
    seek: (t, jump = true) => { S.play = false; S.jump = jump; S.t = clamp(t, 0, N); show(); S.jump = false; }, apart: v => { S.apart = v; show(); }, draw: () => { orbit.update(); gl.render(scene, cam); name(); }, home: () => { S.mode = 'use'; ids.forEach(id => { nodes[id].visible = true; put(id, 0); }); dress({ mode: 'use' }); },
    hold: v => { S.hold = v; }, glide: (i, j, k) => { const v = n => (P.steps[n] && P.steps[n].view) || HOME, p = place(v(i), aimOf(v(i))).lerp(place(v(j), aimOf(v(j))), k); fly.on = false; cam.position.copy(p); orbit.target.copy(aimOf(v(i))).lerp(aimOf(v(j)), k); }, stage: { gl, scene, cam, sun, hemi }, lengths: () => dress.lengths(),
  };
} catch (e) { $('wait').hidden = false; $('wait').textContent = e.message; window.__error = String(e.stack || e); }
})();
