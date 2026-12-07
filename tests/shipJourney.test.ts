import { describe, it, expect } from 'vitest';
import { Vector3 } from 'three';
import { shipJourneyOffset, ARRIVAL, DEPARTURE } from '../components/shipJourney';
describe('fictional Earth visit', () => {
  it('joins approach, a complete orbit and departure continuously', () => {
    const v = new Vector3();
    const arrival = shipJourneyOffset(ARRIVAL, 2.5, v).clone();
    expect(shipJourneyOffset(DEPARTURE, 2.5, v).distanceTo(arrival)).toBeLessThan(.00001);
    expect(shipJourneyOffset(ARRIVAL - 1e-7, 2.5, v).distanceTo(arrival)).toBeLessThan(.0001);
    expect(shipJourneyOffset(DEPARTURE + 1e-7, 2.5, v).distanceTo(arrival)).toBeLessThan(.0001);
  });
  it('stays outside Earth on its single orbit and leaves far away', () => {
    const v = new Vector3();
    for (let i = 0; i <= 100; i++) {
      shipJourneyOffset(ARRIVAL + i / 100 * (DEPARTURE - ARRIVAL), 2.5, v);
      expect(Math.hypot(v.x, v.z)).toBeCloseTo(2.5);
    }
    expect(shipJourneyOffset(1, 2.5, v).length()).toBeGreaterThan(90);
  });
});
