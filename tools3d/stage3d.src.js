// The live stage behind the page: one venue, one camera that moves as you scroll.
// Gear is modelled in Blender (tools3d/build.py). Build: see tools3d/README.md.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 60rem)').matches;

function start() {
  const canvas = document.createElement('canvas');
  canvas.id = 'stage3d';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !/[?&]gl=1/.test(location.search) });
  } catch { return; }
  let ratio = Math.min(devicePixelRatio, phone ? 1.25 : 1.5);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !phone;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050507);
  scene.fog = new THREE.FogExp2(0x07070a, 0.055);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.16;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0x8090b0, 0x140c08, 0.35));
  const key = new THREE.SpotLight(0xffe6d0, 90, 20, 0.85, 0.7, 1.7);
  key.position.set(1.5, 5.5, 5.5);
  key.target.position.set(0, 0.4, -0.5);
  key.castShadow = !phone;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  scene.add(key, key.target);
  const side = [-1, 1].map(s => {
    const l = new THREE.SpotLight(0xffffff, 80, 14, 0.75, 0.8, 1.6);
    l.position.set(s * 5.5, 2.4, 1.6);
    l.target.position.set(s * 1.5, 0.8, -1);
    scene.add(l, l.target);
    return l;
  });
  const back = new THREE.PointLight(0xffffff, 14, 8, 1.8);
  back.position.set(0, 1.6, -2.6);
  scene.add(back);

  // ---------- beams: a soft cone hanging from every moving head ----------
  const coneGeo = new THREE.CylinderGeometry(0.07, 0.62, 4.6, 32, 1, true).translate(0, -2.3, 0);
  const beamMat = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { tint: { value: new THREE.Color() }, power: { value: 1 }, time: { value: 0 } },
    vertexShader: `varying vec3 n; varying vec3 v; varying float h; varying vec3 w;
      void main(){ h = -position.y / 4.6; n = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position,1.); v = -mv.xyz; w = (modelMatrix*vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 tint; uniform float power, time; varying vec3 n; varying vec3 v; varying float h; varying vec3 w;
      void main(){ float edge = pow(abs(dot(normalize(n), normalize(v))), 2.2);
        float smoke = .8 + .2*sin(w.x*3.1 + w.y*2.3 - time*.7)*sin(w.y*4.7 + w.z*2.9 + time*.43);
        float a = edge * pow(1.-h, 1.5) * smoothstep(0., .03, h) * smoke * power;
        gl_FragColor = vec4(tint * a * .3, 1.); }`,
  });

  // ---------- haze motes ----------
  const count = phone ? 250 : 700;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 11;
    pos[i * 3 + 1] = Math.random() * 4;
    pos[i * 3 + 2] = (Math.random() - 0.6) * 6;
  }
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const d = dot.getContext('2d'), grad = d.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(1, '#fff0');
  d.fillStyle = grad;
  d.fillRect(0, 0, 32, 32);
  const motes = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)),
    new THREE.PointsMaterial({ size: 0.028, map: new THREE.CanvasTexture(dot), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(motes);

  const beams = [], heads = [];
  let hero, riser;

  function build(kit) {
    // the drum heads are the brightest thing on stage and sit behind text
    kit.traverse(m => { if (m.isMesh && /skin|cream/.test(m.material.name)) m.material.color.multiplyScalar(0.3); });
    const get = n => kit.getObjectByName(n);
    const add = (name, x, y, z, ry = 0, s = 1) => {
      const o = get(name).clone(true);
      o.position.set(x, y, z);
      o.rotation.set(0, ry, 0);
      o.scale.setScalar(s);
      o.traverse(m => { if (m.isMesh) { m.castShadow = name != 'deck'; m.receiveShadow = true; } });
      scene.add(o);
      return o;
    };
    add('deck', 0, 0, -0.5);
    for (const s of [-1, 1]) {
      add('amp', s * 2.15, 0, -1.25, -s * 0.16);
      add('amp', s * 3.2, 0, -0.75, -s * 0.34);
      add('wedge', s * 1.25, 0, 0.95, s * 0.22);
    }
    add('drums', 0, 0.16, -1.7);
    riser = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 1.3), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.6, metalness: 0.4 }));
    riser.position.set(0, 0.08, -1.65);
    riser.receiveShadow = true;
    scene.add(riser);
    add('mic', -0.55, 0, 0.35);
    add('stand', 1.3, 0, 0.45, -0.25);
    hero = add('guitar', 1.3, 0.73, 0.45, -0.25);
    hero.rotation.set(-0.16, -0.25, 0.04);
    for (const x of [-4, -2, 0, 2, 4]) add('truss', x, 3.25, -1.2);
    [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].forEach((x, i) => {
      const h = add('lamp', x, 2.93, -1.15);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.086, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false }));
      lens.position.y = -0.168;
      const beam = new THREE.Mesh(coneGeo, beamMat());
      beam.position.y = -0.17;
      h.add(lens, beam);
      h.userData = { x, i, lens };
      heads.push(h);
      beams.push(beam.material);
    });
  }

  // ---------- theme colours ----------
  const accent = new THREE.Color('#e4572e'), partner = new THREE.Color('#4a7dff'), aim = new THREE.Color(), aim2 = new THREE.Color(), hsl = {};
  function readTheme() {
    aim.set(getComputedStyle(root).getPropertyValue('--accent').trim() || '#e4572e');
    aim.getHSL(hsl, THREE.SRGBColorSpace);
    // the second colour sits across the wheel: cool against warm themes, warm against cool ones
    const warm = hsl.h < 0.2 || hsl.h > 0.85;
    aim2.setHSL(warm ? 0.61 : 0.07, 0.8, 0.58, THREE.SRGBColorSpace);
  }
  function tint() {
    side[0].color.copy(accent);
    side[1].color.copy(partner);
    back.color.copy(accent);
    heads.forEach(h => {
      const c = h.userData.i % 2 ? partner : accent;
      h.userData.lens.material.color.copy(c).lerp(new THREE.Color(1, 1, 1), 0.55).multiplyScalar(phone ? 1.1 : 1.9);
      beams[h.userData.i].uniforms.tint.value.copy(c);
    });
  }

  // ---------- the camera path: one shot per part of the page ----------
  // from, look-at, how bright the stage is while this part is read
  const SHOTS = {
    hero: [[0, 1.55, 5.9], [0, 1.45, -0.6], 0.85],
    themes: [[-3.6, 1.5, 3.4], [-1.6, 1.35, -1], 0.48],
    play: [[0, 3.1, 4.6], [0, 2.2, -1], 0.3],
    songs: [[1.9, 1.35, 1.7], [-0.15, 0.8, -1.7], 0.55],
    controllers: [[-1.0, 1.0, 2.9], [1.5, 0.85, -0.3], 0.55],
    features: [[0, 0.5, 2.8], [0, 1.95, -1.2], 0.46],
    stage: [[3.7, 0.75, 2.6], [1.0, 1.1, -1.2], 0.55],
    download: [[1.05, 1.02, 2.45], [0.72, 0.8, 0.3], 0.8],
  };
  let stops = [];
  function measure() {
    const rtl = root.dir == 'rtl';
    stops = Object.entries(SHOTS).map(([id, [from, to, light]]) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const box = el.getBoundingClientRect(), y = id == 'hero' ? 0 : box.top + scrollY + Math.min(box.height, innerHeight) / 2 - innerHeight / 2;
      const f = new THREE.Vector3(...from), t = new THREE.Vector3(...to);
      // keep the guitar beside the download card, on the side the text is not
      if (id == 'download' && innerWidth > innerHeight) {
        const shift = (rtl ? -1 : 1) * -0.95;
        f.x += shift; t.x += shift;
      }
      return { y, f, t, light };
    }).filter(Boolean);
  }
  const from = new THREE.Vector3(0, 2.1, 7.6), look = new THREE.Vector3(0, 1.5, -0.6);
  const wantFrom = new THREE.Vector3(), wantLook = new THREE.Vector3();
  let light = 0, wantLight = 1;
  function aimCamera() {
    let i = 0;
    while (i < stops.length - 2 && scrollY > stops[i + 1].y) i++;
    const a = stops[i], b = stops[i + 1] || a;
    let k = THREE.MathUtils.clamp((scrollY - a.y) / Math.max(1, b.y - a.y), 0, 1);
    k = k * k * (3 - 2 * k);
    wantFrom.lerpVectors(a.f, b.f, k);
    wantLook.lerpVectors(a.t, b.t, k);
    wantLight = a.light + (b.light - a.light) * k;
  }

  let composer, bloom;
  function resize() {
    const w = innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // hold about the same width of stage on narrow screens
    camera.fov = THREE.MathUtils.clamp(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(33)) / camera.aspect) * 180 / Math.PI, 36, 66);
    camera.updateProjectionMatrix();
    composer?.setPixelRatio(ratio);
    composer?.setSize(w, h);
    measure();
    aimCamera();
  }

  const mouse = { x: 0, y: 0 }, soft = { x: 0, y: 0 };
  let last = 0, frame = 0, slow = 0, seen = 0;
  function draw(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    const gap = now - last;
    last = now;
    const t = calm ? 4 : now / 1000;
    const k = calm ? 1 : 1 - Math.exp(-dt * 3.2);
    aimCamera();
    from.lerp(wantFrom, k);
    look.lerp(wantLook, k);
    light += (wantLight - light) * k;
    accent.lerp(aim, k);
    partner.lerp(aim2, k);
    soft.x += (mouse.x - soft.x) * k;
    soft.y += (mouse.y - soft.y) * k;
    tint();
    camera.position.set(from.x + soft.x * 0.28 + (calm ? 0 : Math.sin(t * 0.21) * 0.05), from.y - soft.y * 0.14 + (calm ? 0 : Math.sin(t * 0.17) * 0.03), from.z);
    camera.lookAt(look);
    renderer.toneMappingExposure = (phone ? 0.75 : 0.92) * light;
    heads.forEach(h => {
      const { x, i } = h.userData;
      h.rotation.set(0.3 + Math.sin(t * 0.37 + i * 1.7) * 0.2, 0, -x * 0.09 + Math.sin(t * 0.29 + i * 2.3) * 0.26);
      const u = beams[i].uniforms;
      u.time.value = t;
      u.power.value = 0.75 + 0.25 * Math.sin(t * 1.1 + i * 0.9);
    });
    motes.position.y = (t * 0.02) % 0.4;
    motes.rotation.y = Math.sin(t * 0.05) * 0.08;
    if (composer) composer.render(); else renderer.render(scene, camera);

    // a machine that cannot keep up gets a lighter picture, once
    if (!calm && seen++ > 30 && slow >= 0) {
      slow += gap > 40 ? 1 : 0;
      if (seen > 150) {
        if (slow > 60) { composer = null; ratio = 1; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; key.castShadow = false; resize(); }
        slow = -1;
      }
    }
    if (!calm) queue();
  }
  function queue() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  new GLTFLoader().load('3d/stage.glb?v=1', gltf => {
    build(gltf.scene);
    readTheme();
    accent.copy(aim);
    partner.copy(aim2);
    document.body.prepend(canvas);
    root.classList.add('has-stage');
    document.getElementById('stage-light')?.remove();
    if (!phone) {
      composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.45, 0.45, 0.9);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }
    resize();
    from.copy(wantFrom).add(new THREE.Vector3(0, 0.6, 1.8));
    look.copy(wantLook);
    queue();
    requestAnimationFrame(() => canvas.classList.add('on'));

    addEventListener('resize', () => { resize(); queue(); });
    addEventListener('scroll', queue, { passive: true });
    document.addEventListener('visibilitychange', queue);
    new ResizeObserver(() => { measure(); queue(); }).observe(document.body);
    new MutationObserver(() => { readTheme(); setTimeout(() => { readTheme(); queue(); }, 750); measure(); queue(); })
      .observe(root, { attributes: true, attributeFilter: ['data-theme-id', 'dir', 'style'] });
    if (!calm) addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  }, undefined, () => renderer.dispose());
}

// Save-Data visitors keep the still picture.
if (!navigator.connection?.saveData) start();
