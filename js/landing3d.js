// 3D de la landing: cuarto de Magnus en la portada + personajes del elenco.
// Si algo falla, la página sigue funcionando con las imágenes de respaldo.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearPersonaje } from './personajes.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(pointer: fine)').matches;
const movil = innerWidth < 700;
const DPR = Math.min(devicePixelRatio || 1, movil ? 1.5 : 2);
const suena = (n) => window.mcSuena && window.mcSuena(n);
const toast = (s) => window.mcToast && window.mcToast(s);

await Promise.all(['400 16px Silkscreen', '700 16px Silkscreen', '400 16px "Archivo Black"', '500 16px "Space Grotesk"'].map((f) => document.fonts.load(f).catch(() => {})));

// ---------- animación de personajes (respirar, flotar, parpadear) ----------
function animar(pj, d, t, k = 0) {
  pj.setPose(d.pose || 'reposo');
  if (pj.flota) {
    pj.root.position.y = 0.06 + Math.sin(t * 2 + k) * 0.05;
    pj.cadera.rotation.z += Math.sin(t * 1.3 + k) * 0.03;
    if (pj.extras.capa) pj.extras.capa.rotation.x = 0.06 + Math.sin(t * 2.4) * 0.05;
    if (pj.extras.estela) pj.extras.estela.rotation.y = t * 0.8;
  } else { pj.torso.scale.y = 1 + Math.sin(t * 2.2) * 0.012; pj.cuello.rotation.x += Math.sin(t * 1.1) * 0.025; }
  pj.cuello.rotation.z += Math.sin(t * 0.9 + k) * 0.02;
  const parp = ((t + k * 0.7) % 3.4) < 0.12 && !['feliz', 'orgullo'].includes(d.expr);
  if (parp !== d._p || d._e !== d.expr) { d._p = parp; d._e = d.expr; pj.setExpresion(d.expr || 'neutro', null, parp); }
}
const sombras = (root) => root.traverse((o) => { if (o.isMesh && !o.userData.esContorno) o.castShadow = true; });

// ======================= PORTADA: cuarto 3D =======================
async function portada() {
  const lienzo = document.getElementById('lienzo');
  const { crear } = await import('./cuarto.js');
  const E = crear();
  const sc = new THREE.Scene(); sc.add(E.root);
  const pjs = (E.personajes || []).map((d, k) => {
    const pj = crearPersonaje(d.id); pj.setExpresion(d.expr || 'neutro'); sombras(pj.root);
    const h = new THREE.Group(); h.position.set(...d.pos); h.rotation.y = d.ry || 0; h.scale.setScalar(d.escala || 1);
    h.add(pj.root); E.root.add(h); return { pj, d: { ...d }, k };
  });
  const r = new THREE.WebGLRenderer({ antialias: false, alpha: true, stencil: true, powerPreference: 'high-performance' });
  r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap;
  r.setPixelRatio(1); lienzo.prepend(r.domElement);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.05, 200);
  const ctl = new OrbitControls(cam, r.domElement);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, enableZoom: false, enablePan: false, maxPolarAngle: Math.PI * 0.49, enabled: fino });

  // planos de cámara que muestra la portada
  const P = E.planos; const elegir = (n) => P.findIndex((p) => p.n === n);
  const MENU = [['Cuarto', elegir('Plano general')], ['Escritorio', elegir('Escritorio')], ['Ventana', elegir('Ventana y ciudad')], ['La Mafia', elegir('La Mafia')]].filter((x) => x[1] >= 0);
  const RUTA = E.recorrido;
  const S = { auto: !reducido, tRec: 0, anim: null, k: MENU[0][1] };
  const caja = document.getElementById('planos');
  caja.innerHTML = MENU.map(([n, i]) => `<button type="button" data-i="${i}">${n}</button>`).join('') + (reducido ? '' : '<button type="button" data-i="rec">Recorrido</button>');
  const marcar = () => caja.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.i === 'rec' ? S.auto : +b.dataset.i === S.k && !S.auto)));
  const ir = (i, inst) => {
    S.k = i; const p = P[i]; const pos = new THREE.Vector3(...p.pos), mira = new THREE.Vector3(...p.mira);
    if (inst) { cam.position.copy(pos); ctl.target.copy(mira); S.anim = null; } else S.anim = { t0: performance.now(), p0: cam.position.clone(), m0: ctl.target.clone(), pos, mira };
    cam.fov = p.fov || 40; cam.updateProjectionMatrix(); marcar();
  };
  caja.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; suena('whoosh'); if (b.dataset.i === 'rec') { S.auto = !S.auto; S.tRec = 0; marcar(); return; } S.auto = false; ir(+b.dataset.i); };
  ctl.addEventListener('start', () => { S.anim = null; if (S.auto) { S.auto = false; marcar(); } });
  ir(MENU[0][1], true);

  // clic en objetos vivos (la ventana cambia la hora, etc.)
  const ray = new THREE.Raycaster(); const m2 = new THREE.Vector2(); let down = null;
  const buscar = (ev) => {
    const b = r.domElement.getBoundingClientRect(); m2.set(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(m2, cam); const h = ray.intersectObjects(E.clic, true); if (!h.length) return null;
    let o = h[0].object; while (o && !o.userData.clic) o = o.parent; return o;
  };
  r.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  r.domElement.addEventListener('pointerup', (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8) {
      const o = buscar(e);
      if (o) { const c = o.userData.clic; const res = c.fn(); suena('pop'); toast(typeof res === 'string' ? res : c.nombre.split(':')[0] + '!'); }
      else if (!fino) { S.auto = false; const j = MENU.findIndex((m) => m[1] === S.k); ir(MENU[(j + 1) % MENU.length][1]); }
    }
    down = null;
  });
  if (fino) r.domElement.addEventListener('pointermove', (e) => { if (!e.buttons) r.domElement.style.cursor = buscar(e) ? 'pointer' : 'grab'; });
  document.getElementById('pista').textContent = fino ? 'Arrastra para mirar. Haz clic en la ventana o en los objetos' : 'Toca la ventana o los objetos. Toca el cuarto para cambiar de cámara';

  const tam = () => { const b = lienzo.getBoundingClientRect(); r.setSize(Math.max(2, Math.round(b.width * DPR)), Math.max(2, Math.round(b.height * DPR)), false); cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); };
  const roPortada = new ResizeObserver(tam); roPortada.observe(lienzo); tam();

  let visible = true;
  const ioPortada = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); ioPortada.observe(lienzo);
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const t0 = performance.now(); let tAnt = t0; let primero = true;
  const bucle = (ahora) => {
    requestAnimationFrame(bucle);
    const dt = Math.max(0, Math.min(0.1, (ahora - tAnt) / 1000)); tAnt = ahora;
    if (!visible || document.hidden) return;
    const t = reducido ? 4 : Math.max(0, ahora - t0) / 1000;
    E.update(t);
    for (const p of pjs) animar(p.pj, p.d, t, p.k);
    if (S.auto) {
      S.tRec += dt; const seg = 5; const k = Math.floor(S.tRec / seg) % (RUTA.length - 1);
      const f = ease(Math.min(1, (S.tRec % seg) / (seg * 0.7))); const a = P[RUTA[k]], b = P[RUTA[k + 1]];
      cam.position.lerpVectors(new THREE.Vector3(...a.pos), new THREE.Vector3(...b.pos), f);
      ctl.target.lerpVectors(new THREE.Vector3(...a.mira), new THREE.Vector3(...b.mira), f);
    } else if (S.anim) {
      const f = ease(Math.min(1, (performance.now() - S.anim.t0) / 1100));
      cam.position.lerpVectors(S.anim.p0, S.anim.pos, f); ctl.target.lerpVectors(S.anim.m0, S.anim.mira, f);
      if (f >= 1) S.anim = null;
    }
    ctl.update(); r.render(sc, cam);
    if (primero) { primero = false; r.domElement.classList.add('ok'); }
  };
  requestAnimationFrame(bucle);
}

// ======================= ELENCO =======================
function elenco() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap; r.setPixelRatio(1);
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight('#FFF4E0', '#4A3A5A', 1.5));
  const key = new THREE.DirectionalLight('#FFF1D6', 2.4); key.position.set(2.5, 4, 3.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1, near: 0.5, far: 12 }); sc.add(key);
  const rim = new THREE.DirectionalLight('#B9A4FF', 1.1); rim.position.set(-3, 2.5, -3); sc.add(rim);
  const rojo = new THREE.DirectionalLight('#FF3A5A', 0); rojo.position.set(3, 1.5, -2.5); sc.add(rojo);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), new THREE.ShadowMaterial({ opacity: 0.35 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; sc.add(suelo);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.55, 12), new THREE.MeshBasicMaterial({ color: '#101018', transparent: true, opacity: 0.25 })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.003; sc.add(blob);
  const cam = new THREE.PerspectiveCamera(22, 7 / 8, 0.1, 50);

  const CARAS = {
    magnus: [['feliz', 'saludar'], ['juicio', 'pensar'], ['sorpresa', 'manosCabeza'], ['orgullo', 'orgullo'], ['duda', 'preguntar'], ['susurro', 'susurrar']],
    alejandro: [['feliz', 'celebrar'], ['orgullo', 'orgullo'], ['panico', 'manosCabeza'], ['sorpresa', 'saludar'], ['llanto', 'reposo'], ['duda', 'preguntar']],
    dario: [['juicio', 'amenazar'], ['susurro', 'susurrar'], ['enojo', 'reposo'], ['feliz', 'aparecer'], ['duda', 'pensar']],
  };
  const SKINS = [null, 'cartero', 'mago', 'hacker', 'obrero', 'navidad'];
  const NOM_SKIN = { cartero: 'Magnito cartero', mago: 'Magnito mago', hacker: 'Magnito hacker', obrero: 'Magnito obrero', navidad: 'Magnito navideño' };
  const cards = [...document.querySelectorAll('.pj')];
  const L = cards.map((card, k) => {
    const vis = card.querySelector('.vis'); const id = vis.dataset.pj; const info = window.mcPJ[k];
    const pj = crearPersonaje(id); sombras(pj.root);
    const g = new THREE.Group(); g.add(pj.root);
    const cv = document.createElement('canvas'); vis.querySelector('.fb').replaceWith(cv);
    const box = new THREE.Box3().setFromObject(pj.root);
    const o = { card, vis, cv, ctx: cv.getContext('2d'), pj, g, id, info, box, d: { expr: CARAS[id][0][0], pose: CARAS[id][0][1] }, i: 0, skin: 0, yaw: -0.35, giro: 0, golpe: -9, visible: false, k: k * 1.7 };
    const cambiar = () => {
      o.i = (o.i + 1) % CARAS[id].length; [o.d.expr, o.d.pose] = CARAS[id][o.i]; o.golpe = performance.now() / 1000;
      const gl = vis.querySelector('.glob'); gl.textContent = info.frases[o.i % info.frases.length]; gl.style.transform = 'scale(1.06) rotate(-1deg)'; setTimeout(() => (gl.style.transform = ''), 160);
      suena(id === 'dario' ? 'crac' : 'pop');
    };
    // arrastrar para girar, tocar para cambiar
    let ini = null;
    vis.addEventListener('pointerdown', (e) => { ini = { x: e.clientX, y: e.clientY, yaw: o.yaw, mov: false }; if (fino) vis.setPointerCapture(e.pointerId); });
    vis.addEventListener('pointermove', (e) => { if (!ini) return; const dx = e.clientX - ini.x; if (Math.abs(dx) > 6) ini.mov = true; if (ini.mov) o.yaw = ini.yaw + dx * 0.012; });
    vis.addEventListener('pointerup', () => { if (ini && !ini.mov) cambiar(); ini = null; });
    vis.addEventListener('pointercancel', () => { ini = null; });
    vis.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cambiar(); } });
    card.querySelector('.ctls').addEventListener('click', (e) => {
      const a = e.target.closest('button')?.dataset.acc; if (!a) return;
      if (a === 'cara') cambiar();
      if (a === 'girar') { o.giro = performance.now() / 1000; suena('whoosh'); }
      if (a === 'skin') { o.skin = (o.skin + 1) % SKINS.length; pj.setSkin(SKINS[o.skin]); sombras(pj.root); suena('ding'); vis.querySelector('.glob').textContent = SKINS[o.skin] ? NOM_SKIN[SKINS[o.skin]] + ' listo para trabajar.' : info.frases[0]; }
    });
    return o;
  });
  const ioElenco = new IntersectionObserver((en) => { for (const e of en) { const o = L.find((x) => x.vis === e.target); if (o) o.visible = e.isIntersecting; } }, { rootMargin: '80px' });
  L.forEach((o) => ioElenco.observe(o.vis));

  function pintar(o, t, w, h) {
    sc.add(o.g);
    o.g.rotation.y = o.yaw + (reducido ? 0 : Math.sin(t * 0.5 + o.k) * 0.25);
    const dg = t - o.giro; if (dg < 1.2) o.g.rotation.y += Math.PI * 2 * (1 - Math.pow(1 - dg / 1.2, 3));
    const dgl = t - o.golpe; const s = dgl < 0.35 ? 1 + Math.sin((dgl / 0.35) * Math.PI) * 0.08 : 1; o.g.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
    animar(o.pj, o.d, reducido ? 2 : t, o.k);
    const malo = o.id === 'dario'; rojo.intensity = malo ? 2.6 : 0; rim.intensity = malo ? 2.2 : 1.1;
    blob.visible = !!o.pj.flota; suelo.visible = !o.pj.flota;
    const b = o.box; const alto = b.max.y - Math.min(0, b.min.y); const cy = (b.max.y + Math.min(0, b.min.y)) / 2;
    cam.aspect = w / h; const fov = (cam.fov * Math.PI) / 180;
    const dist = Math.max((alto * 0.64) / Math.tan(fov / 2), ((b.max.x - b.min.x) * 0.7) / (Math.tan(fov / 2) * cam.aspect));
    cam.position.set(0, cy + dist * 0.09, dist); cam.lookAt(0, cy - alto * 0.02, 0); cam.updateProjectionMatrix();
    if (r.domElement.width !== w || r.domElement.height !== h) r.setSize(w, h, false);
    r.render(sc, cam);
    sc.remove(o.g);
  }
  const t0 = performance.now();
  const bucle = (ahora) => {
    requestAnimationFrame(bucle);
    if (document.hidden) return;
    const t = Math.max(0, ahora - t0) / 1000;
    for (const o of L) {
      if (!o.visible) continue;
      const w = Math.round(o.vis.clientWidth * DPR), h = Math.round(o.vis.clientHeight * DPR);
      if (w < 4 || h < 4) continue;
      if (o.cv.width !== w || o.cv.height !== h) { o.cv.width = w; o.cv.height = h; }
      pintar(o, t, w, h);
      o.ctx.clearRect(0, 0, w, h); o.ctx.drawImage(r.domElement, 0, 0);
    }
  };
  requestAnimationFrame(bucle);

  // fotos fijas para Magnito que sigue el cursor y para Null en la papelera
  const foto = (o, w, h, expr, pose) => { const d0 = { ...o.d }; Object.assign(o.d, { expr, pose }); const y = o.yaw; o.yaw = -0.2; pintar(o, 1.2, w, h); const u = r.domElement.toDataURL('image/png'); Object.assign(o.d, d0); o.yaw = y; return u; };
  const nul = L.find((o) => o.id === 'dario'); if (nul) document.getElementById('nullImg').src = foto(nul, 280, 320, 'juicio', 'amenazar');
  const mag = L.find((o) => o.id === 'alejandro');
  if (mag && fino && !reducido) {
    const img = document.getElementById('fantasma'); img.src = foto(mag, 140, 160, 'feliz', 'saludar');
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, quieto = 0;
    addEventListener('pointermove', (e) => { tx = e.clientX + 26; ty = e.clientY + 18; quieto = performance.now(); img.style.opacity = '1'; }, { passive: true });
    document.addEventListener('pointerleave', () => (img.style.opacity = '0'));
    const sigue = () => {
      requestAnimationFrame(sigue);
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      const t = performance.now() / 1000;
      img.style.transform = `translate(${x}px,${y + Math.sin(t * 3) * 5}px) rotate(${Math.max(-14, Math.min(14, (tx - x) * 0.15))}deg)`;
      if (performance.now() - quieto > 4000) img.style.opacity = '0.35';
    };
    sigue();
  }
}

try { elenco(); } catch (e) { console.error('elenco 3D', e); document.querySelectorAll('.pj .fb').forEach((f) => (f.textContent = 'El 3D no cargó en este navegador')); }
if (!(navigator.connection && navigator.connection.saveData)) {
  try { await portada(); } catch (e) { console.error('portada 3D', e); document.getElementById('pista').textContent = 'Vista del cuarto de Magnus'; }
} else document.getElementById('pista').textContent = 'Modo ahorro de datos: vista fija';
window.__listo = true;
