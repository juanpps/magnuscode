// Decoración con personalidad: carteles tipográficos de imprenta, póster "La Mafia",
// retratos de genios, neón, dado. Todo dibujado por código (homenajes propios, sin logos de terceros).
import * as THREE from 'three';
import { C, semilla, hash, lienzo, tex, txt } from './kit.js';

const PAPEL = '#F3E9D2';

// ---------- carteles al estilo imprenta de tipos móviles ----------
// Dibuja una palabra ajustada a un ancho (estirando en horizontal), con textura de tipo de madera.
function palabra(ctx, s, x, y, ancho, alto, color, fuente = 'archivo') {
  const f = fuente === 'serif' ? `900 100px Georgia, "Times New Roman", serif` : `400 100px "Archivo Black", sans-serif`;
  const tmp = document.createElement('canvas'); tmp.width = Math.ceil(ancho); tmp.height = Math.ceil(alto);
  const t = tmp.getContext('2d'); t.font = f; t.textBaseline = 'alphabetic';
  const m = t.measureText(s); const asc = m.actualBoundingBoxAscent, des = m.actualBoundingBoxDescent;
  const sx = ancho / Math.max(1, m.width), sy = alto / Math.max(1, asc + des);
  t.save(); t.scale(sx, sy); t.fillStyle = color; t.fillText(s, 0, asc); t.restore();
  // desgaste del tipo: motas y vetas
  t.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < ancho * alto * 0.05; i++) { const px = hash(i, s.length + x) * ancho, py = hash(i + 7, y) * alto; t.fillRect(px, py, 1 + (hash(i, 3) > 0.8), 1); }
  for (let k = 0; k < alto; k += 3 + Math.floor(hash(k, x) * 4)) { t.globalAlpha = 0.25; t.fillRect(0, k, ancho, 1); }
  t.globalAlpha = 1; t.globalCompositeOperation = 'source-over';
  ctx.drawImage(tmp, x, y);
}
const FONDOS = {
  ondas: (ctx, W, H, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; for (let r = 4; r < W * 1.2; r += 6) { ctx.beginPath(); ctx.arc(W * 0.3, H * 0.45, r, 0, Math.PI * 2); ctx.stroke(); } },
  corazones: (ctx, W, H, col) => { ctx.fillStyle = col; for (let y = 4; y < H; y += 16) for (let x = (y / 16 % 2) * 8; x < W; x += 16) { ctx.fillRect(x, y + 2, 4, 4); ctx.fillRect(x + 4, y + 2, 4, 4); ctx.fillRect(x + 1, y, 2, 2); ctx.fillRect(x + 5, y, 2, 2); ctx.fillRect(x + 2, y + 6, 4, 2); ctx.fillRect(x + 3, y + 8, 2, 1); } },
  estrellas: (ctx, W, H, col) => { ctx.fillStyle = col; for (let i = 0; i < 26; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H, s = 2 + hash(i, 3) * 3; ctx.fillRect(x - s, y, s * 2 + 1, 1); ctx.fillRect(x, y - s, 1, s * 2 + 1); ctx.fillRect(x - 1, y - 1, 3, 3); } },
  mar: (ctx, W, H, col) => { ctx.fillStyle = col; for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x++) { const yy = y + Math.round(Math.sin(x * 0.25 + y) * 2); ctx.fillRect(x, yy, 1, 2); } },
  sol: (ctx, W, H, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3; const cx = W / 2, cy = H * 0.4; for (let a = 0; a < 24; a++) { const ang = a / 24 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 14); ctx.lineTo(cx + Math.cos(ang) * W, cy + Math.sin(ang) * W); ctx.stroke(); } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 7); ctx.fill(); },
};
// spec: { fondo, tintaFondo, lineas: [[texto, alto, color, fuente?]], pie }
export function cartelImprenta(spec, W = 120, H = 160) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  ctx.fillStyle = PAPEL; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { ctx.fillStyle = hash(i, 9) > 0.5 ? '#E6D9BC' : '#FBF4E4'; ctx.fillRect(hash(i) * W, hash(i, 4) * H, 1, 1); }
  ctx.globalCompositeOperation = 'multiply';
  if (spec.fondo) { ctx.globalAlpha = 0.85; FONDOS[spec.fondo](ctx, W, H, spec.tintaFondo); ctx.globalAlpha = 1; }
  const total = spec.lineas.reduce((a, l) => a + l[1] + 3, 0); let y = Math.max(6, (H - 14 - total) / 2);
  for (const [s, alto, col, f, margen = 8] of spec.lineas) { palabra(ctx, s, margen + (hash(y, 1) - 0.5) * 2, y, W - margen * 2, alto, col, f); y += alto + 3; }
  ctx.globalCompositeOperation = 'source-over';
  if (spec.pie) { ctx.font = `400 8px "Silkscreen"`; ctx.fillStyle = '#7A3A3A'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(spec.pie, W / 2, H - 11); }
  return c;
}
export const CARTELES = {
  alea: { fondo: 'ondas', tintaFondo: '#F6C84A', lineas: [['ALEA', 46, '#D8335B'], ['IACTA', 40, '#2F5FC4'], ['EST', 46, '#D8335B'], ['la suerte está echada', 10, '#2F5FC4', 'serif', 14]], pie: 'JULIO CÉSAR · 49 a.C.' },
  bien: { fondo: 'sol', tintaFondo: '#7FD1AE', lineas: [['Que entre', 18, '#E8336A', 'serif'], ['EL CÓDIGO', 30, '#E8336A'], ['y el bug', 18, '#E8336A', 'serif'], ['SE VAYA', 40, '#E8336A']], pie: 'MAGNUSCODE · CALI' },
  commit: { fondo: 'corazones', tintaFondo: '#F6D64A', lineas: [['HAGA', 34, '#F0407A'], ['MOS', 22, '#F0407A', 'serif', 30], ['LO QUE', 16, '#1F6FB0'], ['DIGA EL', 30, '#F0407A'], ['COMMIT', 26, '#1F6FB0']], pie: 'IMPRESO EN EL CUARTO' },
  pacifico: { fondo: 'mar', tintaFondo: '#7EC6E8', lineas: [['DEL', 22, '#1C4E9E'], ['PACÍFICO', 32, '#1C4E9E'], ["pa'l", 16, '#E05A2A', 'serif', 34], ['MUNDO', 40, '#E05A2A']], pie: 'MARIMBA · VICHE · CÓDIGO' },
  cali: { fondo: 'estrellas', tintaFondo: '#E05A5A', lineas: [['CALI', 40, '#16805A'], ['ES CALI', 28, '#16805A'], ['lo demás', 16, '#C0302E', 'serif', 20], ['es LOMA', 32, '#C0302E']], pie: 'SUCURSAL DEL CIELO' },
};

// ---------- personas pixel (para el póster de La Mafia) ----------
function persona(ctx, x, y, o) {
  const e = o.escala || 1.5; const p = (dx, dy, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx * e), Math.round(y + dy * e), Math.ceil(w * e), Math.ceil(h * e)); };
  const { piel = '#C98E62', pelo = '#1A1414', chaqueta = '#1A1A1E', camisa = '#E8E2D6', lentes = null, sombrero = null, barba = false, calvo = false, sentado = false, brazos = 'cruzados', corona = false, fantasma = false } = o;
  if (fantasma) { // Magnito / Null en versión póster
    const cuerpo = o.color || '#F4F1EA';
    p(-6, -2, cuerpo, 12, 18); p(-5, -4, cuerpo, 10, 2); p(-7, 2, cuerpo, 14, 12);
    p(-3, 3, C.tinta, 2, 2); p(2, 3, C.tinta, 2, 2); if (o.ojos) { p(-3, 3, o.ojos, 2, 1); p(2, 3, o.ojos, 2, 1); }
    if (corona) { p(-5, -7, '#C99A2A', 10, 3); p(-5, -9, '#C99A2A', 2, 2); p(-1, -10, '#C99A2A', 2, 3); p(3, -9, '#C99A2A', 2, 2); }
    else { for (let i = 0; i < 6; i++) p(-6 + i * 2, -5 + Math.abs(i - 2.5) * 0.5, '#3E9A3A', 2, 1); }
    if (o.capa) p(-7, 8, o.capa, 14, 3);
    return;
  }
  // cabeza
  p(-4, 0, piel, 8, 9); p(-5, 2, piel, 1, 4); p(4, 2, piel, 1, 4);
  if (!calvo) { p(-4, -1, pelo, 8, 3); p(-5, 0, pelo, 1, 3); p(4, 0, pelo, 1, 3); } else p(-4, -1, piel, 8, 1);
  if (sombrero) { p(-6, -2, sombrero, 12, 1); p(-4, -5, sombrero, 8, 3); }
  p(-2, 4, C.tinta); p(1, 4, C.tinta);
  if (lentes) { p(-3, 3, lentes, 3, 2); p(1, 3, lentes, 3, 2); p(0, 3, lentes); }
  if (barba) p(-3, 7, pelo, 6, 2);
  p(-1, 7, '#7A3A2A', 2, 1);
  // cuerpo
  const by = 9; const alto = sentado ? 7 : 14;
  p(-6, by, chaqueta, 12, alto); p(-1, by, camisa, 2, alto - 2);
  if (brazos === 'cruzados') p(-5, by + 4, chaqueta === '#1A1A1E' ? '#2A2A30' : chaqueta, 10, 3);
  if (brazos === 'cartas') { p(-6, by + 3, chaqueta, 3, 4); p(3, by + 3, chaqueta, 3, 4); p(-2, by + 3, '#FFFFFF', 4, 3); p(-1, by + 4, C.rojo); }
  if (brazos === 'barbilla') { p(3, by - 2, piel, 2, 4); p(3, by + 1, chaqueta, 3, 5); }
  if (!sentado) { p(-5, by + alto, '#22222A', 4, 8); p(1, by + alto, '#22222A', 4, 8); }
}
// La Mafia de PayPal: la foto original pasada por filtro pixel (img/mafia.png), con Null y Magnito colados.
const cargarImg = (ruta) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = new URL(ruta, import.meta.url).href; });
const IMG_MAFIA = await cargarImg('../img/mafia.png');
export const MAFIA_W = 320, MAFIA_H = 205;
function fantasmaConBorde(ctx, x, y, o) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) persona(ctx, x + dx, y + dy, { ...o, color: '#120D0B', capa: o.capa ? '#120D0B' : null, ojos: null, corona: false });
  persona(ctx, x, y, o);
}
export function posterMafia() {
  const W = MAFIA_W, H = MAFIA_H;
  return lienzo(W, H, (ctx, p) => {
    p(0, 0, '#2A1410', W, H);
    if (IMG_MAFIA) ctx.drawImage(IMG_MAFIA, 0, 0, 320, 185);
    // Null, de pie al fondo entre los de atrás, con su corona
    fantasmaConBorde(ctx, 182, 24, { fantasma: true, color: '#3A1F5C', ojos: '#FF2A3A', corona: true, capa: '#5B2A86', escala: 2.35 });
    // Magnito, sentado sobre la mesa de la izquierda con su laurel y capa
    fantasmaConBorde(ctx, 20, 128, { fantasma: true, color: '#F4F1EA', capa: '#B3202A', escala: 2.0 });
    // barra de título
    p(0, 185, '#101018', W, 20); p(0, 185, C.oro, W, 1);
    ctx.font = '400 13px "Archivo Black"'; ctx.fillStyle = C.oro; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillText('LA MAFIA DE PAYPAL', 7, 188);
    txt(ctx, '(Y DOS COLADOS)', W - 6, 192, 8, '#E8DAC0', 'right');
  });
}

// ---------- retratos de genios (pixel, a mano por código) ----------
const RETRATOS = {
  tesla: { fondo: '#2F5FC4', piel: '#E8C8A8', pelo: '#1A1414', traje: '#1A1A22', bigote: true, raya: true, rayo: true },
  ada: { fondo: '#B04A7A', piel: '#F0D0B8', pelo: '#3A2216', traje: '#5B2A86', mono: true },
  turing: { fondo: '#2E8A5A', piel: '#E8C0A0', pelo: '#5A3A22', traje: '#5A4A3A' },
  galileo: { fondo: '#C07A2A', piel: '#E0B090', pelo: '#9A9A9A', traje: '#2A1A14', barba: true, gorro: '#1A1414' },
};
export function retrato(nombre) {
  const R = RETRATOS[nombre];
  return lienzo(24, 32, (ctx, p) => {
    p(0, 0, R.fondo, 24, 32);
    if (R.rayo) { p(18, 3, C.oro, 2, 4); p(16, 6, C.oro, 3, 2); p(17, 8, C.oro, 2, 4); }
    p(4, 22, R.traje, 16, 10); p(10, 22, '#F4F1EA', 4, 6); if (nombre === 'tesla') p(11, 24, '#7A1A1A', 2, 4);
    p(7, 7, R.piel, 10, 13); p(6, 10, R.piel, 1, 5); p(17, 10, R.piel, 1, 5); p(10, 19, R.piel, 4, 3);
    p(7, 5, R.pelo, 10, 3); p(6, 6, R.pelo, 1, 5); p(17, 6, R.pelo, 1, 5);
    if (R.raya) { p(11, 5, R.fondo, 1, 2); }
    if (R.mono) { p(5, 6, R.pelo, 2, 10); p(17, 6, R.pelo, 2, 10); p(9, 3, R.pelo, 6, 3); }
    if (R.gorro) { p(6, 3, R.gorro, 12, 4); }
    p(9, 12, C.tinta); p(14, 12, C.tinta); p(9, 11, R.pelo === '#9A9A9A' ? '#7A7A7A' : R.pelo, 2, 1); p(13, 11, R.pelo === '#9A9A9A' ? '#7A7A7A' : R.pelo, 2, 1);
    p(11, 14, '#C08060', 2, 2);
    if (R.bigote) p(9, 16, R.pelo, 6, 1);
    if (R.barba) { p(7, 16, R.pelo, 10, 6); p(8, 22, R.pelo, 8, 3); p(10, 17, '#8A4A3A', 4, 1); } else p(10, 17, '#9A5A4A', 4, 1);
  });
}

// ---------- neón ----------
export function neon(texto, color = '#FF4FA0') {
  const W = 256, H = 48;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  ctx.font = '400 30px "Archivo Black"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = color; ctx.shadowBlur = 10; ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.strokeText(texto, W / 2, H / 2 + 2);
  ctx.shadowBlur = 0; ctx.strokeStyle = '#FFE6F4'; ctx.lineWidth = 1.5; ctx.strokeText(texto, W / 2, H / 2 + 2);
  return c;
}

// ---------- dado (6 caras con puntos) ----------
export function carasDado(fondo = '#F4F1EA', punto = C.rojo, borde = '#C9C2B0') {
  const pos = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  return [1, 6, 2, 5, 3, 4].map((n) => new THREE.MeshLambertMaterial({ map: tex(lienzo(16, 16, (ctx, p) => { p(0, 0, borde, 16, 16); p(1, 1, fondo, 14, 14); for (const [i, j] of pos[n]) p(3 + i * 4, 3 + j * 4, punto, 2, 2); })), flatShading: true }));
}
// Rodar: cada `cada` segundos salta y gira, y cae en una cara (rotación múltiplo de 90°)
export function rodarDado(o, y0, { cada = 7, fase = 0, alto = 0.3 } = {}) {
  return (t) => {
    const n = Math.floor((t + fase) / cada), k = ((t + fase) % cada);
    const fin = [Math.floor(hash(n, 1) * 4) * Math.PI / 2, Math.floor(hash(n, 2) * 4) * Math.PI / 2, Math.floor(hash(n, 3) * 4) * Math.PI / 2];
    const ini = [Math.floor(hash(n - 1, 1) * 4) * Math.PI / 2, Math.floor(hash(n - 1, 2) * 4) * Math.PI / 2, Math.floor(hash(n - 1, 3) * 4) * Math.PI / 2];
    if (k < 0.9) { const e = k / 0.9; const gir = (1 - Math.cos(e * Math.PI)) / 2;
      o.rotation.set(ini[0] + (fin[0] + Math.PI * 4 - ini[0]) * gir, ini[1] + (fin[1] + Math.PI * 2 - ini[1]) * gir, ini[2] + (fin[2] - ini[2]) * gir);
      o.position.y = y0 + Math.abs(Math.sin(e * Math.PI * 2)) * alto * (1 - e * 0.6);
    } else { o.rotation.set(...fin); o.position.y = y0; }
  };
}
export const semillaDeco = semilla;

// ---------- logo real de MagnusCode: pirámide de 5 bloques blancos y doble chevrón naranja ----------
export const NARANJA_MC = '#F47A20';
// Dibuja el símbolo centrado en (cx, cy) con ancho total `ancho` (en px del canvas).
export function logoMC(ctx, cx, cy, ancho, { blanco = '#FFFFFF', naranja = NARANJA_MC } = {}) {
  const k = ancho / 188, x0 = cx - 94 * k, y0 = cy - 75 * k;
  const r = (x, y, w, h) => { ctx.fillRect(Math.round(x0 + x * k), Math.round(y0 + y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); };
  ctx.fillStyle = blanco;
  r(66, 0, 56, 43); r(31, 54, 56, 43); r(100, 54, 56, 43); r(0, 107, 56, 43); r(132, 107, 56, 43);
  ctx.fillStyle = naranja;
  const chev = (yTop, alto) => { ctx.beginPath(); ctx.moveTo(x0 + 94 * k, y0 + yTop * k); ctx.lineTo(x0 + 119 * k, y0 + (yTop + alto * 0.62) * k); ctx.lineTo(x0 + 119 * k, y0 + (yTop + alto) * k); ctx.lineTo(x0 + 94 * k, y0 + (yTop + alto * 0.42) * k); ctx.lineTo(x0 + 69 * k, y0 + (yTop + alto) * k); ctx.lineTo(x0 + 69 * k, y0 + (yTop + alto * 0.62) * k); ctx.closePath(); ctx.fill(); };
  if (ancho < 24) { r(78, 112, 32, 38); return; }
  chev(104, 26); chev(124, 26);
}
// Marca completa: símbolo + "MAGNUSCODE" (MAGNUS en negrita, CODE fino)
export function marcaMC(ctx, cx, cy, ancho, colorTexto = '#FFFFFF') {
  logoMC(ctx, cx, cy - ancho * 0.12, ancho * 0.48);
  const px = Math.round(ancho * 0.12);
  ctx.textBaseline = 'top';
  ctx.font = `400 ${px}px "Archivo Black"`; const w1 = ctx.measureText('MAGNUS').width;
  ctx.font = `500 ${px}px "Space Grotesk"`; const w2 = ctx.measureText('CODE').width;
  const x = cx - (w1 + w2) / 2, y = cy + ancho * 0.26;
  ctx.fillStyle = colorTexto; ctx.textAlign = 'left';
  ctx.font = `400 ${px}px "Archivo Black"`; ctx.fillText('MAGNUS', x, y);
  ctx.font = `500 ${px}px "Space Grotesk"`; ctx.fillText('CODE', x + w1, y);
}
// Logo 3D: 5 cubos blancos y el chevrón naranja extruido
export function logo3D(padre, x, y, z, tam = 0.1) {
  const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g);
  const bl = new THREE.MeshLambertMaterial({ color: '#F4F4F0', flatShading: true }), na = new THREE.MeshLambertMaterial({ color: NARANJA_MC, flatShading: true });
  const cubo = (bx, by) => { const m = new THREE.Mesh(new THREE.BoxGeometry(tam, tam * 0.77, tam * 0.77), bl); m.position.set(bx * tam, by * tam, 0); m.castShadow = true; g.add(m); };
  const sx = 1.25, sy = 0.97;
  cubo(0, 2 * sy); cubo(-0.62 * sx, sy); cubo(0.62 * sx, sy); cubo(-1.18 * sx, 0); cubo(1.18 * sx, 0);
  const s = new THREE.Shape(); s.moveTo(0, 0.24); s.lineTo(0.42, -0.1); s.lineTo(0.42, -0.26); s.lineTo(0, 0.08); s.lineTo(-0.42, -0.26); s.lineTo(-0.42, -0.1); s.closePath();
  for (const dy of [0.18, -0.16]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }), na); m.scale.set(tam, tam, tam); m.position.set(0, dy * tam, -0.3 * tam); g.add(m); }
  return g;
}
