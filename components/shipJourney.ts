import * as THREE from 'three';

export const JOURNEY_DURATION = 36;
export const ARRIVAL = .30;
export const DEPARTURE = .72;
const ease = (t: number) => t * t * (3 - 2 * t);
// Offset from the live Earth position. Exactly one orbit, independent of fps.
export function shipJourneyOffset(progress: number, radius: number, out: THREE.Vector3) {
  const p = Math.max(0, Math.min(1, progress));
  if (p < ARRIVAL) {
    const t = ease(p / ARRIVAL);
    return out.set(42 + (radius - 42) * t, 12 - 11.2 * t, -36 * (1 - t));
  }
  if (p <= DEPARTURE) {
    const angle = (p - ARRIVAL) / (DEPARTURE - ARRIVAL) * Math.PI * 2;
    return out.set(Math.cos(angle) * radius, .8 + Math.sin(angle) * .35, Math.sin(angle) * radius);
  }
  const t = ease((p - DEPARTURE) / (1 - DEPARTURE));
  return out.set(radius + t * 24, .8 + t * 24, t * 90);
}
