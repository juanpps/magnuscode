// Caras pixel para los personajes de MagnusCode.
// Todo se pinta en una rejilla (W x H) que se envuelve sobre la esfera de la cabeza.
// La columna W/4 es el centro de la cara (u = 0.25 apunta a +Z en SphereGeometry).

export const EXPRESIONES = [
  'neutro', 'feliz', 'sorpresa', 'duda', 'enojo',
  'panico', 'juicio', 'llanto', 'orgullo', 'susurro',
];
export const BOCAS = ['cerrada', 'media', 'abierta', 'o'];

// Bocas: k contorno, m interior, w dientes, t lengua
const MAPAS_BOCA = {
  cerrada: ['kkkkk'],
  suave: ['k...k', '.kkk.'],
  suaveM: ['k....k', '.kkkk.'],
  media: ['.kkkk.', 'kmmmmk', '.kkkk.'],
  abierta: ['.kkkkk.', 'kwwwwwk', 'kmmmmmk', 'kmtttmk', '.kkkkk.'],
  o: ['.kkk.', 'kmmmk', 'kmmmk', 'kmmmk', '.kkk.'],
  sonrisa: ['kkkkkkk', 'kwwwwwk', '.kmmmk.', '..kkk..'],
  lado: ['.....kk', '..kkk..', 'kk.....'],
  dientes: ['.kkkkkkk.', 'kwkwkwkwk', '.kkkkkkk.'],
  grito: ['..kkk..', '.kmmmk.', 'kmmmmmk', 'kmmmmmk', 'kmtttmk', '.kkkkk.'],
  linea: ['kkkkkkk'],
  llanto: ['..kkkkk..', '.kmmmmmk.', 'kmmmmmmmk', 'kkkkkkkkk'],
  smirk: ['.......k', 'k.....k.', '.kkkkk..'],
  mala: ['k.......k', 'kkwkkkwkk', '.kmmmmmk.', '..kkkkk..'],
  malaAbierta: ['kkkkkkkkk', 'kw.w.w.wk', 'kmmmmmmmk', 'kmmtttmmk', '.kkkkkkk.'],
};

// Definición de cada expresión, independiente del personaje.
// ojo: forma ('abierto','feliz','triste','cerrado','medio','ancho','enojado')
// px/py: desplazamiento de la pupila; ceja: [alturaExt, alturaInt] (negativo = sube)
const DEF = {
  neutro:   { L: { f: 'abierto' }, R: { f: 'abierto' }, ceja: [0, 0], boca: 'suave' },
  feliz:    { L: { f: 'feliz' }, R: { f: 'feliz' }, ceja: [-2, -2], boca: 'sonrisa', rubor: true },
  sorpresa: { L: { f: 'ancho' }, R: { f: 'ancho' }, ceja: [-3, -3], boca: 'o' },
  duda:     { L: { f: 'medio' }, R: { f: 'abierto', py: -1 }, cejaL: [1, 1], cejaR: [-3, -2], boca: 'lado' },
  enojo:    { L: { f: 'enojado' }, R: { f: 'enojado' }, ceja: [-1, 2], boca: 'dientes', vena: true },
  panico:   { L: { f: 'ancho', mini: true }, R: { f: 'ancho', mini: true }, ceja: [1, -3], boca: 'grito', sudor: true },
  juicio:   { L: { f: 'medio' }, R: { f: 'medio' }, cejaL: [0, 0], cejaR: [-2, -1], boca: 'linea' },
  llanto:   { L: { f: 'triste' }, R: { f: 'triste' }, ceja: [1, -3], boca: 'llanto', lagrimas: true },
  orgullo:  { L: { f: 'feliz' }, R: { f: 'feliz' }, ceja: [-2, -1], boca: 'smirk', rubor: true },
  susurro:  { L: { f: 'medio', px: 2 }, R: { f: 'medio', px: 2 }, cejaL: [0, 0], cejaR: [-2, -2], boca: 'smirk' },
  parpadeo: { L: { f: 'cerrado' }, R: { f: 'cerrado' }, ceja: [0, 0], boca: 'suave' },
};

export function pintarCara(perfil, expresion = 'neutro', boca = null, parpadeo = false) {
  const { W, H, S } = perfil;
  const cv = document.createElement('canvas');
  cv.width = W * S; cv.height = H * S;
  const ctx = cv.getContext('2d');
  const glow = document.createElement('canvas');
  glow.width = W * S; glow.height = H * S;
  const gtx = glow.getContext('2d');
  gtx.fillStyle = '#000'; gtx.fillRect(0, 0, glow.width, glow.height);

  const p = (x, y, c, brilla = false) => {
    x = Math.round(x); y = Math.round(y);
    x = ((x % W) + W) % W;
    if (y < 0 || y >= H) return;
    ctx.fillStyle = c; ctx.fillRect(x * S, y * S, S, S);
    if (brilla) { gtx.fillStyle = c; gtx.fillRect(x * S, y * S, S, S); }
  };
  perfil.base(ctx, p);

  const d = { ...DEF[expresion] };
  if (perfil.ajustes && perfil.ajustes[expresion]) Object.assign(d, perfil.ajustes[expresion]);
  const bocaKey = boca || d.boca;
  if (parpadeo) { d.L = { f: 'cerrado' }; d.R = { f: 'cerrado' }; }

  const cx = W / 4, ey = perfil.ojoY, dx = perfil.ojoDX;
  dibujarOjo(perfil, p, cx - dx, ey, d.L, false);
  dibujarOjo(perfil, p, cx + dx, ey, d.R, true);

  // Cejas
  if (perfil.ceja) {
    const cL = d.cejaL || d.ceja || [0, 0];
    const cR = d.cejaR || d.ceja || [0, 0];
    dibujarCeja(perfil, p, cx - dx, ey, cL, false);
    dibujarCeja(perfil, p, cx + dx, ey, cR, true);
  }

  // Extras
  if (d.rubor && perfil.rubor) {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
      p(cx + s * (dx + 1) + i - 1, ey + perfil.ojoH / 2 + 2 + j, perfil.rubor);
    if (perfil.ruborTramado) for (const s of [-1, 1]) for (let i = -1; i < 4; i += 2) { p(cx + s * (dx + 1) + i - 1, ey + perfil.ojoH / 2 + 1, perfil.ruborTramado); p(cx + s * (dx + 1) + i, ey + perfil.ojoH / 2 + 4, perfil.ruborTramado); }
  }
  if (perfil.rasgos) perfil.rasgos(p, cx, ey, expresion);

  // Boca
  const mapa = MAPAS_BOCA[(perfil.bocas && perfil.bocas[bocaKey]) || bocaKey] || MAPAS_BOCA.cerrada;
  const col = perfil.colBoca;
  const mw = mapa[0].length;
  const mx = Math.round(cx - mw / 2), my = perfil.bocaY;
  mapa.forEach((fila, j) => [...fila].forEach((ch, i) => {
    if (ch !== '.') p(mx + i, my + j, col[ch]);
  }));

  if (d.lagrimas) {
    for (const s of [-1, 1]) {
      const x = cx + s * dx + s * 1;
      for (let j = 0; j < 9; j++) p(x + (j > 5 ? s : 0), ey + Math.ceil(perfil.ojoH / 2) + j, j % 3 === 0 ? '#BFE6FF' : '#4FA8F0');
    }
  }
  if (d.sudor) {
    const x = cx + dx + perfil.ojoW / 2 + 3, y = ey - perfil.ojoH - 2;
    [[0, 0], [0, 1], [-1, 2], [0, 2], [1, 2], [-1, 3], [0, 3], [1, 3], [0, 4]].forEach(([a, b]) => p(x + a, y + b, '#6CC4FF'));
    p(x, y + 2, '#E6F6FF');
  }
  if (d.vena) {
    const x = cx + dx + 2, y = ey - perfil.ojoH - 3;
    [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]].forEach(([a, b]) => p(x + a, y + b, '#E0263A'));
  }
  return { cara: cv, brillo: glow, tieneBrillo: !!perfil.ojoBrilla };
}

function dibujarOjo(perfil, p, cx, cy, o, espejo) {
  const w = perfil.ojoW, h = perfil.ojoH;
  const sgn = espejo ? -1 : 1;
  const f = o.f;
  const C = perfil.colOjo; // {esclera, iris, brillo, contorno, parpado}
  const br = perfil.ojoBrilla;

  if (f === 'feliz' || f === 'triste' || f === 'cerrado') {
    // arco de 1 px
    const r = w / 2;
    for (let i = 0; i <= w; i++) {
      const t = (i - r) / r;
      const yy = Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * (h * 0.28));
      const y = f === 'feliz' ? cy - yy + 1 : f === 'triste' ? cy + yy - 1 : cy;
      p(cx - r + i, y, C.contorno, br);
      if (perfil.ojoGrueso) p(cx - r + i, y + (f === 'feliz' ? 1 : -1), C.contorno, br);
    }
    return;
  }
  let ew = w, eh = h;
  if (f === 'ancho') { ew = w + 2; eh = h + 2; }
  const rx = ew / 2, ry = eh / 2;
  const dentro = (x, y) => ((x + 0.5 - rx) / rx) ** 2 + ((y + 0.5 - ry) / ry) ** 2 <= 1.0;
  const x0 = Math.round(cx - rx), y0 = Math.round(cy - ry);
  const conEsclera = !!C.esclera && !(perfil.sinEscleraNormal && !o.mini);
  // pupila
  const pw = o.mini ? Math.max(1, Math.floor(perfil.pupilaW / 2)) : perfil.pupilaW;
  const ph = o.mini ? Math.max(1, Math.floor(perfil.pupilaH / 2)) : perfil.pupilaH;
  const pcx = rx + (o.px || 0) * (espejo ? 1 : 1) + (perfil.pupilaDX || 0) * sgn;
  const pcy = ry + (o.py || 0) + (perfil.pupilaDY || 0);
  for (let y = 0; y < eh; y++) for (let x = 0; x < ew; x++) {
    if (!dentro(x, y)) continue;
    // máscaras de párpado
    const fy = y / eh, fx = espejo ? 1 - x / ew : x / ew; // fx: 1 = lado interior (nariz)
    if (f === 'medio' && fy < 0.42) { p(x0 + x, y0 + y, C.parpado || C.contorno, false); continue; }
    if (f === 'enojado' && fy < 0.15 + fx * 0.55) continue;
    let col;
    const enPupila = Math.abs(x + 0.5 - pcx) <= pw / 2 && Math.abs(y + 0.5 - pcy) <= ph / 2;
    if (conEsclera) col = enPupila ? C.iris : C.esclera;
    else col = C.iris;
    const borde = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
    if (borde && C.contorno && conEsclera) col = C.contorno;
    p(x0 + x, y0 + y, col, br);
  }
  // línea de párpado en 'medio'
  if (f === 'medio') for (let x = 0; x < ew; x++) {
    const y = Math.round(eh * 0.42);
    if (dentro(x, y)) p(x0 + x, y0 + y, C.contorno, br);
  }
  if (f === 'enojado') for (let x = 0; x < ew; x++) {
    const fx = espejo ? 1 - x / ew : x / ew;
    const y = Math.floor((0.15 + fx * 0.55) * eh);
    if (dentro(x, y)) p(x0 + x, y0 + y, C.contorno, br);
  }
  // brillos
  if (C.brillo && f !== 'medio') {
    const bx = x0 + Math.round(pcx - pw / 2 + (espejo ? 0 : 0));
    const by = y0 + Math.round(pcy - ph / 2);
    if (o.mini) return;
    p(bx, by, C.brillo, br);
    if (perfil.brilloGrande) { p(bx + 1, by, C.brillo, br); p(bx, by + 1, C.brillo, br); p(bx + 1, by + 1, C.brillo, br);
      p(x0 + Math.round(pcx + pw / 2) - 1, y0 + Math.round(pcy + ph / 2) - 2, C.brillo, br); }
  }
}

function dibujarCeja(perfil, p, cx, ey, [ext, inte], espejo) {
  const w = perfil.ojoW + 2;
  const y0 = ey - Math.ceil(perfil.ojoH / 2) - 2 - (perfil.cejaSep || 0);
  for (let i = 0; i < w; i++) {
    const t = i / (w - 1); // 0 exterior → 1 interior
    const k = perfil.cejaEscala || 1;
    const y = Math.round(y0 + (ext + (inte - ext) * t) * k);
    const x = espejo ? cx + w / 2 - 1 - i : cx - w / 2 + i;
    for (let g = 0; g < perfil.ceja.grosor; g++) p(x, y + g, perfil.ceja.color);
  }
}

// ---------- Perfiles de cara ----------
function ruido(x, y) { // determinista
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export const PERFIL_MAGNUS = {
  W: 72, H: 42, S: 4,
  ojoY: 20, ojoDX: 5, ojoW: 5, ojoH: 5, pupilaW: 2, pupilaH: 3, pupilaDY: 0,
  bocaY: 28,
  colOjo: { esclera: '#FFF7EA', iris: '#1A0E08', brillo: '#FFFFFF', contorno: '#1A0E08', parpado: '#4E2B1A' },
  ojoGrueso: true, cejaEscala: 1.6,
  ceja: { color: '#0E0908', grosor: 2 },
  cejaSep: 2,
  rubor: '#A0503E',
  colBoca: { k: '#1A0B07', m: '#5A1018', w: '#FFF7EA', t: '#D9566E' },
  bocas: { suave: 'suaveM' },
  base(ctx, p) {
    const W = 72, H = 42;
    const piel = '#6E4129', pielSombra = '#57311F', pielLuz = '#80503A';
    ctx.fillStyle = piel; ctx.fillRect(0, 0, W * 4, H * 4);
    for (let y = 14; y < 34; y++) for (let x = 9; x < 28; x++) if (ruido(x, y) > 0.94) p(x, y, pielLuz);
    // nariz
    p(18, 23, pielSombra); p(17, 24, pielSombra); p(18, 24, pielLuz); p(19, 24, pielSombra);
    p(17, 25, '#3E2215'); p(19, 25, '#3E2215');
    // barbilla
    p(17, 33, pielSombra); p(18, 33, pielSombra); p(19, 33, pielSombra);
    // pelo muy corto (rapado) con línea frontal y patillas
    const ss = (e0, e1, v) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    for (let x = 0; x < W; x++) {
      let a = (x / W) * Math.PI * 2 - Math.PI / 2;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      const d = Math.abs(a);
      let lim = 12 + (d < 0.5 && Math.abs(x - 18) % 5 === 0 ? -1 : 0) + Math.round(7 * ss(0.5, 1.35, d) + 8 * ss(1.8, 3.0, d));
      if (d > 1.05 && d < 1.42) lim = Math.max(lim, 24);
      for (let y = 0; y < lim; y++) {
        const r = ruido(x, y);
        p(x, y, r > 0.55 ? '#1E1613' : r > 0.18 ? '#120D0B' : '#2C211B');
      }
      p(x, lim, '#3A2418');
    }
  },
};

export const PERFIL_MAGNITO = {
  W: 96, H: 48, S: 4,
  ojoY: 24, ojoDX: 6, ojoW: 7, ojoH: 10, pupilaW: 7, pupilaH: 10,
  bocaY: 31,
  colOjo: { iris: '#101018', brillo: '#FFFFFF', contorno: '#101018', esclera: '#FFFFFF', parpado: '#D9D4E6' },
  sinEscleraNormal: true, brilloGrande: true, ojoGrueso: true,
  ceja: null,
  rubor: '#FF9EC4', ruborTramado: '#FFC4DC',
  colBoca: { k: '#101018', m: '#5A1018', w: '#FFFFFF', t: '#FF6FA8' },
  ajustes: {
    neutro: { boca: 'suave', rubor: true },
    duda: { boca: 'lado' },
  },
  base(ctx, p) {
    // sombreado pixel pintado (como los emojis low-poly de referencia): luz arriba-izq., sombra lila abajo, tramado
    ctx.fillStyle = '#F6F3EC'; ctx.fillRect(0, 0, 96 * 4, 48 * 4);
    for (let y = 0; y < 48; y++) for (let x = 0; x < 96; x++) {
      const dith = (x + y) % 2 === 0;
      if (y < 7 || (y < 10 && dith)) p(x, y, '#FFFFFF');
      if (y > 40 || (y > 36 && dith)) p(x, y, '#E4DCEC');
      if (y > 44 && dith) p(x, y, '#D3C8E2');
      // lado de sombra (atrás-derecha)
      const u = x / 96; const lado = Math.cos((u - 0.12) * Math.PI * 2);
      if (lado < -0.55 && (dith || lado < -0.8)) p(x, y, y > 36 ? '#D3C8E2' : '#ECE6F2');
    }
    // brillo especular pixel en la frente (arriba-izquierda)
    [[13, 8], [14, 8], [15, 8], [12, 9], [13, 9], [14, 9], [15, 9], [16, 9], [13, 10], [14, 10], [12, 11]].forEach(([x, y]) => p(x, y + 2, '#FFFFFF'));
    [[14, 10], [15, 10]].forEach(([x, y]) => p(x, y, '#FFFFFF'));
  },
  rasgos(p, cx, ey, expr) {
    // cejitas flotantes cortas (solo en algunas expresiones, para leer emoción)
    const C = '#101018';
    const cejas = {
      enojo: [[-9, -8, 1], [-8, -7, 1], [-7, -7, 1], [-6, -6, 1], [-5, -6, 1]],
      duda: [[4, -10, 0], [5, -10, 0], [6, -11, 0], [7, -11, 0], [8, -10, 0]],
      panico: [[-8, -8, 0], [-7, -8, 0], [-6, -9, 0], [-5, -9, 0]],
      llanto: [[-8, -6, 0], [-7, -7, 0], [-6, -7, 0], [-5, -8, 0]],
      juicio: [[4, -9, 0], [5, -9, 0], [6, -9, 0], [7, -9, 0], [8, -9, 0]],
    }[expr];
    if (!cejas) return;
    for (const [x, y] of cejas) {
      p(cx + x, ey + y, C);
      if (expr !== 'duda' && expr !== 'juicio') p(cx - x, ey + y, C);
    }
  },
};

export const PERFIL_NULL = {
  W: 96, H: 48, S: 4,
  ojoY: 23, ojoDX: 6, ojoW: 8, ojoH: 5, pupilaW: 2, pupilaH: 3,
  bocaY: 30,
  colOjo: { iris: '#FF2B2B', esclera: '#FF2B2B', brillo: '#FFE08A', contorno: '#FF5A3A', parpado: '#1A0B2B' },
  sinEscleraNormal: true, ojoBrilla: true, ojoGrueso: true,
  ceja: { color: '#0B0614', grosor: 2 },
  rubor: null,
  colBoca: { k: '#0B0614', m: '#3A0A14', w: '#F2E6C8', t: '#B3202A' },
  ajustes: {
    neutro: { L: { f: 'enojado' }, R: { f: 'enojado' }, ceja: [-1, 1], boca: 'mala' },
    feliz: { boca: 'malaAbierta' },
    orgullo: { L: { f: 'enojado' }, R: { f: 'enojado' }, boca: 'mala', ceja: [-1, 1] },
    susurro: { L: { f: 'medio', px: 2 }, R: { f: 'medio', px: 2 }, boca: 'mala' },
    juicio: { L: { f: 'medio' }, R: { f: 'medio' }, boca: 'linea' },
  },
  base(ctx, p) {
    ctx.fillStyle = '#2B1745'; ctx.fillRect(0, 0, 96 * 4, 48 * 4);
    for (let y = 0; y < 48; y++) for (let x = 0; x < 96; x++) if (ruido(x, y) > 0.9) p(x, y, '#341C52');
    // sombra bajo la corona
    for (let x = 0; x < 96; x++) for (let y = 0; y < 9; y++) p(x, y, y < 7 ? '#140A22' : '#1E1033');
  },
};
