// Personajes de MagnusCode construidos con código (Three.js, low-poly + texturas pixel).
// Uso: const m = crearPersonaje('magnus'); m.setExpresion('feliz'); m.setPose('celebrar');
import * as THREE from 'three';
import { pintarCara, PERFIL_MAGNUS, PERFIL_MAGNITO, PERFIL_NULL } from './caras.js';

export const PALETA = {
  morado: '#5B2A86', oro: '#F2C230', rojo: '#B3202A', crema: '#FFF1D6',
  rosa: '#FF6FA8', naranja: '#FF7A1A', azul: '#2F5FC4', tinta: '#101018',
};

const mat = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
const tex = (canvas) => {
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const grid = (w, h, S, fn) => {
  const c = document.createElement('canvas'); c.width = w * S; c.height = h * S;
  const ctx = c.getContext('2d');
  const p = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x) * S, Math.round(y) * S, S, S); };
  fn(ctx, p); return c;
};
function ruido(x, y) { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
const ss = (e0, e1, v) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

function mesh(geo, m) { const o = new THREE.Mesh(geo, m); o.castShadow = true; return o; }
function pivot(x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); return g; }

// Contorno de tinta (casco invertido): da el borde negro de icono pixel / neobrutalismo.
const _matContorno = new Map();
function matContorno(grosor) {
  if (_matContorno.has(grosor)) return _matContorno.get(grosor);
  const m = new THREE.MeshBasicMaterial({ color: '#101018', side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${grosor.toFixed(4)};`);
  };
  m.customProgramCacheKey = () => 'contorno' + grosor;
  _matContorno.set(grosor, m); return m;
}
export function ponerContorno(raiz, grosor = 0.018) {
  const lista = [];
  raiz.traverse((o) => { if (o.isMesh && !o.userData.sinContorno && !o.userData.esContorno && !(o.material && o.material.transparent) && o.geometry.type !== 'PlaneGeometry' && o.geometry.type !== 'CircleGeometry') lista.push(o); });
  for (const o of lista) {
    const c = new THREE.Mesh(o.geometry, matContorno(grosor));
    c.userData.esContorno = true; c.castShadow = false;
    o.add(c);
  }
}

// Cabeza: esfera facetada con la cara pintada. deform permite cara ovalada.
function cabeza(perfil, { r, sy = 1, wSeg = 12, hSeg = 9, mandibula = 0 }) {
  const geo = new THREE.SphereGeometry(r, wSeg, hSeg);
  const pos = geo.attributes.position;
  const deform = (v) => {
    v.y *= sy;
    if (v.y < 0) { const k = 1 - mandibula * (-v.y / (r * sy)); v.x *= k; v.z *= Math.max(0.9, k); }
    return v;
  };
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); deform(v); pos.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ flatShading: true });
  const head = mesh(geo, m);
  head.userData.uvAPunto = (u, vv, extra = 1) => {
    const phi = u * Math.PI * 2, th = vv * Math.PI;
    const p = new THREE.Vector3(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
    deform(p); return p.multiplyScalar(extra);
  };
  head.userData.pintar = (expr, boca, parp) => {
    const { cara, brillo, tieneBrillo } = pintarCara(perfil, expr, boca, parp);
    if (m.map) m.map.dispose();
    m.map = tex(cara);
    if (tieneBrillo) { if (m.emissiveMap) m.emissiveMap.dispose(); m.emissiveMap = tex(brillo); m.emissive = new THREE.Color('#ffffff'); }
    m.needsUpdate = true;
  };
  return head;
}

// Brazo genérico con hombro y codo
function brazo({ largo1, largo2, r1, r2, colManga, colMano, manoTam = 0.075, puno = null, lado = 1 }) {
  const hombro = pivot();
  const sup = mesh(new THREE.CylinderGeometry(r1, r1 * 0.92, largo1, 6), mat(colManga));
  sup.position.y = -largo1 / 2; hombro.add(sup);
  const hombroBola = mesh(new THREE.IcosahedronGeometry(r1 * 1.08, 0), mat(colManga)); hombro.add(hombroBola);
  const codo = pivot(0, -largo1, 0); hombro.add(codo);
  const inf = mesh(new THREE.CylinderGeometry(r1 * 0.92, r2, largo2, 6), mat(colManga));
  inf.position.y = -largo2 / 2; codo.add(inf);
  if (puno) { const pu = mesh(new THREE.CylinderGeometry(r2 * 1.08, r2 * 1.08, 0.05, 6), mat(puno)); pu.position.y = -largo2 + 0.02; codo.add(pu); }
  const muneca = pivot(0, -largo2, 0); codo.add(muneca);
  const mano = pivot(); muneca.add(mano);
  const palma = mesh(new THREE.BoxGeometry(manoTam * 1.5, manoTam * 1.7, manoTam * 0.9), mat(colMano));
  palma.position.y = -manoTam * 0.8; mano.add(palma);
  const pulgar = mesh(new THREE.BoxGeometry(manoTam * 0.5, manoTam * 0.8, manoTam * 0.6), mat(colMano));
  pulgar.position.set(0, -manoTam * 0.5, manoTam * 0.6); pulgar.rotation.x = 0.5; mano.add(pulgar);
  const indice = mesh(new THREE.BoxGeometry(manoTam * 0.45, manoTam * 1.3, manoTam * 0.45), mat(colMano));
  indice.position.set(0, -manoTam * 2.1, manoTam * 0.25); indice.visible = false; mano.add(indice);
  return { hombro, codo, muneca, mano, indice, largo1, largo2 };
}

// ---------------- MAGNUS ----------------
function crearMagnus() {
  const root = new THREE.Group();
  const piel = '#6E4129', negro = '#18171B', blanco = '#F4F1EA', jean = '#2E4F86';
  const cadera = pivot(0, 0.78, 0); root.add(cadera);
  const torso = pivot(); cadera.add(torso);

  // Textura de la chaqueta abierta con camiseta y cremallera
  const torsoTex = grid(64, 32, 4, (ctx, p) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) {
      const u = x / 64; const d = Math.abs(u - 0.5);
      let c = ruido(x, y) > 0.85 ? '#222127' : negro;
      if (d < 0.085) c = ruido(x, y) > 0.9 ? '#E6E2DA' : blanco;
      else if (d < 0.105) c = (y % 2) ? '#9A9AA2' : '#5E5E66';
      if (y >= 28) c = d < 0.085 ? blanco : '#2A292F';
      p(x, y, c);
    }
    // costuras y bolsillos
    for (let y = 6; y < 26; y++) { p(16, y, '#2E2D34'); p(47, y, '#2E2D34'); }
    for (let x = 18; x < 24; x++) p(x, 20, '#33323A');
    for (let x = 40; x < 46; x++) p(x, 20, '#33323A');
    // logo de MagnusCode en la camiseta: pirámide de 5 bloques (tinta sobre blanco) y doble chevrón naranja
    {
      const k = 30 / 188, x0 = 128 - 94 * k, y0 = 34;
      const r = (x, y, w, h) => ctx.fillRect(Math.round(x0 + x * k), Math.round(y0 + y * k), Math.round(w * k), Math.round(h * k));
      ctx.fillStyle = '#17161B';
      r(66, 0, 56, 43); r(31, 54, 56, 43); r(100, 54, 56, 43); r(0, 107, 56, 43); r(132, 107, 56, 43);
      ctx.fillStyle = '#F47A20';
      const chev = (yT, a) => { ctx.beginPath(); ctx.moveTo(x0 + 94 * k, y0 + yT * k); ctx.lineTo(x0 + 119 * k, y0 + (yT + a * 0.62) * k); ctx.lineTo(x0 + 119 * k, y0 + (yT + a) * k); ctx.lineTo(x0 + 94 * k, y0 + (yT + a * 0.42) * k); ctx.lineTo(x0 + 69 * k, y0 + (yT + a) * k); ctx.lineTo(x0 + 69 * k, y0 + (yT + a * 0.62) * k); ctx.closePath(); ctx.fill(); };
      chev(104, 26); chev(124, 26);
    }
  });
  const torsoGeo = new THREE.CylinderGeometry(0.34, 0.31, 0.66, 8, 1, false, Math.PI, Math.PI * 2);
  const torsoM = mesh(torsoGeo, new THREE.MeshLambertMaterial({ map: tex(torsoTex), flatShading: true }));
  torsoM.scale.z = 0.72; torsoM.position.y = 0.33; torso.add(torsoM);
  // cuello de la chaqueta
  const cuello = mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.1, 8, 1, true, Math.PI * 1.22, Math.PI * 1.56), mat(negro, { side: THREE.DoubleSide }));
  cuello.position.y = 0.69; torso.add(cuello);
  const cuelloP = mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 6), mat(piel)); cuelloP.position.y = 0.72; torso.add(cuelloP);

  // Cabeza
  const cuelloPiv = pivot(0, 0.76, 0); torso.add(cuelloPiv);
  const head = cabeza(PERFIL_MAGNUS, { r: 0.5, sy: 1.16, wSeg: 12, hSeg: 10, mandibula: 0.22 });
  head.position.y = 0.52; cuelloPiv.add(head);
  // orejas
  for (const s of [-1, 1]) {
    const o = mesh(new THREE.BoxGeometry(0.07, 0.16, 0.12), mat('#653B25'));
    o.position.copy(head.userData.uvAPunto(s < 0 ? 0 : 0.5, 0.5, 0.97)); o.position.y += 0.01;
    head.add(o);
  }
  // audífono (en la oreja izquierda de Magnus = derecha de la cámara)
  const aud = pivot(); head.add(aud);
  const audP = head.userData.uvAPunto(0.5, 0.5, 1.07); aud.position.copy(audP);
  aud.add(mesh(new THREE.IcosahedronGeometry(0.05, 0), mat('#F7F7F7')));
  const tallo = mesh(new THREE.BoxGeometry(0.03, 0.12, 0.03), mat('#F7F7F7')); tallo.position.set(0.01, -0.07, 0.02); aud.add(tallo);
  // gafas redondeadas de marco claro
  const gafas = pivot(); head.add(gafas);
  const marco = mat('#E8DAC0');
  const PM = PERFIL_MAGNUS; const ojos = [];
  const orientar = (o, pt) => { const n = pt.clone().setY(0).normalize(); o.lookAt(o.position.clone().add(n)); };
  for (const s of [-1, 1]) {
    const u = (PM.W / 4 + s * PM.ojoDX + 0.5) / PM.W, v = (PM.ojoY + 0.5) / PM.H;
    const pt = head.userData.uvAPunto(u, v, 1.1);
    const aro = mesh(new THREE.TorusGeometry(0.12, 0.02, 4, 10), marco);
    aro.position.copy(pt); orientar(aro, pt); gafas.add(aro);
    const lente = mesh(new THREE.CircleGeometry(0.115, 10), new THREE.MeshLambertMaterial({ color: '#CFE8FF', transparent: true, opacity: 0.0, flatShading: true }));
    lente.position.copy(pt); orientar(lente, pt); gafas.add(lente);
    ojos.push(pt);
    // patilla desde el borde del aro hasta la oreja
    const A = pt.clone().add(new THREE.Vector3(s * 0.11, 0.02, -0.03));
    const B = head.userData.uvAPunto(s < 0 ? 0 : 0.5, v - 0.02, 1.02).add(new THREE.Vector3(0, 0, 0.04));
    const largo = A.distanceTo(B);
    const pat = mesh(new THREE.BoxGeometry(0.02, 0.02, largo), marco);
    pat.position.copy(A.clone().add(B).multiplyScalar(0.5)); pat.lookAt(B); gafas.add(pat);
  }
  const puente = mesh(new THREE.BoxGeometry(0.09, 0.022, 0.022), marco);
  puente.position.copy(ojos[0].clone().add(ojos[1]).multiplyScalar(0.5)); puente.position.y += 0.03; puente.position.z += 0.01; gafas.add(puente);

  // Brazos
  const bL = brazo({ largo1: 0.3, largo2: 0.28, r1: 0.095, r2: 0.085, colManga: negro, colMano: piel, puno: '#2A292F', lado: -1 });
  bL.hombro.position.set(-0.41, 0.6, 0); torso.add(bL.hombro);
  const bR = brazo({ largo1: 0.3, largo2: 0.28, r1: 0.095, r2: 0.085, colManga: negro, colMano: piel, puno: '#2A292F', lado: 1 });
  bR.hombro.position.set(0.41, 0.6, 0); torso.add(bR.hombro);

  // Piernas
  const pierna = (s) => {
    const h = pivot(s * 0.15, 0, 0);
    const muslo = mesh(new THREE.CylinderGeometry(0.12, 0.105, 0.36, 6), mat(jean)); muslo.position.y = -0.18; h.add(muslo);
    const rod = pivot(0, -0.36, 0); h.add(rod);
    const esp = mesh(new THREE.CylinderGeometry(0.105, 0.1, 0.32, 6), mat('#2A4878')); esp.position.y = -0.16; rod.add(esp);
    const bota = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 6), mat('#3A5E9A')); bota.position.y = -0.31; rod.add(bota);
    const tob = pivot(0, -0.33, 0); rod.add(tob);
    const tenis = mesh(new THREE.BoxGeometry(0.2, 0.1, 0.32), mat(blanco)); tenis.position.set(0, -0.03, 0.06); tob.add(tenis);
    const suela = mesh(new THREE.BoxGeometry(0.21, 0.035, 0.33), mat('#C9C3B8')); suela.position.set(0, -0.08, 0.06); tob.add(suela);
    const punta = mesh(new THREE.BoxGeometry(0.18, 0.05, 0.06), mat('#E7E2D8')); punta.position.set(0, -0.05, 0.22); tob.add(punta);
    return { cadera: h, rodilla: rod, tobillo: tob };
  };
  const pL = pierna(-1), pR = pierna(1); cadera.add(pL.cadera, pR.cadera);
  // cinturón / jean superior
  const pelvis = mesh(new THREE.CylinderGeometry(0.3, 0.29, 0.12, 8), mat(jean)); pelvis.scale.z = 0.72; pelvis.position.y = 0.0; cadera.add(pelvis);

  return {
    root, head, cuello: cuelloPiv, torso, cadera,
    brazoL: bL, brazoR: bR, piernaL: pL, piernaR: pR,
    alturaCabeza: 0.78 + 0.76 + 0.52, extras: { gafas, aud },
  };
}

// ---------------- MAGNITO ----------------
function laurel(radio, y, nHojas = 9) {
  const g = pivot(0, y, 0);
  const oro = mat('#F2C230', { emissive: new THREE.Color('#2A1E00') });
  const oroOsc = mat('#C8961E');
  const oroLuz = mat('#FFE27A', { emissive: new THREE.Color('#3A2A00') });
  for (const s of [-1, 1]) {
    for (let i = 0; i < nHojas; i++) {
      const a = Math.PI / 2 + s * (0.42 + i * (2.35 / nHojas));
      const x = Math.cos(a) * radio, z = Math.sin(a) * radio;
      for (const capa of [-1, 1]) {
        const hoja = mesh(new THREE.OctahedronGeometry(0.075, 0), capa > 0 ? (i % 2 ? oroLuz : oro) : oroOsc);
        hoja.scale.set(0.55, 0.42, 1.55);
        hoja.position.set(x * (1 + capa * 0.05), capa * 0.045 + i * 0.004, z * (1 + capa * 0.05));
        hoja.rotation.y = -a + s * 0.5 * capa;
        hoja.rotation.x = capa * 0.45;
        g.add(hoja);
      }
    }
    // hoja final hacia el frente
    const punta = mesh(new THREE.OctahedronGeometry(0.075, 0), oroLuz); punta.scale.set(0.5, 0.4, 1.5);
    const a0 = Math.PI / 2 + s * 0.3; punta.position.set(Math.cos(a0) * radio, 0.06, Math.sin(a0) * radio); punta.rotation.y = -a0 + s * 1.2; g.add(punta);
  }
  const aro = mesh(new THREE.TorusGeometry(radio, 0.018, 3, 18), oroOsc); aro.rotation.x = Math.PI / 2; g.add(aro);
  // lazo rojo atrás con dos cintas
  const lazo = pivot(0, 0, -radio); g.add(lazo);
  const nudo = mesh(new THREE.BoxGeometry(0.09, 0.08, 0.06), mat('#B3202A')); lazo.add(nudo);
  for (const s of [-1, 1]) {
    const cinta = mesh(new THREE.BoxGeometry(0.05, 0.26, 0.02), mat(s < 0 ? '#B3202A' : '#9A1822'));
    cinta.position.set(s * 0.05, -0.13, -0.03); cinta.rotation.set(0.35, 0, s * 0.3); lazo.add(cinta);
    const bucle = mesh(new THREE.BoxGeometry(0.1, 0.06, 0.03), mat('#C8282F')); bucle.position.set(s * 0.08, 0.02, 0); bucle.rotation.z = s * 0.4; lazo.add(bucle);
  }
  return g;
}

function medallon(r = 0.085) {
  const t = grid(16, 16, 4, (ctx, p) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d < 8) p(x, y, d > 6.5 ? '#8A6410' : '#F2C230');
    }
    // sol de 8 rayos (estilo macedonio, simplificado)
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; for (let rr = 2; rr < 6; rr++) p(7.5 + Math.cos(a) * rr, 7.5 + Math.sin(a) * rr, '#B07A10'); }
    p(7, 7, '#FFE27A'); p(8, 7, '#FFE27A'); p(7, 8, '#FFE27A'); p(8, 8, '#B07A10');
    p(5, 4, '#FFF4C0'); p(4, 5, '#FFF4C0');
  });
  const m = mesh(new THREE.CylinderGeometry(r, r, 0.03, 10), [mat('#C8961E'), new THREE.MeshLambertMaterial({ map: tex(t), flatShading: true }), mat('#8A6410')]);
  m.rotation.x = Math.PI / 2;
  return m;
}

function faldaFantasma({ rTop, rBot, alto, seg = 12, picos = 0.12, tex = null, color }) {
  const geo = new THREE.CylinderGeometry(rTop, rBot, alto, seg, 2, true, Math.PI, Math.PI * 2);
  const pos = geo.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (v.y < -alto / 2 + 0.01) {
      const a = Math.atan2(v.x, v.z); const k = Math.round(((a + Math.PI) / (Math.PI * 2)) * seg);
      v.y += (k % 2 ? picos : -picos * 0.35);
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const m = tex ? new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, flatShading: true }) : mat(color, { side: THREE.DoubleSide });
  return mesh(geo, m);
}

function crearMagnito() {
  const root = new THREE.Group();
  const blanco = '#F6F3EC';
  const cuerpo = pivot(0, 0.75, 0); root.add(cuerpo);
  const cuelloPiv = pivot(0, 0.55, 0); cuerpo.add(cuelloPiv);
  const R = 0.6;
  const head = cabeza(PERFIL_MAGNITO, { r: R, sy: 1.0, wSeg: 12, hSeg: 10 });
  cuelloPiv.add(head);
  // falda con sombreado pixel: blanco arriba, lila abajo, borde tramado
  const faldaTex = grid(48, 16, 4, (ctx, p) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 48; x++) {
      const d = (x + y) % 2 === 0;
      let c = '#F6F3EC';
      if (y > 7 || (y > 5 && d)) c = '#ECE6F2';
      if (y > 11 || (y > 9 && d)) c = '#DCD2E8';
      if (y > 14) c = '#C9BCDC';
      const lado = Math.cos(((x / 48) - 0.62) * Math.PI * 2);
      if (lado < -0.4 && d) c = y > 9 ? '#C9BCDC' : '#E4DCEC';
      p(x, y, c);
    }
    // brillo vertical pixel en el frente-izquierda
    for (let y = 1; y < 9; y++) { p(19, y, '#FFFFFF'); if (y < 6) p(20, y, '#FFFFFF'); }
  });
  const yUnion = -0.36; const rUnion = Math.sqrt(R * R - yUnion * yUnion);
  const falda = faldaFantasma({ rTop: rUnion * 0.98, rBot: 0.66, alto: 0.62, picos: 0.1, tex: tex(faldaTex) });
  falda.position.y = 0.55 + yUnion - 0.31 + 0.02; cuerpo.add(falda);
  // capa roja con greca dorada y forro oscuro
  const capaGeo = new THREE.PlaneGeometry(1.0, 0.95, 10, 7);
  const cp = capaGeo.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < cp.count; i++) {
    v.fromBufferAttribute(cp, i);
    const t = (0.475 - v.y) / 0.95;
    const ang = (v.x / 1.0) * Math.PI * 0.78; const rr = 0.6 + t * 0.22;
    const ond = Math.sin(v.x * 10) * 0.045 * t;
    cp.setXYZ(i, Math.sin(ang) * rr, v.y - (Math.abs(Math.sin(v.x * 10)) * 0.03 * t), -Math.cos(ang) * rr - ond);
  }
  capaGeo.computeVertexNormals();
  const capaTex = grid(40, 32, 4, (ctx, p) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 40; x++) {
      const d = (x + y) % 2 === 0; const pl = Math.sin(x * 0.785) > 0.5; // pliegues
      let c = '#B3202A';
      if (pl && d) c = '#9A1822';
      if (y > 18 && d) c = '#9A1822';
      if (y > 22 && pl) c = '#7E121B';
      if (y < 3) c = (y === 2 && d) ? '#C8282F' : '#D6343A';
      p(x, y, c);
    }
    // greca dorada (meandro) en el borde inferior
    for (let x = 0; x < 40; x++) { p(x, 25, '#8A6410'); p(x, 31, '#8A6410'); for (let y = 26; y < 31; y++) p(x, y, '#F2C230'); }
    const G = ['kkkk.', 'k..k.', 'k.kk.', 'k....', 'kkkkk'];
    for (let x0 = 0; x0 < 40; x0 += 5) G.forEach((f, j) => [...f].forEach((ch, i) => { if (ch === 'k') p(x0 + i, 26 + j, '#B07A10'); }));
    // ribete dorado en los costados
    for (let y = 0; y < 26; y++) { p(0, y, '#F2C230'); p(39, y, '#F2C230'); }
  });
  const capa = mesh(capaGeo, new THREE.MeshLambertMaterial({ map: tex(capaTex), side: THREE.DoubleSide, flatShading: true }));
  capa.position.y = 0.55 - 0.42 - 0.475 + 0.03; cuerpo.add(capa);
  // cuello de la capa: banda roja con ribete y medallones
  const yC = 0.55 - 0.42 + 0.03;
  const cinta = mesh(new THREE.TorusGeometry(0.56, 0.042, 4, 18, Math.PI * 1.25), mat('#B3202A'));
  cinta.rotation.x = Math.PI / 2; cinta.rotation.z = Math.PI * 0.875 - Math.PI; cinta.position.y = yC; cuerpo.add(cinta);
  const ribete = mesh(new THREE.TorusGeometry(0.57, 0.016, 3, 18, Math.PI * 1.25), mat('#F2C230'));
  ribete.rotation.x = Math.PI / 2; ribete.rotation.z = Math.PI * 0.875 - Math.PI; ribete.position.y = yC + 0.04; cuerpo.add(ribete);
  for (const s of [-1, 1]) {
    const pos = new THREE.Vector3(s * 0.46, yC + 0.01, 0.44);
    const m = medallon(0.11); m.position.copy(pos); cuerpo.add(m);
    m.lookAt(pos.clone().add(new THREE.Vector3(s * 0.6, 0.1, 0.8))); m.rotateX(Math.PI / 2);
  }
  // laurel
  const lau = laurel(0.5, 0.36, 7); lau.rotation.x = -0.3; head.add(lau);
  // bracitos con sombra pixel
  const manoTex = grid(8, 8, 4, (ctx, p) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) p(x, y, y > 5 && (x + y) % 2 ? '#DCD2E8' : '#F6F3EC'); });
  const mBlanco = new THREE.MeshLambertMaterial({ map: tex(manoTex), flatShading: true });
  const brz = (s) => {
    const h = pivot(s * 0.5, 0.1, 0.12);
    const b = mesh(new THREE.CapsuleGeometry(0.085, 0.2, 2, 6), mBlanco); b.position.y = -0.14; h.add(b);
    const mano = pivot(0, -0.27, 0); h.add(mano);
    const m = mesh(new THREE.IcosahedronGeometry(0.1, 0), mBlanco); mano.add(m);
    const pulgar = mesh(new THREE.IcosahedronGeometry(0.045, 0), mBlanco); pulgar.position.set(-s * 0.06, 0.03, 0.06); mano.add(pulgar);
    const indice = mesh(new THREE.CapsuleGeometry(0.035, 0.08, 2, 5), mBlanco); indice.position.y = -0.12; indice.visible = false; mano.add(indice);
    return { hombro: h, codo: null, mano, indice };
  };
  const bL = brz(-1), bR = brz(1); cuerpo.add(bL.hombro, bR.hombro);
  // estela fantasma: cubitos pixel flotando bajo el borde (siempre algo vivo)
  const estela = pivot(); cuerpo.add(estela);
  const cols = ['#FFFFFF', '#E4DCEC', '#FFE27A', '#FFFFFF', '#D3C8E2', '#FFFFFF'];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996, rr = 0.25 + ((i * 37) % 10) / 22;
    const cu = mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }));
    cu.position.set(Math.cos(a) * rr, -0.5 - ((i * 53) % 10) / 30, Math.sin(a) * rr);
    cu.rotation.set(i, i * 0.7, 0); cu.userData.sinContorno = true; estela.add(cu);
  }
  return { root, head, cuello: cuelloPiv, torso: cuerpo, cadera: cuerpo, brazoL: bL, brazoR: bR, flota: true, extras: { capa, laurel: lau, estela } };
}

// ---------------- NULL ----------------
function crearNull() {
  const root = new THREE.Group();
  const cuerpoC = '#34195A', borde = '#6A32A0', oscuro = '#170B26';
  const cuerpo = pivot(0, 0.95, 0); root.add(cuerpo);
  const tunTex = grid(40, 20, 4, (ctx, p) => {
    for (let y = 0; y < 20; y++) for (let x = 0; x < 40; x++) p(x, y, ruido(x, y) > 0.88 ? '#432470' : cuerpoC);
    for (let x = 0; x < 40; x++) { p(x, 19, borde); p(x, 18, borde); p(x, 17, '#8A48C8'); }
    for (let y = 0; y < 17; y++) { p(19, y, '#24103E'); p(20, y, '#24103E'); }
    // glifo roto "</>" rojo en el pecho
    const G = ['.k...k.', 'k..k..k', '.k.k.k.', '...k...'];
    G.forEach((f, j) => [...f].forEach((ch, i) => { if (ch === 'k') p(17 + i, 3 + j, '#E0263A'); }));
  });
  const tun = faldaFantasma({ rTop: 0.3, rBot: 0.66, alto: 1.15, seg: 10, picos: 0.2, tex: tex(tunTex) });
  tun.position.y = -0.3; cuerpo.add(tun);
  const fondo = mesh(new THREE.CircleGeometry(0.64, 10), mat('#08040F', { side: THREE.DoubleSide })); fondo.rotation.x = Math.PI / 2; fondo.position.y = -0.84; cuerpo.add(fondo);
  const hombros = mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 8), mat(cuerpoC)); hombros.position.y = 0.26; cuerpo.add(hombros);
  const cuelloPiv = pivot(0, 0.34, 0); cuerpo.add(cuelloPiv);
  const head = cabeza(PERFIL_NULL, { r: 0.46, sy: 1.12, wSeg: 10, hSeg: 9, mandibula: 0.4 });
  head.position.y = 0.4; cuelloPiv.add(head);
  // cuello alto de vampiro, solo por detrás, con picos
  const col = new THREE.CylinderGeometry(0.62, 0.3, 0.75, 9, 1, true, Math.PI * 0.52, Math.PI * 0.96);
  const cpos = col.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < cpos.count; i++) {
    v.fromBufferAttribute(cpos, i);
    if (v.y > 0.3) { const a = Math.atan2(v.z, v.x); const k = Math.round((a / (Math.PI * 2)) * 9 * 2); v.y += (k % 2 ? 0.2 : -0.02); }
    cpos.setXYZ(i, v.x, v.y, v.z);
  }
  col.computeVertexNormals();
  const collar = mesh(col, mat(borde, { side: THREE.DoubleSide }));
  collar.position.set(0, 0.6, -0.04); cuerpo.add(collar);
  // corona
  const corona = pivot(0, 0.44, 0); head.add(corona);
  const oroO = mat('#D4AA2A'); const gema = mat('#E0263A', { emissive: new THREE.Color('#7A0010') });
  const banda = mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.13, 10, 1, true), mat('#B08A1E', { side: THREE.DoubleSide })); corona.add(banda);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + Math.PI / 2;
    const pico = mesh(new THREE.ConeGeometry(0.065, 0.2 + (i === 0 ? 0.1 : 0), 4), oroO);
    pico.position.set(Math.cos(a) * 0.34, 0.15 + (i === 0 ? 0.05 : 0), Math.sin(a) * 0.34); corona.add(pico);
    const g = mesh(new THREE.OctahedronGeometry(0.04, 0), gema); g.position.set(Math.cos(a) * 0.365, 0, Math.sin(a) * 0.365); corona.add(g);
  }
  corona.rotation.z = 0.16;
  // brazos largos con garras
  const brz = (s) => {
    const b = brazo({ largo1: 0.38, largo2: 0.36, r1: 0.075, r2: 0.06, colManga: cuerpoC, colMano: '#4A2A78', manoTam: 0.07, puno: borde });
    b.hombro.position.set(s * 0.38, 0.24, 0);
    for (let k = -1; k <= 1; k++) {
      const garra = mesh(new THREE.ConeGeometry(0.022, 0.12, 4), mat('#120818'));
      garra.position.set(k * 0.03, -0.18, 0.02); garra.rotation.x = Math.PI; b.mano.add(garra);
    }
    return b;
  };
  const bL = brz(-1), bR = brz(1); cuerpo.add(bL.hombro, bR.hombro);
  return { root, head, cuello: cuelloPiv, torso: cuerpo, cadera: cuerpo, brazoL: bL, brazoR: bR, flota: true, extras: { corona } };
}

// ---------------- POSES ----------------
// FK: bL/bR = [hombroX, hombroY, hombroZ, codoX] en grados (izq. del personaje = bL, x negativo).
// IK (solo Magnus): ikL/ikR = muñeca destino relativa al centro de la cabeza, en espacio del torso; polo = hacia dónde sale el codo.
const D = Math.PI / 180;
export const POSES = {
  reposo:     { bL: [0, 0, -8, -10], bR: [0, 0, 8, -10] },
  saludar:    { bR: [-10, 0, 150, -25], bL: [0, 0, -8, -10], cabeza: [0, 0, -6], fantasma: { bR: [0, 0, 140] } },
  senalar:    { bR: [-85, 0, 12, -5], bL: [0, 0, -8, -10], cabeza: [0, -8, 0], dedoR: true, torso: [0, -10, 0], fantasma: { bR: [-80, 0, 20] } },
  preguntar:  { ikL: [-0.52, -0.82, 0.32], ikR: [0.52, -0.82, 0.32], poloL: [-0.4, -1, -0.6], poloR: [0.4, -1, -0.6], cabeza: [0, 0, 12], fantasma: { bL: [-30, 0, -60], bR: [-30, 0, 60] } },
  facepalm:   { ikR: [-0.02, -0.02, 0.7], poloR: [1, -1.2, 0.3], bL: [0, 0, -12, -20], cabeza: [22, 0, 0], fantasma: { bR: [-150, 20, -20] } },
  manosCabeza:{ ikL: [-0.52, 0.12, 0.08], ikR: [0.52, 0.12, 0.08], poloL: [-1, -0.2, -0.3], poloR: [1, -0.2, -0.3], cabeza: [-5, 0, 0], fantasma: { bL: [0, 0, -165], bR: [0, 0, 165] } },
  celebrar:   { bL: [0, 0, -155, -10], bR: [0, 0, 155, -10], cabeza: [-12, 0, 0], salto: 0.18, pierna: [[-30, 50], [10, 20]], fantasma: { bL: [0, 0, -150], bR: [0, 0, 150], salto: 0.15 } },
  teclear:    { ikL: [-0.2, -0.88, 0.62], ikR: [0.2, -0.88, 0.62], poloL: [-1, -0.5, -0.4], poloR: [1, -0.5, -0.4], cabeza: [14, 0, 0], torso: [8, 0, 0] },
  pensar:     { ikR: [0.1, -0.34, 0.5], poloR: [0.6, -1, 0.2], ikL: [0.14, -0.78, 0.38], poloL: [-1, -0.6, 0.2], cabeza: [-4, 0, 10], ojosArriba: true },
  susurrar:   { ikR: [0.3, -0.26, 0.48], poloR: [1, -1, 0], bL: [0, 0, -8, -10], cabeza: [0, 15, -8], torso: [0, 0, -6], fantasma: { bR: [-110, 30, 0] } },
  caminar:    { bL: [25, 0, -6, -15], bR: [-25, 0, 6, -15], pierna: [[-25, 15], [25, 30]], torso: [4, 0, 0] },
  orgullo:    { ikL: [-0.3, -0.92, 0.2], ikR: [0.3, -0.92, 0.2], poloL: [-1, 0, -0.5], poloR: [1, 0, -0.5], cabeza: [-14, 0, 0], torso: [-4, 0, 0], fantasma: { bL: [0, 0, -45], bR: [0, 0, 45], cabeza: [-14, 0, 0] } },
  cargar:     { fantasma: { bL: [-70, 0, -15], bR: [-70, 0, 15], cabeza: [-4, 0, 0] } },
  amenazar:   { bL: [-70, 0, -30, -50], bR: [-70, 0, 30, -50], cabeza: [10, 0, 0], torso: [8, 0, 0] },
  aparecer:   { bL: [-20, 0, -80, -60], bR: [-20, 0, 80, -60], cabeza: [-6, 0, 6] },
};

const _v = new THREE.Vector3();
function ik(b, destino, polo) {
  const S = b.hombro.position.clone();
  const Dv = destino.clone().sub(S);
  const l1 = b.largo1, l2 = b.largo2;
  const d = Math.min(Dv.length(), (l1 + l2) * 0.995);
  const f = Dv.normalize();
  const a1 = Math.acos(THREE.MathUtils.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const e = Math.acos(THREE.MathUtils.clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  const p = new THREE.Vector3(...polo).normalize();
  const n = p.clone().sub(f.clone().multiplyScalar(p.dot(f))).normalize();
  const u = f.clone().multiplyScalar(Math.cos(a1)).add(n.clone().multiplyScalar(Math.sin(a1))).normalize();
  const z = f.clone().sub(u.clone().multiplyScalar(f.dot(u))).normalize();
  const y = u.clone().negate();
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  const m = new THREE.Matrix4().makeBasis(x, y, z);
  b.hombro.quaternion.setFromRotationMatrix(m);
  b.codo.rotation.set(-(Math.PI - e), 0, 0);
}

export function aplicarPose(pj, nombre) {
  let P = POSES[nombre] || POSES.reposo;
  if (pj.flota && P.fantasma) P = { ...P, ...P.fantasma, ikL: null, ikR: null };
  const set = (b, a) => {
    a = a || [0, 0, 0, 0];
    b.hombro.rotation.set(a[0] * D, a[1] * D, a[2] * D, 'ZYX');
    if (b.codo) b.codo.rotation.set((a[3] || 0) * D, 0, 0);
  };
  set(pj.brazoL, P.bL || POSES.reposo.bL);
  set(pj.brazoR, P.bR || POSES.reposo.bR);
  if (!pj.flota) {
    const hc = new THREE.Vector3(); // centro de la cabeza en espacio del torso
    hc.copy(pj.cuello.position).add(pj.head.position);
    if (P.ikL) ik(pj.brazoL, hc.clone().add(_v.set(...P.ikL)), P.poloL || [-1, -1, 0]);
    if (P.ikR) ik(pj.brazoR, hc.clone().add(_v.set(...P.ikR)), P.poloR || [1, -1, 0]);
  }
  pj.brazoL.indice.visible = !!P.dedoL; pj.brazoR.indice.visible = !!P.dedoR;
  const c = P.cabeza || [0, 0, 0]; pj.cuello.rotation.set(c[0] * D, c[1] * D, c[2] * D);
  const t = P.torso || [0, 0, 0];
  if (pj.torso !== pj.cadera) pj.torso.rotation.set(t[0] * D, t[1] * D, t[2] * D);
  else pj.cadera.rotation.set(t[0] * D * 0.6, t[1] * D, t[2] * D);
  if (pj.piernaL) {
    const pg = P.pierna || [[0, 0], [0, 0]];
    pj.piernaL.cadera.rotation.x = pg[0][0] * D; pj.piernaL.rodilla.rotation.x = pg[0][1] * D;
    pj.piernaR.cadera.rotation.x = pg[1][0] * D; pj.piernaR.rodilla.rotation.x = pg[1][1] * D;
    pj.piernaL.tobillo.rotation.x = -(pg[0][0] + pg[0][1]) * D * 0.3;
    pj.piernaR.tobillo.rotation.x = -(pg[1][0] + pg[1][1]) * D * 0.3;
  }
  pj.root.position.y = (P.salto || 0);
}

// ---------------- ACCESORIOS / SKINS ----------------
export function ponerSkin(pj, skin) {
  if (pj.extras.skin) { pj.extras.skin.parent.remove(pj.extras.skin); pj.extras.skin = null; }
  if (pj.extras.laurel) pj.extras.laurel.visible = true;
  if (!skin) return;
  const g = pivot(); const h = pj.head;
  if (skin === 'navidad') {
    const ale = pj.nombre === 'alejandro';
    const yB = ale ? 0.4 : 0.4, rB = ale ? 0.48 : 0.4;
    const borde = mesh(new THREE.TorusGeometry(rB, 0.07, 5, 12), mat('#FFF6EA'));
    borde.rotation.x = Math.PI / 2; borde.position.y = yB; g.add(borde);
    const gorro = mesh(new THREE.ConeGeometry(rB * 0.98, 0.62, 8), mat('#C8202C'));
    gorro.position.set(0.06, yB + 0.27, -0.04); gorro.rotation.z = -0.38; g.add(gorro);
    const pom = mesh(new THREE.IcosahedronGeometry(0.08, 0), mat('#FFF6EA')); pom.position.set(0.2, yB + 0.56, -0.06); g.add(pom);
    if (pj.extras.laurel) pj.extras.laurel.visible = false;
  }
  if (skin === 'cartero') {
    const gorra = mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.2, 9), mat('#2F5FC4')); gorra.position.y = 0.52; g.add(gorra);
    const visera = mesh(new THREE.BoxGeometry(0.5, 0.04, 0.28), mat('#1D3C82')); visera.position.set(0, 0.44, 0.45); visera.rotation.x = 0.2; g.add(visera);
    const placa = mesh(new THREE.BoxGeometry(0.12, 0.1, 0.03), mat('#F2C230')); placa.position.set(0, 0.55, 0.44); g.add(placa);
    // bolso y carta
    const bolso = mesh(new THREE.BoxGeometry(0.38, 0.3, 0.14), mat('#8A5A2B')); bolso.position.set(0.5, -0.55, 0.35); bolso.rotation.y = -0.4; g.add(bolso);
    const tapa = mesh(new THREE.BoxGeometry(0.39, 0.14, 0.15), mat('#6E4520')); tapa.position.set(0.5, -0.45, 0.36); tapa.rotation.y = -0.4; g.add(tapa);
    const correa = mesh(new THREE.TorusGeometry(0.62, 0.025, 3, 18), mat('#6E4520')); correa.rotation.set(0.15, 0.2, 0.75); correa.position.set(0.05, -0.2, 0.05); g.add(correa);
    const carta = mesh(new THREE.BoxGeometry(0.28, 0.18, 0.02), mat('#FFF1D6')); carta.position.set(-0.05, -0.62, 0.66); carta.rotation.set(-0.3, 0, 0.15); g.add(carta);
    const sello = mesh(new THREE.BoxGeometry(0.06, 0.06, 0.025), mat('#B3202A')); sello.position.set(0.04, -0.58, 0.67); sello.rotation.set(-0.3, 0, 0.15); g.add(sello);
    if (pj.extras.laurel) pj.extras.laurel.visible = false;
  }
  if (skin === 'mago') {
    const ala = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 10), mat('#2F5FC4')); ala.position.y = 0.46; g.add(ala);
    const sombrero = mesh(new THREE.ConeGeometry(0.38, 0.75, 8), mat('#2F5FC4')); sombrero.position.set(0, 0.84, -0.04); sombrero.rotation.x = -0.18; g.add(sombrero);
    for (const [x, y, z] of [[0.15, 0.7, 0.24], [-0.12, 0.92, 0.12], [0.05, 1.05, 0.02]]) { const e = mesh(new THREE.OctahedronGeometry(0.05, 0), mat('#F2C230', { emissive: new THREE.Color('#5A4000') })); e.position.set(x, y, z); g.add(e); }
    if (pj.extras.laurel) pj.extras.laurel.visible = false;
  }
  if (skin === 'obrero') {
    const casco = mesh(new THREE.SphereGeometry(0.47, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat('#FF7A1A')); casco.position.y = 0.3; g.add(casco);
    const ala = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 10), mat('#E0640C')); ala.position.y = 0.31; ala.scale.z = 1.12; g.add(ala);
    const cresta = mesh(new THREE.BoxGeometry(0.07, 0.1, 0.8), mat('#E0640C')); cresta.position.y = 0.72; g.add(cresta);
    if (pj.extras.laurel) pj.extras.laurel.visible = false;
  }
  if (skin === 'hacker') {
    const lentes = mesh(new THREE.BoxGeometry(0.7, 0.13, 0.08), mat('#101018')); lentes.position.set(0, 0.0, 0.6); g.add(lentes);
    const brillo = mesh(new THREE.BoxGeometry(0.15, 0.04, 0.01), new THREE.MeshBasicMaterial({ color: '#4CFF7A' })); brillo.position.set(-0.17, 0.02, 0.645); g.add(brillo);
    const gorro = mesh(new THREE.SphereGeometry(0.5, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat('#1E1E26')); gorro.position.y = 0.22; gorro.scale.y = 1.1; g.add(gorro);
    const doblez = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 10), mat('#2E2E3A')); doblez.position.y = 0.26; g.add(doblez);
    if (pj.extras.laurel) pj.extras.laurel.visible = false;
  }
  h.add(g); pj.extras.skin = g;
}

export function crearPersonaje(nombre) {
  const pj = nombre === 'magnus' ? crearMagnus() : nombre === 'alejandro' ? crearMagnito() : crearNull();
  pj.nombre = nombre;
  pj.setExpresion = (e, boca, parp) => pj.head.userData.pintar(e, boca, parp);
  pj.setPose = (p) => aplicarPose(pj, p);
  pj.setSkin = (s) => ponerSkin(pj, s);
  ponerContorno(pj.root, pj.nombre === 'alejandro' ? 0.02 : 0.016);
  pj.setExpresion('neutro'); pj.setPose('reposo');
  return pj;
}
