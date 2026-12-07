import { describe, it, expect } from 'vitest';
import { angularRate, orbitalDays, rotationDays, REALTIME_DAYS_PER_SECOND } from '../data/orbitalMotion';
describe('orbital period ratios', () => {
  it('completes one orbit in its sidereal period', () => {
    for (const period of Object.values(orbitalDays)) {
      expect(angularRate(period) * period).toBeCloseTo(2 * Math.PI);
    }
  });
  it('uses one real day per 86400 seconds at default speed', () => {
    expect(86400 * REALTIME_DAYS_PER_SECOND).toBeCloseTo(1);
    expect(angularRate(rotationDays.earth) * REALTIME_DAYS_PER_SECOND).toBeCloseTo(0.00007292, 8);
    expect(angularRate(orbitalDays.moon) * REALTIME_DAYS_PER_SECOND * 86400 * orbitalDays.moon).toBeCloseTo(2 * Math.PI);
  });
  it('keeps outer planets slower and Triton retrograde', () => {
    expect(angularRate(orbitalDays.mercury)).toBeGreaterThan(angularRate(orbitalDays.earth));
    expect(angularRate(orbitalDays.neptune)).toBeLessThan(angularRate(orbitalDays.earth));
    expect(orbitalDays.triton).toBeLessThan(0);
    expect(rotationDays.venus).toBeLessThan(0);
    expect(rotationDays.uranus).toBeLessThan(0);
  });
});
