import { describe, expect, it } from 'vitest';
import { Body } from 'astronomy-engine';
import { DEFAULT_OBSERVER } from '../utils/planetarySchedule';
import { angleDelta, nextRiseSet, planetEphemeris, wallClock, zonedInput } from '../utils/planetEphemeris';
describe('computed planet ephemeris',()=>{
  it('returns nine bodies, bounded coordinates and finite values',()=>{
    const data=planetEphemeris(new Date('2026-11-25T12:00:00Z'),DEFAULT_OBSERVER);
    expect(data).toHaveLength(9);
    for(const p of data){
      expect(p.altitude).toBeGreaterThanOrEqual(-90);expect(p.altitude).toBeLessThanOrEqual(90);
      expect(p.azimuth).toBeGreaterThanOrEqual(0);expect(p.azimuth).toBeLessThan(360);
      expect(p.longitude).toBeGreaterThanOrEqual(0);expect(p.longitude).toBeLessThan(360);
      expect(p.ra).toBeGreaterThanOrEqual(0);expect(p.ra).toBeLessThan(24);
      expect(p.distanceKm).toBeGreaterThan(0);expect(Number.isFinite(p.speed)).toBe(true);
    }
  });
  it('puts the Sun near zero longitude at the March equinox',()=>{
    const sun=planetEphemeris(new Date('2026-03-20T14:46:00Z'),DEFAULT_OBSERVER)[0];
    expect(Math.abs(angleDelta(sun.longitude,0))).toBeLessThan(.1);
    expect(sun.motion).toBe('direct');
  });
  it('detects the March 2026 apparent Mercury retrograde',()=>{
    const mercury=planetEphemeris(new Date('2026-03-10T12:00:00Z'),DEFAULT_OBSERVER).find(p=>p.body===Body.Mercury)!;
    expect(mercury.motion).toBe('retrograde');expect(mercury.speed).toBeLessThan(0);
  });
  it('uses geocentric longitude but a location-specific horizon',()=>{
    const date=new Date('2026-11-25T12:00:00Z');
    const a=planetEphemeris(date,DEFAULT_OBSERVER),b=planetEphemeris(date,{name:'NY',zone:'America/New_York',latitude:40.7,longitude:-74});
    expect(a[0].longitude).toBe(b[0].longitude);expect(Math.abs(a[0].altitude-b[0].altitude)).toBeGreaterThan(1);
  });
  it('wraps daily longitude speed across zero correctly',()=>{
    expect(angleDelta(.2,359.8)).toBeCloseTo(.4);expect(angleDelta(359.8,.2)).toBeCloseTo(-.4);
  });
  it('resolves local timestamps, rejects DST gaps and records the selected zone',()=>{
    expect(zonedInput('2026-11-25T12:00','Asia/Tehran').toISOString()).toBe('2026-11-25T08:30:00.000Z');
    expect(zonedInput('2026-07-01T12:00','Europe/Brussels').toISOString()).toBe('2026-07-01T10:00:00.000Z');
    expect(()=>zonedInput('2026-03-29T02:30','Europe/Brussels')).toThrow();
    expect(wallClock(new Date('2026-07-01T10:00Z'),'Europe/Brussels')).toBe('2026-07-01T12:00');
  });
  it('searches for the next rise/set, not an unrelated date',()=>{
    const date=new Date('2026-11-25T12:00Z');const events=nextRiseSet(Body.Sun,date,DEFAULT_OBSERVER);
    expect(events.rise!.getTime()).toBeGreaterThan(date.getTime());expect(events.set!.getTime()).toBeGreaterThan(date.getTime());
    expect(events.rise!.getTime()-date.getTime()).toBeLessThan(2*86400000);
  });
});
