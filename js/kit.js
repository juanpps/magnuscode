// Kit común de escenarios MagnusCode: materiales flat, texturas pixel (nearest), pantallas vivas,
// textos pixel y contorno de tinta. Todo determinista: el azar usa semillas.
import * as THREE from 'three';
import { ponerContorno } from './personajes.js';
export { ponerContorno };

export const C = {
  morado: '#5B2A86', oro: '#F2C230', rojo: '#B3202A', crema: '#FFF1D6',
  rosa: '#FF6FA8', naranja: '#FF7A1A', azul: '#2F5FC4', tinta: '#101018',
};
export const PX = '"Silkscreen", monospace';

// PRNG con semilla (mulberry32)
export function semilla(s = 1) {
  return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = (x, y = 0) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
export const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export const mat = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
export const luz = (color) => new THREE.MeshBasicMaterial({ color });
export const emi = (color, fuerza = 1) => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(fuerza), flatShading: true });

export function tex(canvas, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}
// lienzo(w,h,(ctx,p)=>...) con p(x,y,color,ancho,alto) para pintar píxeles
export function lienzo(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const p = (x, y, col, ww = 1, hh = 1) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), ww, hh); };
  fn(ctx, p); return c;
}
export const matTex = (canvas, extra = {}, rx = 1, ry = 1) => new THREE.MeshLambertMaterial({ map: tex(canvas, rx, ry), flatShading: true, ...extra });

// Texto pixel en un canvas
export function txt(ctx, s, x, y, px = 8, color = C.tinta, align = 'left', peso = 400) {
  ctx.font = `${peso} ${px}px ${PX}`; ctx.fillStyle = color; ctx.textBaseline = 'top'; ctx.textAlign = align; ctx.fillText(s, x, y);
}
export function txtGrueso(ctx, s, x, y, px, color, align = 'left') {
  ctx.font = `400 ${px}px "Archivo Black", sans-serif`; ctx.fillStyle = color; ctx.textBaseline = 'top'; ctx.textAlign = align; ctx.fillText(s, x, y);
}

// Ruido de píxeles sobre un color base: paleta = [color, probabilidad]...
export function ruidoTex(w, h, base, paleta = [], sem = 1) {
  const r = semilla(sem);
  return lienzo(w, h, (ctx, p) => {
    p(0, 0, base, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = r(); let acc = 0; for (const [col, pr] of paleta) { acc += pr; if (v < acc) { p(x, y, col); break; } } }
  });
}

// Constructores con sombra
export function malla(geo, m, x = 0, y = 0, z = 0, padre = null) {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
  if (padre) padre.add(o); return o;
}
export const caja = (w, h, d, m, x, y, z, padre) => malla(new THREE.BoxGeometry(w, h, d), m, x, y, z, padre);
export const cil = (rt, rb, h, seg, m, x, y, z, padre) => malla(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, padre);
export function grupo(x = 0, y = 0, z = 0, padre = null) { const g = new THREE.Group(); g.position.set(x, y, z); if (padre) padre.add(g); return g; }
export function plano(w, h, m, x = 0, y = 0, z = 0, padre = null, seg = 1) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h, seg, seg), m); o.position.set(x, y, z); o.receiveShadow = true; o.userData.sinContorno = true;
  if (padre) padre.add(o); return o;
}

// Pantalla viva: canvas redibujado a fps fijos según el tiempo (buscable por fotograma)
export function pantalla(w, h, resW, resH, dibujar, { fps = 12, padre = null } = {}) {
  const c = document.createElement('canvas'); c.width = resW; c.height = resH;
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const t0 = tex(c);
  const m = new THREE.MeshBasicMaterial({ map: t0, toneMapped: false });
  const o = plano(w, h, m, 0, 0, 0, padre); o.castShadow = false; o.receiveShadow = false;
  let ult = -1; const estado = { modo: 0 };
  o.userData.update = (t) => {
    const f = Math.floor(t * fps); if (f === ult) return; ult = f;
    dibujar(ctx, f / fps, resW, resH, estado); t0.needsUpdate = true;
  };
  o.userData.estado = estado; o.userData.forzar = () => { ult = -1; };
  return o;
}

// Cartel de texto (plano) que puede mirar a cámara
export function cartel(texto, { px = 16, color = C.tinta, fondo = C.crema, borde = C.tinta, alto = 0.25, pad = 4, peso = 400, grueso = false } = {}) {
  const tmp = document.createElement('canvas').getContext('2d');
  tmp.font = grueso ? `400 ${px}px "Archivo Black"` : `${peso} ${px}px ${PX}`;
  const tw = Math.ceil(tmp.measureText(texto).width);
  const W = tw + pad * 2 + 4, H = px + pad * 2 + 4;
  const cv = lienzo(W, H, (ctx, p) => {
    if (fondo) { p(0, 0, borde, W, H); p(2, 2, fondo, W - 4, H - 4); }
    if (grueso) txtGrueso(ctx, texto, W / 2, pad + 2, px, color, 'center'); else txt(ctx, texto, W / 2, pad + 2, px, color, 'center', peso);
  });
  const m = new THREE.MeshBasicMaterial({ map: tex(cv), transparent: !fondo, toneMapped: false });
  const o = plano(alto * W / H, alto, m); o.castShadow = false; o.receiveShadow = false;
  return o;
}

// Bisel estilo ventana 90s sobre un canvas
export function bisel(p, x, y, w, h, base = '#C9C6BE', luzC = '#FFFFFF', sombra = '#6E6A62', hundido = false) {
  p(x, y, base, w, h);
  const a = hundido ? sombra : luzC, b = hundido ? luzC : sombra;
  p(x, y, a, w, 1); p(x, y, a, 1, h); p(x, y + h - 1, b, w, 1); p(x + w - 1, y, b, 1, h);
}

// Pivotes animables: lista de funciones (t)=>void
export function vivo() { const L = []; return { add: (f) => L.push(f), update: (t) => { for (const f of L) f(t); } }; }

// Ondea un plano subdividido (banderas, cortinas, estandartes)
export function ondear(o, { amp = 0.05, frec = 2, k = 3, eje = 'z', fijo = 'arriba' } = {}) {
  const pos = o.geometry.attributes.position; const base = pos.array.slice();
  const p = o.geometry.parameters; const H = p.height, W = p.width;
  return (t) => {
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      const d = fijo === 'arriba' ? (H / 2 - y) / H : fijo === 'izq' ? (x + W / 2) / W : 1;
      const v = Math.sin(t * frec + (fijo === 'izq' ? x : y) * k + x * 1.3) * amp * d;
      if (eje === 'z') pos.array[i * 3 + 2] = base[i * 3 + 2] + v;
    }
    pos.needsUpdate = true; o.geometry.computeVertexNormals();
  };
}

// Flama low-poly: lenguas irregulares (octaedros estirados) que titilan + luz opcional
export function flama(padre, x, y, z, { esc = 1, cols = ['#B3202A', '#FF7A1A', '#F2C230', '#FFF1D6'], luzColor = '#FF9A3A', intensidad = 2.5, dist = 4, sem = 1 } = {}) {
  const g = grupo(x, y, z, padre); const r = semilla(Math.abs(Math.round(sem * 1000)) + 1);
  const geo = new THREE.OctahedronGeometry(1, 0); const lenguas = [];
  cols.forEach((col, i) => {
    const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
    const n = [4, 4, 3, 1][i] ?? 2; const rad = [0.13, 0.1, 0.06, 0][i] ?? 0.05;
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + i; const o = new THREE.Mesh(geo, m); o.userData.sinContorno = true;
      const base = { x: Math.cos(a) * rad * esc, z: Math.sin(a) * rad * esc, h: (0.32 - i * 0.06 + r() * 0.12) * esc, w: (0.1 - i * 0.02) * esc, f: r() * 9 };
      g.add(o); lenguas.push({ o, base, i });
    }
  });
  let L = null;
  if (luzColor) { L = new THREE.PointLight(luzColor, intensidad, dist, 1.6); L.position.y = 0.4 * esc; g.add(L); }
  const f = (t) => {
    for (const { o, base, i } of lenguas) {
      const n = Math.sin(t * (11 + i * 2) + base.f) * 0.5 + Math.sin(t * 27 + base.f * 2) * 0.5;
      const h = base.h * (1 + n * 0.28);
      o.scale.set(base.w * (1 - n * 0.1), h, base.w * (1 - n * 0.1));
      o.position.set(base.x + Math.sin(t * 7 + base.f) * 0.015 * esc, h * 0.85 + i * 0.03 * esc, base.z + Math.cos(t * 6 + base.f) * 0.015 * esc);
      o.rotation.set(Math.sin(t * 5 + base.f) * 0.15, t * 2 + base.f, Math.cos(t * 4 + base.f) * 0.15);
    }
    if (L) L.intensity = intensidad * (0.85 + Math.sin(t * 13 + sem) * 0.1 + Math.sin(t * 29 + sem) * 0.05);
  };
  return { g, f, luz: L };
}

// Partículas cúbicas que suben en bucle (vapor, datos, polvo). Deterministas.
export function particulas(padre, { n = 12, color = '#FFFFFF', tam = 0.04, area = [0.1, 0.1], alto = 0.6, vel = 0.25, deriva = 0.05, sem = 3, basic = true, giro = true } = {}) {
  const r = semilla(sem); const g = grupo(0, 0, 0, padre);
  const geo = new THREE.BoxGeometry(tam, tam, tam);
  const m = basic ? new THREE.MeshBasicMaterial({ color, toneMapped: false }) : mat(color);
  const L = [];
  for (let i = 0; i < n; i++) { const o = new THREE.Mesh(geo, m); o.userData.sinContorno = true; g.add(o); L.push({ o, x: (r() - 0.5) * area[0], z: (r() - 0.5) * area[1], f: r(), s: 0.6 + r() * 0.8 }); }
  const f = (t) => {
    for (const q of L) {
      const ph = (t * vel / alto * q.s + q.f) % 1;
      q.o.position.set(q.x + Math.sin(t * 2 + q.f * 9) * deriva * ph, ph * alto, q.z + Math.cos(t * 1.7 + q.f * 7) * deriva * ph);
      const k = Math.sin(ph * Math.PI); q.o.scale.setScalar(Math.max(0.001, k));
      if (giro) q.o.rotation.set(t + q.f * 6, t * 1.3, 0);
    }
  };
  return { g, f };
}

// Libro / caja simple con lomo pixel
export function lomoTex(col, sem) {
  const r = semilla(sem);
  return lienzo(8, 16, (ctx, p) => { p(0, 0, col, 8, 16); p(0, 2, '#00000040', 8, 1); p(0, 13, '#00000040', 8, 1); if (r() > 0.4) p(2, 5, '#FFF1D6', 4, 1); if (r() > 0.5) p(2, 7, '#F2C230', 4, 2); p(0, 0, '#FFFFFF30', 1, 16); });
}
