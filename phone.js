/* Aparelho 3D da Xavier iPhones: montado por fora, com peças de verdade por dentro.
   Uso: const P = XPhone(canvas, {onFrame}); P.hero(); P.service(0..5); P.open(true) */
window.XPhone = function (canvas, opt) {
  const T = window.THREE;
  if (!T) return null;
  let r;
  try { r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  const onFrame = opt.onFrame || (() => {});
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 8, 200);
  const TAU = Math.PI * 2, cl = x => Math.min(1, Math.max(0, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, eo = x => 1 - Math.pow(1 - cl(x), 3);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* estúdio de luz refletido no metal e no vidro */
  { const ec = cv(1024, 512), g = ec.getContext('2d');
    g.fillStyle = '#050506'; g.fillRect(0, 0, 1024, 512); g.filter = 'blur(16px)';
    [[610, 60, 110, 300, '#ffffff'], [880, 130, 46, 230, '#9fa9bd'], [455, 150, 44, 230, '#a7a9b0'], [215, 110, 80, 260, '#e3e5ea'], [30, 170, 46, 200, '#7d818a'], [0, 0, 1024, 30, '#3b3e46']].forEach(([x, y, w, h, c]) => { g.fillStyle = c; g.fillRect(x, y, w, h); });
    const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding;
    const pm = new T.PMREMGenerator(r); scene.environment = pm.fromEquirectangular(et).texture; pm.dispose(); et.dispose(); }
  const k1 = new T.DirectionalLight(0xffffff, .55); k1.position.set(5, 8, 10); scene.add(k1);
  const k2 = new T.DirectionalLight(0xc9d6ff, .5); k2.position.set(-6, 7, -10); scene.add(k2);
  const k3 = new T.DirectionalLight(0xffffff, 0); k3.position.set(-9, 5, 14); scene.add(k3); /* acende quando o aparelho abre */

  /* leve abaulado nos vidros */
  const nc = cv(64, 128), ng = nc.getContext('2d'), nd = ng.createImageData(64, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4; nd.data[i] = 128 + (x / 63 - .5) * 90; nd.data[i + 1] = 128 - (y / 127 - .5) * 70; nd.data[i + 2] = 255; nd.data[i + 3] = 255; }
  ng.putImageData(nd, 0, 0); const ntex = new T.CanvasTexture(nc);

  const std = o => new T.MeshStandardMaterial(o), phy = o => new T.MeshPhysicalMaterial(o);
  const frameM = std({ color: 0x9c9da2, metalness: 1, roughness: .3 });
  const plateM = std({ color: 0x6a6c73, metalness: .35, roughness: .55 });
  const backM = phy({ color: 0x17181b, metalness: .4, roughness: .46, clearcoat: .5, clearcoatRoughness: .4, envMapIntensity: .8, normalMap: ntex, normalScale: new T.Vector2(1, 1), side: T.DoubleSide });
  const islM = phy({ color: 0x1f2024, metalness: .25, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 });
  const glassM = phy({ color: 0x020203, roughness: .07, clearcoat: 1, clearcoatRoughness: .03, side: T.DoubleSide });
  const blackM = std({ color: 0x050506, roughness: .5, metalness: .3 });
  const ringM = std({ color: 0x74757b, metalness: 1, roughness: .18 });
  const steelM = std({ color: 0xb4b6bd, metalness: .45, roughness: .38 });
  const chipM = std({ color: 0x2a2b31, metalness: .2, roughness: .42 });
  const copperM = std({ color: 0xc27a4a, metalness: 1, roughness: .32 });
  const flexM = std({ color: 0xb9762f, metalness: .35, roughness: .5, side: T.DoubleSide });

  const W = 7.1, H = 14.7, R = 1.22, Z = .36, root = new T.Group(), ph = new T.Group();
  root.add(ph); scene.add(root);
  const rr = (w, h, q) => { const s = new T.Shape(), x = -w / 2, y = -h / 2, a = Math.PI / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.absarc(x + w - q, y + q, q, -a, 0); s.lineTo(x + w, y + h - q); s.absarc(x + w - q, y + h - q, q, 0, a); s.lineTo(x + q, y + h); s.absarc(x + q, y + h - q, q, a, 2 * a); s.lineTo(x, y + q); s.absarc(x + q, y + q, q, 2 * a, 3 * a); return s; };
  const ext = (w, h, q, d, b, hole) => { const sh = rr(w - 2 * b, h - 2 * b, q - b); if (hole) sh.holes.push(rr(...hole)); const ge = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 28 }); ge.center(); return ge; };
  const flat = (w, h, q) => { const ge = new T.ShapeGeometry(rr(w, h, q), 28), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + .5, uv.getY(i) / h + .5); return ge; };
  const cyl = (q, h) => { const ge = new T.CylinderGeometry(q, q, h, 44); ge.rotateX(Math.PI / 2); return ge; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);

  /* cada peça vive num grupo próprio, para poder sair do lugar */
  const G = {};
  ['frame', 'screen', 'battery', 'board', 'port', 'face', 'cams', 'back', 'lens', 'cable'].forEach(n => { G[n] = new T.Group(); });
  Object.keys(G).forEach(n => { if (n !== 'lens') ph.add(G[n]); }); G.back.add(G.lens);
  const add = (g, ge, m, x, y, z, back) => { const o = new T.Mesh(ge, m); o.position.set(x || 0, y || 0, z || 0); if (back) o.rotation.y = Math.PI; G[g].add(o); return o; };

  /* aro de metal vazado, botões, grades e chapa do meio */
  add('frame', ext(W, H, R, .5, .11, [W - .5, H - .5, R - .22]), frameM);
  add('frame', box(.1, 1.55, .2), frameM, W / 2 + .012, 1.6);
  [[4.15, .5], [2.95, .95], [1.75, .95]].forEach(([y, h]) => add('frame', box(.1, h, .2), frameM, -W / 2 - .012, y));
  add('frame', box(.95, .06, .2), blackM, 0, -H / 2 + .02);
  [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) add('frame', cyl(.055, .06).rotateX(Math.PI / 2), blackM, s * (1.05 + i * .26), -H / 2 + .02); });
  add('frame', ext(W - .42, H - .42, R - .2, .02, .01), plateM, 0, 0, -.2);
  [[-2.9, 6.3], [2.9, 6.3], [-2.9, -6.3], [2.9, -6.3], [-2.95, 0], [2.95, 0]].forEach(([x, y]) => add('frame', cyl(.13, .08), steelM, x, y, -.14));
  /* bobina de carregamento sem fio, vista por trás */
  for (let i = 0; i < 9; i++) add('frame', new T.TorusGeometry(1.15 + i * .13, .045, 8, 72), copperM, 0, -.4, -.25);

  /* bateria: o nível é desenhado na própria etiqueta */
  const bc = cv(320, 900), bg = bc.getContext('2d'), btex = new T.CanvasTexture(bc); btex.encoding = T.sRGBEncoding;
  const F = 'Montserrat,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  const drawBat = lv => {
    bg.fillStyle = '#0c0d10'; bg.fillRect(0, 0, 320, 900);
    if (lv == null) { /* em repouso: etiqueta neutra */
      const g = bg.createLinearGradient(0, 0, 320, 900); g.addColorStop(0, '#50535b'); g.addColorStop(1, '#25272c'); bg.fillStyle = g; bg.fillRect(0, 0, 320, 900);
      bg.save(); bg.translate(160, 450); bg.rotate(-Math.PI / 2); bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillStyle = '#eceef2'; bg.font = `400 58px ${F}`; bg.fillText('Bateria Li-ion', 0, 4); bg.restore(); btex.needsUpdate = true; return; }
    const col = lv < .25 ? '#ff453a' : lv < .55 ? '#ffd60a' : '#34c759', fh = 836 * lv;
    bg.globalAlpha = .92; bg.fillStyle = col; bg.fillRect(20, 900 - 32 - fh, 280, fh); bg.globalAlpha = 1;
    bg.strokeStyle = 'rgba(255,255,255,.28)'; bg.lineWidth = 3; bg.strokeRect(20, 32, 280, 836);
    bg.save(); bg.translate(160, 450); bg.rotate(-Math.PI / 2); bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillStyle = lv > .5 ? '#06240f' : '#f4f4f6'; bg.font = `500 118px ${F}`; bg.fillText(Math.round(lv * 100) + '%', 0, 6); bg.restore();
    btex.needsUpdate = true;
  };
  const bx = 1.25, by = -1.0;
  add('battery', ext(3.0, 8.3, .32, .2, .05), std({ color: 0x15161a, metalness: .5, roughness: .45 }), bx, by, 0);
  const batFace = add('battery', flat(2.84, 8.14, .26), std({ color: 0x0b0b0d, emissive: 0xffffff, emissiveMap: btex, roughness: .5 }), bx, by, .16);
  add('battery', box(.5, .9, .03), flexM, bx - 1.7, by + 2.4, .08);
  drawBat();

  /* placa, com blindagens e chips */
  const pc = cv(256, 900), pg = pc.getContext('2d'); pg.fillStyle = '#0e1a1c'; pg.fillRect(0, 0, 256, 900);
  { let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; pg.strokeStyle = '#2f5a55'; pg.lineWidth = 2; for (let i = 0; i < 90; i++) { let x = rnd() * 256, y = rnd() * 900; pg.beginPath(); pg.moveTo(x, y); for (let k = 0; k < 3; k++) { if (rnd() > .5) x += (rnd() - .5) * 120; else y += (rnd() - .5) * 160; pg.lineTo(x, y); } pg.stroke(); } pg.fillStyle = '#d2a45c'; for (let i = 0; i < 160; i++) pg.fillRect(rnd() * 256, rnd() * 900, 4 + rnd() * 6, 3); }
  const ptex = new T.CanvasTexture(pc); ptex.encoding = T.sRGBEncoding;
  add('board', ext(2.25, 9.4, .3, .1, .02), std({ color: 0x0e1a1c, roughness: .6 }), -1.75, .6, -.02);
  add('board', flat(2.2, 9.35, .28), std({ map: ptex, roughness: .55, metalness: .2 }), -1.75, .6, .06);
  [[-1.75, 3.9, 1.8, 1.9, steelM], [-1.95, 1.7, 1.35, 1.5, chipM], [-1.05, 2.2, .45, .6, chipM], [-1.7, -.3, 1.7, 1.6, steelM], [-2.1, -2.2, .95, .95, chipM], [-1.1, -2.1, .5, 1, chipM], [-1.7, -3.45, 1.5, .6, steelM]].forEach(([x, y, w, h, m]) => add('board', box(w, h, .13), m, x, y, .11));

  /* conector de carga, alto-falante e motor de vibração */
  add('port', box(1.15, .95, .34), steelM, 0, -6.55, 0); add('port', box(.8, .2, .16), blackM, 0, -7.0, 0);
  add('port', box(1.75, .8, .3), chipM, 1.85, -6.35, 0); add('port', box(1.55, .8, .3), steelM, -1.75, -6.35, 0);
  add('port', box(.42, 1.6, .03), flexM, -.05, -5.4, .06);
  const gc = cv(128, 128), gg = gc.getContext('2d'), gr = gg.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128);
  const portM = new T.MeshBasicMaterial({ color: 0x5cf28a, map: new T.CanvasTexture(gc), side: T.DoubleSide, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  const portGlow = add('frame', new T.PlaneGeometry(4.6, 2), portM, 0, -H / 2 - .06, 0); portGlow.rotation.x = Math.PI / 2;

  /* sensores do Face ID */
  add('face', ext(3.1, .72, .3, .16, .04), chipM, 0, 6.1, .02);
  [[-1.05, .2], [-.35, .13], [.45, .13], [1.05, .2]].forEach(([x, q]) => { add('face', cyl(q + .06, .1), ringM, x, 6.1, .14); add('face', cyl(q, .12), glassM, x, 6.1, .15); });
  /* pontos projetados durante a leitura do rosto */
  const dotN = 260, dp = new Float32Array(dotN * 3); { let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < dotN; i++) { const a = rnd() * TAU, q = Math.sqrt(rnd()); dp[i * 3] = Math.cos(a) * q * 2.5; dp[i * 3 + 1] = Math.sin(a) * q * 3.3; dp[i * 3 + 2] = Math.sqrt(1 - q * q) * 1.6; } }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  const dotM = new T.PointsMaterial({ color: 0xd9e6ff, size: .11, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
  const dots = new T.Points(dg, dotM); dots.position.set(0, 1, Z + 1.2); ph.add(dots);

  /* câmeras por dentro */
  const ix = W / 2 - .48 - 1.7, iy = H / 2 - .48 - 1.7, zi = -Z - .2, LENS = [[-.8, .8], [-.8, -.8], [.82, 0]];
  LENS.forEach(([x, y]) => { add('cams', box(1.35, 1.35, .26), steelM, ix - x, iy + y, -.02); add('cams', cyl(.52, .3), blackM, ix - x, iy + y, -.1); });

  /* tela */
  const SW = 512, SH = 1060, sc = cv(SW, SH), sg = sc.getContext('2d'), stex = new T.CanvasTexture(sc); stex.encoding = T.sRGBEncoding;
  let logo = null;
  const base = () => { const g = sg.createRadialGradient(256, 500, 10, 256, 530, 620); g.addColorStop(0, '#26272d'); g.addColorStop(.6, '#0c0c0e'); g.addColorStop(1, '#020203'); sg.fillStyle = g; sg.fillRect(0, 0, SW, SH); };
  const island = () => { sg.fillStyle = '#000'; sg.beginPath(); sg.arc(213, 45, 17, Math.PI / 2, Math.PI * 1.5); sg.arc(299, 45, 17, -Math.PI / 2, Math.PI / 2); sg.fill(); };
  const logoAt = (y, w, a) => { if (!logo) return; sg.globalAlpha = a; sg.globalCompositeOperation = 'lighter'; const h = w * logo.height / logo.width; sg.drawImage(logo, (SW - w) / 2, y - h / 2, w, h); sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1; };
  const label = (a1, a2, y, a) => { sg.globalAlpha = a; sg.textAlign = 'center'; sg.fillStyle = '#f4f4f6'; sg.font = `500 46px ${F}`; sg.fillText(a1, 256, y); if (a2) { sg.fillStyle = '#a9a9b1'; sg.font = `400 29px ${F}`; sg.fillText(a2, 256, y + 50); } sg.globalAlpha = 1; };
  const check = (cx, cy, q, p, col) => { sg.strokeStyle = col; sg.lineWidth = 8; sg.lineCap = sg.lineJoin = 'round'; sg.beginPath(); sg.arc(cx, cy, q, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p * 1.6)); sg.stroke(); const k = Math.max(0, p * 2.2 - 1.2); if (k > 0) { const A = [cx - q * .42, cy + q * .02], B = [cx - q * .1, cy + q * .32], C = [cx + q * .46, cy - q * .3], a = Math.min(1, k * 2), b = cl((k - .5) * 2); sg.beginPath(); sg.moveTo(...A); sg.lineTo(A[0] + (B[0] - A[0]) * a, A[1] + (B[1] - A[1]) * a); if (b) sg.lineTo(B[0] + (C[0] - B[0]) * b, B[1] + (C[1] - B[1]) * b); sg.stroke(); } };
  const mkCracks = (ox, oy, n, seed) => { let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, out = []; for (let i = 0; i < n; i++) { let a = i / n * TAU + rnd() * .4, x = ox, y = oy; const p = [[x, y]], m = 4 + Math.floor(rnd() * 5); for (let k = 0; k < m; k++) { a += (rnd() - .5) * .7; const d = 40 + rnd() * 90; x += Math.cos(a) * d; y += Math.sin(a) * d; p.push([x, y]); } out.push(p); } return out; };
  const stroke = (g, list) => list.forEach(p => { g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); });
  const cracks = mkCracks(330, 640, 13, 7);
  const home = () => { base(); logoAt(500, 300, .9); island(); stex.needsUpdate = true; };
  add('screen', flat(W - .2, H - .2, R - .1), glassM, 0, 0, Z + .012);
  add('screen', flat(W - .44, H - .44, R - .22), std({ color: 0, emissive: 0xffffff, emissiveMap: stex, roughness: .09, envMapIntensity: .85, normalMap: ntex, normalScale: new T.Vector2(.5, .5) }), 0, 0, Z + .024);
  add('screen', ext(W - .56, H - .56, R - .26, .05, .02), std({ color: 0x2a2b30, metalness: .8, roughness: .45 }), 0, 0, Z - .06);
  add('screen', box(.5, 1.1, .03), flexM, -1.2, 3.2, Z - .13);

  /* traseira: vidro fosco, marca em metal, módulo e lentes */
  add('back', flat(W - .2, H - .2, R - .1), backM, 0, 0, -Z - .012, true);
  const xtex = new T.TextureLoader().load('x-alfa.png?v=251225b', () => kick()), xcor = new T.TextureLoader().load('x-cor.png?v=251225b', () => kick()); xcor.encoding = T.sRGBEncoding;
  add('back', flat(W - .56, H - .56, R - .26), std({ color: 0x5d6068, metalness: .3, roughness: .5 }), 0, 0, -Z + .02);
  add('back', new T.PlaneGeometry(2.3, 2.3 * 250 / 444), std({ color: 0xffffff, map: xcor, metalness: .75, roughness: .34, emissive: 0xffffff, emissiveMap: xcor, emissiveIntensity: .42, alphaMap: xtex, transparent: true, depthWrite: false }), 0, -.4, -Z - .024, true);
  const shc = cv(256, 64), shg = shc.getContext('2d'), sgr = shg.createLinearGradient(0, 0, 256, 0); [[0, 0], [.42, 0], [.5, .55], [.58, 0], [1, 0]].forEach(([o, a]) => sgr.addColorStop(o, `rgba(255,255,255,${a})`)); shg.fillStyle = sgr; shg.fillRect(0, 0, 256, 64);
  const shTex = new T.CanvasTexture(shc); shTex.wrapS = T.RepeatWrapping; shTex.rotation = .5;
  const shM = new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  add('back', flat(W - .24, H - .24, R - .12), shM, 0, 0, -Z - .03, true);
  /* trincas do vidro de trás e da lente, que somem quando a peça nova entra */
  const ckTex = (w, h, ox, oy, n, seed, lw) => { const c = cv(w, h), g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = lw; g.lineJoin = 'round'; stroke(g, mkCracks(ox, oy, n, seed)); return new T.CanvasTexture(c); };
  const bckM = new T.MeshBasicMaterial({ color: 0xe6e9f0, map: ckTex(512, 1060, 210, 640, 12, 23, 2.6), transparent: true, opacity: 0, depthWrite: false });
  add('back', flat(W - .24, H - .24, R - .12), bckM, 0, 0, -Z - .034, true);
  add('back', ext(3.4, 3.4, 1.04, .08, .08), islM, ix, iy, zi + .12);
  const lc = cv(256, 256), lg = lc.getContext('2d'), lr = lg.createRadialGradient(128, 128, 2, 128, 128, 128);
  [[0, '#000'], [.15, '#04050a'], [.19, '#22305a'], [.3, '#0a1024'], [.36, '#303a60'], [.4, '#04050a'], [.66, '#0c0e16'], [.7, '#23262f'], [.75, '#030304'], [1, '#000']].forEach(([o, c]) => lr.addColorStop(o, c));
  lg.fillStyle = lr; lg.fillRect(0, 0, 256, 256);
  const ltex = new T.CanvasTexture(lc); ltex.encoding = T.sRGBEncoding;
  const lensM = phy({ map: ltex, roughness: .04, metalness: .15, clearcoat: 1, clearcoatRoughness: .02, emissive: 0x3355aa, emissiveIntensity: 0 });
  LENS.forEach(([a, b]) => { const x = ix - a, y = iy + b; add('back', cyl(.64, .2), blackM, x, y, zi - .02); add('lens', new T.TorusGeometry(.7, .09, 12, 56), ringM, x, y, zi - .12); add('lens', new T.CircleGeometry(.63, 56), lensM, x, y, zi - .153, true); });
  const lckM = new T.MeshBasicMaterial({ color: 0xffffff, map: ckTex(256, 256, 150, 110, 9, 41, 3), transparent: true, opacity: 0, depthWrite: false });
  add('lens', new T.CircleGeometry(.62, 40), lckM, ix + .8, iy + .8, zi - .16, true);
  add('back', cyl(.3, .05), ringM, ix - .9, iy + 1.06, zi);
  add('back', cyl(.25, .06), std({ color: 0xe9e3cf, emissive: 0xfff1c4, emissiveIntensity: .22, roughness: .35 }), ix - .9, iy + 1.06, zi);
  add('back', new T.CircleGeometry(.15, 32), glassM, ix - .9, iy - 1.06, zi - .012, true);

  /* cabo que entra no conector */
  add('cable', box(.82, .55, .16), steelM, 0, -7.55, 0); add('cable', ext(1.25, 1.7, .3, .3, .1), std({ color: 0xe9e9ec, roughness: .45 }), 0, -8.65, 0);
  add('cable', new T.CylinderGeometry(.2, .2, 7, 20), std({ color: 0xe9e9ec, roughness: .55 }), 0, -13, 0);
  G.cable.visible = false;

  /* roteiro de cada serviço: t em segundos, D é a duração */
  const D = 5.2, REST = { frame: 0, screen: 0, battery: 0, board: 0, port: 0, face: 0, cams: 0, back: 0, lens: 0 };
  const out = t => ss(t / .8) * (1 - ss((t - 3.7) / .8));
  const SERV = [
    { pose: { ry: -.62, rx: .1, s: .94, px: .5, py: 0 }, run(t, z) { z.screen = 3.6 * out(t);
      const sw = eo((t - 1.3) / 1) * SH; base(); sg.save(); sg.beginPath(); sg.rect(0, sw, SW, SH); sg.clip(); sg.fillStyle = '#0b0b0d'; sg.fillRect(0, 0, SW, SH); sg.strokeStyle = 'rgba(235,238,245,.78)'; sg.lineWidth = 2.4; stroke(sg, cracks); sg.fillStyle = 'rgba(255,255,255,.5)'; sg.beginPath(); sg.arc(330, 640, 9, 0, TAU); sg.fill(); sg.restore();
      if (sw > 0 && sw < SH) { const g = sg.createLinearGradient(0, sw - 60, 0, sw + 6); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.85)'); sg.fillStyle = g; sg.fillRect(0, sw - 60, SW, 66); }
      if (sw > 0) { sg.save(); sg.beginPath(); sg.rect(0, 0, SW, sw); sg.clip(); logoAt(430, 300, .9); sg.restore(); }
      const a = cl((t - 2.4) / .4); if (a > 0) { check(256, 640, 52, cl((t - 2.4) / .9), '#34c759'); label('Tela nova', 'sem trincas', 790, a); } island(); stex.needsUpdate = true; } },
    { pose: { ry: .5, rx: .16, s: .84, px: .2, py: 0 }, run(t, z) { const o = out(t); z.book = 2.05 * o; z.battery = 2.3 * o; drawBat(.12 + .88 * eo((t - 1.1) / 2)); home(); } },
    { pose: { ry: -.3, rx: -.62, s: .92, px: 0, py: 1.7 }, run(t, z) { G.cable.visible = true; z.cable = -4.4 * (1 - eo((t - .3) / 1)) - 5 * ss((t - 4.4) / .7); const on = cl((t - 1.2) / .3) * (1 - cl((t - 4.4) / .3)); portM.opacity = on * (.4 + .25 * Math.sin(t * 4)); base();
      const p = .5 + .5 * Math.sin(t * 3.2); sg.globalAlpha = .25 + .75 * on; sg.fillStyle = `rgba(52,199,89,${.1 + .12 * p})`; sg.beginPath(); sg.arc(256, 460, 150 + 12 * p, 0, TAU); sg.fill(); sg.strokeStyle = '#34c759'; sg.lineWidth = 8; sg.beginPath(); sg.arc(256, 460, 120, -Math.PI / 2, -Math.PI / 2 + TAU * eo((t - 1.2) / 2.8)); sg.stroke(); sg.fillStyle = '#f4f4f6'; sg.beginPath(); [[270, 370], [210, 475], [252, 475], [238, 550], [302, 438], [260, 438], [282, 370]].forEach((q, i) => i ? sg.lineTo(...q) : sg.moveTo(...q)); sg.closePath(); sg.fill(); sg.globalAlpha = 1; label('Carregando', 'o cabo encaixa firme', 700, on); island(); stex.needsUpdate = true; } },
    { pose: { ry: Math.PI + .55, rx: .1, s: .92, px: -.3, py: 0 }, run(t, z) { z.back = -3.4 * out(t); const n = ss((t - 1.6) / .7); bckM.opacity = .85 * (1 - n); shM.opacity = n; shTex.offset.x = -((t * .5) % 1.6) + .3; } },
    { pose: { ry: Math.PI - .32, rx: .06, s: 1.8, px: ix * 1.65, py: -iy * 1.5 }, run(t, z) { z.lens = -1.5 * out(t); lckM.opacity = .95 * (1 - ss((t - 1.6) / .5)); lensM.emissiveIntensity = (.05 + .03 * Math.sin(t * 2.4)) * ss((t - 2) / 1); } },
    { pose: { ry: -.42, rx: .06, s: .9, px: .3, py: 0 }, run(t, z) { base(); const cx = 256, cy = 470, s = 170, a = eo(t / .9); sg.strokeStyle = '#f4f4f6'; sg.lineWidth = 9; sg.lineCap = 'round'; const L = 46 * a, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      const cor = l => c.forEach(([dx, dy]) => { const x = cx + dx * s / 2, y = cy + dy * s / 2; sg.beginPath(); sg.moveTo(x, y - dy * l); sg.lineTo(x, y); sg.lineTo(x - dx * l, y); sg.stroke(); }); cor(L);
      sg.globalAlpha = cl((t - .5) / .5); sg.beginPath(); sg.moveTo(cx - 30, cy - 28); sg.lineTo(cx - 30, cy - 12); sg.moveTo(cx + 30, cy - 28); sg.lineTo(cx + 30, cy - 12); sg.moveTo(cx + 2, cy - 22); sg.lineTo(cx + 2, cy + 12); sg.lineTo(cx - 8, cy + 12); sg.stroke(); sg.beginPath(); sg.arc(cx, cy + 18, 30, .2 * Math.PI, .8 * Math.PI); sg.stroke(); sg.globalAlpha = 1;
      const ok = cl((t - 2.7) / .5); if (ok > 0) { sg.strokeStyle = '#34c759'; sg.globalAlpha = ok; cor(46); sg.globalAlpha = 1; } label('Face ID', 'reconhecimento de volta', 700, ok); island(); stex.needsUpdate = true;
      const e = eo((t - .7) / 1.2); dotM.opacity = .95 * cl((t - .7) / .4) * (1 - ss((t - 2.9) / .7)); dots.scale.set(.25 + .85 * e, .25 + .85 * e, 1); dots.position.z = Z + .6 + 4.2 * e; dots.position.y = 5.2 - 3.6 * e; } }
  ];
  const calm = () => { portM.opacity = shM.opacity = bckM.opacity = lckM.opacity = dotM.opacity = 0; lensM.emissiveIntensity = 0; G.cable.visible = false; };

  /* estado: pose do conjunto e deslocamento de cada peça */
  const EXPL = { screen: 7.2, face: 4.3, battery: 3.9, board: 2.1, port: 3.4, cams: -2.2, back: -5.2, lens: -2 };
  const cur = { ry: -2.4, rx: .14, s: .92, px: 0, py: 0, mx: 0, my: 0 }, tg = { ry: -.42, rx: .14, s: 1, px: 0, py: 0, mx: 0, my: 0 };
  const zc = Object.assign({ book: 0, cable: -9 }, REST), zt = Object.assign({}, zc);
  let raf = 0, last = 0, active = true, mode = 'hero', srv = -1, t0 = 0, opened = false, spin = true, still = !!opt.still, vel = 0, dragging = false, intro = 0, primeira = true, nasce = 2.6, leve = false, soma = 0, quadros = 0;
  const near = b => b + TAU * Math.round((cur.ry - b) / TAU);
  const pose = p => { tg.ry = near(p.ry); tg.rx = p.rx; tg.s = p.s; tg.px = p.px; tg.py = p.py; };
  /* no topo o quadro é maior que o aparelho: fechado ele fica embaixo do título, aberto ocupa tudo */
  const HERO = { rx: .14, s: .8, px: 0, py: -3 }, OPEN = { ry: -.8, rx: .2, s: 1, px: .2, py: 0 };
  const apply = () => {
    ph.rotation.set(cur.rx + cur.my, cur.ry + cur.mx, 0); root.scale.setScalar(cur.s); root.position.set(cur.px, cur.py, 0);
    for (const n in REST) G[n].position.z = zc[n]; G.cable.position.y = zc.cable;
    /* a tela abre como um livro, pela lateral */
    const a = zc.book; G.screen.rotation.y = -a; G.screen.position.x = -W / 2 + Math.cos(a) * W / 2; G.screen.position.z = zc.screen + Math.sin(a) * W / 2 + (a ? .1 * Math.sin(a) : 0);
    k3.intensity = .55 * cl(zc.screen / 7);
    r.render(scene, cam);
  };
  const loop = now => {
    raf = 0; if (!active) return;
    /* o relógio do quadro pode vir atrasado em relação ao de kick(): nunca deixa o tempo andar para trás */
    const bruto = (now - last) / 1000, dt = Math.max(0, Math.min(.1, bruto)); last = Math.max(last, now); let mv = 0;
    /* aparelho fraco: se a média dos quadros passar de 30 ms, baixa a resolução uma vez */
    if (bruto > 0 && bruto < .5 && !leve) { soma += bruto; if (++quadros === 45) { if (soma / 45 > .03) { leve = true; r.setPixelRatio(1); r.setSize(canvas.clientWidth, canvas.clientHeight, false); } soma = quadros = 0; } }
    if (mode === 'hero') { if (opened) Object.assign(zt, EXPL); else Object.assign(zt, REST); zt.book = 0; zt.cable = -9;
      if (!opened && !dragging) { if (Math.abs(vel) > .02) { cur.ry += vel * dt; vel *= Math.exp(-dt * 1.6); } else if (spin && !still) cur.ry += .45 * dt * Math.min(1, intro += dt * .6); tg.ry = cur.ry; } }
    else { Object.assign(zt, REST); zt.book = 0; zt.cable = -9; const t = still ? 2.95 : (now - t0) / 1000; calm(); SERV[srv].run(Math.min(t, D + .4), zt); }
    const kp = 1 - Math.exp(-dt * 5.2), kz = 1 - Math.exp(-dt * (mode !== 'hero' ? 11 : nasce > 0 ? 2.1 : 4.2)); nasce -= dt; /* a montagem de abertura é mais lenta */
    for (const k in tg) { const d = tg[k] - cur[k]; if (Math.abs(d) > .0006) { cur[k] += d * kp; mv = 1; } else cur[k] = tg[k]; }
    for (const k in zt) { const d = zt[k] - zc[k]; if (Math.abs(d) > .0008) { zc[k] += d * kz; mv = 1; } else zc[k] = zt[k]; }
    if (still && mv) { Object.assign(cur, tg); Object.assign(zc, zt); }
    apply(); onFrame(opened && mode === 'hero');
    if (!still && (mode !== 'hero' || (!opened && spin)) || mv || Math.abs(vel) > .02) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const lgi = new Image; lgi.onload = () => { logo = lgi; if (mode === 'hero') home(); kick(); }; lgi.src = 'marca-tela.png?v=251225b';
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { if (still) return; tg.mx = (e.clientX / innerWidth - .5) * .16; tg.my = (e.clientY / innerHeight - .5) * .08; kick(); }, { passive: true });

  /* pontos de cada peça na tela, para as legendas da vista aberta */
  const PT = { tela: ['screen', -1.8, -4.8, Z], face: ['face', 0, 6.3, .1], bateria: ['battery', bx, by + 3.6, .2], conector: ['port', 0, -6.8, 0], camera: ['lens', ix, iy + .9, zi - .1], traseira: ['back', 1.6, -5.6, -Z] };
  const v = new T.Vector3();
  home(); Object.assign(zc, EXPL); zc.book = 0; zc.cable = -9; /* começa desmontado e se junta */
  if (still) { Object.assign(zc, REST); cur.ry = tg.ry = -.5; }
  else if (opt.montado) { Object.assign(zc, REST); cur.ry = tg.ry = 2.65; }

  return {
    D,
    hero() { if (mode === 'hero') return kick(); mode = 'hero'; srv = -1; calm(); home(); drawBat(); Object.assign(tg, HERO); tg.ry = cur.ry; if (opened) pose(OPEN); kick(); },
    service(i) { opened = false; mode = 'serv'; srv = i; t0 = performance.now(); calm(); if (i !== 1) drawBat(); if ([3, 4].includes(i)) home(); pose(SERV[i].pose); kick(); },
    open(on) { opened = on; if (mode !== 'hero') return; if (on) { vel = 0; pose(OPEN); } else { Object.assign(tg, HERO); tg.ry = cur.ry; } kick(); },
    get opened() { return opened; },
    drag(dx) { if (opened) return; dragging = true; cur.ry += dx * .009; tg.ry = cur.ry; vel = dx * .35; kick(); },
    drop() { dragging = false; kick(); },
    on(x) { active = x; if (x) kick(); },
    still(x) { still = x; kick(); },
    points() { const w = canvas.clientWidth, h = canvas.clientHeight, o = {}; for (const k in PT) { const [g, x, y, z] = PT[k]; v.set(x, y, z); G[g].localToWorld(v); v.project(cam); o[k] = [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; } return o; },
    size() { const el = canvas.parentNode, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const t = Math.tan(cam.fov * Math.PI / 360); cam.position.z = Math.max(H / .8 / (2 * t), W * 1.6 / (2 * t * cam.aspect)); cam.updateProjectionMatrix();
      const vh = 2 * cam.position.z * t; OPEN.s = Math.min(1, vh * cam.aspect / 16.6); HERO.s = Math.min(.67 * vh / H, vh * cam.aspect / (W * 1.5)); HERO.py = -(vh / 2 - H * HERO.s / 2 - vh * .025);
      if (mode === 'hero') { Object.assign(tg, opened ? { s: OPEN.s } : HERO); if (primeira) { Object.assign(cur, { s: HERO.s, py: HERO.py }); primeira = false; } }
      apply(); kick(); },
    /* só para testes: congela num instante */
    _shot(m, t) { active = false; if (m === 'open') { mode = 'hero'; opened = true; pose(OPEN); Object.assign(zt, REST, EXPL); zt.book = 0; } else if (m === 'hero') { mode = 'hero'; opened = false; Object.assign(tg, HERO); tg.ry = t; Object.assign(zt, REST); zt.book = 0; } else { calm(); Object.assign(zt, REST); zt.book = 0; zt.cable = -9; if (m !== 1) drawBat(); if ([3, 4].includes(m)) home(); pose(SERV[m].pose); SERV[m].run(t, zt); } Object.assign(cur, tg); Object.assign(zc, zt); apply(); onFrame(opened); }
  };
};
