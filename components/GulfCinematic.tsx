import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildAlienShip } from './alienShip';
import './gulfCinematic.css';
import GulfMap from './GulfMap';

type Props = { onClose: () => void };
// A scenic miniature, not a geographic survey or a reconstruction of real combat.
export default function GulfCinematic({ onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const panel = dialog.current; panel?.showModal(); return () => panel?.close(); }, []);
  const host = useRef<HTMLDivElement>(null);
  const stopped = useRef(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const root = host.current; if (!root) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25)); renderer.outputColorSpace = THREE.SRGBColorSpace;
    root.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', 'نمای سه‌بعدی نمایشی خلیج فارس و تنگهٔ هرمز؛ کشیدن برای کنترل دوربین');
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#9aabad');
    scene.fog = new THREE.Fog('#879296', 80, 210);
    const camera = new THREE.PerspectiveCamera(48, 1, .1, 350); camera.position.set(-62, 48, 58);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.minDistance = 8; controls.maxDistance = 140; controls.maxPolarAngle = Math.PI * .47;
    let manual = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const takeControl = () => { manual = true; };
    controls.addEventListener('start', takeControl);
    scene.add(new THREE.HemisphereLight('#d5e4e8', '#645d51', 2));
    const sun = new THREE.DirectionalLight('#ffdfb5', 2.6); sun.position.set(-40, 50, -25); scene.add(sun);
    const waterUniforms = { time: { value: 0 } };
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), new THREE.ShaderMaterial({
      uniforms: waterUniforms,
      vertexShader: 'varying vec3 waterPos; void main(){ waterPos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform float time; varying vec3 waterPos; void main(){
        float a=sin(waterPos.x*2.2+time*.9+sin(waterPos.y*.55))*sin(waterPos.y*3.1-time*.6);
        float b=pow(max(0.0,sin(waterPos.x*1.7+waterPos.y*.9+time*.5)),32.0);
        float fine=sin(waterPos.x*14.0+time)*sin(waterPos.y*17.0-time)*.008;
        vec3 c=mix(vec3(.045,.105,.13),vec3(.14,.24,.27),a*.12+.46)+b*.035+fine;
        gl_FragColor=vec4(c,1.0);
        #include <colorspace_fragment>
      }`,
    })); sea.rotation.x = -Math.PI / 2; scene.add(sea);
    const landMaterial = new THREE.MeshStandardMaterial({ color: '#958b72', roughness: 1 });
    function land(points: number[][], height: number) {
      const shape = new THREE.Shape(); points.forEach(([x, z], i) => { if (i) shape.lineTo(x, -z); else shape.moveTo(x, -z); }); shape.closePath();
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelSize: .5, bevelThickness: .3, bevelSegments: 1, steps: 1 }), landMaterial);
      mesh.rotation.x = -Math.PI / 2; mesh.position.y = .15; scene.add(mesh);
    }
    // Generalized northern coast, Qeshm, Hormuz and Musandam; intentionally non-navigational.
    land([[-105,-65],[110,-65],[105,-17],[70,-13],[44,-23],[21,-24],[8,-18],[-7,-21],[-26,-17],[-54,-26],[-80,-32],[-105,-40]], 2.2);
    land([[-17,-9],[-5,-14],[9,-12],[18,-8],[8,-5],[-7,-5]], 1.1);
    land([[22,-17],[25,-18],[27,-15],[24,-13]], 1.4);
    land([[10,90],[88,90],[91,37],[53,25],[41,20],[35,8],[30,5],[24,14],[20,35]], 2.5);
    // Low polygon mountain ridges and a small coastal port.
    for (let i = 0; i < 25; i++) {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(3 + (i % 4), 3 + i % 7, 5), landMaterial);
      hill.position.set(-74 + i * 7, 3, -34 - Math.sin(i * 1.4) * 4); scene.add(hill);
    }
    const concrete = new THREE.MeshStandardMaterial({ color: '#777c78', roughness: .9 });
    for (let i = 0; i < 12; i++) {
      const building = new THREE.Mesh(new THREE.BoxGeometry(1.1, .5 + i % 3 * .3, .9), concrete);
      building.position.set(7 + i % 6 * 1.5, 2.8, -26 - Math.floor(i / 6) * 2); scene.add(building);
    }
    function label(text: string, x: number, y: number, z: number, width = 16) {
      const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 112;
      const c = canvas.getContext('2d')!; c.fillStyle = 'rgba(5,21,28,.8)'; c.fillRect(0,0,512,112);
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 36px Tahoma'; c.fillStyle = '#e7f6f2'; c.fillText(text,256,56);
      const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true }));
      sprite.position.set(x,y,z); sprite.scale.set(width,width*112/512,1); scene.add(sprite);
    }
    label('ایران · ساحل شمالی',-20,9,-34,23); label('خلیج فارس',-51,1,12,24);
    label('تنگهٔ هرمز',25,2,0,17); label('قشم',0,4,-10,10); label('هرمز',24,4,-16,8);
    label('مسندم',35,7,17,11);
    const vessels: { group: THREE.Group; origin: THREE.Vector3; phase: number; burning: boolean; sinking: boolean }[] = [];
    const fireGroups: THREE.Group[] = [];
    const smokeGroups: THREE.Group[] = [];
    const smokeCanvas=document.createElement('canvas');smokeCanvas.width=128;smokeCanvas.height=128;
    const smokeContext=smokeCanvas.getContext('2d')!;const gradient=smokeContext.createRadialGradient(64,64,4,64,64,64);
    gradient.addColorStop(0,'rgba(40,43,43,.8)');gradient.addColorStop(.45,'rgba(50,52,51,.45)');gradient.addColorStop(1,'rgba(55,56,54,0)');smokeContext.fillStyle=gradient;smokeContext.fillRect(0,0,128,128);
    const smokeMap=new THREE.CanvasTexture(smokeCanvas);smokeMap.colorSpace=THREE.SRGBColorSpace;
    const flameCanvas=document.createElement('canvas');flameCanvas.width=64;flameCanvas.height=128;
    const fc=flameCanvas.getContext('2d')!;fc.save();fc.translate(32,83);fc.scale(.42,1);
    const fg=fc.createRadialGradient(0,0,2,0,-12,62);fg.addColorStop(0,'rgba(255,238,170,.98)');fg.addColorStop(.2,'rgba(255,176,54,.9)');fg.addColorStop(.55,'rgba(221,67,18,.55)');fg.addColorStop(1,'rgba(170,35,8,0)');fc.fillStyle=fg;fc.fillRect(-80,-85,160,170);fc.restore();
    const flameMap=new THREE.CanvasTexture(flameCanvas);flameMap.colorSpace=THREE.SRGBColorSpace;
    const metal = new THREE.MeshStandardMaterial({ color: '#627079', roughness: .7, metalness: .35 });
    function vessel(x: number, z: number, side: 'ایران' | 'آمریکا', burning: boolean, index: number) {
      const group = new THREE.Group(); group.position.set(x,.45,z); scene.add(group);
      const carrier = side === 'آمریکا';
      const deckShape = new THREE.Shape();
      deckShape.moveTo(-.68,-2.8);deckShape.lineTo(.68,-2.8);deckShape.lineTo(.85,1.9);deckShape.lineTo(.3,3.25);deckShape.lineTo(0,3.6);deckShape.lineTo(-.3,3.25);deckShape.lineTo(-.85,1.9);deckShape.closePath();
      const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(deckShape,{depth:.6,bevelEnabled:true,bevelSize:.12,bevelThickness:.1,bevelSegments:2,steps:1}),metal);
      hull.rotation.x=-Math.PI/2;group.add(hull);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(carrier?2:1.25,.12,carrier?6.4:5),new THREE.MeshStandardMaterial({color:'#41494c',roughness:.95}));deck.position.y=.68;group.add(deck);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(.55,.9,1.15),metal);bridge.position.set(carrier?.65:0,1.15,.2);group.add(bridge);
      const windows = new THREE.Mesh(new THREE.BoxGeometry(.57,.13,.75),new THREE.MeshStandardMaterial({color:'#1c3038',metalness:.5,roughness:.25}));windows.position.set(carrier?.65:0,1.45,.3);group.add(windows);
      for(let j=0;j<4;j++){
        const mast=new THREE.Mesh(new THREE.CylinderGeometry(.012,.022,.8+j*.15,6),metal);mast.position.set(carrier?.65:0,1.9,j*.2-.3);group.add(mast);
      }
      const radar=new THREE.Mesh(new THREE.BoxGeometry(.6,.18,.06),metal);radar.position.set(carrier?.65:0,2.2,0);group.add(radar);
      for(const edge of [-1,1])for(let j=0;j<22;j++){
        const post=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.18,4),metal);post.position.set(edge*(carrier?.96:.64),.82,-2.9+j*.27);group.add(post);
      }
      if(carrier){
        for(let j=0;j<12;j++){
          const dash=new THREE.Mesh(new THREE.BoxGeometry(.035,.008,.18),new THREE.MeshBasicMaterial({color:'#c2bda7'}));dash.position.set(-.25,.749,-2.7+j*.46);group.add(dash);
        }
        for(let j=0;j<4;j++){
          const jet=new THREE.Group();jet.position.set(j%2?.4:-.62,.86,-2.15+Math.floor(j/2)*1.1);
          const fuselage=new THREE.Mesh(new THREE.ConeGeometry(.045,.5,6),metal);fuselage.rotation.x=Math.PI/2;jet.add(fuselage);
          const wings=new THREE.Mesh(new THREE.BoxGeometry(.38,.018,.12),metal);jet.add(wings);group.add(jet);
        }
      }
      if (burning) {
        const fire = new THREE.Group(); fire.position.set(0,.7,-1);group.add(fire);fireGroups.push(fire);
        for(let j=0;j<7;j++){
          const flame=new THREE.Sprite(new THREE.SpriteMaterial({map:flameMap,transparent:true,opacity:.8,depthWrite:false}));
          flame.position.set(Math.sin(j*2)*.45,.5,Math.cos(j*2)*.55);fire.add(flame);
        }
        const smoke=new THREE.Group();smoke.position.set(0,1,-1);group.add(smoke);smokeGroups.push(smoke);
        for(let j=0;j<12;j++){
          const puff=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeMap,transparent:true,opacity:.35,depthWrite:false}));
          puff.userData.index=j;smoke.add(puff);
        }
      }
      vessels.push({group,origin:group.position.clone(),phase:index*1.7,burning,sinking:carrier});
    }
    vessel(-29,8,'ایران',false,0); vessel(-16,5,'ایران',false,1); vessel(-7,16,'ایران',false,2);
    vessel(11,21,'آمریکا',true,3); vessel(0,30,'آمریکا',true,4); vessel(23,31,'آمریکا',true,5);
    // Distant abstract flashes, not targeting data, weapons guidance or real unit positions.
    const streaks = Array.from({length:6},(_,i)=>{
      const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:'#ffd9a1',transparent:true,opacity:.7}));
      mesh.scale.set(.09,.09,.7); scene.add(mesh); return {mesh,phase:i/6};
    });
    const {ship,plumes}=buildAlienShip();ship.scale.setScalar(1.4);scene.add(ship);
    
    let time=0,last=performance.now(),frame=0,lastDraw=0;
    const size=()=>{renderer.setSize(root.clientWidth,root.clientHeight);camera.aspect=root.clientWidth/Math.max(1,root.clientHeight);camera.updateProjectionMatrix();};
    const observer=new ResizeObserver(size);observer.observe(root);size();
    const draw=(now:number)=>{
      frame=requestAnimationFrame(draw);
      if(document.hidden){last=now;return;} if(now-lastDraw<33)return;lastDraw=now;
      const dt=Math.min((now-last)/1000,.1);last=now;if(!stopped.current)time+=dt;
      waterUniforms.time.value=time;
      vessels.forEach(v=>{v.group.rotation.z=Math.sin(time*.8+v.phase)*.015;
        if(v.sinking){const sink=Math.min(1,Math.max(0,(time-6-v.phase)/65));v.group.position.y=v.origin.y-sink*3.9;v.group.rotation.z+=sink*.48;v.group.rotation.x=sink*.15;}if(!v.burning)v.group.position.z=v.origin.z+Math.sin(time*.07+v.phase)*2;});
      fireGroups.forEach((g,i)=>g.children.forEach((flame,j)=>{flame.scale.y=2.8+Math.sin(time*7+j+i)*.45;flame.scale.x=1.25+Math.sin(time*4+j)*.18;}));
      smokeGroups.forEach((g,k)=>g.children.forEach((puff,j)=>{const a=(time*.7+j*.75)%9;puff.position.set(a*.32+Math.sin(j)*.2,a+1,Math.sin(j+k)*.4);puff.scale.setScalar(2+a*.55);(puff as THREE.Sprite).material.opacity=.55*(1-a/10);}));
      streaks.forEach(({mesh,phase})=>{const t=(time*.16+phase)%1;mesh.position.set(-25+t*49,2+Math.sin(t*Math.PI)*4,8+t*17);mesh.visible=t<.28;mesh.rotation.y=.8;});
      const travel=Math.min(time/38,1);ship.position.set(-48+travel*102,9+Math.sin(travel*Math.PI)*5,10-Math.sin(travel*Math.PI)*16);plumes.scale.setScalar(1+Math.sin(time*6)*.05);
      if(!manual){const t=Math.min(time/34,1);camera.position.set(-62+83*t,48-25*Math.sin(t*Math.PI*.8),58-22*t);controls.target.set(-18+40*t,2,1);}
      controls.update();renderer.render(scene,camera);
    };frame=requestAnimationFrame(draw);
    const lost=(e:Event)=>{e.preventDefault();cancelAnimationFrame(frame);setFailed(true);};renderer.domElement.addEventListener('webglcontextlost',lost);
    return()=>{cancelAnimationFrame(frame);observer.disconnect();controls.dispose();renderer.domElement.removeEventListener('webglcontextlost',lost);
      const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>();
      scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)geometries.add(m.geometry);if(m.material)for(const material of Array.isArray(m.material)?m.material:[m.material]){materials.add(material);const map=(material as THREE.MeshStandardMaterial).map;if(map)textures.add(map);}});
      geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose(); }} className="gulf-cinema" aria-label="پرواز سینمایی بر فراز خلیج فارس">
    <header><div><strong>پرواز بر فراز خلیج فارس و تنگهٔ هرمز</strong><span>سناریوی سینمایی ایران و آمریکا؛ بازسازی رویداد واقعی نیست · نه خبر، نه پخش زنده</span></div><div className="gulf-actions"><button type="button" onClick={()=>{stopped.current=!stopped.current;setPaused(stopped.current);}}>{paused?'ادامه':'توقف صحنه'}</button><button type="button" autoFocus onClick={onClose}>بازگشت به منظومه ✕</button></div></header>
    <div className="gulf-scene-wrap"><div className="gulf-render" ref={host}/><GulfMap/></div>
    {failed&&<p role="alert">نمای سه‌بعدی در این مرورگر قابل اجرا نیست؛ با دکمهٔ بالا به منظومه برگردید.</p>}
    <footer>نمای هنری و ساده‌شده؛ ساحل، مقیاس‌ها، نیروها و وقایع دقیق یا واقعی نیستند. آتش و درگیری‌ها جلوه‌های ساختگی و بدون نمایش آسیب انسانی‌اند. کشیدن: کنترل دوربین · اسکرول: نزدیک‌شدن</footer>
  </dialog>;
}
