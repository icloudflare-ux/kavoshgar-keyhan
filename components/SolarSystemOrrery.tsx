import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Maximize2, Pause, Play, RotateCcw, Orbit } from 'lucide-react';
import { solarSystemPlanets } from '../data/planetData';
import './solar3d.css';
import { buildAlienShip } from './alienShip';
import { earthGreeting, globePoint } from './earthGreeting';
import { shipJourneyOffset, JOURNEY_DURATION, ARRIVAL, DEPARTURE } from './shipJourney';
import { solarVertex, solarFragment, coronaFragment, filamentVertex, filamentFragment } from './solarShaders';
import { orbitalDays, rotationDays, angularRate, REALTIME_DAYS_PER_SECOND } from '../data/orbitalMotion';

// Major moons only. Display radii and orbital spacing are deliberately enlarged.
const GulfCinematic = lazy(() => import('./GulfCinematic'));
const satellites = [
  { id: 'phobos', name: 'فوبوس', parent: 'mars', period: '۷٫۷ ساعت', size: .12 },
  { id: 'deimos', name: 'دیموس', parent: 'mars', period: '۳۰٫۳ ساعت', size: .09 },
  { id: 'io', name: 'آیو', parent: 'jupiter', period: '۱٫۷۷ روز', size: .24 },
  { id: 'europa', name: 'اروپا', parent: 'jupiter', period: '۳٫۵۵ روز', size: .22 },
  { id: 'ganymede', name: 'گانیمد', parent: 'jupiter', period: '۷٫۱۵ روز', size: .34 },
  { id: 'callisto', name: 'کالیستو', parent: 'jupiter', period: '۱۶٫۶۹ روز', size: .31 },
  { id: 'mimas', name: 'میماس', parent: 'saturn', period: '۰٫۹۴ روز', size: .12 },
  { id: 'enceladus', name: 'انسلادوس', parent: 'saturn', period: '۱٫۳۷ روز', size: .15 },
  { id: 'tethys', name: 'تتیس', parent: 'saturn', period: '۱٫۸۹ روز', size: .18 },
  { id: 'dione', name: 'دیون', parent: 'saturn', period: '۲٫۷۴ روز', size: .18 },
  { id: 'rhea', name: 'رئا', parent: 'saturn', period: '۴٫۵۲ روز', size: .2 },
  { id: 'titan', name: 'تیتان', parent: 'saturn', period: '۱۵٫۹۵ روز', size: .33 },
  { id: 'iapetus', name: 'یاپتوس', parent: 'saturn', period: '۷۹٫۳۲ روز', size: .2 },
  { id: 'miranda', name: 'میراندا', parent: 'uranus', period: '۱٫۴۱ روز', size: .12 },
  { id: 'ariel', name: 'آریل', parent: 'uranus', period: '۲٫۵۲ روز', size: .18 },
  { id: 'umbriel', name: 'آمبریل', parent: 'uranus', period: '۴٫۱۴ روز', size: .18 },
  { id: 'titania', name: 'تیتانیا', parent: 'uranus', period: '۸٫۷۱ روز', size: .21 },
  { id: 'oberon', name: 'اوبرون', parent: 'uranus', period: '۱۳٫۴۶ روز', size: .2 },
  { id: 'triton', name: 'تریتون', parent: 'neptune', period: '۵٫۸۸ روز، پس‌گرد', size: .25 },
];
const satelliteIds = new Set(satellites.map(moon => moon.id));
const planetMaps: Record<string, string> = {
  mercury: 'mercurymap.jpg', venus: 'venusmap.jpg', mars: 'marsmap1k.jpg',
  jupiter: 'jupitermap.jpg', saturn: 'saturnmap.jpg', uranus: 'uranusmap.jpg', neptune: 'neptunemap.jpg',
};

const celestialBodies = [...solarSystemPlanets,
  { id: 'uranus', name: 'اورانوس', symbol: '♅', radius: 340, size: 10, speed: 10000, color: '#80c7ce', description: 'در طالع‌بینی مدرن، نماد نوآوری و تغییر ناگهانی دانسته می‌شود؛ جزو هفت جرم سیاره‌ای سنتی نیست.' },
  { id: 'neptune', name: 'نپتون', symbol: '♆', radius: 380, size: 10, speed: 20000, color: '#3468d8', description: 'در طالع‌بینی مدرن با خیال و رؤیا پیوند داده می‌شود؛ این نسبت‌ها نمادین‌اند و جزو نجوم علمی نیستند.' },
  { id: 'moon', name: 'ماه', symbol: '☽', radius: 0, size: 2, speed: 27.3, color: '#b0aaa4', description: 'در احکام نجوم سنتی، ماه با دگرگونی، احساسات و چرخه‌های زمانی پیوند دارد و در برخی مکاتب سعد اصغر دانسته می‌شود. این تعبیرها شواهد علمی برای اثرگذاری بر سرنوشت نیستند.' },
];
for (const moon of satellites) celestialBodies.push({
  id: moon.id, name: moon.name, symbol: '☽', radius: 0, size: moon.size, speed: 1,
  color: '#b6afa4', description: 'برای این قمر، انتساب مستقلی در نظام هفت‌جرمی احکام نجوم سنتی ارائه نمی‌شود.',
});
const measurements: Record<string, [string, string]> = {
  sun: ['۱٬۳۹۲٬۷۰۰ کیلومتر', 'مرکز منظومهٔ شمسی'], mercury: ['۴٬۸۷۹ کیلومتر', '۵۷٫۹ میلیون کیلومتر'],
  venus: ['۱۲٬۱۰۴ کیلومتر', '۱۰۸٫۲ میلیون کیلومتر'], earth: ['۱۲٬۷۴۲ کیلومتر', '۱۴۹٫۶ میلیون کیلومتر'],
  mars: ['۶٬۷۷۹ کیلومتر', '۲۲۷٫۹ میلیون کیلومتر'], jupiter: ['۱۳۹٬۸۲۰ کیلومتر', '۷۷۸٫۶ میلیون کیلومتر'],
  saturn: ['۱۱۶٬۴۶۰ کیلومتر', '۱٫۴۳ میلیارد کیلومتر'], uranus: ['۵۰٬۷۲۴ کیلومتر', '۲٫۸۷ میلیارد کیلومتر'],
  neptune: ['۴۹٬۲۴۴ کیلومتر', '۴٫۵۰ میلیارد کیلومتر'], moon: ['۳٬۴۷۴ کیلومتر', '۳۸۴٬۴۰۰ کیلومتر از زمین'],
};

const facts: Record<string, [string, string, string]> = {
  moon: ['قمر طبیعی زمین', '۲۷٫۳ روز زمینی به دور زمین', 'سطح سنگی و دهانه‌دار؛ دورهٔ فازهای ماه حدود ۲۹٫۵ روز است. چرخش هم‌زمان سبب می‌شود تقریباً یک روی ماه را از زمین ببینیم.'],
  sun: ['ستارهٔ مرکزی منظومه', '۵٬۵۰۰ درجهٔ سانتی‌گراد در سطح', 'پلاسمای داغ؛ عمدتاً هیدروژن و هلیوم. انرژی در هسته با همجوشی تولید می‌شود. حلقه‌های مغناطیسی و شراره‌ها در جو خورشید رخ می‌دهند؛ حلقه‌های متحرک این مدل نمایش هنری فعالیت خورشیدی‌اند، نه دادهٔ زنده یا انفجار هسته.'],
  mercury: ['سیارهٔ سنگی', '۸۸ روز زمینی', 'سطح پر از دهانه‌های برخوردی'],
  venus: ['سیارهٔ سنگی', '۲۲۵ روز زمینی', 'جو ضخیم دی‌اکسید کربن و ابرهای اسیدی'],
  earth: ['سیارهٔ سنگی', '۳۶۵٫۲۵ روز زمینی', 'اقیانوس‌های آب مایع و جو نیتروژن–اکسیژن'],
  mars: ['سیارهٔ سنگی', '۶۸۷ روز زمینی', 'اکسید آهن، دشت‌های سنگی و کلاهک‌های قطبی'],
  jupiter: ['غول گازی', '۱۱٫۹ سال زمینی', 'نوارهای ابری و طوفان لکهٔ سرخ بزرگ'],
  saturn: ['غول گازی', '۲۹٫۵ سال زمینی', 'حلقه‌های گسترده از ذرات یخ و سنگ'],
  uranus: ['غول یخی', '۸۴ سال زمینی', 'رنگ آبی–سبز ناشی از متان در جو'],
  neptune: ['غول یخی', '۱۶۵ سال زمینی', 'جو متان‌دار با بادهای بسیار سریع'],
};

for (const moon of satellites) {
  const parent = celestialBodies.find(body => body.id === moon.parent)!;
  facts[moon.id] = ['قمر طبیعی ' + parent.name, moon.period + ' زمینی',
    'این قمر به دور ' + parent.name + ' می‌گردد. شکل و بافت این مدل تقریبی است و نقشهٔ واقعی سطح این قمر نیست.'];
  measurements[moon.id] = ['در این مدل درج نشده', 'فاصلهٔ نمایشی، غیرمقیاسی'];
}

// Procedural illustration, not photographic or geographically accurate imagery.
function surface(id: string) {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const context = canvas.getContext('2d')!;
  const palettes: Record<string, string[]> = {
    sun: ['#ffad22', '#ffd359', '#de6410'], mercury: ['#99928a', '#5f5b58', '#b0a79d'],
    venus: ['#cdb278', '#f0d69b', '#9e804e'], earth: ['#10497f', '#0e6394', '#398050'],
    mars: ['#bd6941', '#873b29', '#dc9162'], jupiter: ['#d4b896', '#89604a', '#efdbc1'],
    saturn: ['#ccb78a', '#9c895f', '#e5d5ac'], uranus: ['#80c7ce', '#a2d9da', '#69aab8'], neptune: ['#234bba', '#3468d8', '#152e79'], moon: ['#a39d96', '#4f4c49', '#cbc4b8'],
  };
  const colors = palettes[id] || palettes.mercury;
  context.fillStyle = colors[0]; context.fillRect(0, 0, 1024, 512);
  let seed = 42; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  if (id === 'sun') {
    // Fine photospheric granulation, not the horizontal bands of gas giants.
    const image = context.createImageData(1024, 512);
    for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) {
      const u = x / 1024 * Math.PI * 2, v = y / 512 * Math.PI;
      const nx = Math.cos(u) * Math.sin(v), ny = Math.sin(u) * Math.sin(v), nz = Math.cos(v);
      const broad = Math.sin(nx * 23 + Math.sin(ny * 19)) * Math.cos(nz * 27 + ny * 11);
      const grain = Math.sin(nx * 370 + Math.sin(ny * 260) * 2) * Math.sin(nz * 330 + ny * 220);
      const intensity = .84 + broad * .045 + grain * .08 + (random() - .5) * .08;
      const offset = (y * 1024 + x) * 4;
      image.data[offset] = Math.min(255, 255 * intensity);
      image.data[offset + 1] = 180 * intensity;
      image.data[offset + 2] = 74 * intensity;
      image.data[offset + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    for (let i = 0; i < 14; i++) {
      const x = 20 + random() * 984, y = 190 + random() * 130, r = 2 + random() * 4;
      const spot = context.createRadialGradient(x, y, 0, x, y, r * 2);
      spot.addColorStop(0, 'rgba(45,28,17,.85)'); spot.addColorStop(.4, 'rgba(72,43,23,.65)');
      spot.addColorStop(1, 'rgba(120,74,35,0)');
      context.fillStyle = spot; context.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    }
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  const gas = ['jupiter', 'saturn', 'uranus', 'neptune', 'venus'].includes(id);
  if (gas) for (let y = 0; y < 512; y += 2) {
    context.globalAlpha = .22 + random() * .35; context.fillStyle = colors[Math.floor(random() * 3)];
    context.fillRect(0, y, 1024, 2 + random() * 8);
  }
  for (let i = 0; i < (id === 'earth' ? 180 : 1700); i++) {
    const x = random() * 1024, y = random() * 512;
    context.globalAlpha = gas ? .04 : .14;
    context.fillStyle = colors[Math.floor(random() * 3)]; context.beginPath();
    context.ellipse(x, y, random() * (id === 'earth' ? 65 : 12) + 2, random() * 17 + 2, random() * 3, 0, Math.PI * 2); context.fill();
    if (id === 'earth') { context.globalAlpha = .65; context.fillStyle = '#447950'; context.fill(); }
  }
  if (['mercury', 'moon', 'mars'].includes(id)) {
    for (let i = 0; i < 230; i++) {
      const x = random() * 1024, y = random() * 512, r = 2 + random() * 14;
      const crater = context.createRadialGradient(x - r * .25, y - r * .25, r * .1, x, y, r);
      crater.addColorStop(0, '#252322'); crater.addColorStop(.7, '#5b5550'); crater.addColorStop(.86, '#c6bbb0'); crater.addColorStop(1, '#635e58');
      context.globalAlpha = id === 'mars' ? .22 : .48; context.fillStyle = crater;
      context.beginPath(); context.arc(x, y, r, 0, Math.PI * 2); context.fill();
    }
  }
  if (id === 'earth') {
    context.globalAlpha = .8; context.fillStyle = '#e8eef2'; context.fillRect(0, 0, 1024, 16); context.fillRect(0, 494, 1024, 18);
    for (let i = 0; i < 100; i++) { context.globalAlpha = .18; context.beginPath(); context.ellipse(random() * 1024, random() * 512, 45, 5, -.2, 0, Math.PI * 2); context.fill(); }
  }
  if (id === 'jupiter') { context.globalAlpha = .7; context.fillStyle = '#a65437'; context.beginPath(); context.ellipse(700, 320, 65, 22, -.1, 0, Math.PI * 2); context.fill(); }
  context.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A fixed sky texture: no extra particles, animation loop or network requests.
function deepSpace() {
  const canvas = document.createElement('canvas'); canvas.width = 2048; canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 731;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  // Clear, dark sky: no diffuse haze behind the solar system.
  for (let i = 0; i < 1800; i++) {
    const x = random() * 2048, y = 24 + random() * 976;
    const r = .16 + random() * .22;
    ctx.globalAlpha = .18 + random() * .22;
    ctx.fillStyle = '#b8c3d2';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

function earthClouds() {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  let seed = 91;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 700; i++) {
    const x = random() * 1024, y = random() * 512;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.3 + Math.sin(y / 50) * .5); ctx.scale(1, .23);
    const r = 8 + random() * 38;
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    gradient.addColorStop(0, 'rgba(245,250,255,.38)'); gradient.addColorStop(1, 'rgba(245,250,255,0)');
    ctx.fillStyle = gradient; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function SolarSystemOrrery() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ focus: (id: string | null) => void; pause: (value: boolean) => void }>();
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  // Zero selects an explicitly illustrative, legible animation mode.
  const timeScale = useRef(0);
  const fantasyVisitors = useRef(false);
  const requestVisitor = useRef(false);
  const [fantasyEnabled, setFantasyEnabled] = useState(false);
  const [coastalView, setCoastalView] = useState(false);
  const coastalActive = useRef(false);
  const pausedState = useRef(paused); pausedState.current = paused;
  const savedPaused = useRef(false);
  const openCoastalView = () => {
    savedPaused.current = pausedState.current; coastalActive.current = true;
    api.current?.pause(true); setPaused(true); setCoastalView(true);
  };
  const closeCoastalView = () => {
    coastalActive.current = false; setCoastalView(false);
    setPaused(savedPaused.current); api.current?.pause(savedPaused.current);
  };
  const [shipGreeting, setShipGreeting] = useState(false);
  const [error, setError] = useState(false);
  const planet = celestialBodies.find(item => item.id === selected);
  const select = (id: string) => { setSelected(id); api.current?.focus(id); };
  const reset = () => { setSelected(null); api.current?.focus(null); };

  useEffect(() => {
    const container = host.current; if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' }); } catch { setError(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25)); renderer.setClearColor('#040810');
    renderer.outputColorSpace = THREE.SRGBColorSpace; container.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', 'منظومهٔ سه‌بعدی؛ برای انتخاب سیاره از دکمه‌های پایین هم می‌توانید استفاده کنید.');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, .01, 2000); camera.position.set(0, 70, 95);
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
    controls.zoomSpeed = .55; controls.enablePan = false;
    controls.minDistance = .75; controls.maxDistance = 180; controls.maxPolarAngle = Math.PI * .92;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotate = !reduced; controls.autoRotateSpeed = .28;
    scene.add(new THREE.AmbientLight('#c2d8ff', .24));
    const light = new THREE.PointLight('#fff5e5', 3.2, 0, 0); scene.add(light);
    const fill = new THREE.DirectionalLight('#a9c9ff', .18); fill.position.set(-30, 25, 30); scene.add(fill);
    const sky = deepSpace(); scene.background = sky;
    let disposed = false;
    // A GPU shader failure must never leave the Sun invisible. Compilation is
    // browser/driver-specific and is not checked by the TypeScript build.
    let shaderFallbackQueued = false;
    renderer.debug.onShaderError = () => {
      if (shaderFallbackQueued) return;
      shaderFallbackQueued = true;
      console.error('Solar shader failed; switching to the visible surface fallback.');
      queueMicrotask(() => {
        if (disposed) return;
        scene.traverse(object => {
          const mesh = object as THREE.Mesh;
          if (!(mesh.material instanceof THREE.ShaderMaterial)) return;
          const failedMaterial = mesh.material;
          if (mesh.userData.id === 'sun') {
            mesh.material = new THREE.MeshBasicMaterial({ map: surface('sun') });
          } else {
            mesh.visible = false;
          }
          failedMaterial.dispose();
        });
      });
    };
    const loader = new THREE.TextureLoader();
    const detailedMap = (material: THREE.MeshStandardMaterial, name: string) => {
      loader.load(`${import.meta.env.BASE_URL}textures/planets/${name}`, texture => {
        if (disposed) { texture.dispose(); return; }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        material.map?.dispose(); material.map = texture; material.needsUpdate = true;
      }, undefined, () => { /* Keep the procedural fallback if an asset cannot load. */ });
    };
    let clouds: THREE.Mesh | undefined;
    const solarLoops: THREE.Mesh<THREE.TubeGeometry, THREE.ShaderMaterial>[] = [];
    // Reuse one visitor rather than creating particles on every crossing.
    const visitor = new THREE.Group(); scene.add(visitor); visitor.visible = false;
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 0), new THREE.MeshStandardMaterial({ color: '#958b7d', roughness: 1 }));
    visitor.add(rock);
    const trail = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3, 0, 0), new THREE.Vector3(0, 0, 0)]),
      new THREE.LineBasicMaterial({ color: '#abc8dc', transparent: true, opacity: .22, depthWrite: false }));
    visitor.add(trail);
    const { ship: saucer, plumes: engine } = buildAlienShip();
    visitor.add(saucer); saucer.visible = false;
    const saucerMaterials = new Map<THREE.Material, number>();
    saucer.traverse(object => { const mesh = object as THREE.Mesh; if (mesh.material) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (!saucerMaterials.has(material)) saucerMaterials.set(material, material.opacity);
        material.transparent = true;
      }
    } });
    let visitorShot: { camera: THREE.Vector3; target: THREE.Vector3 } | null = null;
    const shotPosition = new THREE.Vector3(), shotTarget = new THREE.Vector3();
    let visitorWait = 10, visitorAge = 0, visitorDuration = 8, visitorCount = 0;
    let visitorActive = false, isSaucer = false, explicitFlyby = false;
    const visitorStart = new THREE.Vector3(), visitorEnd = new THREE.Vector3();
    const visitorDirection = new THREE.Vector3();
    const journeyOffset = new THREE.Vector3(), journeyNext = new THREE.Vector3();
    const journeyHeading = new THREE.Quaternion();
    let greetingVisible = false, coastalTrip = -1;
    const showGreeting = (visible: boolean) => { if (visible !== greetingVisible) { greetingVisible = visible; setShipGreeting(visible); } };
    let solarActivity = 0;
    const solarUniforms = { activityTime: { value: 0 } };
    const meshes: THREE.Mesh[] = []; const bodies: { group: THREE.Group; mesh: THREE.Mesh; radius: number; phase: number; speed: number; size: number }[] = [];
    celestialBodies.filter(p => p.id !== 'moon' && !satelliteIds.has(p.id)).forEach((p, index) => {
      const radius = index === 0 ? 0 : 8 + index * 5;
      const size = index === 0 ? 3.8 : Math.max(.65, p.size / 7);
      const geometry = new THREE.SphereGeometry(size, p.id === 'sun' ? 80 : 48, p.id === 'sun' ? 48 : 32);
      const map = p.id === 'sun' ? null : surface(p.id);
      const material = p.id === 'sun'
        ? new THREE.ShaderMaterial({ uniforms: solarUniforms, vertexShader: solarVertex, fragmentShader: solarFragment })
        : new THREE.MeshStandardMaterial({ map, bumpMap: ['mercury', 'moon', 'mars'].includes(p.id) ? map : null, bumpScale: .035, roughness: p.id === 'earth' ? .55 : .92, metalness: 0 });
      if (planetMaps[p.id]) detailedMap(material as THREE.MeshStandardMaterial, planetMaps[p.id]);
      const mesh = new THREE.Mesh(geometry, material); mesh.userData.id = p.id;
      mesh.rotation.z = p.id === 'uranus' ? 1.6 : .12;
      if (p.id === 'sun') {
        const corona = new THREE.Mesh(new THREE.SphereGeometry(size * 1.014, 48, 32), new THREE.ShaderMaterial({
          uniforms: solarUniforms, vertexShader: solarVertex, fragmentShader: coronaFragment,
          transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
        }));
        mesh.add(corona);
        for (let n = 0; n < 7; n++) {
          const angle = n * 2.399;
          const radial = new THREE.Vector3(Math.cos(angle), Math.sin(angle) * .5, Math.sin(angle)).normalize();
          const tangent = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle));
          const points = Array.from({ length: 33 }, (_, i) => {
            const t = i / 32 * Math.PI;
            return radial.clone().multiplyScalar(size * .985 + Math.sin(t) * (.35 + n % 3 * .16))
              .addScaledVector(tangent, Math.cos(t) * .35);
          });
          const loop = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, .024, 8, false),
            new THREE.ShaderMaterial({ uniforms: { activityTime: solarUniforms.activityTime, strength: { value: .6 }, seed: { value: n * 1.7 } },
              vertexShader: filamentVertex, fragmentShader: filamentFragment, transparent: true,
              blending: THREE.AdditiveBlending, depthWrite: false }));
          mesh.add(loop); solarLoops.push(loop);
        }
      }
      const group = new THREE.Group(); group.add(mesh); scene.add(group); meshes.push(mesh);
      if (p.id === 'earth') {
        detailedMap(material as THREE.MeshStandardMaterial, 'earth_atmos_2048.jpg');
        clouds = new THREE.Mesh(new THREE.SphereGeometry(size * 1.018, 40, 28), new THREE.MeshStandardMaterial({
          map: earthClouds(), transparent: true, opacity: .8, depthWrite: false, roughness: 1,
        }));
        detailedMap(clouds.material as THREE.MeshStandardMaterial, 'earth_clouds_1024.png');
        mesh.add(clouds);
      }
      if (p.id === 'saturn') {
        const ring = new THREE.Mesh(new THREE.RingGeometry(size * 1.35, size * 2.25, 128), new THREE.MeshStandardMaterial({ color: '#cbb88d', side: THREE.DoubleSide, transparent: true, opacity: .65, roughness: 1 }));
        ring.rotation.x = -Math.PI / 2.3; mesh.add(ring);
        for (let n = 0; n < 5; n++) {
          const fine = new THREE.Mesh(new THREE.RingGeometry(size * (1.4 + n * .16), size * (1.42 + n * .16), 100), new THREE.MeshBasicMaterial({ color: '#514839', side: THREE.DoubleSide, transparent: true, opacity: .55 })); fine.rotation.copy(ring.rotation); mesh.add(fine);
        }
      }
      bodies.push({ group, mesh, radius, phase: index * 2.399, speed: index ? -angularRate(orbitalDays[p.id]) : 0, size });
    });
    const earth = bodies.find(b => b.mesh.userData.id === 'earth')!;
    const iranHighlight = earthGreeting(earth.size); earth.mesh.add(iranHighlight);
    const iranDirection = new THREE.Vector3();
    const moonGroup = new THREE.Group(); scene.add(moonGroup);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(.31, 32, 24), new THREE.MeshStandardMaterial({ map: surface('moon'), roughness: 1 }));
    detailedMap(moon.material, 'moon_1024.jpg');
    moon.userData.id = 'moon'; moonGroup.add(moon); meshes.push(moon);
    const moonBody = { group: moonGroup, mesh: moon, radius: 0, phase: 0, speed: .3, size: .31 };
    bodies.push(moonBody);
    const satelliteOrbits = satellites.map((spec, index) => {
      const parent = bodies.find(body => body.mesh.userData.id === spec.parent)!;
      const ordinal = satellites.filter(moon => moon.parent === spec.parent).findIndex(moon => moon.id === spec.id);
      const group = new THREE.Group(); scene.add(group);
      const tint = spec.id === 'io' ? '#cbb06a' : spec.id === 'titan' ? '#cf9c55' : spec.id === 'europa' ? '#dbd0b7' : '#b4ada4';
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(spec.size, 24, 16), new THREE.MeshStandardMaterial({
        map: surface('moon'), color: tint, roughness: 1,
      }));
      mesh.userData.id = spec.id; group.add(mesh); meshes.push(mesh);
      const body = { group, mesh, radius: 0, phase: index * 2.399, speed: -angularRate(orbitalDays[spec.id]), size: spec.size };
      bodies.push(body);
      const distance = parent.size * (spec.parent === 'saturn' ? 2.6 : 1.65) + .6 + ordinal * .65;
      const direction = 1;
      group.position.copy(parent.group.position).add(new THREE.Vector3(Math.cos(body.phase) * distance, .15, Math.sin(body.phase) * distance));
      return { body, parent, distance, direction };
    });
    let moonAngle = 0;
    let focusId: string | null = null, isPaused = reduced, frame = 0, last = performance.now();
    let desiredCamera: THREE.Vector3 | null = null;
    let flight: { elapsed: number; start: THREE.Vector3; wide: THREE.Vector3; close: THREE.Vector3; look: THREE.Vector3 } | null = null;
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const flightOffset = new THREE.Vector3();
    let previousFocus: THREE.Vector3 | null = null;
    const focusDelta = new THREE.Vector3();
    api.current = { focus(id) {
      visitorShot = null;
      showGreeting(false);
      previousFocus = id ? bodies.find(body => body.mesh.userData.id === id)!.group.position.clone() : null;
      focusId = id;
      controls.autoRotate = !id && !isPaused && timeScale.current === 0;
      flight = null;
      if (!id) { controls.target.set(0, 0, 0); desiredCamera = new THREE.Vector3(0, 70, 95); }
      else {
        const body = bodies.find(b => b.mesh.userData.id === id)!;
        const pos = body.group.position;
        const close = new THREE.Vector3(body.size * 2.3, body.size * .9, body.size * 3.2);
        desiredCamera = null;
        if (reduced) {
          camera.position.copy(pos).add(close); controls.target.copy(pos);
        } else {
          const start = camera.position.clone().sub(pos);
          const distance = Math.max(start.length(), .01);
          const direction = start.lengthSq() > .0001 ? start.clone().normalize() : new THREE.Vector3(0, .5, 1).normalize();
          // Pull back from the destination before making the close approach.
          const wide = direction.multiplyScalar(Math.min(170, Math.max(distance * 1.3, body.size * 10, 12)));
          flight = { elapsed: 0, start, wide, close, look: controls.target.clone() };
        }
      }
    }, pause(value) { isPaused = value; } };
    bodies.filter(body => !satelliteIds.has(body.mesh.userData.id)).forEach(body => body.group.position.set(Math.cos(body.phase) * body.radius, 0, Math.sin(body.phase) * body.radius));
    // Start in overview; a close approach is always an explicit visitor choice.
    api.current.focus(null);
    const resize = () => { const width = container.clientWidth, height = container.clientHeight; renderer.setSize(width, height); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(container); resize();
    const raycaster = new THREE.Raycaster(); const pointer = new THREE.Vector2(); let downX = 0, downY = 0;
    const down = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY; };
    const pick = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect(); pointer.set((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1);
      raycaster.setFromCamera(pointer, camera); const hit = raycaster.intersectObjects(meshes, false)[0];
      if (hit) { const id = hit.object.userData.id as string; setSelected(id); api.current?.focus(id); }
    };
    // Keep wheel/pinch gestures inside the viewer instead of scrolling/zooming
    // the document (including Ctrl+wheel trackpad pinch gestures).
    const containWheel = (event: WheelEvent) => { event.preventDefault(); };
    const containTouch = (event: TouchEvent) => { if (event.cancelable) event.preventDefault(); };
    const interrupt = () => { desiredCamera = null; flight = null; visitorShot = null; };
    controls.addEventListener('start', interrupt);
    renderer.domElement.addEventListener('wheel', containWheel, { passive: false });
    renderer.domElement.addEventListener('touchmove', containTouch, { passive: false });
    renderer.domElement.addEventListener('pointerdown', down); renderer.domElement.addEventListener('pointerup', pick);
    let lastDraw = 0;
    const render = (time: number) => {
      frame = requestAnimationFrame(render);
      if (document.hidden || coastalActive.current) { last = time; return; }
      if (time - lastDraw < 33) return;
      lastDraw = time;
      const dt = Math.max(0, (time - last) / 1000); last = time;
      if (!fantasyVisitors.current) visitorShot = null;
      const cinematic = timeScale.current === 0;
      const activeDt = isPaused ? 0 : dt;
      const simulatedDays = activeDt * timeScale.current;
      controls.autoRotate = cinematic && !focusId && !isPaused;
      // Decorative visitors use wall-clock time, independent of orbital speed.
      // Hide during close-ups and reduced-motion mode; never interrupt picking.
      if (requestVisitor.current && !focusId && !isPaused) {
        explicitFlyby = true;
        visitorActive = false; visitorWait = 0;
      }
      if (!isPaused && (!reduced || explicitFlyby) && !focusId) {
        if (!visitorActive) {
          visitorWait -= Math.min(dt, .1);
          if (visitorWait <= 0) {
            visitorCount++; isSaucer = fantasyVisitors.current && (requestVisitor.current || visitorCount % 2 === 1);
            requestVisitor.current = false;
            visitorDuration = isSaucer ? JOURNEY_DURATION : 7;
            visitorAge = 0; visitorActive = true;
            const reverse = visitorCount % 2 === 0;
            visitorStart.set(reverse ? 65 : -65, 12 + Math.random() * 14, -25 + Math.random() * 35);
            visitorEnd.set(-visitorStart.x, 8 + Math.random() * 14, visitorStart.z + 15);
            if (isSaucer) {
              // Frame the flyby in front of the current camera, not on a random
              // world-space path that might be outside the visible viewport.
              const center = camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(38).add(camera.position);
              const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
              const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
              const halfWidth = Math.min(28, 38 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * .9);
              visitorStart.copy(center).addScaledVector(right, -halfWidth).addScaledVector(up, 5);
              visitorEnd.copy(center).addScaledVector(right, halfWidth).addScaledVector(up, 2);
            }
            visitor.scale.setScalar(isSaucer ? .09 : 1);
            for (const [material, opacity] of saucerMaterials) material.opacity = opacity;
            if (isSaucer && !reduced) {
              visitorShot = { camera: camera.position.clone(), target: controls.target.clone() };
              desiredCamera = null; flight = null;
            }
            visitorDirection.subVectors(visitorEnd, visitorStart).normalize();
            visitor.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), visitorDirection);
          }
        }
        if (visitorActive) {
          visitorAge += Math.min(dt, .1);
          const progress = Math.min(1, visitorAge / visitorDuration);
          if (!isSaucer) visitor.position.lerpVectors(visitorStart, visitorEnd, progress);
          rock.visible = !isSaucer; trail.visible = !isSaucer; saucer.visible = isSaucer;
          if (isSaucer) { saucer.rotation.z = Math.sin(visitorAge * .7) * .025; engine.scale.setScalar(1 + .06 * Math.sin(visitorAge * 4)); }
          else rock.rotation.x += dt;
          visitor.visible = !isSaucer || fantasyVisitors.current;
          if (progress >= 1) { visitorActive = false; explicitFlyby = false; visitor.visible = false;
            if (visitorShot) { camera.position.copy(visitorShot.camera); controls.target.copy(visitorShot.target); visitorShot = null; }
            visitorWait = 25 + Math.random() * 25; }
        }
      } else visitor.visible = false;
      if (!isPaused) solarActivity += dt;
      solarUniforms.activityTime.value = solarActivity;
      solarLoops.forEach((loop, index) => {
        const pulse = .5 + .5 * Math.sin(solarActivity * .65 + index * 1.7);
        loop.material.uniforms.strength.value = .35 + .4 * pulse;
        // Keep the footpoints anchored to the photosphere.
      });
      bodies.forEach((body, index) => {
        if (body === moonBody || satelliteIds.has(body.mesh.userData.id)) return;
        body.phase += cinematic ? (body.radius ? -activeDt * 2 * Math.PI / (75 + index * 18) : 0) : simulatedDays * body.speed;
        body.group.position.set(Math.cos(body.phase) * body.radius, 0, Math.sin(body.phase) * body.radius);
        const spinPeriod = rotationDays[body.mesh.userData.id] || 1;
        body.mesh.rotation.y += cinematic ? activeDt * Math.sign(spinPeriod) * 2 * Math.PI / (35 + index * 3) : simulatedDays * angularRate(spinPeriod);
      });
      // Slow illustrative cloud drift relative to the surface, on the same clock.
      if (clouds) clouds.rotation.y += cinematic ? activeDt * .012 : simulatedDays * angularRate(4);
      moonAngle -= cinematic ? activeDt * 2 * Math.PI / 22 : simulatedDays * angularRate(orbitalDays.moon);
      moonGroup.position.copy(earth.group.position).add(new THREE.Vector3(Math.cos(moonAngle) * 2.8, Math.sin(moonAngle) * .2, Math.sin(moonAngle) * 2.8));
      moon.rotation.y = -moonAngle;
      satelliteOrbits.forEach(({ body, parent, distance, direction }, index) => {
        body.phase += cinematic ? activeDt * Math.sign(body.speed) * 2 * Math.PI / (18 + index * 2) : simulatedDays * body.speed * direction;
        body.group.position.copy(parent.group.position).add(new THREE.Vector3(Math.cos(body.phase) * distance, Math.sin(body.phase) * .15, Math.sin(body.phase) * distance));
        body.mesh.rotation.y = -body.phase;
      });
      if (visitorActive && isSaucer && fantasyVisitors.current && !focusId) {
        const progress = Math.min(1, visitorAge / visitorDuration);
        const radius = earth.size + 1.8;
        shipJourneyOffset(progress, radius, journeyOffset);
        shipJourneyOffset(Math.min(1, progress + .001), radius, journeyNext);
        visitor.position.copy(earth.group.position).add(journeyOffset);
        visitorDirection.subVectors(journeyNext, journeyOffset).normalize();
        if (visitorDirection.lengthSq() > .1) {
          journeyHeading.setFromUnitVectors(new THREE.Vector3(1, 0, 0), visitorDirection);
          visitor.quaternion.slerp(journeyHeading, Math.min(1, dt * 6));
        }
        showGreeting(progress >= .43 && progress <= .64 && visitor.visible);
        if (progress >= .65 && coastalTrip !== visitorCount && visitorShot) {
          coastalTrip = visitorCount; showGreeting(false); openCoastalView();
        }
      } else showGreeting(false);
      iranHighlight.visible = greetingVisible;
      if (focusId && previousFocus) {
        const body = bodies.find(b => b.mesh.userData.id === focusId)!;
        if (flight) {
          flight.elapsed += Math.min(dt, .1);
          const retreatDuration = .85, approachDuration = 1.8;
          if (flight.elapsed < retreatDuration) {
            flightOffset.lerpVectors(flight.start, flight.wide, smooth(flight.elapsed / retreatDuration));
          } else {
            const t = Math.min(1, (flight.elapsed - retreatDuration) / approachDuration);
            flightOffset.lerpVectors(flight.wide, flight.close, smooth(t));
          }
          camera.position.copy(body.group.position).add(flightOffset);
          controls.target.lerpVectors(flight.look, body.group.position, smooth(Math.min(1, flight.elapsed / 1.4)));
          if (flight.elapsed >= retreatDuration + approachDuration) flight = null;
        } else {
          focusDelta.subVectors(body.group.position, previousFocus);
          camera.position.add(focusDelta); desiredCamera?.add(focusDelta);
          controls.target.copy(body.group.position);
        }
        previousFocus.copy(body.group.position);
      }
      if (desiredCamera) { camera.position.lerp(desiredCamera, .055); if (camera.position.distanceTo(desiredCamera) < .02) desiredCamera = null; }
      if (visitorShot && visitorActive && isSaucer && fantasyVisitors.current && !focusId) {
        controls.autoRotate = false;
        const progress = Math.min(1, visitorAge / visitorDuration);
        const sweep = smooth(Math.min(1, Math.max(0, (progress - .25) / .38))) * Math.PI;
        const side = new THREE.Vector3(-visitorDirection.z, 0, visitorDirection.x).normalize();
        shotPosition.copy(visitor.position)
          .addScaledVector(visitorDirection, Math.cos(sweep) * .65)
          .addScaledVector(side, Math.sin(sweep) * .65);
        shotPosition.y += .22;
        shotTarget.copy(visitor.position);
        if (progress < .18) {
          const enter = smooth(progress / .18);
          shotPosition.lerpVectors(visitorShot.camera, shotPosition, enter);
          shotTarget.lerpVectors(visitorShot.target, visitor.position, enter);
        }
        if (progress > ARRIVAL - .07 && progress < DEPARTURE + .07) {
          const enterOrbit = smooth(Math.min(1, (progress - (ARRIVAL - .07)) / .07));
          const exitOrbit = smooth(Math.min(1, ((DEPARTURE + .07) - progress) / .07));
          const weight = Math.min(enterOrbit, exitOrbit);
          const outward = visitor.position.clone().sub(earth.group.position).normalize();
          const orbitCamera = visitor.position.clone().addScaledVector(outward, 1.2).add(new THREE.Vector3(0, .45, 0));
          const orbitTarget = visitor.position.clone().lerp(earth.group.position, .12);
          shotPosition.lerp(orbitCamera, weight); shotTarget.lerp(orbitTarget, weight);
        }
        if (progress > .39 && progress < .68) {
          const entry = smooth(Math.min(1, (progress - .39) / .04));
          const exit = smooth(Math.min(1, (.68 - progress) / .04));
          // Follow Iran's actual orientation as Earth keeps rotating.
          iranDirection.copy(globePoint(31, 54, 1));
          iranDirection.applyQuaternion(earth.mesh.getWorldQuaternion(new THREE.Quaternion()));
          const iranCamera = earth.group.position.clone().addScaledVector(iranDirection, earth.size * 4.3);
          shotPosition.lerp(iranCamera, Math.min(entry, exit));
          shotTarget.lerp(earth.group.position, Math.min(entry, exit));
        }
        if (progress > .76) {
          const exit = smooth((progress - .76) / .24);
          shotPosition.lerp(visitorShot.camera, exit);
          shotTarget.lerp(visitorShot.target, exit);
        }
        camera.position.copy(shotPosition); controls.target.copy(shotTarget);
        const fade = 1 - smooth(Math.min(1, Math.max(0, (progress - .82) / .18)));
        for (const [material, opacity] of saucerMaterials) material.opacity = opacity * fade;
      }
      try { controls.update(); renderer.render(scene, camera); }
      catch { cancelAnimationFrame(frame); setError(true); }
    };
    frame = requestAnimationFrame(render);
    const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); setError(true); };
    renderer.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose(); api.current = undefined;
      renderer.domElement.removeEventListener('wheel', containWheel);
      renderer.domElement.removeEventListener('touchmove', containTouch);
      renderer.domElement.removeEventListener('pointerdown', down); renderer.domElement.removeEventListener('pointerup', pick); renderer.domElement.removeEventListener('webglcontextlost', lost);
      const disposedMaterials = new Set<THREE.Material>();
      scene.traverse(object => { const mesh = object as THREE.Mesh; mesh.geometry?.dispose(); if (mesh.material) for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) { if (disposedMaterials.has(material)) continue; disposedMaterials.add(material); const mapped = material as THREE.MeshStandardMaterial; mapped.map?.dispose(); material.dispose(); } });
      sky.dispose();
      renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  return <section className="solar3d" aria-label="منظومهٔ شمسی سه‌بعدی">
    <div className="solar3d-toolbar"><span><Orbit size={16}/> نمای سه‌بعدی تعاملی</span><div><button type="button" aria-pressed={paused} onClick={() => { setPaused(!paused); api.current?.pause(!paused); }}>{paused ? <Play size={15}/> : <Pause size={15}/>} {paused ? 'ادامه' : 'توقف'}</button><button type="button" onClick={reset}><RotateCcw size={15}/> نمای کلی</button></div></div>
    <label className="solar3d-help">سرعت شبیه‌سازی: <select defaultValue="0" onChange={event => { timeScale.current = Number(event.target.value); }} aria-label="سرعت زمان شبیه‌سازی">
      <option value="0">نمای پویا — سرعت‌های نمایشی</option><option value={REALTIME_DAYS_PER_SECOND}>زمان واقعی (۱×)</option><option value={60 / 86400}>۶۰× — هر ثانیه = یک دقیقه</option><option value={3600 / 86400}>حرکت ملایم — هر ثانیه = یک ساعت</option><option value="1">۸۶۴۰۰× — هر ثانیه = یک روز</option>
    </select></label>
    <label className="solar3d-help"><input type="checkbox" checked={fantasyEnabled} onChange={event => {
      const enabled = event.target.checked; fantasyVisitors.current = enabled; setFantasyEnabled(enabled);
      if (enabled) { reset(); setPaused(false); api.current?.pause(false); requestVisitor.current = true; }
    }}/> مهمان تخیلی: عبور گاه‌به‌گاه سفینهٔ سرنشین‌دار تخیلی (غیرعلمی)
      <button type="button" onClick={() => {
        fantasyVisitors.current = true; setFantasyEnabled(true); reset(); setPaused(false); api.current?.pause(false); requestVisitor.current = true;
      }}>نمایش همین حالا</button>
    </label>
    <div className="solar3d-help"><button type="button" onClick={openCoastalView}>ورود به پرواز تخیلی خلیج فارس و تنگهٔ هرمز</button></div>
    {coastalView && <Suspense fallback={<div className="solar3d-help" role="status">در حال آماده‌سازی صحنهٔ تخیلی… <button type="button" onClick={closeCoastalView}>لغو</button></div>}><GulfCinematic onClose={closeCoastalView}/></Suspense>}
    <div className="solar3d-view-wrap">
      <div className="solar3d-stage" ref={host}/>
      <div className="solar3d-transmission" role="status" aria-live="polite">
        {shipGreeting && <div><span>پیام دوستی از سفینهٔ تخیلی</span><strong>درود به مردم ایران</strong><p>با آرزوی صلح و دوستی برای شما و همهٔ مردم زمین</p></div>}
      </div>
    </div>
    {error && <p className="solar3d-error" role="alert">نمای سه‌بعدی در این مرورگر در دسترس نیست. شتاب‌دهی گرافیکی مرورگر را بررسی کنید. اطلاعات سیاره‌ها از دکمه‌های زیر قابل مشاهده است.</p>}
    <div className="solar3d-help"><Maximize2 size={14}/> کشیدن: چرخش دوربین · اسکرول یا دو انگشت: زوم · انتخاب سیاره: نمای نزدیک</div>
    <nav className="solar3d-planets" aria-label="انتخاب سیاره">{celestialBodies.map(p => <button type="button" key={p.id} aria-pressed={selected === p.id} onClick={() => select(p.id)}><span>{p.symbol}</span>{p.name}</button>)}</nav>
    {planet && <article className="solar3d-details" aria-live="polite">
      <div className="solar3d-scientific"><span className="solar3d-label">نجوم علمی / ASTRONOMY</span><span className="solar3d-symbol">{planet.symbol}</span><h3>{planet.name}</h3><p>{facts[planet.id]?.[2]}</p>
        <dl><div><dt>دسته‌بندی</dt><dd>{facts[planet.id]?.[0]}</dd></div><div><dt>{planet.id === 'sun' ? 'دمای تقریبی سطح' : 'دورهٔ گردش'}</dt><dd>{facts[planet.id]?.[1]}</dd></div><div><dt>قطر میانگین تقریبی</dt><dd>{measurements[planet.id]?.[0]}</dd></div><div><dt>{planet.id === 'moon' ? 'فاصلهٔ میانگین از زمین' : 'فاصلهٔ میانگین از خورشید'}</dt><dd>{measurements[planet.id]?.[1]}</dd></div></dl>
        <p className="solar3d-source">برای مطالعهٔ علمی: <a href="https://science.nasa.gov/solar-system/" target="_blank" rel="noreferrer">راهنمای منظومهٔ شمسی ناسا ↗</a></p>
      </div>
      <div className="solar3d-traditional"><span className="solar3d-label">روایت‌های سنتی / SYMBOLISM</span><h4>احکام نجوم و علوم غریبه</h4><p>{planet.description}</p><p className="solar3d-tradition-note">این قسمت روایت باورهای تاریخی و نمادین است، نه واقعیت اثبات‌شدهٔ علمی. انتساب‌های سنتی بین مکاتب متفاوت‌اند و مبنای پیش‌بینی قطعی، درمان یا تصمیم مالی نیستند.</p></div>
    </article>}
    <p className="solar3d-note">مدل آموزشی و هنری است؛ سیاره‌ها و ماه زمین از بافت‌های تصویری استفاده می‌کنند؛ خورشید، سطح سایر قمرها و ستاره‌های پس‌زمینه شبیه‌سازی هنری‌اند. زهره با پوشش ابری نمایش داده می‌شود، نه سطح زیر ابرها. این نما ماه زمین و ۱۹ قمر اصلی دیگر را دارد، نه تمام قمرهای شناخته‌شده. عطارد و زهره قمر طبیعی ندارند. اجرام گذری و رد نور آن‌ها تزئینی‌اند، نه رصد یا پیش‌بینی عبور واقعی. سفینهٔ سرنشین‌دار تخیلی صرفاً گزینه‌ای تخیلی است. این نما نقشهٔ رصدی واقعی نیست. ستاره‌های دوردست نماد سامانه‌های ستاره‌ای‌اند؛ سیاره‌های آن‌ها از این فاصله قابل تفکیک نیستند. اندازه‌ها و فاصله‌ها نمایشی‌اند. در «نمای پویا» سرعت گردش و چرخش برای دیده‌شدن حرکت تنظیم شده و علمی نیست؛ چرخش کلی نما حرکت دوربین است، نه گردش واقعی منظومه به دور کهکشان. در سایر حالت‌ها نسبت دوره‌ها تقریبیِ علمی است و زمان با کنترل بالا تغییر می‌کند؛ در سرعت‌های زیاد حرکت قمرهای سریع ممکن است پرشی دیده شود. مدارها ساده‌شده و دایره‌ای‌اند، نه موقعیت واقعی امروز اجرام. تغییرات حلقه‌های خورشید صرفاً هنری‌اند. برای دیدن جزئیات، سیاره را انتخاب کنید.</p>
  </section>;
}
