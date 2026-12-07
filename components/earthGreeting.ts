import * as THREE from 'three';
import boundary from '../data/iranBoundary.json';

// Same longitude convention as the equirectangular Earth surface texture.
export function globePoint(latitude: number, longitude: number, radius: number) {
  const lat = THREE.MathUtils.degToRad(latitude), lon = THREE.MathUtils.degToRad(longitude);
  return new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).multiplyScalar(radius);
}

export function earthGreeting(radius: number) {
  const group = new THREE.Group();
  const canvas = document.createElement('canvas'); canvas.width = 2048; canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.beginPath();
  boundary.forEach(([longitude, latitude], index) => {
    const x = (longitude + 180) / 360 * 2048, y = (90 - latitude) / 180 * 1024;
    if (index) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.closePath(); ctx.fillStyle = 'rgba(70,228,192,.27)'; ctx.fill();
  ctx.strokeStyle = '#9effdc'; ctx.lineWidth = 2; ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  group.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.028, 64, 40), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })));
  function label(text: string, lat: number, lon: number, offsetY: number) {
    const location = globePoint(lat, lon, radius * 1.045);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(radius * .008, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffdf8c' }));
    dot.position.copy(location); group.add(dot);
    const card = document.createElement('canvas'); card.width = 512; card.height = 100;
    const c = card.getContext('2d')!;
    c.fillStyle = 'rgba(3,18,29,.88)'; c.fillRect(0, 0, 512, 100);
    c.strokeStyle = '#82d8c5'; c.lineWidth = 3; c.strokeRect(2, 2, 508, 96);
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 42px Tahoma, sans-serif';
    c.fillStyle = '#e7fff6'; c.fillText(text, 256, 52);
    const map = new THREE.CanvasTexture(card); map.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: true, depthWrite: false }));
    sprite.position.copy(location).multiplyScalar(1.055); sprite.position.y += radius * offsetY;
    sprite.scale.set(radius * .48, radius * .094, 1); group.add(sprite);
  }
  label('ایران', 32.5, 54, .13);
  label('خلیج فارس', 27, 51.5, -.10);
  label('تنگهٔ هرمز', 26.57, 56.25, -.23);
  group.visible = false;
  return group;
}
