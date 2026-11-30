// HESITATE · shared low-poly objects (used by index.html and every lesson)
// Needs three.js (vendor/three.min.js, r128) loaded first.
(function(){
// ---------- low-poly objects ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = c => new THREE.MeshPhongMaterial({ color: c, flatShading: true, shininess: 0 });
const M = (geo, c) => new THREE.Mesh(geo, mat(c));

function buildShark(){
  const g = new THREE.Group();
  const body = M(new THREE.SphereGeometry(1, 8, 6), '#3e6f93'); body.scale.set(1.9, .62, .72); g.add(body);
  const belly = M(new THREE.SphereGeometry(1, 8, 5), '#e9e3d6'); belly.scale.set(1.62, .4, .58); belly.position.set(.15, -.2, 0); g.add(belly);
  const dorsal = M(new THREE.ConeGeometry(.32, .95, 3), '#335d7c'); dorsal.position.set(-.1, .75, 0); dorsal.rotation.z = -.4; g.add(dorsal);
  const tailU = M(new THREE.ConeGeometry(.22, 1.05, 3), '#335d7c'); tailU.position.set(-2.05, .4, 0); tailU.rotation.z = .8; g.add(tailU);
  const tailL = M(new THREE.ConeGeometry(.18, .7, 3), '#335d7c'); tailL.position.set(-1.95, -.25, 0); tailL.rotation.z = 2.4; g.add(tailL);
  const mouth = M(new THREE.SphereGeometry(1, 6, 3), '#6b2a2a'); mouth.scale.set(.32, .07, .34); mouth.position.set(1.55, -.2, 0); g.add(mouth);
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + i * 0.3, t = M(new THREE.ConeGeometry(.055, .16, 3), '#f8f4ea');
    t.position.set(1.55 + Math.cos(a) * .26, -.16, Math.sin(a) * .3); t.rotation.z = Math.PI; g.add(t);
  }
  for (const s of [-1, 1]) {
    const fin = M(new THREE.ConeGeometry(.2, .8, 3), '#335d7c'); fin.position.set(.35, -.38, s * .6); fin.rotation.set(s * 1.1, 0, 2.3); g.add(fin);
    const eye = M(new THREE.SphereGeometry(.075, 5, 4), '#1f1a16'); eye.position.set(1.32, .14, s * .44); g.add(eye);
  }
  g.scale.setScalar(.78); g.rotation.x = .1;
  return g;
}
function buildDandelion(){
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([V(0, -1.6, 0), V(.14, -.8, 0), V(-.06, 0, 0), V(0, .45, 0)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, .045, 4), mat('#5d7f4c')));
  const core = M(new THREE.IcosahedronGeometry(.14, 0), '#c9b98f'); core.position.y = .5; g.add(core);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 1), new THREE.MeshPhongMaterial({ color: '#f6f2ea', flatShading: true, shininess: 0, transparent: true, opacity: .32 }));
  shell.position.y = .5; g.add(shell);
  const ico = new THREE.IcosahedronGeometry(.82, 1), pos = ico.attributes.position, seen = new Set(), pts = [];
  for (let i = 0; i < pos.count; i++) {
    const v = V(pos.getX(i), pos.getY(i), pos.getZ(i)), k = v.toArray().map(n => n.toFixed(2)).join();
    if (seen.has(k)) continue; seen.add(k);
    pts.push(V(0, .5, 0), v.clone().add(V(0, .5, 0)));
    const tip = M(new THREE.TetrahedronGeometry(.06, 0), '#ffffff'); tip.position.copy(v).add(V(0, .5, 0)); g.add(tip);
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#b3a792' })));
  for (const s of [-1, 1]) { const leaf = M(new THREE.ConeGeometry(.16, 1, 3), '#5d7f4c'); leaf.position.set(s * .3, -1.3, 0); leaf.rotation.z = -s * .9; leaf.scale.z = .3; g.add(leaf); }
  g.position.y = .25;
  return g;
}
function buildSoil(){
  const g = new THREE.Group();
  const layers = [[.26, '#7a5b42'], [.16, '#3e6f93'], [.2, '#d69a2a'], [.14, '#8a5a90'], [.22, '#c4553f'], [.2, '#c9a77c']];
  let y = -.6;
  layers.forEach(([h, c], li) => {
    const geo = new THREE.BoxGeometry(1.5, h, 1.5, 3, 1, 3), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + (Math.sin(p.getX(i) * 4 + li) * .03 + Math.cos(p.getZ(i) * 5 - li) * .025));
    geo.computeVertexNormals();
    const m = M(geo, c); m.position.y = y + h / 2; g.add(m); y += h;
  });
  for (let i = 0; i < 7; i++) {
    const gr = M(new THREE.ConeGeometry(.05, .26 + Math.random() * .16, 3), '#5d7f4c');
    gr.position.set(-.55 + Math.random() * 1.1, y + .12, -.55 + Math.random() * 1.1); gr.rotation.z = (Math.random() - .5) * .5; g.add(gr);
  }
  g.rotation.x = .18;
  return g;
}

const BUILD = { shark: buildShark, dandelion: buildDandelion, soil: buildSoil };
const SPIN = { shark: .006, dandelion: .008, soil: .01 };

// One object in its own small pixelated canvas: same lights, camera and pixel ratio everywhere.
// The canvas needs CSS `image-rendering: pixelated` and a fixed CSS width/height.
function createView(canvas, key){
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(.5);
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, .62));
  const dl = new THREE.DirectionalLight(0xffffff, .75); dl.position.set(2, 3, 2.5); scene.add(dl);
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 50); cam.position.set(0, .7, 6.2); cam.lookAt(0, 0, 0);
  const obj = BUILD[key](); scene.add(obj);
  const baseY = obj.position.y, spin = SPIN[key], ph = Object.keys(BUILD).indexOf(key);
  const view = {
    renderer, scene, cam, obj,
    resize(){ const w = canvas.clientWidth; renderer.setSize(w, w, false); },
    // slow turn + gentle bob; dt in ms
    tick(now, dt){
      obj.rotation.y += spin * dt / 16;
      obj.position.y = Math.sin(now / 900 + ph) * .05 + baseY;
      renderer.render(scene, cam);
    }
  };
  view.resize();
  return view;
}

// For lessons: put the object in a canvas and keep it turning.
function mount(canvas, key){
  const view = createView(canvas, key);
  let t0 = performance.now();
  (function loop(now){ const dt = Math.min(100, now - t0); t0 = now; view.tick(now, dt); requestAnimationFrame(loop); })(t0);
  addEventListener('resize', () => view.resize());
  return view;
}

window.HesitateObjects = { buildShark, buildDandelion, buildSoil, createView, mount };
})();
