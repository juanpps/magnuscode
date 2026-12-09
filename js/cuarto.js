// Escenario 1 · Cuarto de Magnus. Diorama con escritorio, PC, ventana con ciudad, repisas y póster.
import * as THREE from 'three';
import { cartelImprenta, CARTELES, posterMafia, neon, carasDado, rodarDado, logoMC, marcaMC, logo3D, NARANJA_MC } from './deco.js';
import { C, PX, semilla, hash, mat, luz, emi, tex, lienzo, matTex, txt, txtGrueso, ruidoTex, malla, caja, cil, grupo, plano, pantalla, cartel, vivo, ondear, particulas, lomoTex, ponerContorno } from './kit.js';

const MADERA = '#9A6238', MADERA_OSC = '#5E3A22', PARED = '#34407A';

function texPiso() {
  const r = semilla(11);
  return lienzo(64, 64, (ctx, p) => {
    const tonos = ['#9A6238', '#A86B3D', '#8E5931', '#A3663A'];
    for (let fila = 0; fila < 8; fila++) {
      const y0 = fila * 8; let x = -Math.floor(r() * 30);
      while (x < 64) {
        const largo = 18 + Math.floor(r() * 28); const col = tonos[Math.floor(r() * tonos.length)];
        p(Math.max(0, x), y0, col, Math.min(largo, 64 - Math.max(0, x)), 8);
        for (let k = 0; k < 6; k++) p(x + r() * largo, y0 + 1 + Math.floor(r() * 6), '#7A4A28', 2 + Math.floor(r() * 4), 1);
        p(Math.max(0, x), y0, '#4A2C18', 1, 8); x += largo;
      }
      p(0, y0 + 7, '#5A3520', 64, 1); p(0, y0, '#B87A48', 64, 1);
    }
  });
}
function texPared(w, h) {
  const c = lienzo(16, 16, (ctx, p) => {
    p(0, 0, PARED, 16, 16);
    for (const [x, y] of [[4, 4], [12, 12]]) { p(x, y - 1, '#3E4C8E'); p(x - 1, y, '#3E4C8E'); p(x + 1, y, '#3E4C8E'); p(x, y + 1, '#3E4C8E'); p(x, y, '#5A6AB0'); }
    for (let i = 0; i < 6; i++) p(hash(i, 3) * 16, hash(i, 9) * 16, '#2E3970');
  });
  return matTex(c, {}, w / 0.5, h / 0.5);
}

// ---------- pantallas ----------
const CODIGO = [
  [['c', '// api.js · el cartero de MagnusCode']],
  [['k', 'async function '], ['f', 'pedir'], ['t', '(ruta) {']],
  [['t', '  '], ['k', 'const '], ['t', 'res = '], ['k', 'await '], ['f', 'fetch'], ['t', '('], ['s', "'/api/'"], ['t', ' + ruta);']],
  [['t', '  '], ['k', 'if '], ['t', '(!res.ok)']],
  [['t', '    '], ['k', 'throw '], ['f', 'Error'], ['t', '('], ['s', "'Null otra vez'"], ['t', ');']],
  [['t', '  '], ['k', 'return '], ['t', 'res.'], ['f', 'json'], ['t', '();']],
  [['t', '}']],
  [['t', '']],
  [['k', 'const '], ['t', 'pedido = '], ['k', 'await '], ['f', 'pedir'], ['t', '('], ['s', "'burger'"], ['t', ');']],
  [['t', 'console.'], ['f', 'log'], ['t', '(pedido.n); '], ['c', '// 47 ?!']],
];
const COL = { c: '#7C7A99', k: '#FF6FA8', f: '#6FD3FF', s: '#F2C230', t: '#ECE6FF' };
const TOTAL = CODIGO.reduce((a, l) => a + l.reduce((b, [, s]) => b + s.length, 0) + 1, 0);

function dibujaEditor(ctx, t, W, H) {
  ctx.fillStyle = '#17131F'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.morado; ctx.fillRect(0, 0, W, 16);
  txt(ctx, 'MAGNUSOS  ·  EDITOR  ·  api.js', 8, 4, 8, C.crema);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(W - 40 + i * 11, 5, 7, 7); });
  ctx.fillStyle = '#100D17'; ctx.fillRect(0, 16, 92, H - 30);
  const files = [['▾ pedido47', '#ECE6FF'], ['  api.js', C.oro], ['  carrito.js', '#ECE6FF'], ['  dario.log', '#FF5A5A'], ['  README.md', '#ECE6FF'], ['▸ assets', '#9C97B8']];
  files.forEach(([f, c], i) => { if (i === 1) { ctx.fillStyle = '#2A2140'; ctx.fillRect(0, 22 + i * 13, 92, 12); } txt(ctx, f, 4, 24 + i * 13, 8, c); });
  const ciclo = TOTAL + 50; const n = Math.floor(t * 16) % ciclo;
  let quedan = n; let cx = 0, cy = 0;
  CODIGO.forEach((linea, i) => {
    const y = 22 + i * 13;
    txt(ctx, String(i + 1).padStart(2, ' '), 98, y, 8, '#4E4866');
    let x = 118;
    for (const [tipo, s] of linea) {
      const vis = s.slice(0, Math.max(0, quedan)); quedan -= s.length;
      txt(ctx, vis, x, y, 8, COL[tipo]); ctx.font = `8px ${PX}`; x += ctx.measureText(vis).width;
      if (quedan <= 0 && vis.length < s.length) { cx = x; cy = y; }
    }
    if (quedan >= 0) { cx = x; cy = y; } quedan -= 1;
  });
  if (Math.floor(t * 2.5) % 2 === 0) { ctx.fillStyle = C.oro; ctx.fillRect(cx + 1, cy - 1, 2, 10); }
  ctx.fillStyle = C.oro; ctx.fillRect(0, H - 14, W, 14);
  txt(ctx, 'main ●  0 errores  ·  ln ' + (Math.min(10, Math.floor(n / 30) + 1)), 6, H - 11, 8, C.tinta);
  txt(ctx, 'TS', W - 22, H - 11, 8, C.tinta);
}
function dibujaTerminal(ctx, t, W, H) {
  ctx.fillStyle = '#0B0B10'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2A2A33'; ctx.fillRect(0, 0, W, 16); txt(ctx, 'TERMINAL — magnus@estudio', 8, 4, 8, '#BDB8CC');
  const k = (t % 12) / 12; const pr = Math.min(1, Math.max(0, (k - 0.15) / 0.55));
  const L = [['$ npm run deploy', '#ECE6FF', 0], ['> compilando pedido47...', '#9C97B8', 0.08], [`[${'#'.repeat(Math.round(pr * 20)).padEnd(20, '.')}] ${Math.round(pr * 100)}%`, '#4CFF7A', 0.15],
    ['✓ 128 pruebas ok', '#4CFF7A', 0.72], ['! hoy es VIERNES 17:58', C.oro, 0.78], ['? ¿seguro? (s/n) s', '#FF6FA8', 0.86], ['✓ en producción', '#4CFF7A', 0.93]];
  L.forEach(([s, c, a], i) => { if (k >= a) txt(ctx, s, 8, 24 + i * 15, 8, c); });
  if (Math.floor(t * 2.5) % 2 === 0) { ctx.fillStyle = '#ECE6FF'; ctx.fillRect(8, 24 + 7 * 15, 6, 9); }
}
function dibujaWeb(ctx, t, W, H) {
  ctx.fillStyle = C.crema; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#DCD3C0'; ctx.fillRect(0, 0, W, 16); ctx.fillStyle = '#fff'; ctx.fillRect(60, 3, W - 120, 10); txt(ctx, 'magnuscode.dev', 66, 4, 8, '#555');
  for (let y = 20; y < H; y += 10) for (let x = 4; x < W; x += 10) { ctx.fillStyle = '#E8DCC2'; ctx.fillRect(x, y, 1, 1); }
  txtGrueso(ctx, 'MAGNUS', 18, 28, 34, C.tinta); txtGrueso(ctx, 'CODE', 18, 64, 34, C.morado);
  txt(ctx, 'Soluciones tecnológicas', 20, 106, 8, C.tinta); txt(ctx, 'que sí llegan a producción', 20, 118, 8, C.tinta);
  const pulsa = (t % 4) > 3.2 && (t % 4) < 3.45;
  const bx = 20 + (pulsa ? 3 : 0), by = 138 + (pulsa ? 3 : 0);
  if (!pulsa) { ctx.fillStyle = C.tinta; ctx.fillRect(23, 141, 96, 26); }
  ctx.fillStyle = C.tinta; ctx.fillRect(bx, by, 96, 26); ctx.fillStyle = C.oro; ctx.fillRect(bx + 2, by + 2, 92, 22); txt(ctx, 'COTIZAR →', bx + 14, by + 9, 8, C.tinta);
  [[C.rosa, 'APPS'], [C.azul, 'WEB'], [C.naranja, 'IA']].forEach(([c, s], i) => {
    const x = W - 150 + (i % 2) * 70, y = 30 + Math.floor(i / 2) * 62 + Math.sin(t * 2 + i) * 2;
    ctx.fillStyle = C.tinta; ctx.fillRect(x + 4, y + 4, 60, 52); ctx.fillRect(x, y, 60, 52); ctx.fillStyle = c; ctx.fillRect(x + 2, y + 2, 56, 48); txt(ctx, s, x + 8, y + 36, 8, C.tinta);
  });
  // cursor
  const k = (t % 4) / 4; const cx = 260 - k * 190 + Math.sin(k * 9) * 14, cy = 40 + k * 108;
  const flecha = [[0, 0], [0, 1], [1, 1], [0, 2], [2, 2], [0, 3], [3, 3], [0, 4], [4, 4], [0, 5], [5, 5], [0, 6], [3, 6], [0, 7], [1, 8], [3, 7], [4, 9]];
  for (let y = 0; y < 10; y++) for (let x = 0; x <= Math.min(y, 5); x++) { ctx.fillStyle = (x === 0 || x === y || y === 9) ? C.tinta : '#fff'; ctx.fillRect(cx + x * 1.5, cy + y * 1.5, 1.5, 1.5); }
  void flecha;
}
function dibujaChat(ctx, t, W, H) {
  ctx.fillStyle = '#1C1828'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.rojo; ctx.fillRect(0, 0, W, 18); txt(ctx, '# equipo-imperio', 6, 5, 8, C.crema);
  const M = [['MAGNITO', '¡Conquistemos', 'producción!', '#FFFFFF', C.rojo], ['MAGNUS', 'Es viernes.', '', '#ECE6FF', '#2E3550'], ['MAGNITO', '¿Y?', '', '#FFFFFF', C.rojo], ['NULL', 'Yo me encargo', 'del lunes.', '#E6CCFF', C.morado], ['MAGNUS', '...', '', '#ECE6FF', '#2E3550']];
  const k = Math.floor((t % 14) / 2.2);
  let y = 26;
  M.slice(0, Math.min(M.length, k + 1)).forEach(([quien, a, b, c, bg]) => {
    const h = b ? 40 : 28; const der = quien === 'MAGNUS'; const x = der ? 26 : 6;
    ctx.fillStyle = bg; ctx.fillRect(x, y, W - 34, h); txt(ctx, quien, x + 5, y + 4, 8, quien === 'NULL' ? '#FF5A5A' : C.oro);
    txt(ctx, a, x + 5, y + 15, 8, c); if (b) txt(ctx, b, x + 5, y + 27, 8, c); y += h + 6;
  });
  if (k >= M.length) { txt(ctx, 'Null está escribiendo' + '.'.repeat(1 + Math.floor(t * 3) % 3), 6, H - 14, 8, '#B89CFF'); }
}

export function crear() {
  const root = new THREE.Group(); const V = vivo(); const clic = [];
  const estado = { hora: 0, lampara: true, rgb: 0 };

  // ---------- estructura ----------
  const pisoM = matTex(texPiso(), {}, 4, 3);
  const lado = mat('#3A2416');
  caja(8.4, 0.3, 6.4, [lado, lado, pisoM, lado, lado, lado], 0, -0.15, 0, root).userData.sinContorno = true;
  const base = caja(8.6, 0.35, 6.6, C.oro, 0, -0.47, 0, root);
  base.receiveShadow = false;
  // paredes: fondo (z=-3) e izquierda (x=-4) con hueco de ventana
  const H = 3.4;
  caja(8.4, H, 0.2, texPared(8.4, H), 0, H / 2, -3.1, root);
  const pz = (z0, z1, y0, y1) => caja(0.2, y1 - y0, z1 - z0, texPared(z1 - z0, y1 - y0), -4.1, (y0 + y1) / 2, (z0 + z1) / 2, root);
  pz(-3.2, -0.6, 0, H); pz(1.4, 3.2, 0, H); pz(-0.6, 1.4, 0, 1.0); pz(-0.6, 1.4, 2.5, H);
  // zócalo de madera y moldura
  const zocalo = mat('#6B4128');
  caja(8.0, 0.9, 0.05, zocalo, 0.2, 0.45, -2.975, root); caja(8.0, 0.06, 0.09, mat('#4A2C18'), 0.2, 0.92, -2.96, root);
  caja(0.05, 0.9, 6.0, zocalo, -3.975, 0.45, 0.2, root); caja(0.09, 0.06, 6.0, mat('#4A2C18'), -3.96, 0.92, 0.2, root);
  for (let x = -3.4; x < 4.1; x += 0.6) caja(0.02, 0.7, 0.02, mat('#57351F'), x, 0.45, -2.945, root);
  for (let z = -2.6; z < 3.1; z += 0.6) if (z < -0.7 || z > 1.5) caja(0.02, 0.7, 0.02, mat('#57351F'), -3.945, 0.45, z, root);

  // ---------- alfombra ----------
  const alfC = lienzo(48, 32, (ctx, p) => {
    p(0, 0, C.tinta, 48, 32); p(1, 1, C.oro, 46, 30); p(3, 3, C.morado, 42, 26); p(5, 5, '#6E3AA0', 38, 22);
    for (let x = 6; x < 42; x += 4) { p(x, 7, C.oro, 2, 2); p(x + 2, 24, C.oro, 2, 2); }
    for (const [x, y] of [[24, 16]]) { for (let i = -6; i <= 6; i++) { p(x + i, y - (6 - Math.abs(i)) / 1.5, C.rosa); p(x + i, y + (6 - Math.abs(i)) / 1.5, C.rosa); } p(x - 1, y - 1, C.oro, 3, 3); }
    for (let i = 0; i < 48; i += 2) { p(i, 0, '#E8DCC2'); p(i + 1, 31, '#E8DCC2'); }
  });
  const alf = plano(3.6, 2.4, matTex(alfC), 0.2, 0.012, 0.3, root); alf.rotation.x = -Math.PI / 2;

  // ---------- escritorio ----------
  const esc = grupo(0.2, 0, -2.5, root);
  caja(3.4, 0.08, 0.85, mat('#B5763F'), 0, 0.78, 0, esc); caja(3.4, 0.02, 0.86, mat('#D49A5E'), 0, 0.83, 0, esc);
  const cajon = caja(0.6, 0.74, 0.8, mat(C.crema), -1.35, 0.37, 0, esc);
  for (let i = 0; i < 3; i++) { caja(0.54, 0.2, 0.02, mat('#EDE0C5'), -1.35, 0.15 + i * 0.24, 0.41, esc); caja(0.16, 0.03, 0.03, mat(C.oro), -1.35, 0.2 + i * 0.24, 0.43, esc); }
  for (const x of [1.62]) for (const z of [-0.36, 0.36]) caja(0.05, 0.74, 0.05, mat(C.tinta), x, 0.37, z, esc);
  caja(0.05, 0.05, 0.72, mat(C.tinta), 1.62, 0.12, 0, esc);
  void cajon;

  // monitor principal
  const mon = grupo(-0.1, 0.82, -0.2, esc);
  caja(0.42, 0.03, 0.26, mat('#22212A'), 0, 0.015, 0, mon); caja(0.07, 0.38, 0.06, mat('#2A2933'), 0, 0.2, -0.04, mon);
  caja(1.28, 0.76, 0.07, mat('#1B1B22'), 0, 0.5, 0, mon); caja(1.28, 0.05, 0.075, mat('#26252F'), 0, 0.14, 0, mon);
  const pPrin = pantalla(1.2, 0.66, 384, 211, (ctx, t, W, Hh, e) => [dibujaEditor, dibujaTerminal, dibujaWeb][e.modo % 3](ctx, t, W, Hh), { padre: mon });
  pPrin.position.set(0, 0.51, 0.037); V.add(pPrin.userData.update);
  const ledMon = caja(0.03, 0.012, 0.01, luz('#4CFF7A'), 0.55, 0.14, 0.04, mon); ledMon.userData.sinContorno = true;
  pPrin.userData.clic = { nombre: 'Monitor: cambia de app', fn: () => { pPrin.userData.estado.modo++; pPrin.userData.forzar(); } };
  clic.push(pPrin);
  // notas adhesivas
  [[0.56, 0.78, '#FFE066', 'NO\nDEPLOY\nVIERNES', 0.12], [-0.6, 0.8, C.rosa, 'API =\nCARTERO', -0.1]].forEach(([x, y, col, s, rz]) => {
    const cv = lienzo(32, 32, (ctx, p) => { p(0, 0, col, 32, 32); p(0, 0, '#00000022', 32, 3); s.split('\n').forEach((l, i) => txt(ctx, l, 16, 6 + i * 8, 8, C.tinta, 'center')); });
    const n = plano(0.16, 0.16, matTex(cv), x, y, 0.04, mon); n.rotation.z = rz;
  });
  // luz del monitor
  const luzMon = new THREE.PointLight('#7FD8FF', 1.4, 3.2, 1.5); luzMon.position.set(0, 0.5, 0.5); mon.add(luzMon);

  // monitor vertical
  const mon2 = grupo(1.3, 0.82, -0.15, esc); mon2.rotation.y = -0.45;
  caja(0.3, 0.03, 0.2, mat('#22212A'), 0, 0.015, 0, mon2); caja(0.06, 0.28, 0.05, mat('#2A2933'), 0, 0.15, -0.03, mon2);
  caja(0.5, 0.84, 0.06, mat('#1B1B22'), 0, 0.62, 0, mon2);
  const pChat = pantalla(0.44, 0.78, 160, 284, dibujaChat, { padre: mon2, fps: 8 }); pChat.position.set(0, 0.62, 0.032); V.add(pChat.userData.update);

  // teclado con luz RGB
  const tecC = lienzo(64, 20, (ctx, p) => { p(0, 0, '#2A2933', 64, 20); for (let f = 0; f < 4; f++) for (let k = 0; k < 15; k++) { const w = (f === 3 && k === 5) ? 0 : 3; if (w) p(2 + k * 4 + (f % 2), 2 + f * 4.5, '#D9D4E8', 3, 3); } p(18, 15, '#D9D4E8', 26, 3); p(2, 2, C.rojo, 3, 3); });
  const tec = caja(0.66, 0.035, 0.21, matTex(tecC), -0.1, 0.855, 0.12, esc);
  const glow = caja(0.68, 0.01, 0.23, luz('#ff00ff'), -0.1, 0.835, 0.12, esc); glow.userData.sinContorno = true; glow.castShadow = false;
  void tec;
  // mouse y pad
  const padC = lienzo(64, 48, (ctx, p) => { p(0, 0, '#0B0B0D', 64, 48); p(0, 46, NARANJA_MC, 64, 2); logoMC(ctx, 44, 30, 26); });
  caja(0.34, 0.008, 0.26, matTex(padC), 0.5, 0.844, 0.15, esc);
  const mouse = caja(0.07, 0.035, 0.11, mat('#ECE6FF'), 0.48, 0.865, 0.16, esc);
  V.add((t) => { const k = t % 6; mouse.position.x = 0.48 + Math.sin(t * 1.3) * 0.04 * (k < 4); mouse.position.z = 0.16 + Math.cos(t * 1.7) * 0.03 * (k < 4); });

  // taza con vapor
  const tazaC = lienzo(48, 16, (ctx, p) => { p(0, 0, '#0B0B0D', 48, 16); logoMC(ctx, 12, 8, 16); logoMC(ctx, 36, 8, 16); p(0, 0, NARANJA_MC, 48, 1); });
  const taza = cil(0.065, 0.06, 0.13, 8, matTex(tazaC), -0.85, 0.91, 0.18, esc);
  const asa = malla(new THREE.TorusGeometry(0.035, 0.012, 4, 8), mat(C.crema), -0.78, 0.91, 0.18, esc); asa.rotation.y = 0;
  void taza;
  const caf = cil(0.058, 0.058, 0.01, 8, mat('#4A2A14'), -0.85, 0.97, 0.18, esc); void caf;
  const vapor = particulas(esc, { n: 10, color: '#FFFFFF', tam: 0.025, area: [0.06, 0.06], alto: 0.45, vel: 0.12, deriva: 0.06, sem: 4 });
  vapor.g.position.set(-0.85, 0.98, 0.18); V.add(vapor.f);
  vapor.g.children.forEach((o) => { o.material = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6 }); });

  // lámpara de escritorio articulada
  const lamp = grupo(-1.42, 0.82, -0.2, esc);
  cil(0.11, 0.13, 0.04, 8, mat(C.rojo), 0, 0.02, 0, lamp);
  const b1 = grupo(0, 0.04, 0, lamp); b1.rotation.z = -0.35; caja(0.035, 0.5, 0.035, mat(C.tinta), 0, 0.25, 0, b1);
  const b2 = grupo(0, 0.5, 0, b1); b2.rotation.z = 1.5; caja(0.035, 0.42, 0.035, mat(C.tinta), 0, 0.21, 0, b2);
  cil(0.03, 0.03, 0.05, 6, mat(C.rojo), 0, 0, 0, b2).rotation.x = Math.PI / 2;
  const cabL = grupo(0, 0.42, 0, b2); cabL.rotation.z = -0.6;
  const pantL = malla(new THREE.ConeGeometry(0.11, 0.16, 7, 1, true), mat(C.rojo, { side: THREE.DoubleSide }), 0, -0.05, 0, cabL);
  void pantL;
  const foco = malla(new THREE.IcosahedronGeometry(0.04, 0), luz('#FFF3C4'), 0, -0.1, 0, cabL); foco.userData.sinContorno = true;
  const spot = new THREE.SpotLight('#FFD89A', 7, 3.2, 0.75, 0.5, 1.4); spot.position.set(0, -0.08, 0); cabL.add(spot);
  const spotT = new THREE.Object3D(); spotT.position.set(0, -1, 0); cabL.add(spotT); spot.target = spotT; spot.castShadow = true; spot.shadow.mapSize.set(512, 512);
  const zonaL = caja(0.3, 0.3, 0.3, new THREE.MeshBasicMaterial({ visible: false }), -1.42, 1.1, -0.2, esc); zonaL.castShadow = false; zonaL.userData.sinContorno = true;
  zonaL.userData.clic = { nombre: 'Lámpara: encender / apagar', fn: () => { estado.lampara = !estado.lampara; spot.visible = estado.lampara; foco.material.color.set(estado.lampara ? '#FFF3C4' : '#555'); } };
  clic.push(zonaL);

  // audífonos en soporte
  const sop = grupo(0.82, 0.82, -0.3, esc);
  cil(0.06, 0.07, 0.02, 6, mat(C.tinta), 0, 0.01, 0, sop); caja(0.025, 0.36, 0.025, mat(C.tinta), 0, 0.19, 0, sop);
  const aro = malla(new THREE.TorusGeometry(0.11, 0.018, 4, 10, Math.PI), mat('#ECE6FF'), 0, 0.3, 0, sop); aro.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) cil(0.055, 0.055, 0.045, 8, mat(C.morado), 0, 0.22, s * 0.11, sop).rotation.x = Math.PI / 2;
  // cubo de colores, figurita de Magnito, suculenta
  const cubo = grupo(-1.05, 0.88, -0.2, esc); const cc = [C.rojo, C.oro, C.azul, '#4CC46A', '#FFFFFF', C.naranja];
  for (let i = 0; i < 27; i++) { const x = i % 3, y = Math.floor(i / 3) % 3, z = Math.floor(i / 9); caja(0.028, 0.028, 0.028, mat(cc[(x + y * 2 + z * 3) % 6]), (x - 1) * 0.03, (y - 1) * 0.03 + 0.03, (z - 1) * 0.03, cubo); }
  const fig = grupo(1.62, 0.82, 0.1, esc);
  malla(new THREE.ConeGeometry(0.07, 0.14, 7), mat('#F4F1EA'), 0, 0.07, 0, fig); malla(new THREE.IcosahedronGeometry(0.06, 1), mat('#F4F1EA'), 0, 0.17, 0, fig);
  caja(0.02, 0.02, 0.01, luz(C.tinta), -0.022, 0.18, 0.055, fig).userData.sinContorno = true; caja(0.02, 0.02, 0.01, luz(C.tinta), 0.022, 0.18, 0.055, fig).userData.sinContorno = true;
  malla(new THREE.TorusGeometry(0.055, 0.012, 3, 9), mat(C.oro), 0, 0.22, 0, fig).rotation.x = Math.PI / 2;
  caja(0.09, 0.1, 0.01, mat(C.rojo), 0, 0.1, -0.05, fig);
  V.add((t) => { fig.rotation.y = Math.sin(t * 0.7) * 0.4; fig.position.y = 0.82 + Math.abs(Math.sin(t * 2)) * 0.01; });
  const suc = grupo(1.0, 0.82, 0.25, esc);
  cil(0.06, 0.045, 0.08, 6, mat(C.naranja), 0, 0.04, 0, suc);
  for (let i = 0; i < 6; i++) { const h = malla(new THREE.ConeGeometry(0.025, 0.09, 4), mat(i % 2 ? '#4CC46A' : '#2E9A4E'), Math.cos(i) * 0.02, 0.11, Math.sin(i) * 0.02, suc); h.rotation.set(Math.sin(i * 2) * 0.5, 0, Math.cos(i * 2) * 0.5); }

  // ---------- silla ----------
  const silla = grupo(0.1, 0, -1.55, root);
  for (let i = 0; i < 5; i++) { const pata = grupo(0, 0.08, 0, silla); pata.rotation.y = i * Math.PI * 2 / 5; caja(0.05, 0.04, 0.32, mat(C.tinta), 0, 0, 0.16, pata); cil(0.035, 0.035, 0.04, 6, mat('#333'), 0, -0.04, 0.3, pata).rotation.z = Math.PI / 2; }
  const giro = grupo(0, 0, 0, silla);
  cil(0.035, 0.035, 0.36, 6, mat('#777'), 0, 0.28, 0, giro);
  caja(0.58, 0.1, 0.56, mat(C.morado), 0, 0.5, 0, giro); caja(0.5, 0.04, 0.48, mat('#6E3AA0'), 0, 0.56, 0, giro);
  caja(0.54, 0.72, 0.09, mat(C.morado), 0, 0.95, 0.27, giro); caja(0.12, 0.66, 0.095, mat(C.oro), 0, 0.95, 0.275, giro);
  caja(0.36, 0.16, 0.09, mat(C.morado), 0, 1.4, 0.28, giro);
  for (const s of [-1, 1]) { caja(0.04, 0.22, 0.04, mat(C.tinta), s * 0.3, 0.63, 0.02, giro); caja(0.07, 0.035, 0.3, mat(C.tinta), s * 0.3, 0.74, 0.02, giro); }
  V.add((t) => { giro.rotation.y = Math.sin(t * 0.6) * 0.18; });

  // ---------- PC con RGB ----------
  const pc = grupo(2.5, 0, -2.55, root);
  caja(0.46, 1.0, 0.9, mat('#1E1D25'), 0, 0.52, 0, pc);
  for (const z of [-0.38, 0.38]) caja(0.08, 0.04, 0.08, mat(C.tinta), 0.15, 0.02, z, pc), caja(0.08, 0.04, 0.08, mat(C.tinta), -0.15, 0.02, z, pc);
  const vidrio = plano(0.82, 0.9, new THREE.MeshLambertMaterial({ color: '#2A2440', transparent: true, opacity: 0.35 }), 0.235, 0.52, 0, pc); vidrio.rotation.y = Math.PI / 2;
  const interior = grupo(0.05, 0, 0, pc);
  caja(0.05, 0.25, 0.6, mat('#2C2B36'), 0.1, 0.42, -0.05, interior); // GPU
  caja(0.02, 0.2, 0.55, mat(C.morado), 0.13, 0.42, -0.05, interior);
  const fans = [];
  for (const [y, z] of [[0.82, 0.3], [0.52, 0.3], [0.22, 0.3], [0.85, -0.25]]) {
    const f = grupo(0.15, y, z, interior); f.rotation.z = Math.PI / 2;
    const aroF = malla(new THREE.TorusGeometry(0.11, 0.018, 4, 12), luz('#ff00ff'), 0, 0, 0, f); aroF.rotation.x = Math.PI / 2; aroF.userData.sinContorno = true;
    const asp = grupo(0, 0, 0, f); for (let i = 0; i < 5; i++) { const a = caja(0.09, 0.01, 0.04, mat('#3A3946'), Math.cos(i * 1.256) * 0.05, 0, Math.sin(i * 1.256) * 0.05, asp); a.rotation.y = -i * 1.256; a.rotation.x = 0.4; }
    fans.push({ aroF, asp });
  }
  const rams = []; for (let i = 0; i < 4; i++) { const r = caja(0.03, 0.14, 0.012, luz('#00ffff'), 0.1, 0.78, -0.2 + i * 0.035, interior); r.userData.sinContorno = true; rams.push(r); }
  const ledPc = caja(0.03, 0.03, 0.01, luz('#4CFF7A'), 0, 0.92, 0.455, pc); ledPc.userData.sinContorno = true;
  const luzPc = new THREE.PointLight('#ff00ff', 1.5, 2.4, 1.5); luzPc.position.set(0.5, 0.5, 0); pc.add(luzPc);
  const cRGB = new THREE.Color();
  V.add((t) => {
    fans.forEach((f, i) => { f.asp.rotation.y = t * (estado.rgb === 2 ? 0 : 14) + i; });
    const modo = estado.rgb % 3;
    fans.forEach((f, i) => { if (modo === 0) cRGB.setHSL((t * 0.15 + i * 0.12) % 1, 1, 0.55); else if (modo === 1) cRGB.set(i % 2 ? C.morado : C.rojo).multiplyScalar(0.8 + Math.sin(t * 3) * 0.4); else cRGB.set('#222'); f.aroF.material.color.copy(cRGB); });
    rams.forEach((r, i) => { if (modo === 0) r.material.color.setHSL((t * 0.3 + i * 0.1) % 1, 1, 0.6); else r.material.color.set(modo === 1 ? C.oro : '#222'); });
    if (modo === 0) glow.material.color.setHSL((t * 0.15) % 1, 1, 0.5); else glow.material.color.set(modo === 1 ? C.morado : '#111');
    luzPc.color.copy(fans[0].aroF.material.color); luzPc.intensity = modo === 2 ? 0 : 1.5;
  });
  const lg3 = logo3D(pc, 0, 1.08, 0.12, 0.075); V.add((t) => { lg3.rotation.y = Math.sin(t * 0.5) * 0.35; });
  const zonaPc = caja(0.5, 1.05, 0.95, new THREE.MeshBasicMaterial({ visible: false }), 0, 0.52, 0, pc); zonaPc.userData.sinContorno = true; zonaPc.castShadow = false;
  zonaPc.userData.clic = { nombre: 'PC: modo RGB', fn: () => { estado.rgb++; } }; clic.push(zonaPc);
  // cables
  const tubo = (pts, r = 0.015, col = C.tinta) => { const cur = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); const m = malla(new THREE.TubeGeometry(cur, 24, r, 4), mat(col), 0, 0, 0, root); m.userData.sinContorno = true; return m; };
  tubo([[0.1, 1.2, -2.78], [0.4, 0.7, -2.95], [1.4, 0.1, -2.95], [2.3, 0.08, -2.9], [2.5, 0.3, -3.0]]);
  tubo([[1.5, 1.1, -2.75], [1.8, 0.6, -2.95], [2.3, 0.15, -2.95]]);
  tubo([[-1.22, 0.83, -2.75], [-1.1, 0.4, -2.97], [-0.5, 0.06, -2.95], [2.2, 0.03, -2.85]], 0.012, '#333');

  // ---------- estantería ----------
  const est = grupo(-3.0, 0, -2.78, root);
  const mEst = mat(MADERA_OSC);
  caja(1.5, 0.05, 0.42, mEst, 0, 2.3, 0, est); caja(0.05, 2.3, 0.42, mEst, -0.73, 1.15, 0, est); caja(0.05, 2.3, 0.42, mEst, 0.73, 1.15, 0, est);
  caja(1.5, 2.3, 0.03, mat('#4A2C18'), 0, 1.15, -0.2, est);
  const baldas = [0.05, 0.6, 1.15, 1.72];
  baldas.forEach((y) => caja(1.42, 0.04, 0.4, mat(MADERA), 0, y, 0, est));
  const r = semilla(21); const colsL = [C.rojo, C.azul, C.oro, C.morado, '#2E9A4E', C.naranja, C.crema, C.rosa, '#3A3946'];
  const filaLibros = (y, x0, x1) => { let x = x0; while (x < x1) { const w = 0.045 + r() * 0.04, h = 0.28 + r() * 0.17; const col = colsL[Math.floor(r() * colsL.length)]; const l = caja(w, h, 0.26 + r() * 0.06, matTex(lomoTex(col, Math.floor(r() * 99))), x + w / 2, y + 0.02 + h / 2, 0.02, est); if (r() > 0.88) { l.rotation.z = -0.25; l.position.x += 0.04; x += 0.05; } x += w + 0.004; } };
  filaLibros(0.62, -0.68, 0.2); filaLibros(1.17, 0.05, 0.68); filaLibros(0.07, 0.15, 0.68);
  // consola retro genérica + cartucho y control
  const cons = grupo(0.42, 0.62, 0.02, est);
  caja(0.4, 0.09, 0.28, mat('#5C5A6E'), 0, 0.045, 0, cons); caja(0.3, 0.04, 0.12, mat('#4A4858'), 0, 0.11, -0.04, cons);
  const cartC = lienzo(16, 12, (ctx, p) => { p(0, 0, '#8A8AA0', 16, 12); p(2, 3, C.oro, 12, 7); p(4, 4, C.rojo, 4, 4); p(9, 5, C.azul, 3, 3); });
  caja(0.13, 0.11, 0.03, matTex(cartC), 0, 0.17, -0.04, cons);
  for (const [x, c] of [[-0.12, C.rojo], [-0.06, C.oro]]) caja(0.03, 0.02, 0.01, luz(c), x, 0.05, 0.145, cons).userData.sinContorno = true;
  const ctrl = grupo(-0.32, 0.62, 0.06, est); caja(0.2, 0.04, 0.08, mat('#8F8DA8'), 0, 0.02, 0, ctrl); for (const [x, c] of [[0.05, C.rojo], [0.075, C.azul], [0.06, '#4CC46A']]) caja(0.018, 0.015, 0.018, mat(c), x, 0.045, (x - 0.06) * 1.5, ctrl); ctrl.rotation.y = 0.3;
  // trofeo, frasco, foto, caja de cables
  const tro = grupo(-0.45, 1.17, 0.02, est); cil(0.06, 0.07, 0.05, 6, mat(C.tinta), 0, 0.025, 0, tro); cil(0.015, 0.015, 0.08, 5, mat(C.oro), 0, 0.09, 0, tro); malla(new THREE.CylinderGeometry(0.08, 0.035, 0.1, 7), mat(C.oro), 0, 0.18, 0, tro);
  for (const s of [-1, 1]) malla(new THREE.TorusGeometry(0.03, 0.008, 3, 6), mat(C.oro), s * 0.085, 0.19, 0, tro).rotation.y = 0;
  const fotoC = lienzo(20, 16, (ctx, p) => { p(0, 0, '#FFFFFF', 20, 16); p(2, 2, '#6FD3FF', 16, 9); p(2, 8, '#4CC46A', 16, 3); p(8, 5, '#6E4129', 4, 4); p(2, 12, '#ddd', 16, 2); });
  const foto = caja(0.18, 0.15, 0.015, matTex(fotoC), -0.2, 1.26, 0.0, est); foto.rotation.x = -0.12;
  const frasco = cil(0.06, 0.06, 0.16, 7, new THREE.MeshLambertMaterial({ color: '#BDE7FF', transparent: true, opacity: 0.45 }), -0.62, 0.7, 0.05, est); void frasco;
  for (let i = 0; i < 5; i++) caja(0.025, 0.025, 0.025, luz(colsL[i]), -0.62 + (hash(i) - 0.5) * 0.06, 0.64 + i * 0.022, 0.05 + (hash(i, 2) - 0.5) * 0.05, est).userData.sinContorno = true;
  const cajaC = (s, col) => lienzo(32, 16, (ctx, p) => { p(0, 0, col, 32, 16); p(4, 4, C.crema, 24, 8); txt(ctx, s, 16, 4, 8, C.tinta, 'center'); });
  const frente = (cv, col) => { const l = mat(col); return [l, l, l, l, matTex(cv), l]; };
  caja(0.36, 0.26, 0.34, frente(cajaC('CABLES', '#C99A5B'), '#C99A5B'), -0.48, 0.2, 0.02, est);
  caja(0.28, 0.22, 0.34, frente(cajaC('V1', '#B5763F'), '#B5763F'), -0.14, 0.18, 0.02, est);
  // planta colgante arriba con lianas que se mecen
  const mac = grupo(0.35, 2.33, 0.05, est);
  cil(0.12, 0.09, 0.16, 7, mat(C.crema), 0, 0.08, 0, mac); cil(0.12, 0.12, 0.02, 7, mat('#3A2416'), 0, 0.16, 0, mac);
  const lianas = [];
  for (let i = 0; i < 5; i++) {
    const li = grupo(Math.cos(i * 1.3) * 0.09, 0.15, Math.sin(i * 1.3) * 0.09 + 0.04, mac); const n = 4 + (i % 3); let prev = li;
    for (let k = 0; k < n; k++) { const seg = grupo(0, k === 0 ? 0 : -0.1, 0, prev); const h = malla(new THREE.OctahedronGeometry(0.035, 0), mat(k % 2 ? '#4CC46A' : '#2E9A4E'), 0, -0.05, 0.01, seg); h.scale.set(1, 0.7, 0.5); prev = seg; lianas.push({ seg, k, i }); }
  }
  for (let i = 0; i < 7; i++) { const h = malla(new THREE.ConeGeometry(0.04, 0.16, 4), mat('#2E9A4E'), Math.cos(i) * 0.06, 0.24, Math.sin(i) * 0.06, mac); h.rotation.set(Math.sin(i * 3) * 0.6, 0, Math.cos(i * 3) * 0.6); }
  V.add((t) => { for (const l of lianas) l.seg.rotation.z = Math.sin(t * 1.2 + l.i + l.k * 0.5) * 0.08; });

  // ---------- LA MAFIA: el cuadro grande (homenaje con el equipo MagnusCode) ----------
  const maf = grupo(0.1, 2.32, -2.97, root);
  caja(2.5, 1.67, 0.07, mat('#B8862A'), 0, 0, 0, maf); caja(2.38, 1.55, 0.08, mat('#7A5418'), 0, 0, 0.005, maf);
  plano(2.3, 1.473, matTex(posterMafia()), 0, 0, 0.05, maf);
  // lámpara de cuadro (latón) que ilumina el póster
  caja(0.9, 0.05, 0.08, mat('#C9A045'), 0, 0.92, 0.2, maf); caja(0.04, 0.04, 0.22, mat('#C9A045'), 0, 0.89, 0.1, maf);
  const fococ = caja(0.86, 0.015, 0.04, luz('#FFF1C8'), 0, 0.895, 0.21, maf); fococ.userData.sinContorno = true;
  const spotM = new THREE.SpotLight('#FFE6B0', 3.0, 3.4, 0.75, 0.6, 1.2); spotM.position.set(0, 0.9, 0.3); maf.add(spotM); spotM.target.position.set(0, -0.3, 0); maf.add(spotM.target);

  // ---------- póster MagnusCode ----------
  const posC = lienzo(120, 160, (ctx, p) => {
    p(0, 0, '#0B0B0D', 120, 160);
    for (let y = 6; y < 154; y += 6) for (let x = 6; x < 114; x += 6) p(x, y, '#17171B');
    marcaMC(ctx, 60, 62, 104);
    p(14, 112, NARANJA_MC, 92, 2);
    txt(ctx, 'SOLUCIONES TECH', 60, 120, 8, '#F4F1EA', 'center'); txt(ctx, 'CALI · COLOMBIA', 60, 132, 8, NARANJA_MC, 'center');
  });
  const pos = grupo(2.9, 2.1, -2.99, root); pos.rotation.z = 0.04;
  caja(1.15, 1.53, 0.02, mat(C.tinta), 0.06, -0.06, -0.005, pos);
  plano(1.12, 1.5, matTex(posC), 0, 0, 0.012, pos);
  for (const [x, y] of [[-0.5, 0.7], [0.5, 0.7]]) { const ci = plano(0.2, 0.07, new THREE.MeshLambertMaterial({ color: '#F4E9C9' }), x, y, 0.02, pos); ci.rotation.z = x > 0 ? -0.6 : 0.6; }

  // ---------- reloj en la pared del fondo ----------
  const rel = grupo(-1.75, 2.62, -2.97, root);
  cil(0.24, 0.24, 0.06, 12, mat(C.rojo), 0, 0, 0, rel).rotation.x = Math.PI / 2;
  const caraR = lienzo(32, 32, (ctx, p) => { p(0, 0, C.crema, 32, 32); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p(16 + Math.sin(a) * 12 - 1, 16 - Math.cos(a) * 12 - 1, C.tinta, i % 3 ? 1 : 2, i % 3 ? 1 : 2); } });
  const caraM = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), new THREE.MeshLambertMaterial({ map: tex(caraR) })); caraM.position.z = 0.032; rel.add(caraM);
  const minu = grupo(0, 0, 0.04, rel); caja(0.018, 0.16, 0.008, mat(C.tinta), 0, 0.07, 0, minu);
  const hora = grupo(0, 0, 0.045, rel); caja(0.024, 0.1, 0.008, mat(C.tinta), 0, 0.045, 0, hora);
  const segu = grupo(0, 0, 0.05, rel); caja(0.008, 0.17, 0.005, luz(C.rojo), 0, 0.07, 0, segu).userData.sinContorno = true;
  V.add((t) => { segu.rotation.z = -Math.floor(t) * Math.PI / 30; minu.rotation.z = -t * 0.05; hora.rotation.z = -t * 0.05 / 12 - 1.2; });

  // ---------- luces de navidad (guirnalda) ----------
  const guir = [];
  const tira = (a, b, n, caida) => { for (let i = 0; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI * 3 % Math.PI) * caida; const o = malla(new THREE.IcosahedronGeometry(0.035, 0), luz('#fff'), p.x, p.y, p.z, root); o.userData.sinContorno = true; o.castShadow = false; guir.push(o); } };
  tira(new THREE.Vector3(-3.95, 3.2, -2.95), new THREE.Vector3(3.9, 3.2, -2.95), 46, 0.12);
  tira(new THREE.Vector3(-3.95, 3.2, -2.9), new THREE.Vector3(-3.95, 3.2, 3.0), 34, 0.12);
  const colsG = [C.rojo, C.oro, '#4CC46A', C.azul, C.rosa];
  V.add((t) => { guir.forEach((o, i) => { const on = Math.floor(t * 2 + i * 0.5) % 4 !== 0; o.material.color.set(on ? colsG[i % 5] : '#333'); }); });

  // ---------- ventana con cortinas ----------
  const ven = grupo(-4.0, 0, 0.4, root);
  const marco = mat(C.crema);
  caja(0.16, 0.08, 2.1, marco, 0.04, 1.0, 0, ven); caja(0.16, 0.08, 2.1, marco, 0.04, 2.5, 0, ven);
  caja(0.16, 1.58, 0.08, marco, 0.04, 1.75, -1.0, ven); caja(0.16, 1.58, 0.08, marco, 0.04, 1.75, 1.0, ven);
  caja(0.06, 1.5, 0.05, marco, 0.0, 1.75, 0, ven); caja(0.06, 0.05, 2.0, marco, 0.0, 1.75, 0, ven);
  caja(0.34, 0.06, 2.3, mat('#EDE0C5'), 0.14, 0.97, 0, ven); // alféizar
  const vid = plano(2.0, 1.5, new THREE.MeshLambertMaterial({ color: '#BDE7FF', transparent: true, opacity: 0.12 }), 0, 1.75, 0, ven); vid.rotation.y = Math.PI / 2; vid.castShadow = false;
  // cactus y radio en el alféizar
  const cac = grupo(0.15, 1.0, -0.6, ven); cil(0.07, 0.06, 0.1, 6, mat(C.rojo), 0, 0.05, 0, cac); cil(0.04, 0.045, 0.22, 6, mat('#3E9A3A'), 0, 0.2, 0, cac); cil(0.022, 0.022, 0.08, 5, mat('#3E9A3A'), 0.05, 0.22, 0, cac).rotation.z = -0.9; malla(new THREE.IcosahedronGeometry(0.02, 0), mat(C.rosa), 0, 0.32, 0, cac);
  const radio = grupo(0.16, 1.0, 0.55, ven); radio.rotation.y = Math.PI / 2; caja(0.3, 0.16, 0.09, mat(C.azul), 0, 0.08, 0, radio); cil(0.045, 0.045, 0.01, 8, mat(C.tinta), -0.07, 0.08, 0.046, radio).rotation.x = Math.PI / 2; caja(0.008, 0.25, 0.008, mat('#999'), 0.1, 0.25, 0, radio).rotation.z = -0.3;
  const notas = particulas(radio, { n: 4, color: C.oro, tam: 0.03, area: [0.1, 0.02], alto: 0.4, vel: 0.15, deriva: 0.15, sem: 9 }); notas.g.position.set(-0.07, 0.15, 0.06); V.add(notas.f);
  // barra y cortinas
  cil(0.02, 0.02, 2.7, 6, mat(C.tinta), 0.2, 2.68, 0, ven).rotation.x = Math.PI / 2;
  const cortC = lienzo(8, 32, (ctx, p) => { for (let x = 0; x < 8; x++) p(x, 0, x % 4 < 2 ? C.rojo : '#931A22', 1, 32); p(0, 30, C.oro, 8, 2); });
  for (const s of [-1, 1]) {
    const cort = plano(0.55, 1.75, matTex(cortC, { side: THREE.DoubleSide }), 0.22, 1.8, s * 1.15, ven, 10); cort.rotation.y = Math.PI / 2; cort.castShadow = true;
    const f = ondear(cort, { amp: 0.04, frec: 1.6, k: 4, fijo: 'arriba' }); V.add((t) => f(t + s));
  }

  // ---------- ciudad afuera (parallax real) ----------
  const ciudad = grupo(0, 0, 0, root); const rc = semilla(5);
  const edificios = [];
  const winTex = (sem, cols) => { const r2 = semilla(sem); return lienzo(16, 32, (ctx, p) => { p(0, 0, cols[0], 16, 32); for (let y = 2; y < 30; y += 3) for (let x = 2; x < 14; x += 3) p(x, y, r2() > 0.45 ? '#FFD36A' : cols[1], 2, 2); }); };
  for (let i = 0; i < 26; i++) {
    const x = -6 - rc() * 12, z = -9 + rc() * 20, w = 1 + rc() * 1.8, h = 2.5 + rc() * 4.2, d = 1 + rc() * 1.8;
    const col = ['#2B2450', '#3A2F66', '#24305A', '#41356E'][i % 4];
    const m = matTex(winTex(i + 3, [col, '#1A1638']), { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.0 }, Math.max(1, Math.round(w)), Math.max(1, Math.round(h / 2)));
    m.emissiveMap = m.map;
    const e = caja(w, h, d, m, x, h / 2 - 5, z, ciudad); e.castShadow = false; e.receiveShadow = false; edificios.push(m);
    if (rc() > 0.6) { const an = caja(0.05, 0.8, 0.05, mat('#888'), x, h - 5 + 0.4, z, ciudad); an.castShadow = false; const fl = caja(0.1, 0.1, 0.1, luz('#FF2A2A'), x, h - 5 + 0.85, z, ciudad); fl.userData.sinContorno = true; V.add((t) => { fl.visible = Math.floor(t * 1.5 + i) % 2 === 0; }); }
  }
  // dirigible con pancarta
  const dir = grupo(-12, 6.5, 0, ciudad);
  const glob = malla(new THREE.SphereGeometry(0.8, 8, 6), mat('#ECE6FF'), 0, 0, 0, dir); glob.scale.set(1, 0.7, 2.2);
  caja(0.3, 0.2, 0.7, mat(C.morado), 0, -0.6, 0, dir);
  const panC = lienzo(80, 14, (ctx, p) => { p(0, 0, '#0B0B0D', 80, 14); logoMC(ctx, 9, 7, 12); txt(ctx, 'MAGNUSCODE', 46, 3, 8, '#FFFFFF', 'center'); p(18, 12, NARANJA_MC, 58, 1); });
  const pan = plano(2.6, 0.5, matTex(panC, { side: THREE.DoubleSide }), 0.5, -0.9, 0, dir, 8); pan.rotation.y = -Math.PI / 2;
  const fpan = ondear(pan, { amp: 0.06, frec: 3, k: 2, fijo: 'izq' });
  V.add((t) => { const k = (t * 0.04) % 1; dir.position.z = -12 + k * 24; dir.position.y = 6.5 + Math.sin(t * 0.8) * 0.2; fpan(t); });
  // cielo
  const cieloCv = document.createElement('canvas'); cieloCv.width = 8; cieloCv.height = 64;
  const cieloT = tex(cieloCv);
  const cielo = plano(110, 60, new THREE.MeshBasicMaterial({ map: cieloT, toneMapped: false }), -34, 8, 0, ciudad); cielo.rotation.y = Math.PI / 2;
  const astro = malla(new THREE.CircleGeometry(2.0, 10), new THREE.MeshBasicMaterial({ color: '#FFE9A8', toneMapped: false }), -33, 6, 4, ciudad); astro.rotation.y = Math.PI / 2; astro.userData.sinContorno = true;
  const nubes = [];
  for (let i = 0; i < 6; i++) { const n = grupo(-18 + rc() * 3, 5 + rc() * 6, -15 + i * 6, ciudad); for (let k = 0; k < 4; k++) { const b = malla(new THREE.IcosahedronGeometry(0.6 + rc() * 0.5, 0), mat('#FFFFFF'), 0, rc() * 0.3, k * 0.7, n); b.castShadow = false; } nubes.push(n); }
  V.add((t) => { nubes.forEach((n, i) => { n.position.z = ((-15 + i * 6 + t * 0.3) % 36 + 36) % 36 - 18; }); });

  // cerros de Cali al fondo: Cristo Rey y las Tres Cruces
  const cerroM = mat('#4B3A78'), cerroM2 = mat('#5E4A8C');
  const cerro = (z, alto, ancho, m) => { const c = malla(new THREE.ConeGeometry(ancho, alto, 5), m, -27, alto / 2 - 5, z, ciudad); c.scale.z = 1.6; c.rotation.y = hash(z, 2); c.castShadow = false; return c; };
  for (let i = 0; i < 9; i++) cerro(-24 + i * 6 + hash(i, 4) * 3, 6.2 + hash(i, 8) * 2, 4 + hash(i, 1) * 2, i % 2 ? cerroM : cerroM2);
  const cimaCR = cerro(-5, 8.6, 4.5, cerroM); void cimaCR;
  const cristo = grupo(-27, 3.5, -5, ciudad); cristo.scale.setScalar(1.6); const blanco = mat('#F4F1EA', { emissive: new THREE.Color('#8A8278') });
  caja(0.5, 1.6, 0.5, blanco, 0, 0.8, 0, cristo); caja(0.25, 0.25, 2.0, blanco, 0, 1.45, 0, cristo); malla(new THREE.IcosahedronGeometry(0.22, 0), blanco, 0, 1.8, 0, cristo); caja(0.8, 0.3, 0.8, mat('#CFC8B8'), 0, 0, 0, cristo); malla(new THREE.ConeGeometry(1.6, 3.2, 5), cerroM, 0, -1.6, 0, cristo);
  const cimaTC = cerro(2, 8.0, 4, cerroM2); void cimaTC;
  for (const dz of [-1.4, 0, 1.4]) { const cr = grupo(-27, 2.9, 2 + dz, ciudad); cr.scale.setScalar(1.6); caja(0.18, 1.4 + (dz === 0 ? 0.4 : 0), 0.18, blanco, 0, 0.7, 0, cr); caja(0.15, 0.15, 0.8, blanco, 0, 1.05 + (dz === 0 ? 0.25 : 0), 0, cr); malla(new THREE.ConeGeometry(1.0, 2.4, 5), cerroM2, 0, -1.15, 0, cr); }

  // la ciudad solo se ve a través de la ventana (máscara de stencil)
  const mascara = plano(2.0, 1.5, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }), -4.1, 1.75, 0.4, root);
  mascara.rotation.y = Math.PI / 2; mascara.renderOrder = -10; mascara.castShadow = false; mascara.receiveShadow = false;
  ciudad.traverse((o) => { if (!o.isMesh) return; o.userData.sinContorno = true; o.castShadow = false; o.receiveShadow = false; Object.assign(o.material, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp }); });

  // ---------- rincón derecho: beanbag, TV CRT y consola ----------
  const bb = grupo(2.3, 0, 1.7, root); bb.scale.setScalar(0.85);
  const puf = malla(new THREE.SphereGeometry(0.55, 9, 6), mat(C.oro), 0, 0.32, 0, bb); puf.scale.set(1, 0.6, 1);
  malla(new THREE.SphereGeometry(0.4, 8, 5), mat('#E0B020'), 0.1, 0.55, -0.25, bb).scale.set(1, 0.7, 0.7);
  const mueble = grupo(3.1, 0, 0.0, root); mueble.rotation.y = -0.35;
  caja(1.3, 0.5, 0.5, mat(C.azul), 0, 0.25, 0, mueble); caja(0.6, 0.38, 0.02, mat('#24407F'), -0.3, 0.25, 0.26, mueble); caja(0.6, 0.38, 0.02, mat('#24407F'), 0.32, 0.25, 0.26, mueble);
  const crt = grupo(0, 0.5, -0.02, mueble);
  caja(0.66, 0.56, 0.5, mat('#8E8CA6'), 0, 0.28, 0, crt); caja(0.5, 0.42, 0.25, mat('#77758F'), 0, 0.26, -0.32, crt);
  for (let i = 0; i < 6; i++) caja(0.08, 0.02, 0.012, mat('#5A586E'), -0.18 + i * 0.07, 0.08, 0.252, crt);
  const pTv = pantalla(0.48, 0.38, 64, 48, (ctx, t, W, Hh) => {
    ctx.fillStyle = '#1B1B3A'; ctx.fillRect(0, 0, W, Hh);
    // mini juego: un fantasma salta bloques
    for (let x = 0; x < W; x += 8) { ctx.fillStyle = '#3E9A3A'; ctx.fillRect((x - t * 20 % 8 + W) % W, 38, 8, 10); ctx.fillStyle = '#2E7A2E'; ctx.fillRect((x - t * 20 % 8 + W) % W, 38, 8, 2); }
    const bx = (W - (t * 20) % (W + 20)); ctx.fillStyle = C.rojo; ctx.fillRect(bx, 30, 7, 8);
    const sal = Math.max(0, Math.sin(((t * 20) % (W + 20)) / (W + 20) * Math.PI * 2 + 0.3)) * 14;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(16, 26 - sal, 8, 10); ctx.fillStyle = C.tinta; ctx.fillRect(18, 29 - sal, 1, 2); ctx.fillRect(21, 29 - sal, 1, 2); ctx.fillStyle = C.oro; ctx.fillRect(16, 25 - sal, 8, 1);
    txt(ctx, String(Math.floor(t * 7) % 999).padStart(3, '0'), W - 3, 3, 8, C.oro, 'right');
    for (let y = 0; y < Hh; y += 2) { ctx.fillStyle = '#00000030'; ctx.fillRect(0, y, W, 1); }
  }, { padre: crt, fps: 15 });
  pTv.position.set(0, 0.3, 0.252); V.add(pTv.userData.update);
  const luzTv = new THREE.PointLight('#8FB8FF', 0.9, 2.4, 1.6); luzTv.position.set(0, 0.3, 0.6); crt.add(luzTv);
  V.add((t) => { luzTv.intensity = 0.7 + Math.sin(t * 17) * 0.15; });
  const con2 = grupo(0.45, 0.5, 0.05, mueble); caja(0.3, 0.08, 0.24, mat('#3A3946'), 0, 0.04, 0, con2); caja(0.1, 0.06, 0.04, mat(C.rojo), -0.06, 0.1, -0.04, con2);
  const mando = grupo(2.05, 0.5, 1.75, root); caja(0.18, 0.035, 0.08, mat('#9FA8D6'), 0, 0, 0, mando); caja(0.05, 0.035, 0.06, mat('#9FA8D6'), -0.07, 0, 0.05, mando); caja(0.05, 0.035, 0.06, mat('#9FA8D6'), 0.07, 0, 0.05, mando); mando.rotation.y = 0.5;
  tubo([[2.1, 0.5, 1.75], [2.5, 0.3, 1.2], [2.9, 0.04, 0.6], [3.3, 0.52, 0.0]], 0.01, '#666');

  // ---------- papelera y bolitas de papel, mochila ----------
  const pap = grupo(-1.75, 0, -2.1, root);
  const papC = lienzo(16, 16, (ctx, p) => { p(0, 0, '#555466', 16, 16); for (let x = 0; x < 16; x += 3) p(x, 0, '#3A3946', 1, 16); });
  cil(0.2, 0.16, 0.42, 8, matTex(papC), 0, 0.21, 0, pap);
  for (let i = 0; i < 6; i++) malla(new THREE.IcosahedronGeometry(0.06, 0), mat('#F4F1EA'), (hash(i) - 0.5) * 0.2, 0.42 + hash(i, 4) * 0.06, (hash(i, 7) - 0.5) * 0.2, pap);
  for (let i = 0; i < 4; i++) malla(new THREE.IcosahedronGeometry(0.06, 0), mat('#F4F1EA'), -1.3 + hash(i, 1) * 1.2, 0.06, -1.6 + hash(i, 5) * 1.4, root);
  const moch = grupo(1.7, 0, -1.25, root); moch.rotation.y = -0.6;
  caja(0.42, 0.5, 0.22, mat(C.rojo), 0, 0.25, 0, moch); caja(0.32, 0.22, 0.08, mat('#931A22'), 0, 0.17, 0.14, moch); caja(0.32, 0.12, 0.24, mat('#931A22'), 0, 0.46, 0, moch);
  const parche = lienzo(16, 16, (ctx, p) => { p(0, 0, '#0B0B0D', 16, 16); logoMC(ctx, 8, 8, 13); }); caja(0.1, 0.1, 0.01, matTex(parche), 0, 0.2, 0.185, moch);

  // ---------- muro de carteles tipográficos (pared izquierda) ----------
  const colgar = (cv, w, h, x, y, z, ry, giro = 0, padre = root) => { const g = grupo(x, y, z, padre); g.rotation.y = ry; g.rotation.z = giro; caja(w + 0.04, h + 0.04, 0.012, mat('#1A1414'), 0.015, -0.015, -0.006, g); const pl = plano(w, h, matTex(cv), 0, 0, 0.002, g); pl.castShadow = false; for (const s2 of [-1, 1]) { const ci = plano(0.12, 0.045, new THREE.MeshLambertMaterial({ color: '#F4E9C9' }), s2 * (w / 2 - 0.03), h / 2 - 0.02, 0.006, g); ci.rotation.z = s2 * -0.6; } return g; };
  const izq = Math.PI / 2;
  colgar(cartelImprenta(CARTELES.bien), 0.48, 0.64, -3.985, 2.1, -2.27, izq, 0.02);
  colgar(cartelImprenta(CARTELES.commit), 0.48, 0.64, -3.985, 2.12, -1.72, izq, -0.03);
  colgar(cartelImprenta(CARTELES.pacifico), 0.48, 0.64, -3.985, 1.5, -1.65, izq, 0.015);
  colgar(cartelImprenta(CARTELES.cali), 0.36, 0.48, -3.985, 1.4, -2.2, izq, -0.02);
  colgar(cartelImprenta(CARTELES.alea, 150, 200), 0.95, 1.27, -3.985, 1.95, 2.25, izq, 0.01);
  // genios sobre la ventana: retratos reales pasados por filtro pixel (Da Vinci, Tesla, Jobs, Musk, Gates, Galileo)
  const genios = [['davinci', 'DA VINCI'], ['tesla', 'TESLA'], ['jobs', 'JOBS'], ['musk', 'MUSK'], ['gates', 'GATES'], ['galileo', 'GALILEO']];
  genios.forEach(([id, nom], i) => {
    const z = 1.3 - i * 0.36; const g = grupo(-3.975, 2.93, z, root); g.rotation.y = izq;
    caja(0.3, 0.42, 0.03, mat(C.oro), 0, 0, 0, g);
    const m = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    new THREE.TextureLoader().load('./img/' + id + '.png', (t) => { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; m.map = t; m.needsUpdate = true; });
    plano(0.255, 0.34, m, 0, 0.015, 0.017, g).castShadow = false;
    const et = lienzo(44, 8, (ctx, p) => { p(0, 0, C.tinta, 44, 8); txt(ctx, nom, 22, 0, 8, C.oro, 'center'); });
    plano(0.255, 0.05, matTex(et), 0, -0.175, 0.018, g).castShadow = false;
  });
  // neón ALEA IACTA EST sobre la estantería
  const neonCv = neon('ALEA IACTA EST', '#FF4FA0');
  const neonM = new THREE.MeshBasicMaterial({ map: (() => { const t = new THREE.CanvasTexture(neonCv); t.colorSpace = THREE.SRGBColorSpace; return t; })(), transparent: true, toneMapped: false });
  const neonP = plano(1.5, 0.28, neonM, -2.95, 2.88, -2.97, root); neonP.userData.sinContorno = true; neonP.castShadow = false;
  const luzNeon = new THREE.PointLight('#FF4FA0', 1.2, 2.2, 1.5); luzNeon.position.set(-2.95, 2.85, -2.6); root.add(luzNeon);
  V.add((t) => { const parp = (Math.floor(t * 8) % 53 === 0) ? 0.25 : 1; neonM.opacity = parp; luzNeon.intensity = 1.2 * parp + Math.sin(t * 40) * 0.05; });

  // ---------- pegatinas en el PC: mini-Mafia y "Ale Combinator" ----------
  const aleC = lienzo(16, 16, (ctx, p) => { p(0, 0, '#F26522', 16, 16); ctx.font = '400 13px "Archivo Black"'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', 8, 9); });
  const peg1 = plano(0.14, 0.14, matTex(aleC), 0.12, 0.78, 0.456, pc); peg1.rotation.z = 0.12; peg1.castShadow = false;
  const peg2 = plano(0.3, 0.19, matTex(posterMafia()), -0.05, 0.35, 0.456, pc); peg2.rotation.z = -0.06; peg2.castShadow = false;

  // ---------- el dado sobre el escritorio (la suerte está echada) ----------
  const dado = malla(new THREE.BoxGeometry(0.075, 0.075, 0.075), carasDado(), -0.55, 0.86, 0.25, esc); V.add(rodarDado(dado, 0.8575, { cada: 6, fase: 1.3, alto: 0.22 }));

  // ---------- rincón del Pacífico ----------
  // marimba de chonta bajo la ventana
  const mar = grupo(-3.55, 0, 0.4, root); mar.rotation.y = Math.PI / 2;
  const chonta = mat('#3A1E14');
  for (const s2 of [-1, 1]) { caja(0.05, 0.55, 0.05, chonta, s2 * 0.75, 0.275, -0.18, mar); caja(0.05, 0.55, 0.05, chonta, s2 * 0.6, 0.275, 0.18, mar); }
  caja(1.6, 0.04, 0.05, chonta, 0, 0.56, -0.18, mar); caja(1.3, 0.04, 0.05, chonta, 0, 0.56, 0.18, mar);
  for (let i = 0; i < 12; i++) { const x = -0.68 + i * 0.124; const l = 0.34 - i * 0.012; caja(0.1, 0.025, l, mat(i % 2 ? '#6A3A22' : '#5A2E1A'), x * (1 - i * 0.008), 0.6, 0, mar); const tubL = 0.3 - i * 0.018; cil(0.035 - i * 0.0012, 0.035 - i * 0.0012, tubL, 6, mat('#C9A86A'), x * (1 - i * 0.008), 0.58 - tubL / 2, 0, mar); }
  for (const s2 of [-1, 1]) { const b = grupo(s2 * 0.2, 0.66, 0.05, mar); b.rotation.z = s2 * 0.5; cil(0.008, 0.008, 0.32, 4, mat('#C9A86A'), 0, 0.16, 0, b); malla(new THREE.IcosahedronGeometry(0.03, 0), mat('#2A1A14'), 0, 0.33, 0, b); }
  // cununo (tambor) con parche
  const cun = grupo(-3.55, 0, 1.75, root);
  cil(0.17, 0.11, 0.62, 8, mat('#8A4A22'), 0, 0.31, 0, cun); cil(0.18, 0.18, 0.03, 8, mat('#E8D8B0'), 0, 0.63, 0, cun);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const cu = cil(0.006, 0.006, 0.6, 3, mat('#E8D8B0'), Math.cos(a) * 0.15, 0.32, Math.sin(a) * 0.15, cun); cu.rotation.z = Math.cos(a) * 0.1; cu.rotation.x = -Math.sin(a) * 0.1; }
  cil(0.17, 0.17, 0.04, 8, mat(C.rojo), 0, 0.12, 0, cun);
  // en la balda de arriba de la estantería: bandera, viche, chontaduro y ballena
  const band = grupo(-0.55, 1.74, 0.02, est);
  cil(0.012, 0.012, 0.36, 4, mat('#C9A045'), 0, 0.18, 0, band);
  const bandC = lienzo(12, 8, (ctx, p) => { p(0, 0, '#FCD116', 12, 4); p(0, 4, '#003893', 12, 2); p(0, 6, '#CE1126', 12, 2); });
  const bandP = plano(0.24, 0.16, matTex(bandC, { side: THREE.DoubleSide }), 0.13, 0.28, 0, band, 6); const fb = ondear(bandP, { amp: 0.015, frec: 2.5, k: 3, fijo: 'izq' }); V.add(fb);
  const viche = grupo(-0.25, 1.74, 0.02, est);
  cil(0.05, 0.055, 0.2, 7, new THREE.MeshLambertMaterial({ color: '#D9C9A0', transparent: true, opacity: 0.8 }), 0, 0.1, 0, viche); cil(0.02, 0.03, 0.06, 6, mat('#D9C9A0'), 0, 0.23, 0, viche); cil(0.022, 0.022, 0.03, 6, mat('#7A4A22'), 0, 0.27, 0, viche);
  const etV = lienzo(26, 8, (ctx, p) => { p(0, 0, C.crema, 26, 8); txt(ctx, 'VICHE', 13, 0, 8, C.rojo, 'center'); }); const eVp = plano(0.1, 0.035, matTex(etV), 0, 0.1, 0.056, viche); eVp.castShadow = false;
  const plato = grupo(0.05, 1.74, 0.05, est); cil(0.11, 0.07, 0.03, 8, mat('#E8E0C8'), 0, 0.015, 0, plato);
  for (let i = 0; i < 6; i++) { const ch = malla(new THREE.IcosahedronGeometry(0.035, 0), mat(i % 3 ? '#E0501E' : '#F07A1A'), Math.cos(i * 1.1) * 0.05, 0.05 + (i > 3 ? 0.03 : 0), Math.sin(i * 1.1) * 0.05, plato); ch.scale.set(1, 1.15, 1); }
  const bal = grupo(0.42, 1.8, 0.02, est); bal.rotation.y = -0.4;
  const cuerpoB = malla(new THREE.SphereGeometry(0.08, 7, 5), mat('#2F4E7A'), 0, 0, 0, bal); cuerpoB.scale.set(1.9, 0.75, 0.8);
  const panza = malla(new THREE.SphereGeometry(0.07, 7, 5), mat('#DDE6F0'), 0.01, -0.025, 0, bal); panza.scale.set(1.7, 0.5, 0.7);
  const cola = grupo(-0.15, 0.02, 0, bal); caja(0.05, 0.015, 0.14, mat('#2F4E7A'), -0.02, 0, 0, cola);
  const chorro = particulas(bal, { n: 5, color: '#BDE7FF', tam: 0.018, area: [0.01, 0.01], alto: 0.16, vel: 0.25, deriva: 0.03, sem: 31 }); chorro.g.position.set(0.06, 0.06, 0); V.add(chorro.f);
  V.add((t) => { cola.rotation.z = Math.sin(t * 2) * 0.35; bal.position.y = 1.8 + Math.sin(t * 1.3) * 0.015; });
  // cajón de vinilos de salsa
  const vin = grupo(3.35, 0, 1.25, root); vin.rotation.y = -0.5;
  caja(0.5, 0.32, 0.36, mat('#B5763F'), 0, 0.16, 0, vin);
  const cajV = lienzo(24, 12, (ctx, p) => { p(0, 0, '#B5763F', 24, 12); txt(ctx, 'SALSA', 12, 2, 8, C.tinta, 'center'); });
  plano(0.42, 0.2, matTex(cajV), 0, 0.17, 0.182, vin).castShadow = false;
  const portadas = ['#E8336A', '#F6C84A', '#2F5FC4', '#16805A', '#F26522', '#5B2A86'];
  portadas.forEach((c, i) => { const d = caja(0.4, 0.4, 0.012, mat(c), 0, 0.32, -0.12 + i * 0.05, vin); d.rotation.x = -0.18 + i * 0.03; malla(new THREE.CircleGeometry(0.09, 10), mat('#1A1414'), 0, 0.04, 0.007, d); });

  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight('#FFE6C8', '#3A2A5A', 1.2); root.add(hemi);
  const sol = new THREE.DirectionalLight('#FFB36B', 2.6); sol.position.set(-12, 7, 2); sol.target.position.set(-1, 0, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sol.shadow.bias = -0.0008;
  root.add(sol); root.add(sol.target);
  const relleno = new THREE.DirectionalLight('#C9B8FF', 0.7); relleno.position.set(6, 6, 8); root.add(relleno);

  // ---------- horas del día (click en la ventana) ----------
  const HORAS = [
    { n: 'Atardecer', cielo: ['#2B1E5A', '#7A3A8C', '#FF6FA8', '#FF9A4A', '#FFD27A'], astro: '#FFE29A', ay: 3.2, sol: ['#FFB070', 2.6], hemi: ['#FFE0C0', '#3A2A5A', 1.25], win: 0.4, css: 'linear-gradient(#FF9A6A,#FF6FA8 60%,#7A3A8C)', lamp: 1 },
    { n: 'Noche', cielo: ['#07071A', '#121238', '#1E1E52', '#2E2E6A', '#3A3070'], astro: '#F4F1EA', ay: 9, sol: ['#8FA8FF', 1.3], hemi: ['#8C8CC8', '#1A1430', 0.7], win: 1.0, css: 'linear-gradient(#1A1640,#2E2E6A 60%,#5B2A86)', lamp: 1 },
    { n: 'Día', cielo: ['#4FA6F0', '#6FBAF5', '#94CDF7', '#BFE2FA', '#E6F4FF'], astro: '#FFF7C2', ay: 12, sol: ['#FFF3DA', 2.8], hemi: ['#FFFFFF', '#6A5A7A', 1.3], win: 0.0, css: 'linear-gradient(#8FD0FF,#CFEAFF 60%,#FFF1D6)', lamp: 0 },
  ];
  const ponerHora = (i) => {
    const h = HORAS[i % 3]; estado.hora = i % 3;
    const ctx = cieloCv.getContext('2d'); h.cielo.forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(0, k * 13, 8, 14); });
    if (i % 3 === 1) for (let k = 0; k < 18; k++) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(Math.floor(hash(k) * 8), Math.floor(hash(k, 3) * 36), 1, 1); }
    cieloT.needsUpdate = true;
    astro.material.color.set(h.astro); astro.position.y = h.ay;
    sol.color.set(h.sol[0]); sol.intensity = h.sol[1]; sol.position.y = i % 3 === 2 ? 10 : 7;
    hemi.color.set(h.hemi[0]); hemi.groundColor.set(h.hemi[1]); hemi.intensity = h.hemi[2];
    edificios.forEach((m) => { m.emissiveIntensity = h.win; });
    for (const n of nubes) n.visible = i % 3 !== 1;
    out.cielo = h.css; out.horaNombre = h.n;
    if (out.onCielo) out.onCielo(h.css);
  };
  const zonaV = caja(0.3, 1.5, 2.0, new THREE.MeshBasicMaterial({ visible: false }), -4.0, 1.75, 0.4, root); zonaV.userData.sinContorno = true; zonaV.castShadow = false;
  zonaV.userData.clic = { nombre: 'Ventana: cambia la hora (atardecer, noche, día)', fn: () => ponerHora(estado.hora + 1) };
  clic.push(zonaV);

  ponerContorno(root, 0.012);
  const out = {
    id: 'cuarto', nombre: 'Cuarto de Magnus', sub: 'Donde nace cada idea (y cada bug)',
    root, update: V.update, clic, cielo: '', estado,
    planos: [
      { n: 'Plano general', pos: [6.2, 4.6, 7.2], mira: [-0.4, 1.0, -0.8] },
      { n: 'Escritorio', pos: [1.6, 1.75, -0.2], mira: [0.0, 1.15, -2.7] },
      { n: 'Inserto: monitor', pos: [0.1, 1.34, -1.55], mira: [0.1, 1.33, -2.7] },
      { n: 'Ventana y ciudad', pos: [-0.5, 1.8, 1.3], mira: [-4.2, 2.0, 0.2] },
      { n: 'La Mafia', pos: [0.6, 2.2, 0.9], mira: [0.1, 2.4, -3.0] },
      { n: 'Muro de carteles', pos: [-0.9, 1.9, 0.6], mira: [-4.0, 1.9, -1.0] },
      { n: 'Repisa', pos: [-1.2, 1.6, -0.5], mira: [-3.0, 1.2, -2.8] },
      { n: 'Rincón gamer', pos: [1.1, 1.25, 2.9], mira: [3.1, 0.7, 0.0] },
      { n: 'Cenital', pos: [0.2, 11, 1.2], mira: [0.2, 0, 0] },
    ],
    recorrido: [0, 4, 1, 2, 5, 3, 6, 7, 0],
    personajes: [
      { id: 'magnus', pos: [-2.6, 0, 2.2], ry: 0.7, pose: 'saludar', expr: 'feliz' },
      { id: 'alejandro', pos: [0.9, 1.0, 0.5], ry: -0.2, pose: 'celebrar', expr: 'feliz', escala: 0.6 },
    ],
    vivos: ['Pantallas con código, terminal y web que se escriben solas', 'Chat del equipo con Null escribiendo', 'Vapor del café, RGB y ventiladores del PC', 'Guirnalda, reloj, lianas, cortinas y figurita', 'Ciudad con dirigible, antenas y nubes', 'TV retro con un minijuego', 'Neón ALEA IACTA EST, el dado que rueda solo, la bandera y la ballena', 'Por la ventana: los cerros de Cali con Cristo Rey y las Tres Cruces'],
  };
  ponerHora(0);
  return out;
}
