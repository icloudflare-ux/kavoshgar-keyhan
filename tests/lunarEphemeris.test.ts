import { describe, expect, it } from 'vitest';
import { DEFAULT_OBSERVER, civilDate } from '../utils/planetarySchedule';
import { directionName, lunarSnapshot, lunarTimes, nextLunarPhases, phaseIndex } from '../utils/lunarEphemeris';
describe('lunar observatory calculations',()=>{
  it('classifies the eight phases, including phase wrap',()=>{
    expect([0,.125,.25,.375,.5,.625,.75,.875,1].map(phaseIndex)).toEqual([0,1,2,3,4,5,6,7,0]);
  });
  it('matches the full Moon near the March 2026 eclipse',()=>{
    const moon=lunarSnapshot(new Date('2026-03-03T11:38:00Z'),DEFAULT_OBSERVER);
    expect(moon.fraction).toBeGreaterThan(.99);expect(moon.index).toBe(4);
    expect(moon.distance).toBeGreaterThan(340000);expect(moon.distance).toBeLessThan(410000);
    expect(moon.altitude).toBeGreaterThanOrEqual(-90);expect(moon.altitude).toBeLessThanOrEqual(90);
  });
  it('matches the new Moon near the February 2026 eclipse',()=>{
    const moon=lunarSnapshot(new Date('2026-02-17T12:01:00Z'),DEFAULT_OBSERVER);
    expect(moon.fraction).toBeLessThan(.01);expect(moon.index).toBe(0);
  });
  it('finds all four future quarter phases in chronological order',()=>{
    const from=new Date('2026-11-25T12:00:00Z');const events=nextLunarPhases(from);
    expect(events).toHaveLength(4);
    events.forEach((event,i)=>{
      expect(event.date.getTime()).toBeGreaterThan(from.getTime());
      if(i)expect(event.date.getTime()).toBeGreaterThan(events[i-1].date.getTime());
      const phase=lunarSnapshot(event.date,DEFAULT_OBSERVER).phase;
      const error=Math.abs(phase-event.target);
      expect(Math.min(error,1-error)).toBeLessThan(.0001);
    });
  });
  it('keeps rise and set instants on the selected local date',()=>{
    const o={name:'New York',latitude:40.7128,longitude:-74.006,zone:'America/New_York'};
    const events=lunarTimes('2026-03-08',o);
    for(const time of [events.rise,events.set,events.transit])if(time)expect(civilDate(time,o.zone)).toBe('2026-03-08');
  });
  it('uses north-clockwise degree bearings, not old radian conventions',()=>{
    expect([0,90,180,270].map(directionName)).toEqual(['شمال','شرق','جنوب','غرب']);
  });
});
