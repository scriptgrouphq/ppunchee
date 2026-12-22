// مشهد البداية: كيس ملاكمة حيّ يلكمه الزائر
import * as T from './lib/three.min.js';
import * as G from './lib/glove.js';

const $ = s => document.querySelector(s), V3 = (x, y, z) => new T.Vector3(x, y, z);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const R = .52, H = 2.3, PIVOT = 3.35, BAGY = -.18;          // نصف القطر، الارتفاع، نقطة التعليق، مركز الكيس

export async function start() {
  const cv = $('#c'), hero = $('#hero');
  const gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 40);

  // ---------- تحميل الخامات
  let done = 0; const names = ['bag', 'bag_r', 'leather_n', 'glove'], tl = new T.TextureLoader();
  const tex = Object.fromEntries(await Promise.all(names.map(async n => { const t = await tl.loadAsync(`./tex/${n}.webp`); t.anisotropy = 8; $('#load').style.width = ++done / names.length * 100 + '%'; return [n, t]; })));
  tex.bag.colorSpace = tex.glove.colorSpace = T.SRGBColorSpace;
  for (const t of [tex.bag, tex.bag_r, tex.leather_n]) t.wrapS = t.wrapT = T.RepeatWrapping;
  const grainBag = tex.leather_n; grainBag.repeat.set(9, 6);
  const grainGlove = tex.leather_n.clone(); grainGlove.repeat.set(1.5, 1.5); grainGlove.channel = 1; grainGlove.needsUpdate = true;

  // ---------- إضاءة الاستوديو
  const env = new T.Scene(), panel = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  const room = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: new T.Color('#5c0a18').multiplyScalar(.55), side: T.BackSide })); env.add(room);
  panel(3.2, 10, 8, 2, 4.5, '#fff', 11); panel(1.6, 9, -8.5, 1, 1.5, '#fff', 15); panel(7, 3, 0, 9, 3, '#fff', 6); panel(5, 2, -4, -7, 5, '#ff3355', 2.2); panel(2, 7, 7, 0, -7, '#ff5570', 9);
  sc.environment = new T.PMREMGenerator(gl).fromScene(env, .02).texture; sc.environmentIntensity = .85;
  const key = new T.DirectionalLight('#fff', 2.6); key.position.set(2.6, 3.6, 5.2); key.castShadow = true; key.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048); key.shadow.radius = innerWidth < 700 ? 4 : 7; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.2, bottom: -3.2, near: 1, far: 14 }); sc.add(key);
  const wall = new T.Mesh(new T.PlaneGeometry(16, 10), new T.ShadowMaterial({ opacity: .42, color: '#3a0009' })); wall.position.z = -1.5; wall.receiveShadow = true; sc.add(wall);

  // ---------- الكيس: ينبعج مكان الضربة
  const rig = new T.Group(); rig.position.y = PIVOT; sc.add(rig);
  const NH = 4, hitP = Array.from({ length: NH }, () => new T.Vector4(0, 0, 0, 0)), hitD = Array.from({ length: NH }, () => V3(0, 0, -1)), hits = Array.from({ length: NH }, () => ({ t: 9, a: 0 }));
  const dent = m => { m.onBeforeCompile = s => {
    s.uniforms.uP = { value: hitP }; s.uniforms.uD = { value: hitD };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec4 uP[${NH}];uniform vec3 uD[${NH}];`)
      .replace('#include <beginnormal_vertex>', `vec3 objectNormal=normal;vec3 dOff=vec3(0.);{vec3 gN=vec3(0.);for(int i=0;i<${NH};i++){vec3 q=position-uP[i].xyz;float d2=dot(q,q);float f=uP[i].w*exp(-d2/.062);float ring=uP[i].w*.30*exp(-pow((sqrt(d2)-.42)/.13,2.));dOff+=uD[i]*f+normal*ring;gN+=(-2.*q/.062)*f*dot(uD[i],normal);}objectNormal=normalize(normal-(gN-normal*dot(gN,normal)));}
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`).replace('#include <begin_vertex>', 'vec3 transformed=position+dOff;');
  }; return m; };
  const pr = []; const prof = (r, y) => pr.push(new T.Vector2(r, y)), h2 = H / 2;
  prof(.001, -h2 - .035); for (let i = 1; i <= 7; i++) { const a = i / 7 * Math.PI / 2; prof(R - .09 + Math.sin(a) * .09, -h2 + .055 - Math.cos(a) * .09); }
  for (let i = 1; i < 120; i++) { const v = i / 120, y = -h2 + .055 + v * (H - .11); let r = R + Math.sin(v * Math.PI) * .012 - .016 * Math.exp(-(((v - .5) * 2) ** 2)) * 0; for (const b of [.045, .938]) r -= .011 * Math.exp(-(((v - b) / .0045) ** 2)); r += .003 * Math.sin(v * 40) * Math.sin(v * 17); prof(r, y); }
  for (let i = 7; i >= 1; i--) { const a = i / 7 * Math.PI / 2; prof(R - .09 + Math.sin(a) * .09, h2 - .055 + Math.cos(a) * .09); } prof(.001, h2 + .035);
  const bg = new T.LatheGeometry(pr, 144), bp = bg.attributes.position, bu = bg.attributes.uv;
  for (let i = 0; i < bp.count; i++) { bu.setXY(i, bu.getX(i), clamp((bp.getY(i) + h2) / H, 0, 1)); }
  const bag = new T.Mesh(bg, dent(new T.MeshPhysicalMaterial({ map: tex.bag, roughnessMap: tex.bag_r, metalness: 0, roughness: 1, normalMap: grainBag, normalScale: new T.Vector2(.42, .42), clearcoat: .28, clearcoatRoughness: .38 })));
  bag.position.y = BAGY - PIVOT; bag.rotation.y = -Math.PI * 1; bag.castShadow = bag.receiveShadow = true; rig.add(bag);
  const FACE = -Math.PI / 2; bag.rotation.y = FACE;

  // ---------- الأحزمة والحلقات والسلاسل
  const steel = new T.MeshStandardMaterial({ color: '#c9ccd2', metalness: 1, roughness: .24 }), strapM = new T.MeshPhysicalMaterial({ color: '#c0082a', roughness: .62, clearcoat: .04, normalMap: grainBag, normalScale: new T.Vector2(.3, .3) });
  const add = (g, m, p) => { const o = new T.Mesh(g, m); o.castShadow = true; (p || rig).add(o); return o; };
  const topY = BAGY + h2 - PIVOT, apex = V3(0, topY + .78, 0), links = [];
  class Stad extends T.Curve { getPoint(t, o = V3()) { const a = t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return o.set(c * .034, s * .034 + Math.sign(s) * .03 * Math.min(1, Math.abs(s) * 4), 0); } }
  const linkG = new T.TubeGeometry(new Stad(), 28, .0135, 8, true);
  const chain = (a, b) => { const d = b.clone().sub(a), n = Math.round(d.length() / .098), q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); for (let i = 0; i <= n; i++) links.push([a.clone().addScaledVector(d, i / n), q.clone().multiply(new T.Quaternion().setFromAxisAngle(V3(0, 1, 0), i % 2 * Math.PI / 2 + .3))]); };
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4, dir = V3(Math.cos(a), 0, Math.sin(a)), g = new T.Group(); g.position.copy(dir).multiplyScalar(R + .012); g.position.y = topY; g.rotation.y = -a; rig.add(g);
    const st = add(new T.BoxGeometry(.022, .30, .15), strapM, g); st.position.y = -.09;
    for (const y of [-.2, -.02]) for (const z of [-.045, .045]) { const r = add(new T.SphereGeometry(.013, 10, 8), steel, g); r.position.set(.012, y, z); r.scale.x = .5; }
    const lp = add(new T.CylinderGeometry(.03, .03, .15, 14), strapM, g); lp.rotation.x = Math.PI / 2; lp.position.set(-.012, .065, 0);
    const rg = add(new T.TorusGeometry(.06, .0145, 12, 30), steel, g); rg.position.set(-.03, .105, 0); rg.rotation.set(0, Math.PI / 2, 0); rg.rotation.x = .1;
    chain(dir.clone().multiplyScalar(R - .05).setY(topY + .17), apex.clone().add(dir.clone().multiplyScalar(.045)).setY(apex.y - .05));
  }
  const ring = add(new T.TorusGeometry(.075, .02, 14, 36), steel); ring.position.copy(apex);
  const sw = add(new T.CylinderGeometry(.045, .045, .12, 20), steel); sw.position.set(0, apex.y + .13, 0);
  chain(V3(0, apex.y + .23, 0), V3(0, .2, 0));
  const im = new T.InstancedMesh(linkG, steel, links.length), mx = new T.Matrix4(), one = V3(1, 1, 1); links.forEach(([p, q], i) => im.setMatrixAt(i, mx.compose(p, q, one))); im.castShadow = true; im.frustumCulled = false; rig.add(im);

  // ---------- القفازان
  const dec = (s, C) => new C(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), raw = dec(G.V, Int16Array), idx = dec(G.I, Uint16Array);
  const gloveGeo = mir => {
    const n = G.N, p = new Float32Array(n * 3), no = new Float32Array(n * 3), uv = new Float32Array(n * 2), u1 = new Float32Array(n * 2), c = new Float32Array(n * 3), f = 1 / 32767, s = mir ? -1 : 1;
    for (let i = 0; i < n; i++) { const o = i * 11; p.set([raw[o] * f * 1.1, raw[o + 1] * f * 1.1, raw[o + 2] * f * 1.1 * s], i * 3); no.set([raw[o + 3] * f, raw[o + 4] * f, raw[o + 5] * f * s], i * 3); let v = raw[o + 7] * f; if (mir) v += v >= .5 ? -.5 : .5; uv.set([raw[o + 6] * f, v], i * 2); u1.set([raw[o + 8] * f * 4, raw[o + 9] * f * 4], i * 2); const a = raw[o + 10] * f; c.set([a, a, a], i * 3); }
    const g = new T.BufferGeometry(), ix = idx.slice(); if (mir) for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; }
    [['position', p, 3], ['normal', no, 3], ['uv', uv, 2], ['uv1', u1, 2], ['color', c, 3]].forEach(([k, a, z]) => g.setAttribute(k, new T.BufferAttribute(a, z))); g.setIndex(new T.BufferAttribute(ix, 1)); return g;
  };
  const gm = new T.MeshPhysicalMaterial({ map: tex.glove, vertexColors: true, roughness: .43, normalMap: grainGlove, normalScale: new T.Vector2(.3, .3), clearcoat: .4, clearcoatRoughness: .3 });
  const sleeve = new T.MeshStandardMaterial({ color: '#0b0b0d', roughness: .8 }), GS = .43;
  const basis = (f, u) => { const x = f.clone().normalize(), z = x.clone().cross(u).normalize(), y = z.clone().cross(x); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };
  const gloves = [1, -1].map(s => {        // 1 يمين الشاشة، -1 يسارها
    const g = new T.Group(), m = new T.Mesh(gloveGeo(s > 0), gm); m.castShadow = true; g.add(m);
    const arm = new T.Mesh(new T.CylinderGeometry(.215, .46, 22, 32, 1), sleeve); arm.rotation.z = -Math.PI / 2; arm.position.x = -11.82; arm.castShadow = true; g.add(arm); g.scale.setScalar(GS); sc.add(g);
    return { g, s, t: 9, to: V3(), local: V3(), hit: true, q: basis(V3(-s * .34, .88, -.42), V3(s * .75, .5, .44)), qs: new T.Quaternion(), dir: V3(0, 0, -1), sq: 0 };
  });

  // ---------- غبار الضربة
  const ND = calm ? 0 : 170, dp = new Float32Array(ND * 3), da = new Float32Array(ND * 2), dv = Array.from({ length: ND }, () => ({ v: V3(), l: 0, m: 1 })), dg = new T.BufferGeometry(); let di = 0;
  dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('a', new T.BufferAttribute(da, 2));
  const dust = new T.Points(dg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 1 } }, vertexShader: 'attribute vec2 a;varying float o;uniform float px;void main(){o=a.x;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=a.y*px/-m.z;}', fragmentShader: 'varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.96,.95,o*pow(max(0.,1.-d),1.6));}' })); dust.frustumCulled = false; if (ND) sc.add(dust);
  const puff = (p, n, k) => { for (let i = 0; i < 64 * k && ND; i++) { const j = di++ % ND, o = dv[j], th = Math.random() * 6.283, sp = .5 + Math.random() * 2.2; const t = V3(Math.cos(th), Math.sin(th), 0); t.addScaledVector(n, -t.dot(n)).normalize(); o.v.copy(t).multiplyScalar(sp).addScaledVector(n, .3 + Math.random() * .9); dp.set([p.x + t.x * .12, p.y + t.y * .12, p.z + t.z * .12], j * 3); o.m = o.l = .5 + Math.random() * .9; da[j * 2 + 1] = i % 5 ? .024 + Math.random() * .045 : .22 + Math.random() * .34; } };

  // ---------- الصوت
  let ac, on = true; $('#snd').onclick = e => { on = !on; e.currentTarget.setAttribute('aria-pressed', on); };
  const wake = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} };
  const thud = k => { if (!on || !ac || ac.state != 'running') return; const t = ac.currentTime, g = (v, d) => { const x = ac.createGain(); x.gain.setValueAtTime(v, t); x.gain.exponentialRampToValueAtTime(.0008, t + d); x.connect(ac.destination); return x; };
    const o = ac.createOscillator(); o.frequency.setValueAtTime(135, t); o.frequency.exponentialRampToValueAtTime(42, t + .16); o.connect(g(.85 * k, .26)); o.start(t); o.stop(t + .3);
    const b = ac.createBuffer(1, ac.sampleRate * .25, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 16); const n = ac.createBufferSource(); n.buffer = b; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; n.connect(f); f.connect(g(.7 * k, .2)); n.start(t);
    for (let i = 0; i < 4; i++) { const c = ac.createOscillator(), at = t + .04 + i * .055 + Math.random() * .03, x = ac.createGain(); c.type = 'triangle'; c.frequency.value = 2300 + Math.random() * 2600; x.gain.setValueAtTime(0, t); x.gain.setValueAtTime(.022 * k, at); x.gain.exponentialRampToValueAtTime(.0004, at + .12); c.connect(x).connect(ac.destination); c.start(at); c.stop(at + .14); } };

  // ---------- الفيزياء
  const S = { a: 0, b: 0, y: 0, va: 0, vb: 0, vy: 0, shake: 0, flash: 0, n: 0, drop: calm ? 1 : 0, w: [0, 0], wv: [0, 0] };
  const P = { x: 0, y: 0, sx: 0, sy: 0 }, ray = new T.Raycaster(), ndc = new T.Vector2(); let qual = 1, slow = 0, z0 = 6, lookY = 0, next = 1;
  const strike = (g, k = 1) => {
    const w = bag.localToWorld(g.local.clone()), n = w.clone().sub(bag.localToWorld(V3(0, g.local.y, 0))).normalize(), F = g.dir.clone();
    const r = w.clone().sub(rig.position), L = Math.abs(r.y);
    S.va += -F.z * .205 * L * k * .92; S.vb += F.x * .205 * L * k; S.vy += (r.z * F.x - r.x * F.z) * 3.6 * k;
    const i = S.n++ % NH; hitP[i].set(g.local.x, g.local.y, g.local.z, 0); hitD[i].copy(F).applyQuaternion(bag.getWorldQuaternion(new T.Quaternion()).invert()); hits[i].t = 0; hits[i].a = .235 * k;
    if (S.dive && !S.dive.on && g.k > 1) S.dive.on = true; g.k = 1; S.shake = calm ? 0 : 1 * k; S.flash = calm ? .15 : k; S.wv[0] += 13 * k; S.wv[1] += 13 * k; puff(w, n, k); thud(k);
  };
  const punch = (x, y) => {
    ndc.set(x, y); ray.setFromCamera(ndc, cam); const h = ray.intersectObject(bag, false)[0]; let local;
    if (h) local = bag.worldToLocal(h.point.clone()); else { const o = ray.ray.at(cam.position.z / -ray.ray.direction.z, V3()); const Y = clamp(o.y - BAGY, -h2 * .75, h2 * .75), X = clamp(o.x, -.32, .32); local = bag.worldToLocal(rig.localToWorld(V3(X, Y + bag.position.y, Math.sqrt(R * R - X * X)))); }
    local.y = clamp(local.y, -h2 * .86, h2 * .82);
    let s = Math.abs(x) > .12 ? Math.sign(x) : next, g = gloves[s > 0 ? 0 : 1]; if (g.t < .3) g = gloves[s > 0 ? 1 : 0]; if (g.t < .2) return; next = -g.s;
    g.local.copy(local); g.t = 0; g.hit = false; g.from = g.g.position.clone(); g.fq = g.g.quaternion.clone();
  };
  cv.addEventListener('pointerdown', e => { wake(); const r = cv.getBoundingClientRect(); P.down = [e.clientX, e.clientY, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; if (e.pointerType == 'mouse') { punch(P.down[2], P.down[3]); $('#hint').classList.add('off'); P.down = null; } });
  cv.addEventListener('pointerup', e => { if (P.down && Math.hypot(e.clientX - P.down[0], e.clientY - P.down[1]) < 14) { punch(P.down[2], P.down[3]); $('#hint').classList.add('off'); } P.down = null; });
  cv.addEventListener('keydown', e => { if ((e.key == ' ' || e.key == 'Enter') && !e.repeat) { e.preventDefault(); wake(); auto(); } });
  const auto = () => { const s = next; punch(s * (.13 + Math.random() * .04) / Math.max(1, cam.aspect), .02 + Math.random() * .3); };
  $('#hint').onclick = () => { wake(); auto(); setTimeout(auto, 230); };
  addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { P.x = e.clientX / innerWidth * 2 - 1; P.y = 1 - e.clientY / innerHeight * 2; } });

  const size = () => { const w = hero.clientWidth, h = hero.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.75 : 2) * qual); gl.setSize(w, h, false); cam.aspect = w / h; const tall = w / h < 1; z0 = tall ? clamp(4.1 / (w / h), 7, 9.1) : 6.45; lookY = tall ? .02 : -.33; cam.updateProjectionMatrix(); dust.material.uniforms.px.value = gl.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)); };
  new ResizeObserver(size).observe(hero); size();

  const w1 = $('#w1'), w2 = $('#w2'), fl = $('#flash'), rest = V3(), tmp = V3(), q1 = new T.Quaternion();
  const step = dt => {                        // خطوة فيزياء
    const w = 6.6, c = .62; S.va += (-w * Math.sin(S.a) - c * S.va) * dt; S.vb += (-w * Math.sin(S.b) - c * S.vb) * dt; S.vy += (-3.4 * S.y - 1.15 * S.vy) * dt; S.a += S.va * dt; S.b += S.vb * dt; S.y += S.vy * dt;
    if (S.drop < 1) { S.dv = (S.dv || 0) + 26 * dt; S.dy = (S.dy ?? 4.2) - S.dv * dt; if (S.dy < 0) { S.dy = 0; if (S.dv > 1.4) { S.shake = Math.min(1, S.dv / 9); S.wv[0] += S.dv; S.wv[1] += S.dv; S.dv *= -.17; } else { S.drop = 1; } } }
    for (let i = 0; i < 2; i++) { S.wv[i] += (-190 * S.w[i] - 13 * S.wv[i]) * dt; S.w[i] += S.wv[i] * dt; }
    S.shake *= Math.exp(-9 * dt); S.flash *= Math.exp(-7.5 * dt);
    hits.forEach((h, i) => { h.t += dt; hitP[i].w = h.a * (Math.exp(-h.t * 9) * Math.cos(h.t * 21) + .20 * Math.exp(-h.t * 1.3)) * Math.min(1, h.t * 60 + .3); });
  };
  let last = 0, clock = 0, acc = 0, vis = true, script = calm ? [] : [[1.05, 1, .22], [1.33, -1, .10], [1.85, 1, .02]];
  const frame = (dt, draw = true) => {
    clock += dt; acc = Math.min(acc + dt, .1); while (acc > 1 / 180) { step(1 / 180); acc -= 1 / 180; }
    while (script.length && clock > script[0][0]) { const [, s, y] = script.shift(); next = s; punch(s * .13 / Math.max(1, cam.aspect), y); }
    const idle = calm ? 0 : Math.sin(clock * 1.25) * .012; rig.rotation.set(S.a + idle, S.y, S.b + idle * .7); rig.position.set(0, PIVOT + (S.dy || 0), 0); let D = 0;
    if (S.dive?.on) {                         // يبتعد الكيس لحظة ثم يندفع إلى الكاميرا
      const d = S.dive; d.t += dt; const u = clamp((d.t - .20) / .46, 0, 1); D = u ** 2.4;
      rig.rotation.x *= 1 - D; rig.rotation.z *= 1 - D; rig.rotation.y = mix(S.y, 0, D); rig.position.y += (lookY - BAGY) * D; rig.position.z = (z0 - .74) * D; d.cb(clamp((u - .86) / .14, 0, 1)); if (u >= 1 && !d.end) { d.end = true; d.done(); }
    }
    rig.updateMatrixWorld(true);
    P.sx += (P.x - P.sx) * Math.min(1, dt * 5); P.sy += (P.y - P.sy) * Math.min(1, dt * 5);
    const k = S.shake * .055, tall = cam.aspect < 1; cam.position.set(P.sx * .55 * (1 - D) + Math.sin(clock * 71) * k, lookY + P.sy * .22 * (1 - D) + Math.cos(clock * 83) * k, z0 - S.shake * .10); cam.lookAt(P.sx * .08 * (1 - D), lookY, 0); cam.rotation.z += Math.sin(clock * 60) * k * .10;
    const vh = Math.tan(cam.fov * Math.PI / 360), gz = z0 - 3.05, hw = vh * 3.05 * cam.aspect;
    for (const g of gloves) {
      g.t += dt; const bob = calm ? 0 : Math.sin(clock * 2.5 + g.s) * .02, en = calm ? 1 : clamp((clock - .55 - (g.s < 0 ? .12 : 0)) / .5, 0, 1), up = 1 - (1 - en) ** 3;
      rest.set(g.s * Math.min(hw * .80, tall ? hw * .74 : .98) + P.sx * .14, lookY - vh * 3.05 * (tall ? .66 : .70) + bob + P.sy * .08 - (1 - up) * 1.6 - D * 2.4, gz + Math.cos(clock * 2.5 + g.s) * .015);
      const out = .135, hold = .045, back = .46;
      if (g.t < out + hold + back && g.from) {
        const w = bag.localToWorld(tmp.copy(g.local)); g.dir.copy(w).sub(V3(g.s * (tall ? .62 : .95), lookY - 1.15, z0 - 1.1)).normalize(); g.qs.copy(basis(g.dir, V3(-g.s * .25, 1, .15)));
        g.to.copy(w).addScaledVector(g.dir, -.86 * GS);
        if (g.t < out) { const u = g.t / out, e = u ** 1.9; g.g.position.lerpVectors(g.from, g.to, e); g.g.position.x += g.s * Math.sin(u * Math.PI) * .10; g.g.quaternion.slerpQuaternions(g.fq, g.qs, Math.min(1, u * 1.45)); }
        else if (g.t < out + hold) { if (!g.hit) { g.hit = true; g.sq = 1; strike(g, g.k || 1); } g.g.position.copy(g.to).addScaledVector(g.dir, .085); g.g.quaternion.copy(g.qs); g.end = g.g.position.clone(); }
        else { if (!g.hit) { g.hit = true; g.sq = 1; strike(g, g.k || 1); } const u = (g.t - out - hold) / back, e = 1 - (1 - u) ** 3; g.g.position.lerpVectors(g.end || g.to, rest, e); g.g.quaternion.slerpQuaternions(g.qs, g.q, u * u * (3 - 2 * u)); }
      } else { g.g.position.lerp(rest, g.from ? 1 : 1); g.g.quaternion.copy(g.q); q1.setFromAxisAngle(V3(0, 0, 1), -P.sx * .10 + bob); g.g.quaternion.premultiply(q1); }
      g.sq *= Math.exp(-13 * dt); g.g.scale.set(GS * (1 - g.sq * .16), GS * (1 + g.sq * .10), GS * (1 + g.sq * .10));
    }
    if (ND) { for (let i = 0; i < ND; i++) { const o = dv[i]; if (o.l <= 0) { da[i * 2] = 0; continue; } o.l -= dt; o.v.multiplyScalar(Math.exp(-3.4 * dt)); o.v.y -= .35 * dt; dp[i * 3] += o.v.x * dt; dp[i * 3 + 1] += o.v.y * dt; dp[i * 3 + 2] += o.v.z * dt; const l = Math.max(0, o.l / o.m); da[i * 2] = l * (da[i * 2 + 1] > .1 ? .30 : .95); } dg.attributes.position.needsUpdate = dg.attributes.a.needsUpdate = true; }
    const px = Math.min(innerWidth, 1500) * .0165; w1.style.transform = `translate3d(${S.w[0] * px * 2.2}px,0,0) rotate(${S.w[0] * 2.4}deg)`; w2.style.transform = `translate3d(${-S.w[1] * px * 2.2}px,0,0) rotate(${-S.w[1] * 2.4}deg)`; fl.style.opacity = Math.min(.75, S.flash * .75).toFixed(3);
    if (draw) gl.render(sc, cam);
  };
  // على الأجهزة الضعيفة: نخفّض الدقة تلقائياً ليبقى المشهد سلساً
  const tune = dt => { if (clock < 2) return; slow = dt > .027 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && qual > .5) { qual *= .78; slow = 0; size(); } };
  const loop = t => { if (!vis) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; frame(dt); tune(dt); requestAnimationFrame(loop); };
  const api = {
    dive: cb => new Promise(done => { wake(); script = []; S.drop = 1; S.dy = 0; S.dive = { t: 0, on: false, cb, done }; gloves.forEach(g => { if (g.t > .19) g.t = 9; }); $('#hint').classList.add('off'); const g = gloves[next > 0 ? 0 : 1]; g.k = 1.7; g.t = 9; punch(next * .06 / Math.max(1, cam.aspect), .06); if (g.t > 1) { S.dive.on = true; } }),
    reset: () => { S.dive = null; S.a = S.b = S.y = S.vb = S.vy = S.shake = S.flash = 0; S.va = .28; gloves.forEach(g => { g.t = 9; g.k = 1; }); frame(.016, false); }
  };
  gl.compile(sc, cam); $('#load').style.opacity = 0; if (new URLSearchParams(location.search).has('still')) { window.ppDemo = { frame, punch, S, auto, gloves, cam, info: gl.info, api }; return api; }
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !vis) { vis = true; last = performance.now(); requestAnimationFrame(loop); } vis = v; }).observe(hero);
  requestAnimationFrame(t => { last = t; loop(t); });
  return api;
}
